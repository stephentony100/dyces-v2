'use client'
import { useRef, useMemo, useEffect } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useGameStore } from '@/store/gameStore'
import { SCENE_CONFIG } from '@/lib/constants'

export function Particles() {
  const meshRef = useRef<THREE.InstancedMesh>(null)
  const count   = SCENE_CONFIG.particleCount

  // Positions and velocities — computed once
  const { positions, velocities } = useMemo(() => {
    const positions  = new Float32Array(count * 3)
    const velocities = new Float32Array(count * 3)

    for (let i = 0; i < count; i++) {
      const i3 = i * 3
      positions[i3]     = (Math.random() - 0.5) * 20
      positions[i3 + 1] = Math.random() * 4 + 0.5
      positions[i3 + 2] = (Math.random() - 0.5) * 10

      velocities[i3]     = (Math.random() - 0.5) * 0.02
      velocities[i3 + 1] = (Math.random() - 0.5) * 0.005
      velocities[i3 + 2] = (Math.random() - 0.5) * 0.01
    }

    return { positions, velocities }
  }, [count])

  // Reusable matrix — avoids allocation in the hot loop
  const matrix = useMemo(() => new THREE.Matrix4(), [])

  // Set instance colours once — they are index-based and never change
  useEffect(() => {
    const mesh = meshRef.current
    if (!mesh) return
    const c = new THREE.Color()
    for (let i = 0; i < count; i++) {
      c.set(i < count / 2 ? '#B8B8FF' : '#FFEEDD')
      mesh.setColorAt(i, c)
    }
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
  }, [count])

  useFrame((_, delta) => {
    const mesh = meshRef.current
    if (!mesh) return

    const { p1Vault, p2Vault } = useGameStore.getState()
    const total = p1Vault + p2Vault || 1
    const drift = (p2Vault / total - 0.5) * delta * 0.5

    for (let i = 0; i < count; i++) {
      const i3 = i * 3

      positions[i3]     += velocities[i3] + drift
      positions[i3 + 1] += velocities[i3 + 1]
      positions[i3 + 2] += velocities[i3 + 2]

      // Wrap bounds
      if (positions[i3]     >  12)  positions[i3]     = -12
      if (positions[i3]     < -12)  positions[i3]     =  12
      if (positions[i3 + 1] >  5)   positions[i3 + 1] = 0.3
      if (positions[i3 + 1] <  0.3) positions[i3 + 1] = 5

      matrix.setPosition(positions[i3], positions[i3 + 1], positions[i3 + 2])
      mesh.setMatrixAt(i, matrix)
    }

    mesh.instanceMatrix.needsUpdate = true
    // instanceColor is static — no update needed each frame
  })

  return (
    <instancedMesh
      ref={meshRef}
      args={[undefined, undefined, count]}
    >
      {/* 3-segment sphere is cheaper than 4 — barely visible at this scale */}
      <sphereGeometry args={[0.025, 3, 3]} />
      {/*
        meshBasicMaterial skips all lighting calculations (no normals, no PBR).
        Particles appear bright because of bloom; emissive on standard material
        was redundant cost.
      */}
      <meshBasicMaterial vertexColors transparent opacity={0.75} />
    </instancedMesh>
  )
}
