/**
 * POST /api/proof — request a proof from Fermah for a given round
 * Called by the admin/cron when a round closes
 */
import { NextRequest, NextResponse } from 'next/server'

export async function POST(req: NextRequest) {
  try {
    const { roundId, seed, commits } = await req.json()

    if (!roundId || !seed || !Array.isArray(commits)) {
      return NextResponse.json({ error: 'Missing fields' }, { status: 400 })
    }

    // Dynamic import keeps Fermah client server-only
    const { requestProof } = await import('@/lib/fermah')
    const proofId = await requestProof({ roundId, seed, commits })

    return NextResponse.json({ proofId })
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unknown error'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
