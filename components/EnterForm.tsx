'use client'
import { useState } from 'react'
import { ethers } from 'ethers'
import { generateCommitment, saveSecret } from '@/lib/crypto'
import { LOTTERY_CONTRACT_ADDRESS, TICKET_PRICE_ETH } from '@/lib/constants'
import { LOTTERY_ABI } from '@/lib/contract-abi'

interface Props {
  roundId: string
  signer: ethers.Signer | null
  onEntered: () => void
}

type State = 'idle' | 'confirming' | 'pending' | 'done' | 'error'

export default function EnterForm({ roundId, signer, onEntered }: Props) {
  const [state, setState] = useState<State>('idle')
  const [txHash, setTxHash] = useState<string | null>(null)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [commitHex, setCommitHex] = useState<string | null>(null)

  async function handleEnter() {
    if (!signer) return
    setState('confirming')
    setErrorMsg(null)

    try {
      // 1. Generate secret commitment locally
      const { secret, nonce, commit } = generateCommitment()
      setCommitHex(commit)

      // 2. Save secret so player can verify later
      saveSecret(roundId, secret, nonce)

      // 3. Send commit + ticket price to contract
      const contract = new ethers.Contract(
        LOTTERY_CONTRACT_ADDRESS,
        LOTTERY_ABI,
        signer
      )
      setState('pending')
      const tx = await contract.enter(BigInt(roundId), commit, {
        value: ethers.parseEther(TICKET_PRICE_ETH),
      })

      setTxHash(tx.hash)
      await tx.wait()

      setState('done')
      onEntered()
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : 'Transaction failed'
      setErrorMsg(msg.includes('user rejected') ? 'Transaction cancelled' : msg.slice(0, 80))
      setState('error')
    }
  }

  if (state === 'done') {
    return (
      <div className="border border-acid/40 p-6 scanlines">
        <p className="text-acid font-mono text-sm mb-2">You&apos;re in.</p>
        <p className="text-xs text-dim font-mono mb-3">
          Your secret is saved locally. The draw is cryptographically fair —
          no one can pick the winner until the ZK proof is generated.
        </p>
        {txHash && (
          <a
            href={`https://sepolia.etherscan.io/tx/${txHash}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs font-mono text-silver hover:text-acid transition-colors"
          >
            view on etherscan →
          </a>
        )}
        {commitHex && (
          <details className="mt-4">
            <summary className="text-xs text-dim font-mono cursor-pointer hover:text-silver">
              your commitment hash
            </summary>
            <p className="text-xs font-mono text-silver break-all mt-2">{commitHex}</p>
          </details>
        )}
      </div>
    )
  }

  return (
    <div className="border border-mist p-6">
      <div className="mb-6">
        <p className="text-xs text-dim font-mono tracking-widest uppercase mb-1">Ticket price</p>
        <p className="font-display text-4xl text-white">{TICKET_PRICE_ETH} <span className="text-2xl text-silver">ETH</span></p>
      </div>

      <div className="mb-6 space-y-2">
        {[
          'Secret generated in your browser',
          'Only the hash goes on-chain',
          'Winner proven by ZK proof — not us',
        ].map((line, i) => (
          <div key={i} className="flex items-start gap-2">
            <span className="text-acid text-xs font-mono mt-0.5">✓</span>
            <span className="text-xs text-silver font-mono">{line}</span>
          </div>
        ))}
      </div>

      {state === 'error' && errorMsg && (
        <div className="border border-red-400/30 p-3 mb-4">
          <p className="text-xs text-red-400 font-mono">{errorMsg}</p>
        </div>
      )}

      {!signer ? (
        <p className="text-xs text-dim font-mono text-center py-4">
          Connect your wallet to enter
        </p>
      ) : (
        <button
          onClick={handleEnter}
          disabled={state === 'confirming' || state === 'pending'}
          className="w-full py-4 font-mono text-sm font-bold bg-acid text-void hover:bg-white transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed"
        >
          {state === 'confirming' && 'generating commitment...'}
          {state === 'pending' && 'waiting for confirmation...'}
          {(state === 'idle' || state === 'error') && `enter for ${TICKET_PRICE_ETH} ETH`}
        </button>
      )}
    </div>
  )
}
