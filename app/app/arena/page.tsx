'use client'
import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useGameStore } from '@/store/gameStore'
import { useSceneStore } from '@/store/sceneStore'
import { PotPanel } from '@/components/ui/PotPanel'
import { Button } from '@/components/ui/Button'
import { COLOURS } from '@/lib/constants'
import { startMockGameData } from '@/lib/mockData'

export default function ArenaPage() {
  const router          = useRouter()
  const gameActive      = useGameStore((s) => s.gameActive)
  const settlementFired = useGameStore((s) => s.settlementFired)
  const winningSide     = useGameStore((s) => s.winningSide)
  const p1Vault         = useGameStore((s) => s.p1Vault)
  const p2Vault         = useGameStore((s) => s.p2Vault)
  const setDuckState    = useSceneStore((s) => s.setDuckState)

  // Mock data for development
  useEffect(() => {
    const cleanup = startMockGameData()
    return cleanup
  }, [])

  // Ducks idle while watching the arena
  useEffect(() => {
    setDuckState('p1', 'idle')
    setDuckState('p2', 'idle')
  }, [setDuckState])

  const totalVault = p1Vault + p2Vault
  const p1Pct = totalVault > 0 ? ((p1Vault / totalVault) * 100).toFixed(1) : '50.0'
  const p2Pct = totalVault > 0 ? ((p2Vault / totalVault) * 100).toFixed(1) : '50.0'

  return (
    <div
      className="fixed pointer-events-none"
      style={{ top: '72px', right: 0, bottom: '56px', left: 0 }}
    >
      {/* P1 Panel — left */}
      <PotPanel side="p1" position="left" />

      {/* P2 Panel — right */}
      <PotPanel side="p2" position="right" />

      {/* Centre top — game status */}
      <div className="absolute top-4 left-1/2 -translate-x-1/2 flex flex-col items-center">
        {settlementFired ? (
          <Button
            variant={winningSide === 'p1' ? 'p1' : 'p2'}
            size="sm"
            className="pointer-events-auto"
            onClick={() => router.push('/app/settlement')}
          >
            Settlement Complete — View Results →
          </Button>
        ) : (
          <div className="flex items-center gap-2">
            <span
              className="w-1.5 h-1.5 rounded-full animate-pulse"
              style={{ background: '#4CAF50', boxShadow: '0 0 6px #4CAF50' }}
            />
            <span className="text-label-md uppercase" style={{ color: 'rgba(248,247,255,0.3)' }}>
              Arena Active
            </span>
          </div>
        )}
      </div>

      {/* Centre bottom — pot ratio bar + marketplace link */}
      <div
        className="absolute bottom-16 left-1/2 -translate-x-1/2 flex flex-col items-center gap-3"
        style={{ width: '280px' }}
      >
        {/* Percentage labels */}
        <div className="w-full flex justify-between">
          <span className="text-label-sm tabular" style={{ color: COLOURS.p1.DEFAULT }}>
            P1 {p1Pct}%
          </span>
          <span className="text-label-sm tabular" style={{ color: COLOURS.p2.DEFAULT }}>
            {p2Pct}% P2
          </span>
        </div>

        {/* Ratio bar */}
        <div className="w-full h-px relative overflow-hidden" style={{ background: 'rgba(248,247,255,0.08)' }}>
          <div
            className="absolute left-0 top-0 h-full transition-all duration-1000 ease-out"
            style={{
              width:      `${p1Pct}%`,
              background: `linear-gradient(90deg, ${COLOURS.p1.DEFAULT}, ${COLOURS.p1.light})`,
              boxShadow:  `0 0 8px ${COLOURS.p1.DEFAULT}`,
            }}
          />
        </div>

        {/* Marketplace shortcut */}
        <Button
          variant="ghost"
          size="sm"
          className="pointer-events-auto mt-2"
          onClick={() => router.push('/app/marketplace')}
        >
          Browse 10,000 Shares →
        </Button>
      </div>
    </div>
  )
}
