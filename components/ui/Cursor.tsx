'use client'
import { useEffect, useRef, useCallback } from 'react'

// Colour zones: left third = p1 purple, right third = p2 peach, centre = white
const ZONE_COLOURS = {
  p1:     '#9381FF',
  center: 'rgba(248,247,255,0.9)',
  p2:     '#FFD8BE',
}

function colourForX(x: number): string {
  const third = window.innerWidth / 3
  if (x < third)       return ZONE_COLOURS.p1
  if (x > third * 2)   return ZONE_COLOURS.p2
  return ZONE_COLOURS.center
}

export function Cursor() {
  const ringRef = useRef<HTMLDivElement>(null)
  const dotRef  = useRef<HTMLDivElement>(null)

  // Live state tracked in refs — no React re-renders on move
  const mouse     = useRef({ x: -200, y: -200 })
  const ringPos   = useRef({ x: -200, y: -200 })
  const hovering  = useRef(false)
  const colour    = useRef(ZONE_COLOURS.center)
  const rafId     = useRef<number | undefined>(undefined)

  const handleMouseMove = useCallback((e: MouseEvent) => {
    mouse.current.x = e.clientX
    mouse.current.y = e.clientY
    colour.current  = colourForX(e.clientX)
  }, [])

  const handleMouseOver = useCallback((e: MouseEvent) => {
    const t = e.target as HTMLElement
    hovering.current = !!(
      t.closest('button') ||
      t.closest('a')      ||
      t.closest('[data-cursor-hover]')
    )
  }, [])

  useEffect(() => {
    document.body.style.cursor = 'none'

    window.addEventListener('mousemove', handleMouseMove, { passive: true })
    window.addEventListener('mouseover', handleMouseOver, { passive: true })

    const tick = () => {
      const { x: mx, y: my } = mouse.current
      const col = colour.current
      const isHover = hovering.current

      // ── Ring: lerp toward mouse ──────────────────────────────────────────
      // Slower lerp = elegant trailing feel
      const lerpFactor = isHover ? 0.28 : 0.22
      ringPos.current.x += (mx - ringPos.current.x) * lerpFactor
      ringPos.current.y += (my - ringPos.current.y) * lerpFactor

      const ringSize = isHover ? 48 : 32
      const halfRing = ringSize / 2

      if (ringRef.current) {
        const el = ringRef.current
        el.style.transform = `translate(${ringPos.current.x - halfRing}px, ${ringPos.current.y - halfRing}px)`
        el.style.width      = `${ringSize}px`
        el.style.height     = `${ringSize}px`
        el.style.borderColor = col
        // On hover: slight fill so the ring reads as a "button highlight"
        el.style.background  = isHover
          ? col.startsWith('rgba')
            ? col.replace(/[\d.]+\)$/, '0.08)')
            : `${col}14`
          : 'transparent'
        el.style.opacity = isHover ? '0.85' : '0.6'
      }

      // ── Dot: instant position, hidden on hover ──────────────────────────
      if (dotRef.current) {
        const el = dotRef.current
        el.style.transform  = `translate(${mx - 2.5}px, ${my - 2.5}px)`
        el.style.background  = col
        el.style.opacity     = isHover ? '0' : '1'
      }

      rafId.current = requestAnimationFrame(tick)
    }

    rafId.current = requestAnimationFrame(tick)

    return () => {
      window.removeEventListener('mousemove', handleMouseMove)
      window.removeEventListener('mouseover', handleMouseOver)
      if (rafId.current) cancelAnimationFrame(rafId.current)
      document.body.style.cursor = ''
    }
  }, [handleMouseMove, handleMouseOver])

  return (
    <>
      {/*
        Outer ring — trails behind cursor.
        Hollow circle so it reads immediately as a cursor UI element,
        not a glowing particle. No mix-blend-mode so it doesn't merge
        with the 3D background.
      */}
      <div
        ref={ringRef}
        className="fixed top-0 left-0 pointer-events-none"
        style={{
          zIndex:       9999,
          borderRadius: '50%',
          border:       '1px solid',
          willChange:   'transform, width, height',
          transition:   'width 0.2s ease, height 0.2s ease, opacity 0.15s ease',
        }}
      />

      {/*
        Inner dot — sits exactly on the hotspot, instant tracking.
        Disappears on hover so only the ring remains.
      */}
      <div
        ref={dotRef}
        className="fixed top-0 left-0 pointer-events-none"
        style={{
          zIndex:       10000,
          width:        '5px',
          height:       '5px',
          borderRadius: '50%',
          willChange:   'transform, opacity',
          transition:   'opacity 0.15s ease',
        }}
      />
    </>
  )
}
