'use client'
import { useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { useGameStore } from '@/store/gameStore'
import { useWalletStore } from '@/store/walletStore'
import { useSceneStore } from '@/store/sceneStore'
import { COLOURS } from '@/lib/constants'
import { SpotlightCard } from '@/components/ui/SpotlightCard'
import { Button } from '@/components/ui/Button'
import { triggerToast } from '@/components/ui/Toast'
import gsap from 'gsap'

export default function SettlementPage() {
  const router          = useRouter()
  const settlementFired = useGameStore((s) => s.settlementFired)
  const settlementData  = useGameStore((s) => s.settlementData)
  const winningSide     = useGameStore((s) => s.winningSide)
  const userShares      = useWalletStore((s) => s.userShares)
  const setDuckState    = useSceneStore((s) => s.setDuckState)
  const setBloom        = useSceneStore((s) => s.setBloom)
  const setVignette     = useSceneStore((s) => s.setVignette)

  const winnerPanelRef  = useRef<HTMLDivElement>(null)
  const flashRef        = useRef<HTMLDivElement>(null)

  const userWinningShares = userShares.filter((s) => s.side === winningSide)
  const userPayout        = settlementData
    ? userWinningShares.length * settlementData.dividendPerShare
    : 0
  const userInvested      = userShares.reduce((sum, s) => sum + s.purchasePrice, 0)
  const userNetPnl        = userPayout - userInvested

  const winnerColour =
    winningSide === 'p1' ? COLOURS.p1.DEFAULT :
    winningSide === 'p2' ? COLOURS.p2.DEFAULT :
    'rgba(248,247,255,0.4)'

  // Cinematic settlement sequence
  useEffect(() => {
    if (!settlementFired || !winningSide) return

    setDuckState(winningSide, 'victory')
    setDuckState(winningSide === 'p1' ? 'p2' : 'p1', 'defeat')
    setBloom(3.0)
    setVignette(0.9)

    if (flashRef.current) {
      const winColour = winningSide === 'p1' ? COLOURS.p1.light : COLOURS.p2.light
      gsap.timeline()
        .set(flashRef.current,   { opacity: 0, display: 'block', background: winColour })
        .to(flashRef.current,    { opacity: 0.4, duration: 0.3, ease: 'power2.in' })
        .to(flashRef.current,    { opacity: 0,   duration: 1.2, ease: 'power2.out', delay: 0.1 })
    }

    if (winnerPanelRef.current) {
      gsap.fromTo(
        winnerPanelRef.current,
        { opacity: 0, y: 30, scale: 0.96 },
        { opacity: 1, y: 0, scale: 1, duration: 0.8, ease: 'power3.out', delay: 0.8 }
      )
    }

    setTimeout(() => {
      setBloom(1.2)
      setVignette(0.85)
    }, 3000)
  }, [settlementFired, winningSide, setDuckState, setBloom, setVignette])

  // Dev: trigger a mock settlement
  const triggerTestSettlement = () => {
    const mockData = {
      winner:           'p1' as const,
      p1VaultFinal:     15000,
      p2VaultFinal:     8000,
      totalPool:        21400,
      dividendPerShare: 2.14,
      timestamp:        Date.now(),
    }
    useGameStore.getState().triggerSettlement(mockData)
    useSceneStore.getState().triggerSettlementSequence('p1')
    triggerToast({ type: 'success', title: 'The Crank has fired', body: 'P1 wins the arena', side: 'p1' })
  }

  return (
    <div
      className="fixed flex items-center justify-center pointer-events-none"
      style={{ top: '72px', right: 0, bottom: '56px', left: 0 }}
    >
      {/* Full-screen flash overlay */}
      <div
        ref={flashRef}
        className="fixed inset-0 pointer-events-none"
        style={{ display: 'none', zIndex: 25, mixBlendMode: 'screen' }}
      />

      {/* ── PRE-SETTLEMENT ─────────────────────────────────────────────────── */}
      {!settlementFired && (
        <div className="text-center">
          <p className="text-label-sm uppercase mb-6" style={{ color: 'rgba(248,247,255,0.15)' }}>
            Awaiting Resolution
          </p>
          <h1
            className="font-display font-bold mb-4"
            style={{ fontSize: '56px', color: 'rgba(248,247,255,0.75)', lineHeight: 1.05, letterSpacing: '-0.02em' }}
          >
            The Crank
            <br />
            <span style={{ color: 'rgba(248,247,255,0.2)' }}>has not fired.</span>
          </h1>
          <p className="text-body-md mb-16 max-w-xs mx-auto leading-relaxed" style={{ color: 'rgba(248,247,255,0.2)' }}>
            The arena is still active. Shares are trading.
            The pots are still growing.
            When the Admin triggers settlement,
            this screen will transform.
          </p>

          <VaultComparison />

          {/* Dev trigger — remove in production */}
          <div className="mt-12 flex flex-col items-center gap-4 pointer-events-auto">
            <Button
              variant="ghost"
              size="sm"
              onClick={triggerTestSettlement}
              style={{ color: 'rgba(248,247,255,0.25)', borderColor: 'rgba(248,247,255,0.08)' }}
            >
              [DEV] Trigger Test Settlement
            </Button>

            <Button
              variant="ghost"
              size="sm"
              onClick={() => router.push('/app/arena')}
            >
              ← Return to Arena
            </Button>
          </div>
        </div>
      )}

      {/* ── POST-SETTLEMENT ─────────────────────────────────────────────────── */}
      {settlementFired && settlementData && (
        <div
          ref={winnerPanelRef}
          className="pointer-events-auto"
          style={{ opacity: 0, width: '100%', maxWidth: '560px' }}
        >
          {/* Winner announcement */}
          <div className="text-center mb-8">
            <p className="text-label-sm uppercase mb-4" style={{ color: 'rgba(248,247,255,0.2)' }}>
              The Crank Has Fired
            </p>
            <h1
              className="font-display font-bold mb-2"
              style={{ fontSize: '64px', color: winnerColour, lineHeight: 1.0, letterSpacing: '-0.03em' }}
            >
              {winningSide === 'p1' ? 'POT 1' : 'POT 2'}
              <br />
              <span style={{ color: 'rgba(248,247,255,0.9)' }}>Wins.</span>
            </h1>
            <p className="text-body-md" style={{ color: 'rgba(248,247,255,0.3)' }}>
              {winningSide === 'p1' ? 'The Underdog prevails.' : 'The Favourite dominates.'}
            </p>
          </div>

          {/* Settlement stats grid */}
          <div className="grid grid-cols-2 gap-3 mb-4">
            {[
              {
                label: 'Winning vault',
                value: `$${(winningSide === 'p1' ? settlementData.p1VaultFinal : settlementData.p2VaultFinal)
                  .toLocaleString('en-US', { minimumFractionDigits: 2 })}`,
                colour: winnerColour,
              },
              {
                label: 'Losing vault (×80%)',
                value: `$${((winningSide === 'p1' ? settlementData.p2VaultFinal : settlementData.p1VaultFinal) * 0.8)
                  .toLocaleString('en-US', { minimumFractionDigits: 2 })}`,
                colour: 'rgba(248,247,255,0.4)',
              },
              {
                label: 'Total pool',
                value: `$${settlementData.totalPool.toLocaleString('en-US', { minimumFractionDigits: 2 })}`,
                colour: 'rgba(248,247,255,0.7)',
              },
              {
                label: 'Dividend per share',
                value: `$${settlementData.dividendPerShare.toFixed(4)}`,
                colour: winnerColour,
              },
            ].map(({ label, value, colour: c }) => (
              <SpotlightCard key={label} side="neutral">
                <div style={{ padding: '16px 20px' }}>
                  <p className="text-label-sm mb-2" style={{ color: 'rgba(248,247,255,0.3)' }}>{label}</p>
                  <p className="text-data-md tabular" style={{ color: c }}>{value}</p>
                </div>
              </SpotlightCard>
            ))}
          </div>

          {/* User result */}
          <div className="mb-5">
            <SpotlightCard side={winningSide ?? 'neutral'}>
              <div style={{ padding: '20px 24px' }}>
                <p className="text-label-sm uppercase mb-4" style={{ color: winnerColour }}>
                  Your Result
                </p>
                <div className="grid grid-cols-3 gap-4">
                  {[
                    { label: 'Winning shares', value: userWinningShares.length.toString(), colour: undefined },
                    { label: 'Your payout',    value: `$${userPayout.toFixed(2)}`,          colour: undefined },
                    {
                      label:  'Net P/L',
                      value:  `${userNetPnl >= 0 ? '+' : ''}$${userNetPnl.toFixed(2)}`,
                      colour: userNetPnl >= 0 ? '#4CAF50' : '#FF5252',
                    },
                  ].map(({ label, value, colour: c }) => (
                    <div key={label}>
                      <p className="text-label-sm mb-1" style={{ color: 'rgba(248,247,255,0.3)' }}>{label}</p>
                      <p className="text-data-sm tabular" style={{ color: c ?? 'rgba(248,247,255,0.9)' }}>{value}</p>
                    </div>
                  ))}
                </div>
              </div>
            </SpotlightCard>
          </div>

          {/* Actions */}
          <div className="flex gap-4">
            <Button
              variant="primary"
              size="md"
              className="flex-1 justify-center"
              onClick={() =>
                triggerToast({
                  type:  'success',
                  title: 'Payout claimed',
                  body:  `$${userPayout.toFixed(2)} USDC`,
                  side:  winningSide ?? 'p1',
                })
              }
            >
              Claim Payout
            </Button>
            <Button
              variant="ghost"
              size="md"
              className="flex-1 justify-center"
              onClick={() =>
                triggerToast({ type: 'info', title: 'Sharing coming soon', body: 'Shareable card in Phase 6' })
              }
            >
              Share Result ↗
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}

// ── Live vault comparison ─────────────────────────────────────────────────────
function VaultComparison() {
  const p1Vault = useGameStore((s) => s.p1Vault)
  const p2Vault = useGameStore((s) => s.p2Vault)
  const total   = p1Vault + p2Vault || 1

  return (
    <div style={{ width: '340px', margin: '0 auto' }}>
      <div className="flex justify-between mb-3">
        <div className="text-left">
          <p className="text-label-sm uppercase mb-1" style={{ color: COLOURS.p1.DEFAULT }}>P1</p>
          <p className="text-data-lg tabular" style={{ color: 'rgba(248,247,255,0.8)' }}>
            ${p1Vault.toLocaleString('en-US', { minimumFractionDigits: 2 })}
          </p>
        </div>
        <div className="text-right">
          <p className="text-label-sm uppercase mb-1" style={{ color: COLOURS.p2.DEFAULT }}>P2</p>
          <p className="text-data-lg tabular" style={{ color: 'rgba(248,247,255,0.8)' }}>
            ${p2Vault.toLocaleString('en-US', { minimumFractionDigits: 2 })}
          </p>
        </div>
      </div>
      <div className="w-full overflow-hidden" style={{ height: '2px', background: 'rgba(248,247,255,0.06)' }}>
        <div
          className="h-full transition-all duration-1000"
          style={{
            width:      `${(p1Vault / total) * 100}%`,
            background: `linear-gradient(90deg, ${COLOURS.p1.DEFAULT}, ${COLOURS.p1.light})`,
          }}
        />
      </div>
    </div>
  )
}
