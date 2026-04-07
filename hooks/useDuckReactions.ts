'use client'
import { useEffect } from 'react'
import { useSceneStore } from '@/store/sceneStore'

export function useDuckReactions() {
  const setDuckState = useSceneStore(s => s.setDuckState)

  useEffect(() => {
    // When user hovers the primary CTA buttons —
    // both ducks perk up (react state)
    const handleCTAHover = () => {
      setDuckState('p1', 'react')
      setDuckState('p2', 'react')
      setTimeout(() => {
        setDuckState('p1', 'idle')
        setDuckState('p2', 'idle')
      }, 800)
    }

    // Attach to all primary CTA buttons
    // We use a delegated event listener on the document
    const handleMouseOver = (e: MouseEvent) => {
      const target = e.target as HTMLElement

      // Primary Enter Game buttons
      if (target.closest('[data-duck-react]')) {
        handleCTAHover()
      }

      // P1 spotlight cards — only P1 reacts
      if (target.closest('[data-duck-p1]')) {
        setDuckState('p1', 'react')
        setTimeout(() => setDuckState('p1', 'idle'), 600)
      }

      // P2 spotlight cards — only P2 reacts
      if (target.closest('[data-duck-p2]')) {
        setDuckState('p2', 'react')
        setTimeout(() => setDuckState('p2', 'idle'), 600)
      }
    }

    document.addEventListener('mouseover', handleMouseOver)
    return () => document.removeEventListener('mouseover', handleMouseOver)
  }, [setDuckState])
}
