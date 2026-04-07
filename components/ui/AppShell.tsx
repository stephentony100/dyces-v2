'use client'
import { usePathname } from 'next/navigation'
import { Nav } from './Nav'
import { LiveFeed } from './LiveFeed'

interface Props {
  children: React.ReactNode
}

export function AppShell({ children }: Props) {
  const pathname = usePathname()
  const showLiveFeed = pathname !== '/app/settlement'

  return (
    <div className="pointer-events-none">
      <Nav />
      {children}
      {showLiveFeed && <LiveFeed />}
    </div>
  )
}
