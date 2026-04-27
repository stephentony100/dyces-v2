'use client'
import { useEffect, useRef } from 'react'
import gsap from 'gsap'

interface DrawerProps {
  project: {
    number: string
    name: string
    tags: string[]
    description: string
    deliverables: string[]
    year: string
  } | null
  onClose: () => void
}

export function ProjectDrawer({ project, onClose }: DrawerProps) {
  const drawerRef  = useRef<HTMLDivElement>(null)
  const overlayRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    gsap.fromTo(drawerRef.current,
      { x: '100%' },
      { x: '0%', duration: 0.6, ease: 'power3.out' }
    )
    gsap.fromTo(overlayRef.current,
      { opacity: 0 },
      { opacity: 1, duration: 0.4 }
    )
  }, [])

  const handleClose = () => {
    gsap.to(drawerRef.current,  { x: '100%', duration: 0.5, ease: 'power3.in' })
    gsap.to(overlayRef.current, { opacity: 0, duration: 0.3, onComplete: onClose })
  }

  if (!project) return null

  return (
    <>
      {/* Overlay */}
      <div
        ref={overlayRef}
        className="fixed inset-0 bg-cove-black/60 z-[90] backdrop-blur-sm"
        onClick={handleClose}
      />

      {/* Drawer panel */}
      <div
        ref={drawerRef}
        className="fixed top-0 right-0 h-full w-full md:w-[45%] bg-cove-cream z-[95] overflow-y-auto flex flex-col"
      >
        {/* Header */}
        <div className="flex justify-between items-center px-10 py-8 border-b border-cove-black/10">
          <span className="text-cove-accent text-sm font-body tracking-widest">{project.number}</span>
          <button
            onClick={handleClose}
            className="text-cove-black/40 hover:text-cove-black transition-colors duration-200"
            aria-label="Close drawer"
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        {/* Content */}
        <div className="px-10 py-12 flex flex-col gap-10 flex-1">

          <h2 className="font-heading text-4xl text-cove-black">{project.name}</h2>

          <div className="flex flex-wrap gap-2">
            {project.tags.map(tag => (
              <span key={tag} className="bg-cove-muted text-cove-black/60 text-xs px-3 py-1 rounded-full font-body">
                {tag}
              </span>
            ))}
          </div>

          <div className="w-full h-64 bg-cove-muted rounded-2xl flex items-center justify-center">
            <span className="text-cove-black/20 font-body text-sm tracking-widest uppercase">Project Visual</span>
          </div>

          <div className="border-l-2 border-cove-accent pl-6">
            <p className="font-body text-cove-black/70 leading-relaxed">{project.description}</p>
          </div>

          <div>
            <p className="font-body text-xs tracking-widest uppercase text-cove-black/40 mb-4">Deliverables</p>
            <ul className="flex flex-col gap-3">
              {project.deliverables.map((item) => (
                <li key={item} className="flex items-center gap-3 font-body text-cove-black/70 text-sm border-b border-cove-black/10 pb-3">
                  <span className="text-cove-accent">—</span>
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <p className="font-body text-xs text-cove-black/30 tracking-widest mt-auto">{project.year}</p>
        </div>
      </div>
    </>
  )
}
