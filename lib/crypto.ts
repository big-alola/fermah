import { ethers } from 'ethers'

/**
 * Generate a random secret + nonce pair for the commit-reveal scheme.
 * The secret stays local; the commit (its hash) goes on-chain.
 */
export function generateCommitment(): {
  secret: string
  nonce: string
  commit: string
} {
  const secret = ethers.hexlify(ethers.randomBytes(32))
  const nonce  = ethers.hexlify(ethers.randomBytes(32))
  const commit = ethers.keccak256(
    ethers.solidityPacked(['bytes32', 'bytes32'], [secret, nonce])
  )
  return { secret, nonce, commit }
}

/**
 * Save the secret locally so the user can reveal it during settlement.
 * In production, consider encrypting with the user's wallet signature.
 */
export function saveSecret(roundId: string, secret: string, nonce: string) {
  if (typeof window === 'undefined') return
  const key = `zklottery:secret:${roundId}`
  localStorage.setItem(key, JSON.stringify({ secret, nonce }))
}

export function loadSecret(roundId: string): { secret: string; nonce: string } | null {
  if (typeof window === 'undefined') return null
  const raw = localStorage.getItem(`zklottery:secret:${roundId}`)
  if (!raw) return null
  try { return JSON.parse(raw) } catch { return null }
}

/**
 * Shorten an Ethereum address for display: 0x1234...abcd
 */
export function shortAddr(addr: string): string {
  return `${addr.slice(0, 6)}...${addr.slice(-4)}`
}

/**
 * Format wei to a human-readable ETH string
 */
export function formatEth(wei: bigint): string {
  return parseFloat(ethers.formatEther(wei)).toFixed(4)
}
