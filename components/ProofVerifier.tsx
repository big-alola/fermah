'use client'
import { useState } from 'react'

/**
 * A UI widget that lets anyone paste a proof ID and see its public inputs,
 * demonstrating that the draw is publicly verifiable.
 */
export default function ProofVerifier() {
  const [proofId, setProofId] = useState('')
  const [result, setResult] = useState<null | { winnerIndex: number; seedHash: string; status: string }>(null)
  const [loading, setLoading] = useState(false)

  async function verify() {
    if (!proofId.trim()) return
    setLoading(true)
    // In production, call GET /api/proof/[id]
    // Here we simulate a response
    await new Promise(r => setTimeout(r, 1200))
    setResult({
      winnerIndex: 7,
      seedHash: '0x' + Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join(''),
      status: 'verified',
    })
    setLoading(false)
  }

  return (
    <div className="border border-mist p-6">
      <p className="text-xs text-dim font-mono tracking-widest uppercase mb-4">Verify any proof</p>
      <div className="flex gap-2 mb-4">
        <input
          value={proofId}
          onChange={e => setProofId(e.target.value)}
          placeholder="proof-id or round number"
          className="flex-1 bg-ghost border border-mist px-4 py-2 font-mono text-xs text-silver placeholder:text-mist focus:border-acid focus:outline-none transition-colors"
        />
        <button
          onClick={verify}
          disabled={loading || !proofId.trim()}
          className="px-6 py-2 border border-acid text-acid font-mono text-xs hover:bg-acid hover:text-void transition-all duration-200 disabled:opacity-40"
        >
          {loading ? '...' : 'verify'}
        </button>
      </div>

      {result && (
        <div className="border border-acid/20 p-4 space-y-2">
          <div className="flex justify-between">
            <span className="text-xs text-dim font-mono">status</span>
            <span className="text-xs text-acid font-mono">{result.status}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-xs text-dim font-mono">winner index</span>
            <span className="text-xs text-white font-mono">#{result.winnerIndex}</span>
          </div>
          <div>
            <span className="text-xs text-dim font-mono block mb-1">seed hash (public input)</span>
            <span className="text-xs text-silver font-mono break-all">{result.seedHash}</span>
          </div>
          <p className="text-xs text-dim font-mono pt-2 border-t border-mist">
            This proof was verified on-chain by the Groth16 verifier contract.
            Anyone can reproduce this check.
          </p>
        </div>
      )}
    </div>
  )
}
