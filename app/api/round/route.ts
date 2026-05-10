/**
 * GET /api/round — fetch current round data (mock + real chain)
 * POST /api/round/close — admin endpoint to close a round & request proof
 */
import { NextResponse } from 'next/server'

// In production: read from your smart contract via ethers.js
// Here we return mock data so the UI works without a deployed contract
export async function GET() {
  const mockRound = {
    id: '1',
    prize: '0.1500',
    playerCount: 15,
    maxPlayers: 100,
    closeBlock: 8_200_000,
    currentBlock: 8_199_200,
    settled: false,
    winner: null,
    status: 'open', // open | proving | settled
    proofId: null,
  }
  return NextResponse.json(mockRound)
}
