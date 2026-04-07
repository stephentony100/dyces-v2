'use client'
import { useEffect, useRef } from 'react'
import { useSceneStore } from '@/store/sceneStore'
import { useGameStore } from '@/store/gameStore'
import { COLOURS } from '@/lib/constants'

export function ShareTooltip() {
  const hoveredId = useSceneStore((s) => s.hoveredShareId)
  const shares    = useGameStore((s) => s.shares)
  const ref       = useRef<HTMLDivElement>(null)

  // Follow cursor
  useEffect(() => {
    const move = (e: MouseEvent) => {
      if (ref.current) {
        ref.current.style.left = `${e.clientX + 16}px`
        ref.current.style.top  = `${e.clientY - 10}px`
      }
    }
    window.addEventListener('mousemove', move)
    return () => window.removeEventListener('mousemove', move)
  }, [])

  if (hoveredId === null) return null

  const share = shares.get(hoveredId)
  const sideColour =
    share?.side === 'p1'
      ? COLOURS.p1.accent
      : share?.side === 'p2'
        ? COLOURS.p2.accent
        : 'rgba(255,255,255,0.4)'

  return (
    <div
      ref={ref}
      className="fixed pointer-events-none z-20 text-xs"
      style={{
        background: 'rgba(7,8,15,0.9)',
        border:     `0.5px solid ${sideColour}`,
        padding:    '8px 12px',
        minWidth:   '140px',
      }}
    >
      <p
        className="tracking-[0.3em] uppercase mb-1"
        style={{ color: sideColour }}
      >
        Share #{hoveredId}
      </p>
      {share ? (
        <>
          <p style={{ color: 'rgba(255,255,255,0.6)' }}>
            Side: {share.side?.toUpperCase() ?? 'Unowned'}
          </p>
          <p style={{ color: 'rgba(255,255,255,0.6)' }}>
            Price: ${share.price?.toFixed(2) ?? '—'}
          </p>
        </>
      ) : (
        <p style={{ color: 'rgba(255,255,255,0.3)' }}>Unclaimed</p>
      )}
    </div>
  )
}
