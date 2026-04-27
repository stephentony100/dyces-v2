'use client'
import { useEffect, useState, type RefObject } from 'react'
import Link from 'next/link'

const NAV_LINKS = [
  { href: '#services', label: 'Services' },
  { href: '#work',     label: 'Work'     },
  { href: '#about',    label: 'About'    },
  { href: '#contact',  label: 'Contact'  },
]

export function Nav({ ref }: { ref?: RefObject<HTMLElement | null> }) {
  // const pathname = usePathname()
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 50)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <nav
      ref={ref}
      className={`fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-6 md:px-12 lg:px-16 transition-all duration-500 ${
        scrolled
          ? 'bg-cove-cream/90 backdrop-blur-md border-b border-cove-black/10'
          : 'bg-transparent border-b border-transparent'
      }`}
      style={{ height: '72px', opacity: 0 }}
    >
      {/* Logo */}
      <Link href="/">
        <span className="font-heading text-2xl font-semibold tracking-tight text-cove-black">
          Cove
        </span>
      </Link>

      {/* Centre links */}
      <div className="hidden md:flex items-center gap-8">
        {NAV_LINKS.map(({ href, label }) => (
          <Link
            key={href}
            href={href}
            className="relative group font-body text-label-md uppercase tracking-wider text-cove-black/60 hover:text-cove-black transition-colors duration-300"
          >
            <span>{label}</span>
            <span className="absolute -bottom-0.5 left-0 w-0 h-px bg-cove-black group-hover:w-full transition-all duration-300 ease-out" />
          </Link>
        ))}
      </div>

      {/* CTA */}
      <Link
        href="#contact"
        className="hidden md:inline-flex relative overflow-hidden font-body text-label-md uppercase tracking-wider
                   bg-cove-black text-cove-cream px-6 py-3 group"
      >
        <span className="absolute inset-0 bg-cove-accent translate-x-[-100%] group-hover:translate-x-0 transition-transform duration-300 ease-out" />
        <span className="relative z-10">Start a Project</span>
      </Link>
    </nav>
  )
}
