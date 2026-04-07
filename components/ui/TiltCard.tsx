'use client'
import { useRef, useCallback, ReactNode } from 'react'

interface TiltCardProps {
  children: ReactNode
  className?: string
  intensity?: number
  scale?: number
}

export function TiltCard({
  children,
  className = '',
  intensity = 6,
  scale = 1.02,
}: TiltCardProps) {
  const ref = useRef<HTMLDivElement>(null)
  const frameRef = useRef<number | undefined>(undefined)
  const targetRotation = useRef({ x: 0, y: 0 })
  const currentRotation = useRef({ x: 0, y: 0 })

  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (!ref.current) return
    const rect = ref.current.getBoundingClientRect()
    const cx = rect.left + rect.width / 2
    const cy = rect.top + rect.height / 2
    const dx = (e.clientX - cx) / (rect.width / 2)
    const dy = (e.clientY - cy) / (rect.height / 2)

    targetRotation.current = {
      x: -dy * intensity,
      y: dx * intensity,
    }
  }, [intensity])

  const handleMouseLeave = useCallback(() => {
    targetRotation.current = { x: 0, y: 0 }
  }, [])

  const startLerp = useCallback(() => {
    if (frameRef.current) cancelAnimationFrame(frameRef.current)

    const lerp = () => {
      if (!ref.current) return

      currentRotation.current.x +=
        (targetRotation.current.x - currentRotation.current.x) * 0.12
      currentRotation.current.y +=
        (targetRotation.current.y - currentRotation.current.y) * 0.12

      const isResting =
        Math.abs(currentRotation.current.x) < 0.01 &&
        Math.abs(currentRotation.current.y) < 0.01 &&
        Math.abs(targetRotation.current.x) < 0.01 &&
        Math.abs(targetRotation.current.y) < 0.01

      ref.current.style.transform = isResting
        ? 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale(1)'
        : `perspective(1000px) rotateX(${currentRotation.current.x}deg) rotateY(${currentRotation.current.y}deg) scale(${scale})`

      if (!isResting) {
        frameRef.current = requestAnimationFrame(lerp)
      }
    }

    frameRef.current = requestAnimationFrame(lerp)
  }, [scale])

  return (
    <div
      ref={ref}
      className={className}
      style={{ willChange: 'transform', transformStyle: 'preserve-3d' }}
      onMouseMove={(e) => { handleMouseMove(e); startLerp() }}
      onMouseLeave={() => { handleMouseLeave(); startLerp() }}
    >
      {children}
    </div>
  )
}
