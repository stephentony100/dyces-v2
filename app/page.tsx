'use client'
import { useEffect, useRef, useState, Fragment } from 'react'
import Link from 'next/link'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { Nav } from '@/components/ui/Nav'
import { HeroScene } from '@/components/ui/HeroScene'
import { PageLoader } from '@/components/ui/PageLoader'
import { ProjectDrawer } from '@/components/ui/ProjectDrawer'

gsap.registerPlugin(ScrollTrigger)

const projects = [
  {
    number: '01',
    name: 'Forma Studio',
    tags: ['Brand Identity', 'Web Design'],
    description: 'A complete brand overhaul for a Berlin-based architecture studio. We rebuilt their visual identity from the ground up — new logo system, typography, color language, and a website that feels as precise and considered as their architecture.',
    deliverables: ['Logo & Identity System', 'Brand Guidelines', 'Website Design & Development', 'Photography Art Direction'],
    year: '2024',
  },
  {
    number: '02',
    name: 'Lune Finance',
    tags: ['Web Design', 'Digital Strategy'],
    description: 'Landing page and go-to-market strategy for an early-stage fintech startup raising their seed round. The brief was simple — make investors take us seriously. We delivered a site that converted.',
    deliverables: ['Landing Page Design & Dev', 'Messaging & Positioning', 'Pitch Deck Art Direction', 'SEO Foundation'],
    year: '2024',
  },
  {
    number: '03',
    name: 'Ark Creative',
    tags: ['Motion', 'Art Direction'],
    description: 'Motion identity and art direction for a Lagos-based creative collective. From logo animation to a full social template system — everything designed to move and feel alive across every platform.',
    deliverables: ['Logo Animation', 'Social Media Templates', 'Motion Guidelines', 'Art Direction'],
    year: '2023',
  },
]

const MARQUEE_SEGMENT =
  'Brand Identity  ·  Web Design  ·  Digital Strategy  ·  Motion  ·  Copywriting  ·  Art Direction  ·  '

const H1_WORDS = ['We', 'craft', 'brands', 'that', 'people', 'remember.']

