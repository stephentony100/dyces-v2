'use client'
import { useEffect, useRef } from 'react'
import gsap from 'gsap'

interface Props {
  onComplete: () => void
}

export function PageLoader({ onComplete }: Props) {
  const overlayRef = useRef<HTMLDivElement>(null)
  const textRef    = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const tl = gsap.timeline()

    // 1 — "Cove" fades + scales in
    tl.fromTo(textRef.current,
      { opacity: 0, scale: 0.8 },
      { opacity: 1, scale: 1, duration: 0.8, ease: 'power3.out' }
    )
    // 2 — brief pause
    tl.to({}, { duration: 0.4 })
    // 3 — "Cove" fades out
    tl.to(textRef.current,
      { opacity: 0, duration: 0.4, ease: 'power2.in' }
    )
    // 4 — overlay slides up off screen
    tl.to(overlayRef.current,
      { yPercent: -100, duration: 0.8, ease: 'power3.inOut' },
      '-=0.1'
    )
    // 5 — signal parent
    tl.call(() => onComplete())

    return () => { tl.kill() }
  }, [onComplete])

  return (
    <div
      ref={overlayRef}
      className="fixed inset-0 bg-cove-black z-[100] flex items-center justify-center"
    >
      <span ref={textRef} className="font-heading text-4xl text-cove-cream">
        Cove
      </span>
    </div>
  )
}
