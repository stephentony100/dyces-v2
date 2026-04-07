'use client'
import { useEffect } from 'react'
import { usePathname } from 'next/navigation'
import { useSceneStore, SceneMode } from '@/store/sceneStore'

const ROUTE_TO_MODE: Record<string, SceneMode> = {
  '/': 'landing',
  '/app': 'wallet-gate',
  '/app/arena': 'arena',
  '/app/marketplace': 'marketplace',
  '/app/portfolio': 'arena',
  '/app/settlement': 'settlement-pending',
  '/app/referral': 'arena',
}

export function SceneProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const setMode = useSceneStore((s) => s.setMode)
  const setDOF = useSceneStore((s) => s.setDOF)
  const setVignette = useSceneStore((s) => s.setVignette)

  useEffect(() => {
    const mode = ROUTE_TO_MODE[pathname] || 'arena'
    setMode(mode)

    // Wallet gate gets heavy DOF (blurred background effect)
    setDOF(pathname === '/app')

    // Settlement gets heavier vignette
    setVignette(
      pathname === '/app/settlement' ? 0.85 : 0.6
    )
  }, [pathname, setMode, setDOF, setVignette])

  return <>{children}</>
}
