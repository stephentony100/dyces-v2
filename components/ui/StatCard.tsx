'use client'
import { useRef, useEffect } from 'react'
import { useCountUp } from '@/hooks/useScrollReveal'

interface StatCardProps {
  label: string
  value: number
  prefix?: string
  suffix?: string
  decimals?: number
  colour?: string
  className?: string
  animate?: boolean
}

export function StatCard({
  label,
  value,
  prefix = '',
  suffix = '',
  decimals = 0,
  colour = '#F8F7FF',
  className = '',
  animate = true,
}: StatCardProps) {
  const valueRef = useRef<HTMLSpanElement>(null)

  useCountUp(valueRef as React.RefObject<HTMLElement>, value, {
    prefix,
    suffix,
    decimals,
    duration: 1.8,
  })

  // Live update when value changes (for WebSocket data)
  useEffect(() => {
    if (!animate && valueRef.current) {
      valueRef.current.textContent =
        prefix + value.toFixed(decimals) + suffix
    }
  }, [value, prefix, suffix, decimals, animate])

  return (
    <div className={`flex flex-col ${className}`}>
      <span
        className="text-label-sm uppercase tracking-ultra mb-2"
        style={{ color: 'rgba(248,247,255,0.25)' }}
      >
        {label}
      </span>
      <span
        ref={valueRef}
        className="font-sans tabular text-data-lg"
        style={{ color: colour, letterSpacing: '-0.02em' }}
      >
        {prefix}{decimals > 0 ? value.toFixed(decimals) : Math.round(value)}{suffix}
      </span>
    </div>
  )
}
