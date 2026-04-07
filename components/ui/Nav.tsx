'use client'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useWallet } from '@solana/wallet-adapter-react'
import { useWalletStore } from '@/store/walletStore'
import { COLOURS } from '@/lib/constants'
import { Button } from './Button'

const NAV_LINKS = [
  { href: '/app/arena',       label: 'Arena'      },
  { href: '/app/marketplace', label: 'Market'     },
  { href: '/app/portfolio',   label: 'Portfolio'  },
  { href: '/app/settlement',  label: 'Settlement' },
  { href: '/app/referral',    label: 'Referral'   },
]

export function Nav() {
  const pathname   = usePathname()
  const router     = useRouter()
  const { disconnect } = useWallet()
  const publicKey  = useWalletStore((s) => s.publicKey)
  const userShares = useWalletStore((s) => s.userShares)

  const p1Count = userShares.filter((s) => s.side === 'p1').length
  const p2Count = userShares.filter((s) => s.side === 'p2').length
  const accentColour =
    p1Count > p2Count
      ? COLOURS.p1.DEFAULT
      : p2Count > p1Count
        ? COLOURS.p2.DEFAULT
        : 'rgba(248,247,255,0.5)'

  const truncateKey = (key: string) => `${key.slice(0, 4)}...${key.slice(-4)}`

  return (
    <nav
      className="fixed top-0 left-0 right-0 z-20 glass
                 flex items-center justify-between px-page
                 pointer-events-auto"
      style={{
        height: '72px',
        borderBottom: '0.5px solid rgba(248,247,255,0.08)',
      }}
    >
      {/* Logo */}
      <Link href="/" data-cursor-hover>
        <img
          src="/assets/logo/dyce-logo-white.png"
          alt="Dyces Fun"
          style={{ height: '28px', width: 'auto', display: 'block' }}
        />
      </Link>

      {/* Centre nav links — hidden on mobile */}
      <div className="hidden md:flex items-center gap-8">
        {NAV_LINKS.map(({ href, label }) => {
          const isActive = pathname === href
          return (
            <Link
              key={href}
              href={href}
              data-cursor-hover
              className="relative text-label-md uppercase transition-colors duration-200"
              style={{ color: isActive ? 'rgba(248,247,255,0.9)' : 'rgba(248,247,255,0.35)' }}
            >
              {label}
              {isActive && (
                <span
                  className="absolute -bottom-[1px] left-0 right-0 h-px"
                  style={{ background: accentColour }}
                />
              )}
            </Link>
          )
        })}
      </div>

      {/* Mobile hamburger placeholder */}
      <div className="flex md:hidden">
        <span className="text-label-sm" style={{ color: 'rgba(248,247,255,0.3)' }}>☰</span>
      </div>

      {/* Wallet */}
      <div className="hidden md:flex items-center gap-3">
        {publicKey ? (
          <>
            <span className="text-label-sm tabular" style={{ color: 'rgba(248,247,255,0.4)' }}>
              {truncateKey(publicKey)}
            </span>
            <Button variant="ghost" size="sm" onClick={() => disconnect()}>
              Disconnect
            </Button>
          </>
        ) : (
          <Button variant="ghost" size="sm" onClick={() => router.push('/app')}>
            Connect Wallet
          </Button>
        )}
      </div>
    </nav>
  )
}
