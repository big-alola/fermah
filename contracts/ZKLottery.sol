// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * ZKLottery.sol — provably fair lottery verified by Fermah ZK proofs.
 *
 * Deploy:
 *   npx hardhat compile
 *   npx hardhat run scripts/deploy.js --network sepolia
 */

interface IVerifier {
    function verifyProof(
        uint256[8] calldata proof,
        uint256[5] calldata input
    ) external view returns (bool);
}

contract ZKLottery {
    IVerifier public immutable verifier;
    address   public immutable operator;
    uint256   public ticketPrice;
    uint256   public roundDurationBlocks;
    uint256   public currentRound;

    struct Round {
        bytes32[] commits;
        address[] players;
        uint256   prize;
        uint256   closeBlock;
        bool      settled;
        address   winner;
        bytes32   proofId;
    }

    mapping(uint256 => Round) private _rounds;

    event RoundOpened(uint256 indexed roundId, uint256 closeBlock);
    event PlayerEntered(uint256 indexed roundId, address indexed player, bytes32 commit);
    event RoundSettled(uint256 indexed roundId, address indexed winner, uint256 prize, bytes32 proofId);

    error RoundNotOpen();
    error RoundNotClosed();
    error AlreadySettled();
    error InvalidProof();
    error NotOperator();
    error WrongTicketPrice();
    error NoPlayers();

    constructor(
        address _verifier,
        address _operator,
        uint256 _ticketPrice,
        uint256 _roundDurationBlocks
    ) {
        verifier = _verifier;
        operator = _operator;
        ticketPrice = _ticketPrice;
        roundDurationBlocks = _roundDurationBlocks;
        _openNextRound();
    }

    function enter(bytes32 commit) external payable {
        Round storage r = _rounds[currentRound];
        if (block.number >= r.closeBlock) revert RoundNotOpen();
        if (msg.value != ticketPrice)     revert WrongTicketPrice();
        r.commits.push(commit);
        r.players.push(msg.sender);
        r.prize += msg.value;
        emit PlayerEntered(currentRound, msg.sender, commit);
    }

    function settle(
        uint256 roundId,
        uint256[8] calldata proof,
        uint256[5] calldata publicInputs,
        bytes32 fermahProofId
    ) external {
        if (msg.sender != operator)      revert NotOperator();
        Round storage r = _rounds[roundId];
        if (block.number < r.closeBlock) revert RoundNotClosed();
        if (r.settled)                   revert AlreadySettled();
        if (r.players.length == 0)       revert NoPlayers();
        if (!verifier.verifyProof(proof, publicInputs)) revert InvalidProof();

        uint256 winnerIndex = publicInputs[0] % r.players.length;
        address winner = r.players[winnerIndex];
        r.settled = true;
        r.winner  = winner;
        r.proofId = fermahProofId;
        _openNextRound();

        (bool ok,) = winner.call{value: r.prize}("");
        require(ok, "Transfer failed");
        emit RoundSettled(roundId, winner, r.prize, fermahProofId);
    }

    function getRound(uint256 roundId) external view returns (
        uint256 prize, uint256 playerCount, uint256 closeBlock,
        bool settled, address winner, bytes32 proofId
    ) {
        Round storage r = _rounds[roundId];
        return (r.prize, r.players.length, r.closeBlock, r.settled, r.winner, r.proofId);
    }

    function _openNextRound() internal {
        currentRound++;
        _rounds[currentRound].closeBlock = block.number + roundDurationBlocks;
        emit RoundOpened(currentRound, _rounds[currentRound].closeBlock);
    }
}
