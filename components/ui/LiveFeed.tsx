'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useGameStore } from '@/store/gameStore'
import { COLOURS } from '@/lib/constants'

function timeAgo(timestamp: number): string {
  const diff = Date.now() - timestamp
  if (diff < 60000)   return `${Math.floor(diff / 1000)}s ago`
  if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`
  return `${Math.floor(diff / 3600000)}h ago`
}

export function LiveFeed() {
  const trades = useGameStore((s) => s.recentTrades)
  const router = useRouter()
  const [, forceUpdate] = useState(0)

  // Keep "time ago" fresh every 10s
  useEffect(() => {
    const interval = setInterval(() => forceUpdate((n) => n + 1), 10000)
    return () => clearInterval(interval)
  }, [])

  const visible = trades.slice(0, 5)

  return (
    <div
      className="fixed bottom-0 left-0 right-0 z-20 glass flex items-center px-page pointer-events-auto"
      style={{
        height: '56px',
        borderTop: '0.5px solid rgba(248,247,255,0.08)',
      }}
    >
      {/* Label */}
      <span
        className="text-label-sm uppercase shrink-0 mr-8"
        style={{ color: 'rgba(248,247,255,0.2)' }}
      >
        Live Trades
      </span>

      {/* Separator */}
      <div style={{ width: '0.5px', height: '18px', background: 'rgba(248,247,255,0.1)', marginRight: '24px', flexShrink: 0 }} />

      {/* Trades */}
      <div className="flex items-center gap-6 overflow-hidden flex-1">
        {visible.length === 0 ? (
          <span className="text-label-sm" style={{ color: 'rgba(248,247,255,0.15)' }}>
            Waiting for trades...
          </span>
        ) : (
          visible.map((trade) => {
            const colour = trade.side === 'p1' ? COLOURS.p1.DEFAULT : COLOURS.p2.DEFAULT
            return (
              <button
                key={trade.txSignature}
                data-cursor-hover
                className="flex items-center gap-2 shrink-0 transition-opacity hover:opacity-80"
                onClick={() => router.push(`/app/share/${trade.shareId}`)}
              >
                {/* Side pip */}
                <span
                  className="rounded-full shrink-0"
                  style={{ width: '7px', height: '7px', background: colour, boxShadow: `0 0 5px ${colour}` }}
                />
                <span className="text-label-sm tabular" style={{ color: 'rgba(248,247,255,0.45)' }}>
                  #{trade.shareId}
                </span>
                <span className="text-label-md tabular font-medium" style={{ color: 'rgba(248,247,255,0.85)' }}>
                  ${trade.price.toFixed(2)}
                </span>
                <span className="text-label-sm" style={{ color: 'rgba(248,247,255,0.2)' }}>
                  {timeAgo(trade.timestamp)}
                </span>
              </button>
            )
          })
        )}
      </div>

      {/* View all */}
      <button
        data-cursor-hover
        className="ml-auto shrink-0 text-label-sm uppercase transition-colors"
        style={{ color: 'rgba(248,247,255,0.2)' }}
        onMouseEnter={(e) => { e.currentTarget.style.color = 'rgba(248,247,255,0.6)' }}
        onMouseLeave={(e) => { e.currentTarget.style.color = 'rgba(248,247,255,0.2)' }}
        onClick={() => router.push('/app/marketplace')}
      >
        View All →
      </button>
    </div>
  )
}
