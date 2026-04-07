'use client'
import { useRef, useCallback, ReactNode } from 'react'

interface SpotlightCardProps {
  children: ReactNode
  className?: string
  side?: 'p1' | 'p2' | 'neutral'
  onClick?: () => void
}

export function SpotlightCard({
  children,
  className = '',
  side = 'neutral',
  onClick,
}: SpotlightCardProps) {
  const outerRef = useRef<HTMLDivElement>(null)
  const innerRef = useRef<HTMLDivElement>(null)

  const glowColour = side === 'p1'
    ? 'rgba(147,129,255,0.4)'
    : side === 'p2'
      ? 'rgba(255,216,190,0.35)'
      : 'rgba(248,247,255,0.2)'

  const surfaceColour = side === 'p1'
    ? 'rgba(147,129,255,0.07)'
    : side === 'p2'
      ? 'rgba(255,216,190,0.06)'
      : 'rgba(248,247,255,0.03)'

  const borderColour = side === 'p1'
    ? 'rgba(147,129,255,0.15)'
    : side === 'p2'
      ? 'rgba(255,216,190,0.12)'
      : 'rgba(248,247,255,0.06)'

  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (!outerRef.current || !innerRef.current) return

    const outerRect = outerRef.current.getBoundingClientRect()
    const ox = ((e.clientX - outerRect.left) / outerRect.width) * 100
    const oy = ((e.clientY - outerRect.top) / outerRect.height) * 100

    const innerRect = innerRef.current.getBoundingClientRect()
    const ix = ((e.clientX - innerRect.left) / innerRect.width) * 100
    const iy = ((e.clientY - innerRect.top) / innerRect.height) * 100

    outerRef.current.style.setProperty('--glow-x', `${ox}%`)
    outerRef.current.style.setProperty('--glow-y', `${oy}%`)
    innerRef.current.style.setProperty('--glow-x', `${ix}%`)
    innerRef.current.style.setProperty('--glow-y', `${iy}%`)
  }, [])

  return (
    <div
      ref={outerRef}
      className={`spotlight-card relative rounded-sm p-px overflow-hidden
                  transition-transform duration-150 ${className}`}
      style={{
        background: borderColour,
        willChange: 'transform',
      }}
      onMouseMove={handleMouseMove}
      onClick={onClick}
      data-cursor-hover={onClick ? true : undefined}
    >
      {/* Border spotlight layer */}
      <div
        className="spotlight-border absolute inset-0 pointer-events-none"
        style={{
          background: `radial-gradient(
            600px circle at var(--glow-x, 50%) var(--glow-y, 50%),
            ${glowColour},
            transparent 60%
          )`,
          borderRadius: 'inherit',
        }}
      />

      {/* Inner card */}
      <div
        ref={innerRef}
        className="relative overflow-hidden"
        style={{
          background: 'rgba(7,8,15,0.97)',
          borderRadius: '1px',
        }}
      >
        {/* Surface spotlight layer */}
        <div
          className="spotlight-surface absolute inset-0 pointer-events-none"
          style={{
            background: `radial-gradient(
              400px circle at var(--glow-x, 50%) var(--glow-y, 50%),
              ${surfaceColour},
              transparent 70%
            )`,
          }}
        />

        {/* Content */}
        <div className="relative z-10">
          {children}
        </div>
      </div>
    </div>
  )
}
