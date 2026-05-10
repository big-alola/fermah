// ABI for ZKLottery.sol
// Generate the full ABI after compiling with: npx hardhat compile
export const LOTTERY_ABI = [
  // View functions
  {
    name: 'currentRound',
    type: 'function',
    stateMutability: 'view',
    inputs: [],
    outputs: [{ type: 'uint256' }],
  },
  {
    name: 'getRound',
    type: 'function',
    stateMutability: 'view',
    inputs: [{ name: 'roundId', type: 'uint256' }],
    outputs: [
      { name: 'prize', type: 'uint256' },
      { name: 'playerCount', type: 'uint256' },
      { name: 'settled', type: 'bool' },
      { name: 'winner', type: 'address' },
      { name: 'closeBlock', type: 'uint256' },
    ],
  },
  // Write functions
  {
    name: 'enter',
    type: 'function',
    stateMutability: 'payable',
    inputs: [
      { name: 'roundId', type: 'uint256' },
      { name: 'commit', type: 'bytes32' },
    ],
    outputs: [],
  },
  {
    name: 'settle',
    type: 'function',
    stateMutability: 'nonpayable',
    inputs: [
      { name: 'roundId', type: 'uint256' },
      { name: 'proof', type: 'bytes' },
      { name: 'publicInputs', type: 'uint256[]' },
    ],
    outputs: [],
  },
  // Events
  {
    name: 'PlayerEntered',
    type: 'event',
    inputs: [
      { name: 'roundId', type: 'uint256', indexed: true },
      { name: 'player', type: 'address', indexed: true },
      { name: 'commit', type: 'bytes32' },
    ],
  },
  {
    name: 'RoundSettled',
    type: 'event',
    inputs: [
      { name: 'roundId', type: 'uint256', indexed: true },
      { name: 'winner', type: 'address', indexed: true },
      { name: 'prize', type: 'uint256' },
    ],
  },
] as const
