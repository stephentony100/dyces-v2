'use client'
import { useRef, useEffect } from 'react'
import { useThree, useFrame } from '@react-three/fiber'
import { usePathname } from 'next/navigation'
import gsap from 'gsap'
import * as THREE from 'three'
import { CAMERA_CONFIG, CAMERA_POSITIONS } from '@/lib/constants'

interface ScrollCameraTarget {
  position?: [number, number, number]
  lookAt?: [number, number, number]
  progress?: number
}

declare global {
  interface Window {
    __scrollCameraTarget?: ScrollCameraTarget
  }
}

export function Camera() {
  const { camera } = useThree()
  const targetRef    = useRef(new THREE.Vector3(0, 0, 0))
  const mouseRef     = useRef({ x: 0, y: 0 })
  const lerpedMouse  = useRef({ x: 0, y: 0 })
  const basePosition = useRef(new THREE.Vector3(0, 12, 20))
  const pathname     = usePathname()

  // Mouse tracking
  useEffect(() => {
    const handleMouse = (e: MouseEvent) => {
      mouseRef.current.x = (e.clientX / window.innerWidth - 0.5) * 2
      mouseRef.current.y = -(e.clientY / window.innerHeight - 0.5) * 2
    }
    window.addEventListener('mousemove', handleMouse)
    return () => window.removeEventListener('mousemove', handleMouse)
  }, [])

  // Route-driven camera transitions (non-landing routes only)
  useEffect(() => {
    // On the landing page scroll drives the camera — skip route transition
    if (pathname === '/') return

    // Clear any leftover scroll target when leaving landing page
    delete window.__scrollCameraTarget

    const config = CAMERA_POSITIONS[pathname] ?? CAMERA_POSITIONS['/']
    basePosition.current.set(...config.position)

    gsap.to(camera.position, {
      x: config.position[0],
      y: config.position[1],
      z: config.position[2],
      duration: CAMERA_CONFIG.transitionDuration,
      ease: 'power3.inOut',
    })

    gsap.to(targetRef.current, {
      x: config.target[0],
      y: config.target[1],
      z: config.target[2],
      duration: CAMERA_CONFIG.transitionDuration,
      ease: 'power3.inOut',
    })
  }, [pathname, camera])

  useFrame(() => {
    const isLanding = pathname === '/'
    const scrollTarget = window.__scrollCameraTarget

    if (isLanding && scrollTarget) {
      // ── Scroll-driven mode ──────────────────────────────────────────────
      if (scrollTarget.position) {
        // Smoothly lerp basePosition toward the scroll target
        basePosition.current.x +=
          (scrollTarget.position[0] - basePosition.current.x) * CAMERA_CONFIG.lerpFactor
        basePosition.current.y +=
          (scrollTarget.position[1] - basePosition.current.y) * CAMERA_CONFIG.lerpFactor
        basePosition.current.z +=
          (scrollTarget.position[2] - basePosition.current.z) * CAMERA_CONFIG.lerpFactor
      }

      if (scrollTarget.lookAt) {
        targetRef.current.x +=
          (scrollTarget.lookAt[0] - targetRef.current.x) * CAMERA_CONFIG.lerpFactor
        targetRef.current.y +=
          (scrollTarget.lookAt[1] - targetRef.current.y) * CAMERA_CONFIG.lerpFactor
        targetRef.current.z +=
          (scrollTarget.lookAt[2] - targetRef.current.z) * CAMERA_CONFIG.lerpFactor
      }

      // Mouse parallax is reduced on scroll (feels right — user is focused on content)
      lerpedMouse.current.x +=
        (mouseRef.current.x - lerpedMouse.current.x) * CAMERA_CONFIG.mouseLerpFactor
      lerpedMouse.current.y +=
        (mouseRef.current.y - lerpedMouse.current.y) * CAMERA_CONFIG.mouseLerpFactor

      camera.position.set(
        basePosition.current.x + lerpedMouse.current.x * CAMERA_CONFIG.parallaxStrength.x * 0.3,
        basePosition.current.y + lerpedMouse.current.y * CAMERA_CONFIG.parallaxStrength.y * 0.3,
        basePosition.current.z
      )
    } else {
      // ── Route-driven mode (all other pages + landing before first scroll) ──
      lerpedMouse.current.x +=
        (mouseRef.current.x - lerpedMouse.current.x) * CAMERA_CONFIG.mouseLerpFactor
      lerpedMouse.current.y +=
        (mouseRef.current.y - lerpedMouse.current.y) * CAMERA_CONFIG.mouseLerpFactor

      camera.position.x =
        basePosition.current.x + lerpedMouse.current.x * CAMERA_CONFIG.parallaxStrength.x
      camera.position.y =
        basePosition.current.y + lerpedMouse.current.y * CAMERA_CONFIG.parallaxStrength.y
    }

    camera.lookAt(targetRef.current)
  })

  return null
}
