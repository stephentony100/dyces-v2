'use client'
import { useRef, useEffect, ReactNode } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

interface RevealTextProps {
  children: ReactNode
  className?: string
  delay?: number
  trigger?: 'scroll' | 'mount'
  as?: React.ElementType
}

export function RevealText({
  children,
  className = '',
  delay = 0,
  trigger = 'scroll',
  as: Tag = 'div',
}: RevealTextProps) {
  const ref = useRef<HTMLElement>(null)

  useEffect(() => {
    if (!ref.current) return

    gsap.set(ref.current, {
      clipPath: 'inset(100% 0 0 0)',
      opacity: 0,
      y: 20,
    })

    const animate = () => {
      gsap.to(ref.current, {
        clipPath: 'inset(0% 0 0 0)',
        opacity: 1,
        y: 0,
        duration: 0.9,
        delay,
        ease: 'power3.out',
      })
    }

    if (trigger === 'mount') {
      animate()
      return
    }

    const st = ScrollTrigger.create({
      trigger: ref.current,
      start: 'top 82%',
      once: true,
      onEnter: animate,
    })
    return () => st.kill()
  }, [delay, trigger])

  return (
    // @ts-expect-error — polymorphic ref assignment
    <Tag ref={ref} className={`overflow-hidden ${className}`}>
      {children}
    </Tag>
  )
}
