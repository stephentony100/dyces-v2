'use client'
import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useRouter } from 'next/navigation'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useLenis } from '@/hooks/useLenis'
import { useGameSocket } from '@/hooks/useGameSocket'
import { useGameStore } from '@/store/gameStore'
import { startMockGameData } from '@/lib/mockData'
import { useSceneStore } from '@/store/sceneStore'
import { SpotlightCard } from '@/components/ui/SpotlightCard'
import { TiltCard } from '@/components/ui/TiltCard'
import { Button } from '@/components/ui/Button'

gsap.registerPlugin(ScrollTrigger)

export default function LandingPage() {
  const router = useRouter()
  useLenis()
  useGameSocket()

  const p1Vault      = useGameStore(s => s.p1Vault)
  const p2Vault      = useGameStore(s => s.p2Vault)
  const p1ShareCount = useGameStore(s => s.p1ShareCount)
  const p2ShareCount = useGameStore(s => s.p2ShareCount)
  const recentTrades = useGameStore(s => s.recentTrades)

  // Portal mount guard — scroll spacers must be in the DOM before
  // ScrollTrigger registers, otherwise it sees 0 scroll height and fires
  // all onEnter callbacks immediately.
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])

  useEffect(() => {
    const cleanup = startMockGameData()
    return cleanup
  }, [])

  const heroRef      = useRef<HTMLDivElement>(null)
  const navRef       = useRef<HTMLElement>(null)
  const heroTagRef   = useRef<HTMLDivElement>(null)
  const heroLine1Ref = useRef<HTMLDivElement>(null)
  const heroLine2Ref = useRef<HTMLDivElement>(null)
  const heroLine3Ref = useRef<HTMLDivElement>(null)
  const heroBodyRef  = useRef<HTMLDivElement>(null)
  const heroCTARef   = useRef<HTMLDivElement>(null)

  // Hero reveal fires on a timer — not scroll-dependent, so no need to gate on mounted
  useEffect(() => {
    const elements = [
      heroTagRef.current, heroLine1Ref.current, heroLine2Ref.current,
      heroLine3Ref.current, heroBodyRef.current, heroCTARef.current,
    ].filter(Boolean)

    gsap.set(elements, { clipPath: 'inset(100% 0 0 0)', opacity: 0, y: 24 })
    gsap.to(elements, {
      clipPath: 'inset(0% 0 0 0)', opacity: 1, y: 0,
      duration: 1.0, ease: 'power3.out', stagger: 0.12, delay: 3.8,
    })
  }, [])

  // ─── All scroll-driven logic ─────────────────────────────────────────────
  // Gated on [mounted] so portal scroll spacers are in the DOM first.
  //
  // Scroll spacer layout (total 800vh):
  //   scroll-sec-1: 0–100vh    hero
  //   scroll-sec-2: 100–200vh  hero fade
  //   scroll-sec-3: 200–400vh  mechanism  (200vh)
  //   scroll-sec-4: 400–600vh  P1 / P2    (200vh)
  //   scroll-sec-5: 600–700vh  features   (100vh)
  //   scroll-sec-6: 700–800vh  CTA        (100vh)
  //
  // Pattern: gsap.fromTo + immediateRender:false + scrub:true
  //   • immediateRender:false — prevents OUT triggers from applying their
  //     "from" state (opacity:1) when first registered at scroll=0
  //   • scrub:true — direct 1:1 scroll mapping, fully reversible both ways
  //   • No CSS transitions on section elements (would double up on scrub lag)
  useEffect(() => {
    if (!mounted) return

    const section3    = document.getElementById('section3')
    const s4p1        = document.getElementById('s4-p1')
    const s4p2        = document.getElementById('s4-p2')
    const featuresSec = document.getElementById('features-section')
    const ctaSec      = document.getElementById('cta-section')
    const s3reveals   = section3?.querySelectorAll<Element>('[data-reveal]')

    // Section 3 reveals start hidden (GSAP controls them)
    if (s3reveals?.length) {
      gsap.set(s3reveals, { clipPath: 'inset(100% 0 0 0)', opacity: 0, y: 24 })
    }

    // Initial hero camera — low + frontal so BDoll reads as hero asset
    window.__scrollCameraTarget = { position: [0, 4, 14], lookAt: [0, 1, 0] }

    const ctx = gsap.context(() => {

      // ── Nav border ────────────────────────────────────────────────────────
      ScrollTrigger.create({
        trigger: '.scroll-sec-2',
        start: 'top 90%',
        onEnter: () => {
          if (navRef.current)
            gsap.to(navRef.current, { borderBottomColor: 'rgba(248,247,255,0.08)', duration: 0.3 })
        },
      })

      // ── Hero overlay fades out ─────────────────────────────────────────────
      ScrollTrigger.create({
        trigger: '.scroll-sec-2',
        start: 'top bottom',
        end: 'top top',
        scrub: true,
        onUpdate: (self) => {
          const p = self.progress
          window.__scrollCameraTarget = {
            position: [0, 4 - p * 2, 14 - p * 2],
            lookAt:   [0, 1 - p, 0],
          }
          if (heroRef.current) {
            heroRef.current.style.opacity   = String(Math.max(0, 1 - p * 1.5))
            heroRef.current.style.transform = `translateY(${-p * 40}px)`
          }
        },
      })

      // ── Camera: mechanism view ─────────────────────────────────────────────
      ScrollTrigger.create({
        trigger: '.scroll-sec-3',
        start: 'top bottom',
        end: 'bottom top',
        scrub: true,
        onUpdate: () => {
          window.__scrollCameraTarget = { position: [0, 2, 12], lookAt: [0, 0, 0] }
        },
      })

      // ── Section 3 IN (scroll ~120→170vh) ──────────────────────────────────
      gsap.fromTo(section3,
        { opacity: 0 },
        { opacity: 1, ease: 'none', immediateRender: false,
          scrollTrigger: { trigger: '.scroll-sec-3', start: 'top 80%', end: 'top 30%', scrub: true } }
      )

      // ── Section 3 content reveals (fires once, mid-section) ───────────────
      if (s3reveals?.length) {
        ScrollTrigger.create({
          trigger: '.scroll-sec-3',
          start: 'top 30%',
          once: true,
          onEnter: () => {
            gsap.to(s3reveals, {
              clipPath: 'inset(0% 0 0 0)', opacity: 1, y: 0,
              duration: 0.9, ease: 'power3.out', stagger: 0.1,
            })
          },
        })
      }

      // ── Section 3 OUT (scroll ~320→370vh) — fully gone before P1 enters ───
      gsap.fromTo(section3,
        { opacity: 1 },
        { opacity: 0, ease: 'none', immediateRender: false,
          scrollTrigger: { trigger: '.scroll-sec-4', start: 'top 80%', end: 'top 30%', scrub: true } }
      )

      // ── P1 IN (scroll ~380→400vh) ─────────────────────────────────────────
      gsap.fromTo(s4p1,
        { opacity: 0 },
        { opacity: 1, ease: 'none', immediateRender: false,
          scrollTrigger: { trigger: '.scroll-sec-4', start: 'top 20%', end: 'top top', scrub: true } }
      )

      // ── Camera: sweeps left toward P1 duck (scroll 400→480vh) ────────────
      ScrollTrigger.create({
        trigger: '.scroll-sec-4',
        start: 'top top',
        end: '40% top',
        scrub: true,
        onUpdate: (self) => {
          const p = self.progress
          window.__scrollCameraTarget = {
            position: [-8 * p, 2, 12 - p * 4],
            lookAt:   [-8 * p, 2, 0],
          }
        },
      })

      // ── Ducks: show only while section 4 is active ────────────────────────
      ScrollTrigger.create({
        trigger: '.scroll-sec-4',
        start: 'top 20%',
        end: 'bottom top',
        onEnter:     () => useSceneStore.getState().setDucksVisible(true),
        onLeave:     () => useSceneStore.getState().setDucksVisible(false),
        onEnterBack: () => useSceneStore.getState().setDucksVisible(true),
        onLeaveBack: () => useSceneStore.getState().setDucksVisible(false),
      })

      // ── P1 OUT (scroll ~460→500vh) — fully gone before P2 enters ──────────
      gsap.fromTo(s4p1,
        { opacity: 1 },
        { opacity: 0, ease: 'none', immediateRender: false,
          scrollTrigger: { trigger: '.scroll-sec-4', start: '30% top', end: '50% top', scrub: true } }
      )

      // ── Camera: sweeps right toward P2 duck (scroll 480→560vh) ───────────
      ScrollTrigger.create({
        trigger: '.scroll-sec-4',
        start: '40% top',
        end: '80% top',
        scrub: true,
        onUpdate: (self) => {
          const p = self.progress
          window.__scrollCameraTarget = {
            position: [-8 + 16 * p, 3, 8],
            lookAt:   [-8 + 16 * p, 2, 0],
          }
        },
      })

      // ── P2 IN (scroll ~510→540vh) ─────────────────────────────────────────
      gsap.fromTo(s4p2,
        { opacity: 0 },
        { opacity: 1, ease: 'none', immediateRender: false,
          scrollTrigger: { trigger: '.scroll-sec-4', start: '55% top', end: '70% top', scrub: true } }
      )

      // ── P2 OUT (scroll ~570→600vh) — fully gone before features enter ──────
      gsap.fromTo(s4p2,
        { opacity: 1 },
        { opacity: 0, ease: 'none', immediateRender: false,
          scrollTrigger: { trigger: '.scroll-sec-4', start: '85% top', end: 'bottom top', scrub: true } }
      )

      // ── Features IN (scroll 600→640vh) ────────────────────────────────────
      gsap.fromTo(featuresSec,
        { opacity: 0, y: 30 },
        { opacity: 1, y: 0, ease: 'none', immediateRender: false,
          scrollTrigger: { trigger: '.scroll-sec-5', start: 'top top', end: '40% top', scrub: true } }
      )

      // ── Features OUT (scroll 680→700vh) — fully gone before CTA enters ────
      gsap.fromTo(featuresSec,
        { opacity: 1, y: 0 },
        { opacity: 0, ease: 'none', immediateRender: false,
          scrollTrigger: { trigger: '.scroll-sec-5', start: '80% top', end: 'bottom top', scrub: true } }
      )

      // ── CTA IN (scroll 680→700vh) ─────────────────────────────────────────
      // Cross-fades with features OUT (both run 680→700) so there's no dead zone.
      // At 700vh CTA is fully visible and stays visible through scroll-sec-6.
      gsap.fromTo(ctaSec,
        { opacity: 0 },
        { opacity: 1, ease: 'none', immediateRender: false,
          scrollTrigger: { trigger: '.scroll-sec-5', start: 'bottom 20%', end: 'bottom top', scrub: true } }
      )

      // ── Camera: pull back for CTA ─────────────────────────────────────────
      ScrollTrigger.create({
        trigger: '.scroll-sec-6',
        start: 'top top',
        end: 'bottom top',
        scrub: true,
        onUpdate: (self) => {
          const p = self.progress
          window.__scrollCameraTarget = {
            position: [0, 2 + p * 2, 8 + p * 4],
            lookAt:   [0, 1, 0],
          }
        },
      })

    })

    return () => ctx.revert()
  }, [mounted])

  return (
    <>
      {/*
        ═══════════════════════════════
        NAV
        ═══════════════════════════════
      */}
      <nav
        ref={navRef}
        className="fixed top-0 left-0 right-0 z-20 px-page
                   flex items-center justify-between
                   pointer-events-auto"
        style={{
          height: '72px',
          borderBottom: '0.5px solid transparent',
          transition: 'border-color 0.4s ease',
        }}
      >
        <img
          src="/assets/logo/dyce-logo-white.png"
          alt="Dyces Fun"
          style={{ height: '28px', width: 'auto' }}
          draggable={false}
        />

        <div className="hidden md:flex items-center gap-10">
          {['How it works', 'Docs', 'Community'].map(link => (
            <button
              key={link}
              data-cursor-hover
              className="text-label-sm tracking-wider uppercase transition-colors duration-200"
              style={{ color: '#ffffff', opacity: 0.7 }}
              onMouseEnter={e => (e.currentTarget.style.opacity = '1')}
              onMouseLeave={e => (e.currentTarget.style.opacity = '0.7')}
            >
              {link}
            </button>
          ))}
        </div>

        <Button variant="primary" size="sm" arrow onClick={() => router.push('/app')}>
          Enter App
        </Button>
      </nav>

      {/*
        ═══════════════════════════════
        HERO — fixed overlay
        ═══════════════════════════════
      */}
      <div
        ref={heroRef}
        className="fixed inset-0 z-10 pointer-events-none"
        style={{ paddingTop: '72px' }}
      >
        <div className="h-full flex flex-col justify-between px-page">

          {/* Headline */}
          <div className="flex-1 flex items-center">
            <div className="max-w-3xl">

              <div
                ref={heroTagRef}
                className="inline-flex items-center gap-2 mb-8 pointer-events-auto"
                style={{
                  padding: '6px 14px',
                  background: 'rgba(147,129,255,0.1)',
                  border: '0.5px solid rgba(147,129,255,0.25)',
                }}
              >
                <span
                  className="w-1.5 h-1.5 rounded-full"
                  style={{
                    background: '#9381FF',
                    boxShadow: '0 0 6px #9381FF',
                    animation: 'pipPulse 2s ease-in-out infinite',
                  }}
                />
                <span className="text-label-sm tracking-wider uppercase" style={{ color: '#B8B8FF' }}>
                  Season 1 — Arena Open
                </span>
              </div>

              <div className="font-display overflow-hidden">
                <div
                  ref={heroLine1Ref}
                  className="font-bold"
                  style={{ fontSize: 'clamp(64px, 8vw, 96px)', letterSpacing: '-0.03em', color: '#F8F7FF', lineHeight: 1.0 }}
                >
                  The
                </div>
                <div
                  ref={heroLine2Ref}
                  className="text-gradient font-bold"
                  style={{ fontSize: 'clamp(64px, 8vw, 96px)', letterSpacing: '-0.03em', lineHeight: 1.0 }}
                >
                  Arena
                </div>
                <div
                  ref={heroLine3Ref}
                  className="font-bold"
                  style={{ fontSize: 'clamp(64px, 8vw, 96px)', letterSpacing: '-0.03em', lineHeight: 1.0, color: 'rgba(248,247,255,0.2)' }}
                >
                  is Open.
                </div>
              </div>

              <div ref={heroBodyRef} className="mt-8 max-w-md" style={{ color: 'rgba(248,247,255,0.5)' }}>
                <p className="text-body-lg leading-relaxed">
                  10,000 shares. Two sides. One resolution.
                  Every trade feeds the vault — 35% locked
                  on-chain. The Crank decides everything.
                </p>
              </div>

              <div ref={heroCTARef} className="mt-10 flex items-center gap-4 pointer-events-auto">
                <Button variant="primary" size="lg" arrow data-duck-react onClick={() => router.push('/app')}>
                  Enter the Game
                </Button>
                <Button
                  variant="ghost" size="lg"
                  onClick={() => {
                    document.querySelector('.scroll-sec-2')?.scrollIntoView({ behavior: 'smooth' })
                  }}
                >
                  How it works
                </Button>
              </div>
            </div>
          </div>

          {/* Stats ticker */}
          <div className="grid grid-cols-4" style={{ borderTop: '0.5px solid rgba(248,247,255,0.06)' }}>
            {[
              { label: 'P1 Vault',      value: p1Vault,                   prefix: '$', colour: '#B8B8FF' },
              { label: 'P2 Vault',      value: p2Vault,                   prefix: '$', colour: '#FFD8BE' },
              { label: 'Shares Traded', value: recentTrades.length * 100, prefix: '',  colour: 'rgba(248,247,255,0.8)' },
              { label: 'Network',       value: 0,                          prefix: '',  colour: 'rgba(248,247,255,0.5)' },
            ].map((stat, i) => (
              <div
                key={stat.label}
                className="px-8 py-5"
                style={{ borderRight: i < 3 ? '0.5px solid rgba(248,247,255,0.06)' : 'none' }}
              >
                <p className="text-label-sm tracking-ultra uppercase mb-2"
                  style={{ color: 'rgba(248,247,255,0.25)' }}>
                  {stat.label}
                </p>
                {stat.label === 'Network' ? (
                  <p className="font-sans tabular text-data-lg" style={{ color: stat.colour }}>Solana</p>
                ) : (
                  <p className="font-sans tabular text-data-lg" style={{ color: stat.colour }}>
                    {stat.prefix}
                    {stat.value.toLocaleString('en-US', {
                      minimumFractionDigits: stat.prefix === '$' ? 2 : 0,
                      maximumFractionDigits: stat.prefix === '$' ? 2 : 0,
                    })}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/*
        ═══════════════════════════════
        FIXED SECTIONS
        All fixed — rendered in ui-layer.
        GSAP controls visibility via IDs.
        ═══════════════════════════════
      */}
      <ScrollSection3 />
      <ScrollSection4
        p1Vault={p1Vault}
        p2Vault={p2Vault}
        p1Shares={p1ShareCount}
        p2Shares={p2ShareCount}
      />
      <FeaturesSection />
      <CTASection onEnter={() => router.push('/app')} />

      {/*
        ═══════════════════════════════
        SCROLL SPACERS
        Portalled to document.body to
        create real scroll height outside
        the fixed ui-layer.
        Only rendered client-side after
        mount so ScrollTrigger registers
        AFTER the spacers are in the DOM.
        ═══════════════════════════════
      */}
      {mounted && createPortal(
        <div style={{ position: 'relative', zIndex: -1, pointerEvents: 'none' }}>
          <div className="scroll-sec-1" style={{ height: '100vh' }} />
          <div className="scroll-sec-2" style={{ height: '100vh' }} />
          <div className="scroll-sec-3" style={{ height: '200vh' }} />
          <div className="scroll-sec-4" style={{ height: '200vh' }} />
          <div className="scroll-sec-5" style={{ height: '100vh' }} />
          <div className="scroll-sec-6" style={{ height: '150vh' }} />
        </div>,
        document.body
      )}
    </>
  )
}

// ═══════════════════════════════════════
// SECTION 3 — Mechanism
// No useEffect — parent controls via id="section3"
// ═══════════════════════════════════════
function ScrollSection3() {
  return (
    <div
      id="section3"
      className="fixed inset-0 flex items-center pointer-events-none"
      style={{ paddingTop: '72px', opacity: 0 }}
    >
      <div className="px-page max-w-3xl">

        <p data-reveal className="text-label-sm tracking-ultra uppercase mb-6"
          style={{ color: 'rgba(248,247,255,0.2)' }}>
          01 — The Mechanism
        </p>

        <h2 data-reveal className="font-display font-bold mb-6"
          style={{ fontSize: 'clamp(36px, 5vw, 56px)', letterSpacing: '-0.02em', lineHeight: 1.05, color: '#F8F7FF' }}>
          10,000 shares exist
          <br />
          <span className="text-gradient">in this arena.</span>
        </h2>

        <p data-reveal className="text-body-lg mb-10 max-w-xl"
          style={{ color: 'rgba(248,247,255,0.45)' }}>
          Each share belongs to a side. Every trade locks 35%
          into the vault on-chain. The pots grow with every
          move made. You pick a side — not just a number.
          A conviction.
        </p>

        <div data-reveal className="grid grid-cols-2 gap-4 pointer-events-auto">
          <SpotlightCard side="p1">
            <div className="p-6">
              <p className="text-label-sm tracking-ultra uppercase mb-3" style={{ color: '#9381FF' }}>
                Every Trade
              </p>
              <p className="text-body-sm" style={{ color: 'rgba(248,247,255,0.55)' }}>
                50% seller · 35% pot · 15% fees.
                Atomic. Unstoppable. On-chain.
                No exceptions. No intermediaries.
              </p>
            </div>
          </SpotlightCard>

          <SpotlightCard side="p2">
            <div className="p-6">
              <p className="text-label-sm tracking-ultra uppercase mb-3" style={{ color: '#FFD8BE' }}>
                Settlement
              </p>
              <p className="text-body-sm" style={{ color: 'rgba(248,247,255,0.55)' }}>
                Winning pot keeps all. Losing pot
                contributes 80%. Divided across
                10,000 shares. The Crank fires once.
              </p>
            </div>
          </SpotlightCard>
        </div>
      </div>
    </div>
  )
}

// ═══════════════════════════════════════
// SECTION 4 — Two sides
// No useEffect — parent controls via id="s4-p1" / id="s4-p2"
// ═══════════════════════════════════════
function ScrollSection4({
  p1Vault, p2Vault, p1Shares, p2Shares,
}: {
  p1Vault: number; p2Vault: number
  p1Shares: number; p2Shares: number
}) {
  return (
    <>
      {/* P1 panel */}
      <div
        id="s4-p1"
        className="fixed top-1/2 -translate-y-1/2 pointer-events-none"
        style={{ left: '64px', maxWidth: '320px', zIndex: 10, opacity: 0 }}
      >
        <p className="text-label-sm tracking-ultra uppercase mb-5" style={{ color: '#9381FF' }}>
          ◈ Pot 1
        </p>
        <h2 className="font-display font-bold mb-4"
          style={{ fontSize: 'clamp(40px, 5vw, 52px)', letterSpacing: '-0.02em', lineHeight: 1.05, color: '#F8F7FF' }}>
          The<br />
          <span className="text-gradient-p1">Underdog.</span>
        </h2>
        <p className="text-body-md mb-8" style={{ color: 'rgba(248,247,255,0.45)' }}>
          Cold. Patient. Calculated. The kind of side
          that wins when nobody thought it could.
        </p>
        <div className="flex flex-col gap-3">
          <div style={{
            padding: '12px 16px', background: 'rgba(147,129,255,0.06)',
            borderLeft: '2px solid #9381FF', display: 'flex', justifyContent: 'space-between',
          }}>
            <span className="text-label-sm tracking-wide uppercase" style={{ color: 'rgba(248,247,255,0.4)' }}>Vault</span>
            <span className="font-sans tabular text-data-sm" style={{ color: '#B8B8FF' }}>
              ${p1Vault.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </span>
          </div>
          <div style={{
            padding: '12px 16px', background: 'rgba(147,129,255,0.03)',
            display: 'flex', justifyContent: 'space-between',
          }}>
            <span className="text-label-sm tracking-wide uppercase" style={{ color: 'rgba(248,247,255,0.4)' }}>Shares</span>
            <span className="font-sans tabular text-data-sm" style={{ color: '#B8B8FF' }}>
              {p1Shares.toLocaleString()}
            </span>
          </div>
        </div>
      </div>

      {/* P2 panel */}
      <div
        id="s4-p2"
        className="fixed top-1/2 -translate-y-1/2 pointer-events-none"
        style={{ right: '64px', maxWidth: '320px', zIndex: 10, opacity: 0, textAlign: 'right' }}
      >
        <p className="text-label-sm tracking-ultra uppercase mb-5" style={{ color: '#FFD8BE' }}>
          Pot 2 ◈
        </p>
        <h2 className="font-display font-bold mb-4"
          style={{ fontSize: 'clamp(40px, 5vw, 52px)', letterSpacing: '-0.02em', lineHeight: 1.05, color: '#F8F7FF' }}>
          The<br />
          <span className="text-gradient-p2">Favourite.</span>
        </h2>
        <p className="text-body-md mb-8" style={{ color: 'rgba(248,247,255,0.45)', textAlign: 'right' }}>
          Warm. Aggressive. Confident. The kind of
          side that was always expected to win.
        </p>
        <div className="flex flex-col gap-3">
          <div style={{
            padding: '12px 16px', background: 'rgba(255,216,190,0.06)',
            borderRight: '2px solid #FFD8BE', display: 'flex', justifyContent: 'space-between',
          }}>
            <span className="font-sans tabular text-data-sm" style={{ color: '#FFEEDD' }}>
              ${p2Vault.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </span>
            <span className="text-label-sm tracking-wide uppercase" style={{ color: 'rgba(248,247,255,0.4)' }}>Vault</span>
          </div>
          <div style={{
            padding: '12px 16px', background: 'rgba(255,216,190,0.03)',
            display: 'flex', justifyContent: 'space-between',
          }}>
            <span className="font-sans tabular text-data-sm" style={{ color: '#FFEEDD' }}>
              {p2Shares.toLocaleString()}
            </span>
            <span className="text-label-sm tracking-wide uppercase" style={{ color: 'rgba(248,247,255,0.4)' }}>Shares</span>
          </div>
        </div>
      </div>
    </>
  )
}

// ═══════════════════════════════════════
// SECTION 5 — Feature highlights
// No useEffect — parent controls via id="features-section"
// ═══════════════════════════════════════
function FeaturesSection() {
  const features = [
    {
      number: '50', suffix: '%',
      label: 'Instant to seller',
      body: 'Every share trade pays the seller immediately, on-chain. No escrow. No delays. Pure atomic execution.',
      side: 'p1' as const,
    },
    {
      number: '35', suffix: '%',
      label: 'Locked in vault',
      body: 'Locked in a PDA-controlled vault on Solana. The on-chain state is always the source of truth.',
      side: 'p2' as const,
    },
    {
      number: '10', suffix: 'k',
      label: 'Shares in the arena',
      body: 'Exactly 10,000 shares minted at Genesis. Each one a claim on the pot. Each one tradeable.',
      side: 'neutral' as const,
    },
    {
      number: '2', suffix: '%',
      label: 'Forever referral',
      body: 'Bring someone in. Earn 2% of everything they ever trade. On-chain. Permanent. No expiry.',
      side: 'neutral' as const,
    },
  ]

  const gradientStyle = (side: 'p1' | 'p2' | 'neutral') =>
    side === 'p1' ? {
      background: 'linear-gradient(135deg, #9381FF, #B8B8FF)',
      WebkitBackgroundClip: 'text' as const,
      WebkitTextFillColor: 'transparent' as const,
      backgroundClip: 'text' as const,
    } : side === 'p2' ? {
      background: 'linear-gradient(135deg, #FFEEDD, #FFD8BE)',
      WebkitBackgroundClip: 'text' as const,
      WebkitTextFillColor: 'transparent' as const,
      backgroundClip: 'text' as const,
    } : { color: 'rgba(248,247,255,0.6)' }

  return (
    <div
      id="features-section"
      className="fixed inset-0 flex items-center px-page pointer-events-none"
      style={{ paddingTop: '72px', paddingBottom: '48px', opacity: 0 }}
    >
      <div className="w-full">
        <p className="text-label-sm tracking-ultra uppercase mb-8" style={{ color: 'rgba(248,247,255,0.2)' }}>
          03 — The Numbers
        </p>
        <div className="grid grid-cols-4 gap-4 pointer-events-auto">
          {features.map((feat) => (
            <TiltCard key={feat.label} intensity={5}>
              <SpotlightCard side={feat.side}>
                <div className="p-8">
                  <div
                    className="font-display font-bold mb-3"
                    style={{ fontSize: '52px', letterSpacing: '-0.03em', lineHeight: 1, ...gradientStyle(feat.side) }}
                  >
                    {feat.number}
                    <span style={{ fontSize: '28px', fontWeight: 400 }}>{feat.suffix}</span>
                  </div>
                  <p className="font-display font-semibold text-heading-md mb-3" style={{ color: '#F8F7FF' }}>
                    {feat.label}
                  </p>
                  <p className="text-body-sm" style={{ color: 'rgba(248,247,255,0.4)' }}>
                    {feat.body}
                  </p>
                </div>
              </SpotlightCard>
            </TiltCard>
          ))}
        </div>
      </div>
    </div>
  )
}

// ═══════════════════════════════════════
// SECTION 6 — CTA
// No useEffect — parent controls via id="cta-section"
// ═══════════════════════════════════════
function CTASection({ onEnter }: { onEnter: () => void }) {
  return (
    <div
      id="cta-section"
      className="fixed inset-0 flex flex-col items-center justify-center pointer-events-none"
      style={{ paddingTop: '72px', opacity: 0 }}
    >
      <div className="text-center px-page">

        <p className="text-label-sm tracking-ultra uppercase mb-8"
          style={{ color: 'rgba(248,247,255,0.15)' }}>
          The Arena is Waiting
        </p>

        <h2 className="font-display font-bold text-gradient mb-6"
          style={{ fontSize: 'clamp(52px, 7vw, 80px)', letterSpacing: '-0.03em', lineHeight: 1.0 }}>
          Enter the Game.
        </h2>

        <p className="text-body-lg mb-12 max-w-md mx-auto"
          style={{ color: 'rgba(248,247,255,0.35)' }}>
          Connect your Solana wallet. Choose your side.
          Back your conviction.
        </p>

        <div className="pointer-events-auto">
          <Button variant="primary" size="lg" arrow data-duck-react onClick={onEnter}>
            Enter the Game
          </Button>
        </div>

      </div>

      {/* Footer */}
      <div
        className="absolute bottom-0 left-0 right-0 px-page py-6
                   flex items-center justify-between pointer-events-auto"
        style={{ borderTop: '0.5px solid rgba(248,247,255,0.05)' }}
      >
        <span className="text-label-sm tracking-ultra uppercase" style={{ color: 'rgba(248,247,255,0.25)' }}>
          Dyces Fun
        </span>
        <div className="flex items-center gap-8">
          {['Built on Solana', 'Docs', 'Twitter', 'Discord'].map(l => (
            <button
              key={l}
              data-cursor-hover
              className="text-label-sm tracking-wide uppercase transition-colors duration-200"
              style={{ color: 'rgba(248,247,255,0.15)' }}
              onMouseEnter={e => (e.currentTarget.style.color = 'rgba(248,247,255,0.5)')}
              onMouseLeave={e => (e.currentTarget.style.color = 'rgba(248,247,255,0.15)')}
            >
              {l}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
