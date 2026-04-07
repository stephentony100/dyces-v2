'use client'
import { useEffect, useRef } from 'react'
import { useWallet } from '@solana/wallet-adapter-react'
import { useWalletModal } from '@solana/wallet-adapter-react-ui'
import { useRouter } from 'next/navigation'
import { useWalletStore } from '@/store/walletStore'
import { useSceneStore } from '@/store/sceneStore'
import { triggerToast } from '@/components/ui/Toast'
import { Button } from '@/components/ui/Button'
import { COLOURS } from '@/lib/constants'
import gsap from 'gsap'

export default function WalletGate() {
  const { connected, publicKey, connecting } = useWallet()
  const { setVisible } = useWalletModal()
  const router        = useRouter()
  const containerRef  = useRef<HTMLDivElement>(null)
  const setDuckState  = useSceneStore((s) => s.setDuckState)
  const setConnected  = useWalletStore((s) => s.setConnected)

  // Ducks think while the user decides
  useEffect(() => {
    setDuckState('p1', 'thinking')
    setDuckState('p2', 'thinking')
    return () => {
      setDuckState('p1', 'idle')
      setDuckState('p2', 'idle')
    }
  }, [setDuckState])

  // Fade in on mount
  useEffect(() => {
    if (containerRef.current) {
      gsap.fromTo(
        containerRef.current,
        { opacity: 0, y: 20 },
        { opacity: 1, y: 0, duration: 0.8, ease: 'power2.out', delay: 0.3 }
      )
    }
  }, [])

  // On wallet connect — react, toast, animate out, redirect
  useEffect(() => {
    if (!connected || !publicKey) return

    const key = publicKey.toString()
    setConnected(true, key)
    setDuckState('p1', 'react')
    setDuckState('p2', 'react')

    triggerToast({
      type: 'success',
      title: 'Wallet connected',
      body:  `${key.slice(0, 4)}...${key.slice(-4)}`,
    })

    gsap.to(containerRef.current, {
      opacity: 0,
      y: -20,
      duration: 0.5,
      ease: 'power2.in',
      delay: 0.3,
      onComplete: () => router.push('/app/arena'),
    })
  }, [connected, publicKey, router, setConnected, setDuckState])

  return (
    <div
      className="fixed flex items-center justify-center pointer-events-auto"
      style={{ top: '72px', right: 0, bottom: '56px', left: 0 }}
    >
      <div ref={containerRef} className="text-center" style={{ opacity: 0 }}>

        {/* Eyebrow pill */}
        <div className="flex justify-center mb-8">
          <span
            className="text-label-sm uppercase px-4 py-1.5"
            style={{
              color: COLOURS.p1.light,
              background: 'rgba(147,129,255,0.1)',
              border: '0.5px solid rgba(147,129,255,0.2)',
            }}
          >
            You are approaching the arena
          </span>
        </div>

        {/* Heading */}
        <h1
          className="font-display font-bold mb-3"
          style={{ fontSize: '40px', color: 'rgba(248,247,255,0.95)', lineHeight: 1.15, letterSpacing: '-0.02em' }}
        >
          A Solana wallet
          <br />
          is required to enter.
        </h1>

        <p className="text-body-md mb-12" style={{ color: 'rgba(248,247,255,0.3)' }}>
          Connect to choose your side and enter the game.
        </p>

        {/* Connect button */}
        <div className="flex justify-center mb-8">
          <Button
            variant="primary"
            size="lg"
            disabled={connecting}
            arrow={!connecting}
            onClick={() => setVisible(true)}
          >
            {connecting ? 'Connecting...' : 'Connect Wallet'}
          </Button>
        </div>

        {/* Supported wallets */}
        <div className="flex items-center justify-center gap-6 mb-12">
          {['Phantom', 'Solflare', 'Backpack'].map((wallet) => (
            <span
              key={wallet}
              className="text-label-sm"
              style={{ color: 'rgba(248,247,255,0.18)' }}
            >
              {wallet}
            </span>
          ))}
        </div>

        {/* Disclaimer */}
        <p
          className="text-label-sm max-w-xs mx-auto leading-relaxed"
          style={{ color: 'rgba(248,247,255,0.12)' }}
        >
          By entering, you accept that not all participants win
          and all trades are subject to the 20% settlement
          deduction logic.
        </p>
      </div>
    </div>
  )
}
