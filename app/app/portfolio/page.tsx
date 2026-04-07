'use client'
import { useEffect, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import { useWalletStore } from '@/store/walletStore'
import { useGameStore } from '@/store/gameStore'
import { useSceneStore } from '@/store/sceneStore'
import { COLOURS } from '@/lib/constants'
import { startMockGameData } from '@/lib/mockData'

export default function PortfolioPage() {
  const router        = useRouter()
  const userShares    = useWalletStore((s) => s.userShares)
  const totalInvested = useWalletStore((s) => s.totalInvested)
  const shares        = useGameStore((s) => s.shares)
  const setDuckState  = useSceneStore((s) => s.setDuckState)

  // Keep mock data flowing
  useEffect(() => {
    const cleanup = startMockGameData()
    return cleanup
  }, [])

  const { currentValue, p1Count, p2Count } = useMemo(() => {
    let current = 0, p1 = 0, p2 = 0
    userShares.forEach((us) => {
      const liveShare = shares.get(us.shareId)
      current += liveShare?.price ?? us.currentPrice
      if (us.side === 'p1') p1++
      else p2++
    })
    return { currentValue: current, p1Count: p1, p2Count: p2 }
  }, [userShares, shares])

  const pnl         = currentValue - totalInvested
  const pnlPct      = totalInvested > 0 ? ((pnl / totalInvested) * 100).toFixed(1) : '0.0'
  const pnlPositive = pnl >= 0

  // Duck state reflects P&L sentiment
  useEffect(() => {
    if (userShares.length === 0) return
    const state = pnlPositive ? 'victory' : 'thinking'
    setDuckState(p1Count >= p2Count ? 'p1' : 'p2', state)
    return () => {
      setDuckState('p1', 'idle')
      setDuckState('p2', 'idle')
    }
  }, [pnlPositive, p1Count, p2Count, userShares.length, setDuckState])

  // ── Empty state ─────────────────────────────────────────────────────────────
  if (userShares.length === 0) {
    return (
      <div
        className="fixed flex items-center justify-center pointer-events-none"
        style={{ top: '72px', right: 0, bottom: '56px', left: 0 }}
      >
        <div className="text-center">
          <p className="text-xs tracking-[0.4em] uppercase mb-4" style={{ color: 'rgba(255,255,255,0.2)' }}>
            Your Arena
          </p>
          <p className="text-2xl font-light mb-6" style={{ color: 'rgba(255,255,255,0.6)' }}>
            No shares yet.
          </p>
          <button
            data-cursor-hover
            className="px-8 py-3 text-xs tracking-[0.4em] uppercase pointer-events-auto"
            style={{ color: COLOURS.p1.accent, border: `0.5px solid ${COLOURS.p1.accent}40` }}
            onClick={() => router.push('/app/marketplace')}
          >
            Enter the Marketplace →
          </button>
        </div>
      </div>
    )
  }

  // ── Portfolio view ───────────────────────────────────────────────────────────
  return (
    <div
      className="fixed pointer-events-none"
      style={{ top: '72px', right: 0, bottom: '56px', left: 0 }}
    >
      {/* Left — summary */}
      <div
        className="absolute left-6 top-1/2 -translate-y-1/2 pointer-events-auto"
        style={{
          width:      '240px',
          background: 'rgba(7,8,15,0.88)',
          border:     '0.5px solid rgba(255,255,255,0.08)',
          padding:    '24px',
        }}
      >
        <p className="text-xs tracking-[0.5em] uppercase mb-6" style={{ color: 'rgba(255,255,255,0.3)' }}>
          Your Arena
        </p>

        <div className="flex flex-col gap-4 mb-6">
          {[
            { label: 'Total shares',    value: userShares.length.toString(), colour: undefined           },
            { label: 'P1 shares',       value: p1Count.toString(),           colour: COLOURS.p1.accent   },
            { label: 'P2 shares',       value: p2Count.toString(),           colour: COLOURS.p2.accent   },
            { label: 'Total invested',  value: `$${totalInvested.toFixed(2)}`, colour: undefined         },
            { label: 'Current value',   value: `$${currentValue.toFixed(2)}`,  colour: undefined         },
          ].map(({ label, value, colour: c }) => (
            <div key={label} className="flex justify-between">
              <span className="text-xs" style={{ color: 'rgba(255,255,255,0.3)' }}>{label}</span>
              <span className="text-xs tabular-nums" style={{ color: c ?? 'rgba(255,255,255,0.8)' }}>{value}</span>
            </div>
          ))}
        </div>

        {/* P&L */}
        <div style={{ borderTop: '0.5px solid rgba(255,255,255,0.08)', paddingTop: '16px', marginBottom: '20px' }}>
          <div className="flex justify-between items-baseline">
            <span className="text-xs" style={{ color: 'rgba(255,255,255,0.3)' }}>Unrealised P/L</span>
            <span
              className="text-sm tabular-nums font-medium"
              style={{ color: pnlPositive ? '#4CAF50' : '#FF5252' }}
            >
              {pnlPositive ? '+' : ''}${pnl.toFixed(2)}
              <span className="text-xs ml-1">({pnlPositive ? '+' : ''}{pnlPct}%)</span>
            </span>
          </div>
        </div>

        <button
          data-cursor-hover
          className="w-full py-3 text-xs tracking-[0.4em] uppercase"
          style={{ color: 'rgba(255,255,255,0.4)', border: '0.5px solid rgba(255,255,255,0.1)' }}
          onClick={() => router.push('/app/marketplace')}
        >
          Buy More →
        </button>
      </div>

      {/* Right — share list */}
      <div
        className="absolute right-6 top-1/2 -translate-y-1/2 pointer-events-auto overflow-hidden"
        style={{
          width:      '300px',
          maxHeight:  'calc(100vh - 128px)',
          background: 'rgba(7,8,15,0.88)',
          border:     '0.5px solid rgba(255,255,255,0.08)',
        }}
      >
        <div style={{ padding: '20px 24px', borderBottom: '0.5px solid rgba(255,255,255,0.06)' }}>
          <p className="text-xs tracking-[0.5em] uppercase" style={{ color: 'rgba(255,255,255,0.3)' }}>
            Your Shares
          </p>
        </div>

        <div className="overflow-y-auto" style={{ maxHeight: 'calc(100vh - 128px)' }}>
          {/* Table header */}
          <div
            className="grid text-xs px-6 py-3"
            style={{
              gridTemplateColumns: '60px 50px 80px 80px',
              color:               'rgba(255,255,255,0.2)',
              borderBottom:        '0.5px solid rgba(255,255,255,0.05)',
            }}
          >
            <span>Share</span>
            <span>Side</span>
            <span className="text-right">Bought</span>
            <span className="text-right">P/L</span>
          </div>

          {userShares.map((us) => {
            const liveShare      = shares.get(us.shareId)
            const currentPrice   = liveShare?.price ?? us.currentPrice
            const sharePnl       = currentPrice - us.purchasePrice
            const sharePnlPos    = sharePnl >= 0
            const sideColour     = us.side === 'p1' ? COLOURS.p1.accent : COLOURS.p2.accent

            return (
              <button
                key={us.shareId}
                data-cursor-hover
                className="w-full grid text-xs px-6 py-3 transition-colors text-left"
                style={{
                  gridTemplateColumns: '60px 50px 80px 80px',
                  borderBottom:        '0.5px solid rgba(255,255,255,0.04)',
                }}
                onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(255,255,255,0.03)' }}
                onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent' }}
                onClick={() => router.push(`/app/share/${us.shareId}`)}
              >
                <span style={{ color: 'rgba(255,255,255,0.7)' }}>#{us.shareId}</span>
                <span style={{ color: sideColour }}>{us.side.toUpperCase()}</span>
                <span className="text-right tabular-nums" style={{ color: 'rgba(255,255,255,0.5)' }}>
                  ${us.purchasePrice.toFixed(0)}
                </span>
                <span className="text-right tabular-nums" style={{ color: sharePnlPos ? '#4CAF50' : '#FF5252' }}>
                  {sharePnlPos ? '+' : ''}${sharePnl.toFixed(2)}
                </span>
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
