'use client'
import { useEffect } from 'react'
import { useThree } from '@react-three/fiber'
import * as THREE from 'three'

export function Environment() {
  const { scene } = useThree()

  useEffect(() => {
    scene.background = new THREE.Color('#07080F')
    scene.fog = new THREE.FogExp2('#07080F', 0.018)
  }, [scene])

  return (
    <>
      {/* Ambient — barely anything, let character lights do the work */}
      <ambientLight intensity={0.05} />

      {/* Global key — lavender from upper left */}
      <directionalLight
        position={[-8, 20, 10]}
        intensity={0.5}
        color="#B8B8FF"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-far={80}
        shadow-camera-left={-30}
        shadow-camera-right={30}
        shadow-camera-top={30}
        shadow-camera-bottom={-30}
      />

      {/* P1 arena side — purple wash from the left */}
      <pointLight
        position={[-18, 6, 0]}
        intensity={6}
        color="#9381FF"
        distance={30}
        decay={2}
      />

      {/* P2 arena side — peach wash from the right */}
      <pointLight
        position={[18, 6, 0]}
        intensity={6}
        color="#FFD8BE"
        distance={30}
        decay={2}
      />

      {/* Arena floor uplight — subtle purple glow from ground centre */}
      <pointLight
        position={[0, -2, 0]}
        intensity={3}
        color="#6B5CE7"
        distance={20}
        decay={2}
      />
    </>
  )
}
