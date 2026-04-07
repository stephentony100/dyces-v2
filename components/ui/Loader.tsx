'use client'
import { useEffect, useRef, useState } from 'react'
import { useProgress } from '@react-three/drei'
import { useSceneStore } from '@/store/sceneStore'
import { COLOURS } from '@/lib/constants'

export function Loader() {
  const containerRef = useRef<HTMLDivElement>(null)
  const pipsRef = useRef<(HTMLDivElement | null)[]>([])
  const { progress } = useProgress()
  const setLoaderComplete = useSceneStore((s) => s.setLoaderComplete)
  const [phase, setPhase] = useState<'loading' | 'exiting' | 'done'>('loading')
  const loadCompleteTime = useRef<number | null>(null)
  const minimumDuration = 1500

  // Start the clock on mount — fallback for when there are no file assets
  // to load (all placeholder geometry), so useProgress never fires 100%.
  useEffect(() => {
    loadCompleteTime.current = Date.now()
  }, [])

  // Also restart the clock if useProgress does reach 100%
  useEffect(() => {
    if (progress >= 100 && loadCompleteTime.current === null) {
      loadCompleteTime.current = Date.now()
    }
  }, [progress])

  // Pip entrance animation on mount
  useEffect(() => {
    const targets = pipsRef.current.filter(Boolean) as HTMLDivElement[]
    if (!targets.length) return
    import('animejs').then(({ animate, stagger }) => {
      animate(targets, {
        scale: [0, 1],
        opacity: [0, 1],
        delay: stagger(120),
        duration: 500,
        ease: 'outElastic(1, 0.5)',
      })
    })
  }, [])

  // Pulse animation on pips — repeating
  useEffect(() => {
    const targets = pipsRef.current.filter(Boolean) as HTMLDivElement[]
    if (!targets.length) return
    import('animejs').then(({ animate, stagger }) => {
      animate(targets, {
        opacity: [1, 0.4, 1],
        delay: stagger(80),
        duration: 1200,
        loop: true,
        ease: 'inOutSine',
      })
    })
  }, [])

  // Check if we can exit — poll every 100ms
  useEffect(() => {
    const interval = setInterval(() => {
      if (loadCompleteTime.current === null) return
      const elapsed = Date.now() - loadCompleteTime.current
      if (elapsed >= minimumDuration && phase === 'loading') {
        setPhase('exiting')
        clearInterval(interval)
      }
    }, 100)
    return () => clearInterval(interval)
  }, [phase])

  // Exit animation
  useEffect(() => {
    if (phase !== 'exiting') return
    const pipTargets = pipsRef.current.filter(Boolean) as HTMLDivElement[]

    import('animejs').then(({ createTimeline, stagger }) => {
      const tl = createTimeline({
        onComplete: () => {
          setPhase('done')
          setLoaderComplete(true)
        },
      })

      // Pips expand
      tl.add(pipTargets, {
        scale: [1, 2],
        opacity: [1, 0],
        delay: stagger(40),
        duration: 400,
        ease: 'inExpo',
      })

      // Container fades
      if (containerRef.current) {
        tl.add(containerRef.current, {
          opacity: [1, 0],
          duration: 600,
          ease: 'inOutQuad',
        }, '-=200')
      }
    })
  }, [phase, setLoaderComplete])

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center"
      style={{
        background: COLOURS.world.void,
        display: phase === 'done' ? 'none' : 'flex',
        pointerEvents: phase === 'done' ? 'none' : 'all',
      }}
    >
      {/* Pip grid — 3x3 */}
      <div className="grid grid-cols-3 gap-4 mb-16">
        {Array.from({ length: 9 }).map((_, i) => (
          <div
            key={i}
            ref={(el) => { pipsRef.current[i] = el }}
            className="rounded-full"
            style={{
              width: '10px',
              height: '10px',
              background: COLOURS.p1.DEFAULT,
              boxShadow: `0 0 8px ${COLOURS.p1.DEFAULT}, 0 0 16px rgba(147,129,255,0.4)`,
              transform: 'scale(0)',
              opacity: 0,
            }}
          />
        ))}
      </div>

      {/* Loading text */}
      <p
        className="tracking-[0.5em] uppercase text-xs"
        style={{ color: 'rgba(255,255,255,0.25)' }}
      >
        Loading the arena
        <LoadingDots />
      </p>

      {/* Progress — minimal, just a number */}
      <p
        className="mt-4 text-xs tabular-nums"
        style={{ color: 'rgba(255,255,255,0.1)' }}
      >
        {Math.round(progress)}%
      </p>
    </div>
  )
}

function LoadingDots() {
  const [dots, setDots] = useState('.')
  useEffect(() => {
    const interval = setInterval(() => {
      setDots((d) => (d.length >= 3 ? '.' : d + '.'))
    }, 500)
    return () => clearInterval(interval)
  }, [])
  return <span className="inline-block w-6 text-left">{dots}</span>
}
