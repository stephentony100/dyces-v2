'use client'
import { useEffect, useState } from 'react'
import { useWalletStore } from '@/store/walletStore'
import { useSceneStore } from '@/store/sceneStore'
import { triggerToast } from '@/components/ui/Toast'
import { COLOURS } from '@/lib/constants'

export default function ReferralPage() {
  const publicKey       = useWalletStore((s) => s.publicKey)
  const referralCode    = useWalletStore((s) => s.referralCode)
  const referralEarnings = useWalletStore((s) => s.referralEarnings)
  const referredUsers   = useWalletStore((s) => s.referredUsers)
  const setDuckState    = useSceneStore((s) => s.setDuckState)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    setDuckState('p1', 'idle')
    setDuckState('p2', 'idle')
  }, [setDuckState])

  const mockReferralLink = publicKey
    ? `dyces.fun/ref/${publicKey.slice(0, 8)}`
    : 'dyces.fun/ref/connect-wallet'

  const handleCopy = () => {
    navigator.clipboard.writeText(`https://${mockReferralLink}`)
    setCopied(true)
    triggerToast({ type: 'success', title: 'Link copied', body: mockReferralLink })
    setTimeout(() => setCopied(false), 2000)
  }

  const handleShare = () => {
    const text = `Join me on Dyces Fun — pick your side in the arena. 10,000 shares. One resolution.\n\nhttps://${mockReferralLink}`
    if (navigator.share) {
      navigator.share({ text, url: `https://${mockReferralLink}` })
    } else {
      window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`, '_blank')
    }
  }

  const mockStats = {
    referred: referredUsers    || 0,
    volume:   referralEarnings ? referralEarnings / 0.02 : 0,
    earnings: referralEarnings || 0,
    pending:  0,
  }

  return (
    <div
      className="fixed inset-0 flex items-center justify-center pointer-events-none"
      style={{ paddingTop: '64px', paddingBottom: '48px' }}
    >
      <div className="pointer-events-auto" style={{ width: '100%', maxWidth: '480px' }}>

        {/* Header */}
        <div className="text-center mb-10">
          <p className="text-xs tracking-[0.5em] uppercase mb-4" style={{ color: 'rgba(255,255,255,0.2)' }}>
            Your Referral Hub
          </p>
          <h1 className="text-4xl font-light mb-3" style={{ color: 'rgba(255,255,255,0.85)' }}>
            Bring Someone In.
          </h1>
          <p className="text-sm leading-relaxed" style={{ color: 'rgba(255,255,255,0.3)' }}>
            Earn 2% of everything they ever trade.
            <br />
            Forever. On-chain.
          </p>
        </div>

        {/* Referral link bar */}
        <div
          className="flex items-center mb-8"
          style={{ border: '0.5px solid rgba(255,255,255,0.12)', background: 'rgba(255,255,255,0.02)' }}
        >
          <span
            className="flex-1 px-4 py-4 text-xs tabular-nums truncate"
            style={{ color: 'rgba(255,255,255,0.5)' }}
          >
            {mockReferralLink}
          </span>
          <button
            data-cursor-hover
            className="px-6 py-4 text-xs tracking-[0.3em] uppercase shrink-0 transition-all"
            style={{
              color:       copied ? '#4CAF50'        : COLOURS.p1.accent,
              borderLeft:  '0.5px solid rgba(255,255,255,0.08)',
              background:  copied ? 'rgba(76,175,80,0.08)' : `${COLOURS.p1.accent}08`,
            }}
            onClick={handleCopy}
          >
            {copied ? 'Copied ✓' : 'Copy'}
          </button>
          <button
            data-cursor-hover
            className="px-6 py-4 text-xs tracking-[0.3em] uppercase shrink-0 transition-all"
            style={{ color: 'rgba(255,255,255,0.4)', borderLeft: '0.5px solid rgba(255,255,255,0.08)' }}
            onMouseEnter={(e) => { e.currentTarget.style.color = 'rgba(255,255,255,0.8)' }}
            onMouseLeave={(e) => { e.currentTarget.style.color = 'rgba(255,255,255,0.4)' }}
            onClick={handleShare}
          >
            Share ↗
          </button>
        </div>

        {/* Stats grid */}
        <div className="grid grid-cols-2 gap-4 mb-8">
          {[
            { label: 'Users referred',        value: mockStats.referred.toString(),        colour: COLOURS.p1.accent          },
            { label: 'Total vol. generated',  value: `$${mockStats.volume.toFixed(2)}`,    colour: 'rgba(255,255,255,0.8)'    },
            { label: 'Your earnings (2%)',     value: `$${mockStats.earnings.toFixed(2)}`,  colour: COLOURS.p2.accent          },
            { label: 'Pending payout',         value: `$${mockStats.pending.toFixed(2)}`,   colour: 'rgba(255,255,255,0.5)'    },
          ].map(({ label, value, colour }) => (
            <div
              key={label}
              style={{
                background: 'rgba(255,255,255,0.02)',
                border:     '0.5px solid rgba(255,255,255,0.06)',
                padding:    '16px 20px',
              }}
            >
              <p className="text-xs mb-2" style={{ color: 'rgba(255,255,255,0.25)' }}>{label}</p>
              <p className="text-xl tabular-nums font-light" style={{ color: colour }}>{value}</p>
            </div>
          ))}
        </div>

        {/* Claim */}
        <div className="flex gap-4">
          <button
            data-cursor-hover
            className="flex-1 py-4 text-xs tracking-[0.4em] uppercase transition-all"
            disabled={mockStats.earnings === 0}
            style={{
              color:      mockStats.earnings > 0 ? COLOURS.p2.accent          : 'rgba(255,255,255,0.2)',
              border:     `0.5px solid ${mockStats.earnings > 0 ? COLOURS.p2.accent : 'rgba(255,255,255,0.08)'}`,
              background: mockStats.earnings > 0 ? `${COLOURS.p2.accent}10`   : 'transparent',
            }}
            onClick={() => {
              if (mockStats.earnings === 0) return
              triggerToast({ type: 'success', title: 'Earnings claimed', body: `$${mockStats.earnings.toFixed(2)} USDC` })
            }}
          >
            {mockStats.earnings > 0 ? 'Claim Earnings' : 'No Earnings Yet'}
          </button>
        </div>

        {/* How it works */}
        <div
          style={{
            marginTop: '32px',
            padding:   '20px',
            background: 'rgba(255,255,255,0.02)',
            border:    '0.5px solid rgba(255,255,255,0.06)',
          }}
        >
          <p className="text-xs tracking-[0.4em] uppercase mb-4" style={{ color: 'rgba(255,255,255,0.2)' }}>
            How It Works
          </p>
          <div className="flex flex-col gap-3">
            {[
              'Share your referral link with anyone.',
              'When they connect and trade, 2% of every transaction goes to you.',
              'Your earnings accumulate on-chain — claim any time.',
              'No limit on referrals. No expiry on earnings.',
            ].map((step, i) => (
              <div key={i} className="flex gap-3">
                <span className="text-xs shrink-0 tabular-nums mt-0.5" style={{ color: 'rgba(255,255,255,0.15)' }}>
                  {i + 1}.
                </span>
                <span className="text-xs leading-relaxed" style={{ color: 'rgba(255,255,255,0.35)' }}>
                  {step}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
