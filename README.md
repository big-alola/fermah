# ZK Lottery — Provably Fair on Fermah

A zero-knowledge lottery where every draw is cryptographically proven. No operator can rig the result. Powered by [Fermah](https://fermah.xyz).

## How it works

1. **Players commit** — `hash(secret, nonce)` goes on-chain. Secret stays local.
2. **Round closes** — seed derived from block hash (+ optional VRF).
3. **Fermah proves** — SP1 zkVM circuit derives winner from seed + commits, outputs a ZK proof.
4. **Contract pays out** — Groth16 verifier checks proof on-chain, transfers prize.

## Quick start (local dev)

```bash
git clone https://github.com/YOUR_USERNAME/zk-lottery
cd zk-lottery
npm install
cp .env.local.example .env.local
# fill in .env.local (see below)
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

The app runs in **demo mode** (mock round data) until you deploy the contract.

## Deploy to Vercel

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/YOUR_USERNAME/zk-lottery)

1. Fork / push to GitHub
2. Import into Vercel
3. Add environment variables (see `.env.local.example`)
4. Deploy

## Deploy the smart contract

```bash
npm install --save-dev hardhat @nomicfoundation/hardhat-toolbox
npx hardhat compile
npx hardhat run scripts/deploy.js --network sepolia
```

Copy the printed contract address into `.env.local` as `NEXT_PUBLIC_LOTTERY_CONTRACT_ADDRESS`.

## Build & deploy the ZK circuit

```bash
cd circuit

# Install SP1 toolchain
curl -L https://sp1.succinct.xyz | bash && sp1up

# Build the circuit ELF
cargo prove build

# Package as Docker image and push to IPFS/registry
# Then set FERMAH_PROVER_IMAGE in .env.local
```

## Connect to Fermah

1. Register at [fermah.xyz/devnet](https://fermah.xyz/devnet)
2. Get your API key
3. Set `FERMAH_API_KEY` in Vercel environment variables
4. Set `FERMAH_PROVER_IMAGE` to your circuit's IPFS CID

When a round closes, the backend (`/api/proof`) calls Fermah. Fermah POSTs the proof back to `/api/proof/callback`, which calls `settle()` on-chain.

## Environment variables

| Variable | Description |
|---|---|
| `NEXT_PUBLIC_LOTTERY_CONTRACT_ADDRESS` | Deployed contract address |
| `NEXT_PUBLIC_CHAIN_ID` | `11155111` (Sepolia) or `1` (mainnet) |
| `NEXT_PUBLIC_RPC_URL` | Your Alchemy/Infura RPC URL |
| `NEXT_PUBLIC_APP_URL` | Your Vercel deployment URL (for Fermah callback) |
| `FERMAH_API_KEY` | From fermah.xyz/devnet |
| `FERMAH_PROVER_IMAGE` | IPFS CID of your compiled circuit Docker image |
| `OPERATOR_PRIVATE_KEY` | Wallet that calls `settle()` (keep secret!) |

## Project structure

```
zk-lottery/
├── app/
│   ├── page.tsx              # Main UI
│   ├── layout.tsx
│   ├── globals.css
│   └── api/
│       ├── round/route.ts    # Fetch round data
│       ├── proof/route.ts    # Request Fermah proof
│       └── proof/callback/   # Receive proof, call settle()
├── components/
│   ├── WalletButton.tsx      # MetaMask connect
│   ├── RoundCard.tsx         # Current round display
│   ├── EnterForm.tsx         # Commit + enter
│   ├── HowItWorks.tsx        # Explainer section
│   └── ProofVerifier.tsx     # Public proof audit widget
├── lib/
│   ├── constants.ts          # Contract address, chain config
│   ├── contract-abi.ts       # ZKLottery ABI
│   ├── crypto.ts             # Commitment generation utilities
│   └── fermah.ts             # Fermah API client (server-only)
├── contracts/
│   └── ZKLottery.sol         # Solidity contract
├── circuit/
│   └── src/main.rs           # SP1 zkVM circuit
└── scripts/
    └── deploy.js             # Hardhat deploy script
```

## Security notes

- **Never commit `.env.local`** — it contains your operator private key and Fermah API key.
- The `OPERATOR_PRIVATE_KEY` wallet should hold only enough ETH to pay gas for `settle()` calls.
- In production, replace the placeholder verifier with the actual Groth16/SP1 verifier generated from your circuit.
- Consider using Chainlink VRF instead of block hash for the seed on high-value rounds.

## License

MIT
