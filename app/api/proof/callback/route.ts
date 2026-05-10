/**
 * POST /api/proof/callback — Fermah POSTs here when proof is ready
 * This then calls settle() on the smart contract
 */
import { NextRequest, NextResponse } from 'next/server'
import { ethers } from 'ethers'
import { LOTTERY_CONTRACT_ADDRESS, RPC_URL } from '@/lib/constants'
import { LOTTERY_ABI } from '@/lib/contract-abi'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { round_id, proof, public_inputs, status } = body

    if (status !== 'success') {
      console.error('Proof failed for round', round_id)
      return NextResponse.json({ ok: false })
    }

    // Call settle() on-chain with the proof
    const provider = new ethers.JsonRpcProvider(RPC_URL)
    const wallet   = new ethers.Wallet(process.env.OPERATOR_PRIVATE_KEY!, provider)
    const contract = new ethers.Contract(LOTTERY_CONTRACT_ADDRESS, LOTTERY_ABI, wallet)

    const tx = await contract.settle(
      BigInt(round_id),
      proof,           // bytes
      public_inputs    // uint256[]
    )
    await tx.wait()

    console.log(`Round ${round_id} settled. Tx: ${tx.hash}`)
    return NextResponse.json({ ok: true, txHash: tx.hash })
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unknown error'
    console.error('Callback error:', message)
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
