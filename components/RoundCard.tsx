'use client'
import { useEffect, useState } from 'react'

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

interface Props {
  round: Round | null
  loading: boolean
}

export default function RoundCard({ round, loading }: Props) {
  const [tick, setTick] = useState(0)

  useEffect(() => {
    const t = setInterval(() => setTick(n => n + 1), 1000)
    return () => clearInterval(t)
  }, [])

  if (loading || !round) {
    return (
      <div className="border border-mist p-8 scanlines">
        <div className="h-24 flex items-center justify-center">
          <span className="text-dim font-mono text-sm animate-pulse">loading round data...</span>
        </div>
      </div>
    )
  }

  const blocksLeft = Math.max(0, round.closeBlock - round.currentBlock - tick / 12)
  const secondsLeft = Math.round(blocksLeft * 12)
  const fillPct = (round.playerCount / round.maxPlayers) * 100

  return (
    <div className="border border-mist scanlines relative overflow-hidden">
      {/* Status bar */}
      <div className={`h-0.5 w-full ${
        round.status === 'open' ? 'bg-acid' :
        round.status === 'proving' ? 'bg-yellow-400' : 'bg-green-400'
      }`} />

      <div className="p-8">
        {/* Header row */}
        <div className="flex justify-between items-start mb-8">
          <div>
            <p className="text-xs text-dim font-mono mb-1 tracking-widest uppercase">Round</p>
            <p className="font-display text-6xl text-white leading-none">#{round.id}</p>
          </div>
          <div className="text-right">
            <p className="text-xs text-dim font-mono mb-1 tracking-widest uppercase">Status</p>
            <span className={`text-xs font-mono px-3 py-1 border ${
              round.status === 'open'
                ? 'border-acid/50 text-acid'
                : round.status === 'proving'
                ? 'border-yellow-400/50 text-yellow-400'
                : 'border-green-400/50 text-green-400'
            }`}>
              {round.status === 'proving' ? '⟳ proving...' : round.status}
            </span>
          </div>
        </div>

        {/* Prize pool */}
        <div className="mb-8">
          <p className="text-xs text-dim font-mono mb-2 tracking-widest uppercase">Prize pool</p>
          <div className="flex items-baseline gap-2">
            <span className="font-display text-7xl text-acid acid-text-glow leading-none">
              {round.prize}
            </span>
            <span className="font-mono text-lg text-silver">ETH</span>
          </div>
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-3 gap-4 mb-8">
          <div className="border-l border-mist pl-4">
            <p className="text-xs text-dim font-mono mb-1">Players</p>
            <p className="font-mono text-2xl text-white">{round.playerCount}</p>
            <p className="text-xs text-dim">/ {round.maxPlayers}</p>
          </div>
          <div className="border-l border-mist pl-4">
            <p className="text-xs text-dim font-mono mb-1">Closes in</p>
            <p className="font-mono text-2xl text-white">
              {round.status === 'open'
                ? secondsLeft > 60
                  ? `${Math.floor(secondsLeft / 60)}m`
                  : `${secondsLeft}s`
                : '—'
              }
            </p>
            <p className="text-xs text-dim">~{blocksLeft.toFixed(0)} blocks</p>
          </div>
          <div className="border-l border-mist pl-4">
            <p className="text-xs text-dim font-mono mb-1">Your odds</p>
            <p className="font-mono text-2xl text-white">
              {round.playerCount > 0
                ? `1/${round.playerCount}`
                : '—'
              }
            </p>
            <p className="text-xs text-dim">if entered</p>
          </div>
        </div>

        {/* Fill bar */}
        <div>
          <div className="flex justify-between text-xs text-dim font-mono mb-1">
            <span>capacity</span>
            <span>{fillPct.toFixed(0)}%</span>
          </div>
          <div className="h-1 bg-mist w-full">
            <div
              className="h-full bg-acid transition-all duration-700"
              style={{ width: `${fillPct}%` }}
            />
          </div>
        </div>

        {/* Winner (settled) */}
        {round.status === 'settled' && round.winner && (
          <div className="mt-6 border border-green-400/30 p-4">
            <p className="text-xs text-dim font-mono mb-1">Winner — verified by ZK proof</p>
            <p className="font-mono text-green-400 text-sm break-all">{round.winner}</p>
            {round.proofId && (
              <p className="text-xs text-dim font-mono mt-2">
                proof: <span className="text-silver">{round.proofId.slice(0, 20)}...</span>
              </p>
            )}
          </div>
        )}

        {/* Proving state */}
        {round.status === 'proving' && (
          <div className="mt-6 border border-yellow-400/30 p-4">
            <p className="text-xs text-dim font-mono mb-1">Fermah is generating the ZK proof</p>
            <div className="flex gap-1 mt-2">
              {[0,1,2,3,4,5,6,7].map(i => (
                <div
                  key={i}
                  className="h-1 flex-1 bg-yellow-400/30 animate-pulse"
                  style={{ animationDelay: `${i * 0.15}s` }}
                />
              ))}
            </div>
            <p className="text-xs text-dim font-mono mt-2">
              No trust required — result is cryptographically guaranteed.
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
