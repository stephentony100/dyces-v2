'use client'
import { useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { useGameStore } from '@/store/gameStore'
import { useWalletStore } from '@/store/walletStore'
import { COLOURS } from '@/lib/constants'
import { SpotlightCard } from './SpotlightCard'
import { Button } from './Button'

interface PotPanelProps {
  side: 'p1' | 'p2'
  position: 'left' | 'right'
}

export function PotPanel({ side, position }: PotPanelProps) {
  const flashRef  = useRef<HTMLDivElement>(null)
  const router    = useRouter()

  const vault        = useGameStore((s) => side === 'p1' ? s.p1Vault      : s.p2Vault)
  const shareCount   = useGameStore((s) => side === 'p1' ? s.p1ShareCount : s.p2ShareCount)
  const recentTrades = useGameStore((s) => s.recentTrades)
  const userShares   = useWalletStore((s) => s.userShares)

  const colour   = side === 'p1' ? COLOURS.p1.DEFAULT : COLOURS.p2.DEFAULT
  const label    = side === 'p1' ? 'The Underdog'     : 'The Favourite'
  const potLabel = side === 'p1' ? 'POT 1'            : 'POT 2'

  const userSideShares = userShares.filter((s) => s.side === side)
  const userExposure   = userSideShares.reduce((sum, s) => sum + s.purchasePrice, 0)

  // Flash on new trade for this side
  const lastTradeCount = useRef(0)
  useEffect(() => {
    const sideTrades = recentTrades.filter((t) => t.side === side)
    if (sideTrades.length > lastTradeCount.current) {
      lastTradeCount.current = sideTrades.length
      if (flashRef.current) {
        flashRef.current.style.opacity = '1'
        setTimeout(() => {
          if (flashRef.current) flashRef.current.style.opacity = '0'
        }, 400)
      }
    }
  }, [recentTrades, side])

  const isRight = position === 'right'

  return (
    <div
      className="fixed top-1/2 -translate-y-1/2 pointer-events-none"
      style={{ [isRight ? 'right' : 'left']: '24px', width: '240px', zIndex: 15 }}
    >
      <SpotlightCard side={side}>
        {/* Trade-flash border overlay */}
        <div
          ref={flashRef}
          className="absolute inset-0 pointer-events-none"
          style={{
            border: `0.5px solid ${colour}`,
            opacity: 0,
            transition: 'opacity 0.4s ease',
            zIndex: 1,
          }}
        />

        <div style={{ padding: '20px' }}>
          {/* Header */}
          <div className={`flex flex-col ${isRight ? 'items-end' : 'items-start'} mb-4`}>
            <div className="flex items-center gap-2 mb-1">
              <span
                className="rounded-full"
                style={{ width: '7px', height: '7px', background: colour, boxShadow: `0 0 5px ${colour}` }}
              />
              <span className="text-label-sm uppercase tracking-ultra" style={{ color: colour }}>
                {potLabel}
              </span>
            </div>
            <span className="text-label-sm" style={{ color: 'rgba(248,247,255,0.3)' }}>
              {label}
            </span>
          </div>

          <div style={{ height: '0.5px', background: 'rgba(248,247,255,0.08)', marginBottom: '16px' }} />

          {/* Stats */}
          <div className="flex flex-col gap-3 mb-4">
            {[
              {
                label: 'Vault balance',
                value: `$${vault.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
              },
              { label: 'Shares in play', value: `${shareCount.toLocaleString()} / 10,000` },
              { label: 'Your shares',    value: userSideShares.length.toString() },
              { label: 'Your exposure',  value: `$${userExposure.toFixed(2)}` },
            ].map(({ label: lbl, value }) => (
              <div
                key={lbl}
                className={`flex items-baseline gap-2 ${isRight ? 'flex-row-reverse' : 'justify-between'}`}
              >
                <span className="text-label-sm" style={{ color: 'rgba(248,247,255,0.3)' }}>{lbl}</span>
                <span className="text-data-sm tabular" style={{ color: 'rgba(248,247,255,0.85)' }}>
                  {value}
                </span>
              </div>
            ))}
          </div>

          <div style={{ height: '0.5px', background: 'rgba(248,247,255,0.08)', marginBottom: '16px' }} />

          {/* Buy button */}
          <Button
            variant={side}
            size="sm"
            className="w-full justify-center pointer-events-auto"
            onClick={() => router.push('/app/marketplace')}
          >
            Buy {potLabel} Shares
          </Button>
        </div>
      </SpotlightCard>
    </div>
  )
}
