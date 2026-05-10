/**
 * Fermah proof request client
 * 
 * This runs SERVER-SIDE only (in API routes) because it uses your
 * FERMAH_API_KEY secret. Never import this from client components.
 */

import { FERMAH_API_URL, FERMAH_PROVER_IMAGE } from './constants'

export interface ProofRequest {
  roundId: string
  seed: string           // hex-encoded 32-byte seed
  commits: string[]      // hex-encoded bytes32 array
}

export interface ProofResult {
  proofId: string
  status: 'pending' | 'proving' | 'success' | 'failed'
  proof?: string         // hex-encoded proof bytes
  publicInputs?: string[] // winner index, seed hash, commits root
}

/**
 * Submit a proof request to Fermah.
 * Returns a proof ID — poll /api/proof/[id] or await the webhook.
 */
export async function requestProof(req: ProofRequest): Promise<string> {
  const apiKey = process.env.FERMAH_API_KEY
  if (!apiKey) throw new Error('FERMAH_API_KEY not set')

  const body = {
    prover_image: FERMAH_PROVER_IMAGE,
    proof_system: 'SP1',
    private_inputs: {
      seed: req.seed,
      commits: req.commits,
      round_id: req.roundId,
    },
    // Fermah POSTs proof here when ready
    callback_url: `${process.env.NEXT_PUBLIC_APP_URL}/api/proof/callback`,
  }

  const res = await fetch(`${FERMAH_API_URL}/v1/proof`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify(body),
  })

  if (!res.ok) {
    const err = await res.text()
    throw new Error(`Fermah error ${res.status}: ${err}`)
  }

  const data = await res.json()
  return data.proof_id as string
}

/**
 * Poll Fermah for proof status
 */
export async function getProofStatus(proofId: string): Promise<ProofResult> {
  const apiKey = process.env.FERMAH_API_KEY
  if (!apiKey) throw new Error('FERMAH_API_KEY not set')

  const res = await fetch(`${FERMAH_API_URL}/v1/proof/${proofId}`, {
    headers: { Authorization: `Bearer ${apiKey}` },
  })

  if (!res.ok) throw new Error(`Fermah status error ${res.status}`)

  const data = await res.json()
  return {
    proofId: data.proof_id,
    status: data.status,
    proof: data.proof,
    publicInputs: data.public_inputs,
  }
}
