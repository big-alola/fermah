'use client'
import { useState, useEffect } from 'react'
import { ethers } from 'ethers'
import { shortAddr } from '@/lib/crypto'
import { SUPPORTED_CHAIN_ID } from '@/lib/constants'

// Tell TypeScript that window.ethereum may exist (injected by MetaMask)
declare global {
  interface Window {
    ethereum?: {
      request: (args: { method: string; params?: unknown[] }) => Promise<unknown>
      on: (event: string, handler: (...args: unknown[]) => void) => void
      removeListener: (event: string, handler: (...args: unknown[]) => void) => void
    }
  }
}

interface Props {
  onConnect: (signer: ethers.Signer, address: string) => void
  onDisconnect: () => void
}

export default function WalletButton({ onConnect, onDisconnect }: Props) {
  const [address, setAddress] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const saved = sessionStorage.getItem('zklottery:address')
    if (saved) tryConnect(false)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  async function tryConnect(showError = true) {
    if (typeof window === 'undefined' || !window.ethereum) {
      if (showError) setError('Install MetaMask to play')
      return
    }
    setLoading(true)
    setError(null)
    try {
      const provider = new ethers.BrowserProvider(window.ethereum as ethers.Eip1193Provider)
      await provider.send('eth_requestAccounts', [])
      const network = await provider.getNetwork()
      if (Number(network.chainId) !== SUPPORTED_CHAIN_ID) {
        await window.ethereum.request({
          method: 'wallet_switchEthereumChain',
          params: [{ chainId: `0x${SUPPORTED_CHAIN_ID.toString(16)}` }],
        })
      }
      const signer = await provider.getSigner()
      const addr   = await signer.getAddress()
      setAddress(addr)
      sessionStorage.setItem('zklottery:address', addr)
      onConnect(signer, addr)
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : 'Connection failed'
      setError(msg.slice(0, 60))
    } finally {
      setLoading(false)
    }
  }

  function disconnect() {
    setAddress(null)
    sessionStorage.removeItem('zklottery:address')
    onDisconnect()
  }

  if (address) {
    return (
      <div className="flex items-center gap-3">
        <span className="text-xs font-mono text-acid border border-acid/30 px-3 py-1.5 rounded">
          {shortAddr(address)}
        </span>
        <button
          onClick={disconnect}
          className="text-xs text-dim hover:text-silver transition-colors font-mono"
        >
          disconnect
        </button>
      </div>
    )
  }

  return (
    <div className="flex flex-col items-end gap-1">
      <button
        onClick={() => tryConnect()}
        disabled={loading}
        className="font-mono text-sm px-5 py-2 border border-acid text-acid hover:bg-acid hover:text-void transition-all duration-200 disabled:opacity-40"
      >
        {loading ? 'connecting...' : 'connect wallet'}
      </button>
      {error && <p className="text-xs text-red-400 font-mono">{error}</p>}
    </div>
  )
}
