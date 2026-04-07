'use client'
import { use, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useGameStore } from '@/store/gameStore'
import { useWalletStore } from '@/store/walletStore'
import { useSceneStore } from '@/store/sceneStore'
import { COLOURS } from '@/lib/constants'
import { triggerToast } from '@/components/ui/Toast'

export default function ShareDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id }  = use(params)
  const shareId = parseInt(id)
  const router  = useRouter()

  const share        = useGameStore((s) => s.shares.get(shareId))
  const recentTrades = useGameStore((s) => s.recentTrades)
  const userShares   = useWalletStore((s) => s.userShares)
  const setSelected  = useSceneStore((s) => s.setSelectedShare)
  const setDuckState = useSceneStore((s) => s.setDuckState)

  const userOwns    = userShares.some((s) => s.shareId === shareId)
  const shareTrades = recentTrades.filter((t) => t.shareId === shareId).slice(0, 10)

  const colour =
    share?.side === 'p1' ? COLOURS.p1.accent :
    share?.side === 'p2' ? COLOURS.p2.accent :
    'rgba(255,255,255,0.4)'

  const sideLabel =
    share?.side === 'p1' ? 'Pot 1 — The Underdog' :
    share?.side === 'p2' ? 'Pot 2 — The Favourite' :
    'Unclaimed'

  // Focus scene on this share
  useEffect(() => {
    setSelected(shareId)
    return () => setSelected(null)
  }, [shareId, setSelected])

  // React duck based on side
  useEffect(() => {
    if (share?.side === 'p1') {
      setDuckState('p1', 'react')
      setTimeout(() => setDuckState('p1', 'idle'), 600)
    } else if (share?.side === 'p2') {
      setDuckState('p2', 'react')
      setTimeout(() => setDuckState('p2', 'idle'), 600)
    }
  }, [share?.side, setDuckState])

  const handleBuy = () => {
    triggerToast({
      type:  'success',
      title: `Share #${shareId} acquired`,
      body:  `$${share?.price?.toFixed(2) ?? '0.00'} USDC`,
      side:  share?.side ?? 'p1',
    })
  }

  return (
    <div
      className="fixed inset-0 flex items-center pointer-events-none"
      style={{ paddingTop: '64px', paddingBottom: '48px' }}
    >
      {/* Back */}
      <button
        data-cursor-hover
        className="absolute top-4 left-8 text-xs tracking-[0.3em] uppercase pointer-events-auto transition-colors"
        style={{ color: 'rgba(255,255,255,0.25)' }}
        onMouseEnter={(e) => { e.currentTarget.style.color = 'rgba(255,255,255,0.7)' }}
        onMouseLeave={(e) => { e.currentTarget.style.color = 'rgba(255,255,255,0.25)' }}
        onClick={() => router.back()}
      >
        ← Back
      </button>

      {/* Detail panel */}
      <div
        className="absolute right-8 top-1/2 -translate-y-1/2 pointer-events-auto"
        style={{ width: '300px', background: 'rgba(7,8,15,0.92)', border: `0.5px solid ${colour}30` }}
      >
        {/* Header */}
        <div style={{ padding: '20px 24px', borderBottom: '0.5px solid rgba(255,255,255,0.06)' }}>
          <div className="flex items-center gap-3 mb-1">
            <span
              className="w-2 h-2 rounded-full"
              style={{ background: colour, boxShadow: `0 0 6px ${colour}` }}
            />
            <h1 className="text-lg font-light" style={{ color: 'rgba(255,255,255,0.9)' }}>
              Share #{shareId}
            </h1>
          </div>
          <p className="text-xs ml-5" style={{ color: 'rgba(255,255,255,0.3)' }}>{sideLabel}</p>
        </div>

        {/* Stats */}
        <div style={{ padding: '20px 24px' }}>
          {[
            { label: 'Current price',     value: `$${share?.price?.toFixed(2) ?? '—'}`, large: true  },
            { label: 'Times traded',      value: shareTrades.length.toString(),           large: false },
            {
              label: 'Current owner',
              value: share?.owner
                ? `${share.owner.slice(0, 4)}...${share.owner.slice(-4)}`
                : '—',
              large: false,
            },
            { label: 'In your portfolio', value: userOwns ? 'Yes ✓' : 'No', large: false },
          ].map(({ label, value, large }) => (
            <div key={label} className="flex justify-between items-baseline mb-4">
              <span className="text-xs" style={{ color: 'rgba(255,255,255,0.3)' }}>{label}</span>
              <span
                className="tabular-nums"
                style={{
                  fontSize:   large ? '18px' : '12px',
                  fontWeight: large ? '300'  : '400',
                  color:      large ? colour : 'rgba(255,255,255,0.8)',
                }}
              >
                {value}
              </span>
            </div>
          ))}
        </div>

        {/* Actions */}
        <div style={{ padding: '0 24px 20px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {userOwns ? (
            <button
              data-cursor-hover
              className="w-full py-3 text-xs tracking-[0.4em] uppercase transition-all"
              style={{
                color:      share?.side === 'p1' ? COLOURS.p2.accent : COLOURS.p1.accent,
                border:     '0.5px solid rgba(255,255,255,0.15)',
                background: 'transparent',
              }}
              onClick={() =>
                triggerToast({
                  type:  'info',
                  title: 'Swap initiated',
                  body:  '15% liquidity fee applies',
                  side:  share?.side === 'p1' ? 'p2' : 'p1',
                })
              }
            >
              Swap to {share?.side === 'p1' ? 'P2' : 'P1'} (15% fee)
            </button>
          ) : (
            <button
              data-cursor-hover
              className="w-full py-3 text-xs tracking-[0.4em] uppercase transition-all"
              style={{ color: colour, border: `0.5px solid ${colour}`, background: `${colour}12` }}
              onMouseEnter={(e) => { e.currentTarget.style.background = `${colour}22` }}
              onMouseLeave={(e) => { e.currentTarget.style.background = `${colour}12` }}
              onClick={handleBuy}
            >
              Buy This Share
            </button>
          )}
        </div>

        {/* Trade history */}
        {shareTrades.length > 0 && (
          <div style={{ borderTop: '0.5px solid rgba(255,255,255,0.06)', padding: '16px 24px' }}>
            <p className="text-xs tracking-[0.3em] uppercase mb-3" style={{ color: 'rgba(255,255,255,0.2)' }}>
              Trade History
            </p>
            <div className="flex flex-col gap-2">
              {shareTrades.map((trade) => (
                <div key={trade.txSignature} className="flex justify-between items-center">
                  <span className="text-xs" style={{ color: 'rgba(255,255,255,0.25)' }}>
                    {new Date(trade.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                  <span
                    className="text-xs tabular-nums"
                    style={{ color: trade.side === 'p1' ? COLOURS.p1.accent : COLOURS.p2.accent }}
                  >
                    ${trade.price.toFixed(2)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
