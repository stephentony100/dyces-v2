'use client'
import { useEffect, useRef } from 'react'
import Link from 'next/link'
import gsap from 'gsap'
import { Nav } from '@/components/ui/Nav'

export default function NotFound() {
  const numberRef  = useRef<HTMLParagraphElement>(null)
  const headingRef = useRef<HTMLHeadingElement>(null)
  const subtextRef = useRef<HTMLParagraphElement>(null)
  const btnRef     = useRef<HTMLAnchorElement>(null)

  useEffect(() => {
    const tl = gsap.timeline()
    tl.fromTo(numberRef.current,
      { opacity: 0, y: 40 },
      { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out' }
    )
    tl.fromTo(headingRef.current,
      { opacity: 0, y: 20 },
      { opacity: 1, y: 0, duration: 0.6, ease: 'power2.out' },
      '-=0.4'
    )
    tl.fromTo(subtextRef.current,
      { opacity: 0, y: 20 },
      { opacity: 1, y: 0, duration: 0.6, ease: 'power2.out' },
      '-=0.3'
    )
    tl.fromTo(btnRef.current,
      { opacity: 0, y: 20 },
      { opacity: 1, y: 0, duration: 0.5, ease: 'power2.out' },
      '-=0.3'
    )
  }, [])

  return (
    <main className="min-h-screen bg-cove-black flex flex-col">
      <Nav />
      <div className="flex-1 flex flex-col items-center justify-center px-8 text-center">
        <p
          ref={numberRef}
          className="font-heading text-[180px] leading-none text-cove-cream/10 select-none"
          style={{ opacity: 0 }}
        >
          404
        </p>

        <h1
          ref={headingRef}
          className="font-heading text-4xl text-cove-cream -mt-8 mb-4"
          style={{ opacity: 0 }}
        >
          Page not found.
        </h1>

        <p
          ref={subtextRef}
          className="font-body text-cove-cream/40 text-base mb-12 max-w-sm"
          style={{ opacity: 0 }}
        >
          Looks like this page doesn&apos;t exist — or it moved somewhere quieter.
        </p>

        <Link
          ref={btnRef}
          href="/"
          className="relative overflow-hidden bg-cove-accent text-cove-black px-8 py-3 text-sm tracking-widest uppercase font-body group"
          style={{ opacity: 0 }}
        >
          <span className="absolute inset-0 bg-[#D4B892] translate-x-[-100%] group-hover:translate-x-0 transition-transform duration-300 ease-out" />
          <span className="relative z-10">Back to Home</span>
        </Link>
      </div>
    </main>
  )
}