export default function HomePage() {
  const [loaded, setLoaded] = useState(false)
  const [activeProject, setActiveProject] = useState<typeof projects[0] | null>(null)

  // ── Hero refs ───────────────────────────────────────────────────────────
  const navRef      = useRef<HTMLElement>(null)
  const labelRef    = useRef<HTMLSpanElement>(null)
  const wordRefs    = useRef<(HTMLSpanElement | null)[]>([])
  const subtextRef  = useRef<HTMLParagraphElement>(null)
  const ctasRef     = useRef<HTMLDivElement>(null)
  const sceneRef    = useRef<HTMLDivElement>(null)
  const marqueeRef  = useRef<HTMLDivElement>(null)

  // ── Scroll refs ─────────────────────────────────────────────────────────
  const servicesSectionRef = useRef<HTMLElement>(null)
  const serviceCardsRef    = useRef<(HTMLDivElement | null)[]>([])
  const workSectionRef     = useRef<HTMLElement>(null)
  const workRowsRef        = useRef<(HTMLDivElement | null)[]>([])
  const aboutSectionRef    = useRef<HTMLElement>(null)
  const aboutLeftRef       = useRef<HTMLDivElement>(null)
  const stat1Ref           = useRef<HTMLParagraphElement>(null)
  const stat2Ref           = useRef<HTMLParagraphElement>(null)
  const stat3Ref           = useRef<HTMLParagraphElement>(null)
  const contactSectionRef  = useRef<HTMLElement>(null)
  const contactHeadingRef  = useRef<HTMLHeadingElement>(null)
  const contactSubtextRef  = useRef<HTMLParagraphElement>(null)
  const contactButtonRef   = useRef<HTMLAnchorElement>(null)

  // ── Hero entrance ───────────────────────────────────────────────────────
  useEffect(() => {
    if (!loaded) return
    const ctx = gsap.context(() => {
      gsap.set(navRef.current,     { opacity: 0 })
      gsap.set(labelRef.current,   { opacity: 0, y: 20 })
      gsap.set(wordRefs.current,   { opacity: 0, y: 60 })
      gsap.set(subtextRef.current, { opacity: 0, y: 20 })
      gsap.set(ctasRef.current,    { opacity: 0, y: 20 })
      gsap.set(sceneRef.current,   { opacity: 0, scale: 0.9 })
      gsap.set(marqueeRef.current, { opacity: 0 })

      const tl = gsap.timeline({ delay: 0 })

      tl.fromTo(navRef.current,
          { opacity: 0, y: -20 },
          { opacity: 1, y: 0, duration: 0.5, ease: 'power2.out' })
        .fromTo(labelRef.current,
          { opacity: 0, y: 20 },
          { opacity: 1, y: 0, duration: 0.6, ease: 'power2.out' }, '-=0.3')
        .fromTo(wordRefs.current,
          { opacity: 0, y: 60 },
          { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out', stagger: 0.08 }, '-=0.3')
        .fromTo(subtextRef.current,
          { opacity: 0, y: 20 },
          { opacity: 0.6, y: 0, duration: 0.6, ease: 'power2.out' }, '-=0.4')
        .fromTo(ctasRef.current,
          { opacity: 0, y: 20 },
          { opacity: 1, y: 0, duration: 0.5, ease: 'power2.out' }, '-=0.3')
        .fromTo(marqueeRef.current,
          { opacity: 0 },
          { opacity: 1, duration: 0.5, ease: 'power2.out' }, '-=0.2')
        .fromTo(sceneRef.current,
          { opacity: 0, scale: 0.9 },
          { opacity: 1, scale: 1, duration: 1.0, ease: 'power2.out' }, '<')
    })
    return () => ctx.revert()
  }, [loaded])

  // ── Scroll reveals ──────────────────────────────────────────────────────
  useEffect(() => {
    if (!loaded) return
    const ctx = gsap.context(() => {
      // Initial states for all scroll-animated elements
      gsap.set(serviceCardsRef.current,  { opacity: 0 })
      gsap.set(workRowsRef.current,      { opacity: 0 })
      gsap.set(aboutLeftRef.current,     { opacity: 0 })
      gsap.set([stat1Ref.current, stat2Ref.current, stat3Ref.current], { opacity: 0 })
      gsap.set(contactHeadingRef.current, { opacity: 0 })
      gsap.set(contactSubtextRef.current, { opacity: 0 })
      gsap.set(contactButtonRef.current,  { opacity: 0 })

      // Services — cards stagger up
      gsap.fromTo(serviceCardsRef.current,
        { opacity: 0, y: 60 },
        {
          opacity: 1, y: 0, duration: 0.7, stagger: 0.15, ease: 'power3.out',
          scrollTrigger: { trigger: servicesSectionRef.current, start: 'top 65%' },
        }
      )

      // Work — each row triggers individually
      workRowsRef.current.forEach((row) => {
        gsap.fromTo(row,
          { opacity: 0, y: 40 },
          {
            opacity: 1, y: 0,
            duration: 0.7,
            ease: 'power2.out',
            scrollTrigger: { trigger: row, start: 'top 65%' },
          }
        )
      })

      // About — left col slides in
      gsap.fromTo(aboutLeftRef.current,
        { opacity: 0, x: -40 },
        {
          opacity: 1, x: 0, duration: 0.7, ease: 'power3.out',
          scrollTrigger: { trigger: aboutSectionRef.current, start: 'top 65%' },
        }
      )

      // About — stat counters
      const stat1Obj = { val: 0 }
      gsap.to(stat1Obj, {
        val: 48, duration: 1.5, ease: 'power2.out',
        scrollTrigger: { trigger: aboutSectionRef.current, start: 'top 65%' },
        onStart:  () => { if (stat1Ref.current) gsap.set(stat1Ref.current, { opacity: 1 }) },
        onUpdate: () => { if (stat1Ref.current) stat1Ref.current.textContent = Math.ceil(stat1Obj.val) + '+' },
      })

      const stat2Obj = { val: 0 }
      gsap.to(stat2Obj, {
        val: 6, duration: 1.5, ease: 'power2.out',
        scrollTrigger: { trigger: aboutSectionRef.current, start: 'top 65%' },
        onStart:  () => { if (stat2Ref.current) gsap.set(stat2Ref.current, { opacity: 1 }) },
        onUpdate: () => { if (stat2Ref.current) stat2Ref.current.textContent = Math.ceil(stat2Obj.val) + '+' },
      })

      const stat3Obj = { val: 0 }
      gsap.to(stat3Obj, {
        val: 3, duration: 1.5, ease: 'power2.out',
        scrollTrigger: { trigger: aboutSectionRef.current, start: 'top 65%' },
        onStart:  () => { if (stat3Ref.current) gsap.set(stat3Ref.current, { opacity: 1 }) },
        onUpdate: () => { if (stat3Ref.current) stat3Ref.current.textContent = String(Math.ceil(stat3Obj.val)) },
      })

      // Contact — heading → subtext → button
      const contactTl = gsap.timeline({
        scrollTrigger: { trigger: contactSectionRef.current, start: 'top 65%' },
      })
      contactTl
        .fromTo(contactHeadingRef.current,
          { opacity: 0, y: 40 },
          { opacity: 1, y: 0, duration: 0.9, ease: 'power3.out' })
        .fromTo(contactSubtextRef.current,
          { opacity: 0, y: 20 },
          { opacity: 1, y: 0, duration: 0.6, ease: 'power2.out' }, '-=0.5')
        .fromTo(contactButtonRef.current,
          { opacity: 0, y: 20 },
          { opacity: 1, y: 0, duration: 0.5, ease: 'power2.out' }, '-=0.5')
    })
    return () => ctx.revert()
  }, [loaded])

  return (
    <main className="min-h-screen bg-cove-cream flex flex-col pointer-events-auto">

      <PageLoader onComplete={() => setLoaded(true)} />

      <Nav ref={navRef} />

      {/* ── Hero ───────────────────────────────────────────────────────────── */}
      <section className="flex-1 grid grid-cols-1 lg:grid-cols-2 gap-8 items-center pt-24 px-6 md:px-12 lg:px-16">

        <div className="flex flex-col justify-center">

          <span
            ref={labelRef}
            className="font-body text-label-md tracking-widest uppercase text-cove-accent block mb-8"
            style={{ fontVariant: 'small-caps', opacity: 0 }}
          >
            Creative Agency
          </span>

          <h1
            className="font-heading font-semibold text-cove-black mb-8"
            style={{ fontSize: 'clamp(48px, 6.5vw, 96px)', letterSpacing: '-0.03em', lineHeight: 1.05 }}
          >
            {H1_WORDS.map((word, i) => (
              <Fragment key={i}>
                <span
                  ref={el => { wordRefs.current[i] = el }}
                  className="inline-block mr-[0.22em]"
                  style={{ opacity: 0 }}
                >
                  {word}
                </span>
                {i === 2 && <br />}
              </Fragment>
            ))}
          </h1>

          <p
            ref={subtextRef}
            className="font-body text-body-lg text-cove-black max-w-lg mb-12"
            style={{ opacity: 0 }}
          >
            Cove is a boutique creative agency building brand identities, digital
            experiences, and strategies for founders who take design seriously.
          </p>

          <div ref={ctasRef} className="flex items-center gap-5 mb-6" style={{ opacity: 0 }}>
            <Link
              href="#contact"
              className="relative overflow-hidden font-body text-label-md tracking-widest uppercase bg-cove-black text-cove-cream px-8 py-4 group"
            >
              <span className="absolute inset-0 bg-cove-accent translate-x-[-100%] group-hover:translate-x-0 transition-transform duration-300 ease-out" />
              <span className="relative z-10">Start a Project</span>
            </Link>
            <Link
              href="#work"
              className="relative overflow-hidden font-body text-label-md tracking-widest uppercase border border-cove-black text-cove-black px-8 py-4 group"
            >
              <span className="absolute inset-0 bg-cove-black translate-x-[-100%] group-hover:translate-x-0 transition-transform duration-300 ease-out" />
              <span className="relative z-10 group-hover:text-cove-cream transition-colors duration-300">See Our Work</span>
            </Link>
          </div>
        </div>

        <div ref={sceneRef} className="hidden lg:block" style={{ opacity: 0 }}>
          <HeroScene className="w-full h-[500px]" />
        </div>

      </section>

      {/* ── Marquee ────────────────────────────────────────────────────────── */}
      <div ref={marqueeRef} className="border-t border-cove-black/10 overflow-hidden py-5" style={{ opacity: 0 }}>
        <div className="flex whitespace-nowrap animate-marquee">
          <span
            className="font-body text-label-md tracking-widest uppercase text-cove-accent shrink-0"
            aria-hidden="true"
          >
            {MARQUEE_SEGMENT.repeat(5)}
          </span>
          <span
            className="font-body text-label-md tracking-widest uppercase text-cove-accent shrink-0"
            aria-hidden="true"
          >
            {MARQUEE_SEGMENT.repeat(5)}
          </span>
        </div>
      </div>

      {/* ── Services ──────────────────────────────────────────────────────── */}
      <section id="services" ref={servicesSectionRef} className="bg-cove-cream pt-16 pb-32 px-6 md:px-12 lg:px-16">

        <span className="uppercase text-xs tracking-widest text-cove-accent font-body mb-4 block">
          What We Do
        </span>

        <h2 className="font-heading text-5xl text-cove-black mb-16">
          Services built for brands that mean business.
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

          <div ref={el => { serviceCardsRef.current[0] = el }} className="bg-cove-muted rounded-2xl p-10 flex flex-col gap-4 hover:bg-[#DDD9D0] transition-all duration-300 group relative border-l-2 border-transparent hover:border-cove-accent">
            <span className="text-sm text-cove-accent font-body tracking-widest mb-2">01</span>
            <h3 className="font-heading text-2xl text-cove-black">Brand Identity</h3>
            <hr className="border-cove-black/10 my-2" />
            <p className="font-body text-cove-black/70 text-base leading-relaxed">
              We build the visual and verbal systems that make your brand instantly recognizable — logo, typography, color, tone.
            </p>
          </div>

          <div ref={el => { serviceCardsRef.current[1] = el }} className="bg-cove-muted rounded-2xl p-10 flex flex-col gap-4 hover:bg-[#DDD9D0] transition-all duration-300 group relative border-l-2 border-transparent hover:border-cove-accent">
            <span className="text-sm text-cove-accent font-body tracking-widest mb-2">02</span>
            <h3 className="font-heading text-2xl text-cove-black">Web Design &amp; Dev</h3>
            <hr className="border-cove-black/10 my-2" />
            <p className="font-body text-cove-black/70 text-base leading-relaxed">
              Fast, beautiful websites and web apps built to convert. From landing pages to full product interfaces.
            </p>
          </div>

          <div ref={el => { serviceCardsRef.current[2] = el }} className="bg-cove-muted rounded-2xl p-10 flex flex-col gap-4 hover:bg-[#DDD9D0] transition-all duration-300 group relative border-l-2 border-transparent hover:border-cove-accent">
            <span className="text-sm text-cove-accent font-body tracking-widest mb-2">03</span>
            <h3 className="font-heading text-2xl text-cove-black">Digital Strategy</h3>
            <hr className="border-cove-black/10 my-2" />
            <p className="font-body text-cove-black/70 text-base leading-relaxed">
              Positioning, messaging, and go-to-market strategy that gives your brand a clear direction and a reason to be remembered.
            </p>
          </div>

          <div ref={el => { serviceCardsRef.current[3] = el }} className="bg-cove-muted rounded-2xl p-10 flex flex-col gap-4 hover:bg-[#DDD9D0] transition-all duration-300 group relative border-l-2 border-transparent hover:border-cove-accent">
            <span className="text-sm text-cove-accent font-body tracking-widest mb-2">04</span>
            <h3 className="font-heading text-2xl text-cove-black">Motion &amp; Art Direction</h3>
            <hr className="border-cove-black/10 my-2" />
            <p className="font-body text-cove-black/70 text-base leading-relaxed">
              Animation, visual storytelling, and creative direction that brings your brand to life across every touchpoint.
            </p>
          </div>

        </div>
      </section>

      {/* ── Work ──────────────────────────────────────────────────────────── */}
      <section id="work" ref={workSectionRef} className="bg-cove-black py-32 px-6 md:px-12 lg:px-16">

        <span className="uppercase text-xs tracking-widest text-cove-accent font-body mb-4 block">
          Selected Work
        </span>

        <h2 className="font-heading text-5xl text-cove-cream mb-16">
          Projects that speak for themselves.
        </h2>

        <div className="flex flex-col">

          {projects.map((project, i) => (
            <div
              key={project.number}
              ref={el => { workRowsRef.current[i] = el }}
              className="group flex flex-col md:flex-row md:items-center gap-8 py-10 border-b border-cove-cream/10 hover:bg-cove-cream/5 transition-colors duration-300 px-4 -mx-4"
            >
              <div className="flex flex-col gap-3 md:w-1/2">
                <span className="text-cove-accent text-sm font-body tracking-widest">{project.number}</span>
                <h3 className="font-heading text-3xl text-cove-cream">{project.name}</h3>
                <div className="flex flex-wrap gap-2">
                  {project.tags.map(tag => (
                    <span key={tag} className="bg-cove-cream/10 text-cove-cream/60 text-xs px-3 py-1 rounded-full font-body">{tag}</span>
                  ))}
                </div>
              </div>
              <div className="flex flex-col gap-4 md:w-1/2">
                <p className="font-body text-cove-cream/60 text-base">{project.description}</p>
                <button
                  onClick={() => setActiveProject(project)}
                  className="text-cove-accent font-body text-sm group-hover:underline flex items-center gap-1 w-fit cursor-pointer"
                >
                  View Project
                  <span className="inline-block transition-transform duration-300 group-hover:translate-x-1">→</span>
                </button>
              </div>
            </div>
          ))}

        </div>
      </section>

      {/* ── About ─────────────────────────────────────────────────────────── */}
      <section id="about" ref={aboutSectionRef} className="bg-cove-cream py-32 px-6 md:px-12 lg:px-16">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-start">

          <div ref={aboutLeftRef}>
            <span className="uppercase text-xs tracking-widest text-cove-accent font-body mb-4 block">
              About
            </span>
            <h2 className="font-heading text-5xl text-cove-black mb-8">
              A small studio doing meaningful work.
            </h2>
            <div className="border-l-2 border-cove-accent pl-6">
              <p className="font-body text-base text-cove-black/70 leading-relaxed">
                Cove is an independent creative studio working with founders, startups, and ambitious brands. We believe great design isn&apos;t decoration — it&apos;s how trust is built and remembered.
              </p>
            </div>
          </div>

          <div className="border-t border-cove-black/10 pt-8">
            <div className="py-8 border-t border-cove-black/10 first:border-t-0 first:pt-0">
              <p ref={stat1Ref} className="font-heading text-6xl text-cove-black">48+</p>
              <p className="font-body text-sm text-cove-black/50 uppercase tracking-widest mt-2">Projects Delivered</p>
            </div>
            <div className="py-8 border-t border-cove-black/10">
              <p ref={stat2Ref} className="font-heading text-6xl text-cove-black">6+</p>
              <p className="font-body text-sm text-cove-black/50 uppercase tracking-widest mt-2">Years of Craft</p>
            </div>
            <div className="py-8 border-t border-cove-black/10">
              <p ref={stat3Ref} className="font-heading text-6xl text-cove-black">3</p>
              <p className="font-body text-sm text-cove-black/50 uppercase tracking-widest mt-2">Continents Served</p>
            </div>
          </div>

        </div>
      </section>

      {/* ── Contact ───────────────────────────────────────────────────────── */}
      <section id="contact" ref={contactSectionRef} className="bg-cove-black py-32 px-6 md:px-12 lg:px-16 text-center">

        <span className="uppercase text-xs tracking-widest text-cove-accent font-body mb-6 block">
          Get In Touch
        </span>

        <h2 ref={contactHeadingRef} className="font-heading text-5xl lg:text-6xl text-cove-cream mb-6 max-w-3xl mx-auto">
          Ready to build something worth remembering?
        </h2>

        <p ref={contactSubtextRef} className="font-body text-cove-cream/50 text-lg mb-12 max-w-xl mx-auto">
          We take on a limited number of projects each quarter. If you have something worth building, let&apos;s talk.
        </p>

        <a
          ref={contactButtonRef}
          href="#contact"
          className="relative overflow-hidden inline-flex bg-cove-accent text-cove-black font-body text-sm tracking-widest uppercase px-10 py-4 group"
        >
          <span className="absolute inset-0 bg-[#D4B892] translate-x-[100%] group-hover:translate-x-0 transition-transform duration-300 ease-out" />
          <span className="relative z-10">Start a Project</span>
        </a>

        <div className="mt-32 pt-8 border-t border-cove-cream/10 flex flex-col md:flex-row md:justify-between items-center gap-4 text-center md:text-left">
          <span className="font-heading text-cove-cream text-lg">Cove</span>
          <span className="font-body text-cove-cream/30 text-xs">© 2025 Cove Studio. All rights reserved.</span>
          <div className="flex gap-6">
            <a href="#" className="font-body text-cove-cream/50 text-xs hover:text-cove-cream transition-colors">X</a>
            <a href="#" className="font-body text-cove-cream/50 text-xs hover:text-cove-cream transition-colors">Instagram</a>
            <a href="#" className="font-body text-cove-cream/50 text-xs hover:text-cove-cream transition-colors">LinkedIn</a>
          </div>
        </div>

      </section>

      {activeProject && (
        <ProjectDrawer
          project={activeProject}
          onClose={() => setActiveProject(null)}
        />
      )}
    </main>
  )
}
