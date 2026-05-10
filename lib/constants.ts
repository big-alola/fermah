// ─── Contract addresses ───────────────────────────────────────────────────────
// Replace with your deployed contract address after running `npx hardhat deploy`
export const LOTTERY_CONTRACT_ADDRESS =
  process.env.NEXT_PUBLIC_LOTTERY_CONTRACT_ADDRESS ?? '0x0000000000000000000000000000000000000000'

// ─── Chain config ─────────────────────────────────────────────────────────────
export const SUPPORTED_CHAIN_ID = parseInt(
  process.env.NEXT_PUBLIC_CHAIN_ID ?? '11155111' // Sepolia testnet
)

export const RPC_URL =
  process.env.NEXT_PUBLIC_RPC_URL ?? 'https://rpc.sepolia.org'

// ─── Fermah config ────────────────────────────────────────────────────────────
export const FERMAH_API_URL =
  process.env.FERMAH_API_URL ?? 'https://api.fermah.xyz'

export const FERMAH_PROVER_IMAGE =
  process.env.FERMAH_PROVER_IMAGE ?? 'ipfs://YOUR_CIRCUIT_IMAGE_CID'

// ─── Game config ──────────────────────────────────────────────────────────────
export const TICKET_PRICE_ETH = '0.01'
export const ROUND_DURATION_BLOCKS = 50        // ~10 minutes on Ethereum
export const MAX_PLAYERS_PER_ROUND = 100
