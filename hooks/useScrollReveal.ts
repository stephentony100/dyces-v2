'use client'
import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

// Reveal a container's children with staggered clip-path animation
export function useRevealOnScroll(
  containerRef: React.RefObject<HTMLElement>,
  options?: {
    stagger?: number
    delay?: number
    selector?: string
    once?: boolean
  }
) {
  const {
    stagger = 0.12,
    delay = 0,
    selector = '[data-reveal]',
    once = true,
  } = options || {}

  useEffect(() => {
    if (!containerRef.current) return
    const elements = containerRef.current.querySelectorAll(selector)
    if (!elements.length) return

    gsap.set(elements, {
      clipPath: 'inset(100% 0 0 0)',
      opacity: 0,
      y: 20,
    })

    const trigger = ScrollTrigger.create({
      trigger: containerRef.current,
      start: 'top 80%',
      once,
      onEnter: () => {
        gsap.to(elements, {
          clipPath: 'inset(0% 0 0 0)',
          opacity: 1,
          y: 0,
          duration: 0.9,
          ease: 'power3.out',
          stagger,
          delay,
        })
      },
    })

    return () => trigger.kill()
  }, [containerRef, stagger, delay, selector, once])
}

// Reveal a single element
export function useRevealElement(
  ref: React.RefObject<HTMLElement>,
  options?: {
    delay?: number
    direction?: 'up' | 'down' | 'left' | 'right'
    once?: boolean
  }
) {
  const { delay = 0, direction = 'up', once = true } = options || {}

  useEffect(() => {
    if (!ref.current) return

    const fromVars: gsap.TweenVars = {
      opacity: 0,
    }

    if (direction === 'up') {
      fromVars.y = 32
      fromVars.clipPath = 'inset(100% 0 0 0)'
    } else if (direction === 'down') {
      fromVars.y = -32
    } else if (direction === 'left') {
      fromVars.x = 40
    } else if (direction === 'right') {
      fromVars.x = -40
    }

    gsap.set(ref.current, fromVars)

    const trigger = ScrollTrigger.create({
      trigger: ref.current,
      start: 'top 82%',
      once,
      onEnter: () => {
        gsap.to(ref.current, {
          opacity: 1,
          y: 0,
          x: 0,
          clipPath: direction === 'up' ? 'inset(0% 0 0 0)' : undefined,
          duration: 0.9,
          ease: 'power3.out',
          delay,
        })
      },
    })

    return () => trigger.kill()
  }, [ref, delay, direction, once])
}

// Count-up animation for numbers
export function useCountUp(
  ref: React.RefObject<HTMLElement>,
  target: number,
  options?: {
    duration?: number
    prefix?: string
    suffix?: string
    decimals?: number
    delay?: number
  }
) {
  const {
    duration = 1.5,
    prefix = '',
    suffix = '',
    decimals = 0,
    delay = 0,
  } = options || {}

  useEffect(() => {
    if (!ref.current) return
    const el = ref.current

    const trigger = ScrollTrigger.create({
      trigger: el,
      start: 'top 85%',
      once: true,
      onEnter: () => {
        const proxy = { val: 0 }
        gsap.to(proxy, {
          val: target,
          duration,
          delay,
          ease: 'power2.out',
          onUpdate: () => {
            el.textContent = prefix + proxy.val.toFixed(decimals) + suffix
          },
        })
      },
    })

    return () => trigger.kill()
  }, [ref, target, duration, prefix, suffix, decimals, delay])
}
