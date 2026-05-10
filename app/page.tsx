'use client'
import { useState, useEffect, useCallback } from 'react'
import { ethers } from 'ethers'
import WalletButton from '@/components/WalletButton'
import RoundCard from '@/components/RoundCard'
import EnterForm from '@/components/EnterForm'
import HowItWorks from '@/components/HowItWorks'
import ProofVerifier from '@/components/ProofVerifier'

interface Round {
  id: string
  prize: string
  playerCount: number
  maxPlayers: number
  closeBlock: number
  currentBlock: number
  settled: boolean
  winner: string | null
  status: 'open' | 'proving' | 'settled'
  proofId: string | null
}

export default function Home() {
  const [signer, setSigner] = useState<ethers.Signer | null>(null)
  const [round, setRound] = useState<Round | null>(null)
  const [loadingRound, setLoadingRound] = useState(true)

  const fetchRound = useCallback(async () => {
    try {
      const res = await fetch('/api/round')
      const data = await res.json()
      setRound(data)
    } catch {
      // keep previous state
    } finally {
      setLoadingRound(false)
    }
  }, [])

  useEffect(() => {
    fetchRound()
    const interval = setInterval(fetchRound, 12_000) // poll every ~block
    return () => clearInterval(interval)
  }, [fetchRound])

  return (
    <div className="min-h-screen bg-void text-white">
      {/* Header */}
      <header className="border-b border-mist px-6 py-4 flex justify-between items-center sticky top-0 bg-void/95 backdrop-blur-sm z-50">
        <div className="flex items-baseline gap-3">
          <span className="font-display text-2xl text-white tracking-widest">ZKLOTTERY</span>
          <span className="text-xs text-dim font-mono border border-mist px-2 py-0.5">
            powered by Fermah
          </span>
        </div>
        <WalletButton
          onConnect={(s) => setSigner(s)}
          onDisconnect={() => setSigner(null)}
        />
      </header>

      {/* Hero */}
      <section className="border-b border-mist px-6 py-16 md:py-24 relative overflow-hidden">
        {/* Background grid */}
        <div
          className="absolute inset-0 opacity-5"
          style={{
            backgroundImage: 'linear-gradient(#C8FF00 1px, transparent 1px), linear-gradient(90deg, #C8FF00 1px, transparent 1px)',
            backgroundSize: '40px 40px',
          }}
        />
        <div className="relative max-w-4xl">
          <p className="font-mono text-xs text-acid tracking-widest uppercase mb-4">
            provably fair · trustless · zero-knowledge
          </p>
          <h1 className="font-display text-6xl md:text-8xl text-white leading-none mb-6">
            NO OPERATOR<br />
            <span className="text-acid acid-text-glow">CAN CHEAT.</span>
          </h1>
          <p className="font-mono text-silver text-sm max-w-xl leading-relaxed">
            Every draw is settled by a ZK proof generated on Fermah&apos;s decentralized
            proving network. The smart contract verifies cryptographic correctness before
            releasing a single wei.
          </p>
        </div>
      </section>

      {/* Main content */}
      <main className="max-w-6xl mx-auto px-6 py-12">
        {/* Round + Enter grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-16">
          <div className="lg:col-span-2">
            <RoundCard round={round} loading={loadingRound} />
          </div>
          <div>
            <EnterForm
              roundId={round?.id ?? '1'}
              signer={signer}
              onEntered={fetchRound}
            />
          </div>
        </div>

        {/* How it works */}
        <div className="mb-16">
          <HowItWorks />
        </div>

        {/* Proof verifier */}
        <div className="mb-16">
          <h2 className="font-display text-4xl text-white mb-4">Audit any draw</h2>
          <p className="text-dim font-mono text-xs mb-6">
            Every proof&apos;s public inputs are on-chain. Paste a proof ID or round number to verify.
          </p>
          <ProofVerifier />
        </div>

        {/* Tech stack */}
        <section className="border border-mist p-8">
          <p className="text-xs text-dim font-mono tracking-widest uppercase mb-6">Technical stack</p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {[
              { label: 'Proving', value: 'Fermah + SP1 zkVM' },
              { label: 'Contract', value: 'Solidity + Groth16 verifier' },
              { label: 'Chain', value: 'Ethereum / Sepolia' },
              { label: 'Randomness', value: 'Block hash + VRF seed' },
            ].map(item => (
              <div key={item.label} className="border-l border-mist pl-4">
                <p className="text-xs text-dim font-mono mb-1">{item.label}</p>
                <p className="text-xs text-silver font-mono">{item.value}</p>
              </div>
            ))}
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-mist px-6 py-8 flex flex-col md:flex-row justify-between gap-4">
        <p className="font-mono text-xs text-dim">
          ZK Lottery — no trust required. Built on{' '}
          <a href="https://fermah.xyz" target="_blank" rel="noopener noreferrer"
             className="text-acid hover:underline">
            Fermah
          </a>
        </p>
        <div className="flex gap-6">
          <a href="https://github.com" target="_blank" rel="noopener noreferrer"
             className="font-mono text-xs text-dim hover:text-silver transition-colors">
            GitHub
          </a>
          <a href="https://docs.fermah.xyz" target="_blank" rel="noopener noreferrer"
             className="font-mono text-xs text-dim hover:text-silver transition-colors">
            Fermah docs
          </a>
          <a href="https://sepolia.etherscan.io" target="_blank" rel="noopener noreferrer"
             className="font-mono text-xs text-dim hover:text-silver transition-colors">
            Etherscan
          </a>
        </div>
      </footer>
    </div>
  )
}
