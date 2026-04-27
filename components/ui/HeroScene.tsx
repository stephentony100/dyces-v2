'use client'
import { useEffect, useRef } from 'react'
import * as THREE from 'three'

export function HeroScene({ className }: { className?: string }) {
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    // Scene
    const scene = new THREE.Scene()

    // Camera
    const camera = new THREE.PerspectiveCamera(45, container.clientWidth / container.clientHeight, 0.1, 100)
    camera.position.z = 5

    // Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    renderer.setPixelRatio(window.devicePixelRatio)
    renderer.setSize(container.clientWidth, container.clientHeight)
    renderer.setClearColor(0x000000, 0)
    container.appendChild(renderer.domElement)

    // Geometry + material
    const geometry = new THREE.IcosahedronGeometry(1.4, 6)
    const material = new THREE.MeshStandardMaterial({
      color: '#C4A882',
      roughness: 0.2,
      metalness: 0.8,
      flatShading: false,
    })
    const mesh = new THREE.Mesh(geometry, material)
    mesh.scale.set(0.85, 0.85, 0.85)
    scene.add(mesh)

    // Lighting
    const ambient = new THREE.AmbientLight('#F7F5F0', 0.5)
    scene.add(ambient)

    const directional = new THREE.DirectionalLight('#ffffff', 1.5)
    directional.position.set(5, 5, 5)
    scene.add(directional)

    const point = new THREE.PointLight('#C4A882', 1.2)
    point.position.set(-5, -3, 3)
    scene.add(point)

    // Store original vertex positions for distortion reference
    const positionAttr = geometry.attributes.position
    const originalPositions = Float32Array.from(positionAttr.array)

    // Clock for elapsed time
    const clock = new THREE.Clock()

    // Mouse tracking
    const mouse  = { x: 0, y: 0 }
    const target = { x: 0, y: 0 }

    const onMouseMove = (e: MouseEvent) => {
      mouse.x = (e.clientX / window.innerWidth  - 0.5) * 2
      mouse.y = (e.clientY / window.innerHeight - 0.5) * 2
    }
    window.addEventListener('mousemove', onMouseMove)

    // Animation loop
    let frameId: number
    const animate = () => {
      frameId = requestAnimationFrame(animate)

      target.x += (mouse.x - target.x) * 0.12
      target.y += (mouse.y - target.y) * 0.12

      // Vertex distortion — stronger wave + pull + ripple
      const time = clock.getElapsedTime()

      for (let i = 0; i < positionAttr.count; i++) {
        const ix = i * 3
        const iy = i * 3 + 1
        const iz = i * 3 + 2

        const ox = originalPositions[ix]
        const oy = originalPositions[iy]
        const oz = originalPositions[iz]

        const len = Math.sqrt(ox * ox + oy * oy + oz * oz)
        const nx = ox / len
        const ny = oy / len
        const nz = oz / len

        const wave = Math.sin(time * 1.2 + ox * 3 + oy * 3 + oz * 3) * 0.18
        const pull = (nx * target.x + ny * (-target.y)) * 0.9
        const mouseDist = Math.sqrt(target.x * target.x + target.y * target.y)
        const ripple = Math.sin(time * 2 + len * 4 + mouseDist * 6) * mouseDist * 0.2

        positionAttr.array[ix] = ox + nx * (wave + pull + ripple)
        positionAttr.array[iy] = oy + ny * (wave + pull + ripple)
        positionAttr.array[iz] = oz + nz * (wave + pull + ripple)
      }

      positionAttr.needsUpdate = true
      geometry.computeVertexNormals()

      mesh.rotation.x += 0.002
      mesh.rotation.y += 0.003
      renderer.render(scene, camera)
    }
    animate()

    // Resize observer
    const observer = new ResizeObserver(() => {
      const w = container.clientWidth
      const h = container.clientHeight
      camera.aspect = w / h
      camera.updateProjectionMatrix()
      renderer.setSize(w, h)
    })
    observer.observe(container)

    return () => {
      cancelAnimationFrame(frameId)
      window.removeEventListener('mousemove', onMouseMove)
      observer.disconnect()
      container.removeChild(renderer.domElement)
      renderer.dispose()
      geometry.dispose()
      material.dispose()
    }
  }, [])

  return <div ref={containerRef} className={className} />
}
