'use client'
import { useEffect, useRef } from 'react'
import { useGLTF } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useSceneStore } from '@/store/sceneStore'
import { SCENE_CONFIG } from '@/lib/constants'

useGLTF.preload('/assets/models/BDoll-compressed.glb')

export function DiceModel() {
  const groupRef = useRef<THREE.Group>(null)
  const mixerRef = useRef<THREE.AnimationMixer | null>(null)
  const actionRef = useRef<THREE.AnimationAction | null>(null)
  const timeRef = useRef(0)

  const diceState = useSceneStore((s) => s.diceState)
  const { scene, animations } = useGLTF('/assets/models/BDoll-compressed.glb')

  useEffect(() => {
    if (!scene || !animations.length) return

    // Override BDoll materials — lift near-black surfaces to visible
    scene.traverse((child) => {
      if (!(child instanceof THREE.Mesh) || !child.material) return
      const mat = child.material as THREE.MeshStandardMaterial
      const name = mat.name ?? ''

      if (name.includes('jewelries') || name.includes('lambert')) {
        child.material = new THREE.MeshStandardMaterial({
          color: new THREE.Color('#C8923A'),
          roughness: 0.1,
          metalness: 1.0,
          emissive: new THREE.Color('#3A2810'),
          emissiveIntensity: 0.3,
        })
      } else if (name.includes('aiStandardSurface13')) {
        child.material = new THREE.MeshStandardMaterial({
          color: new THREE.Color('#E8E8F0'),
          roughness: 0.3,
          metalness: 0.0,
        })
      } else if (mat.color && mat.color.r < 0.05 && mat.color.g < 0.05 && mat.color.b < 0.05) {
        // Near-black catch-all — lift to visible dark
        child.material = new THREE.MeshStandardMaterial({
          color: new THREE.Color('#1A1A2A'),
          roughness: 0.6,
          metalness: 0.1,
          emissive: new THREE.Color('#0A0A18'),
          emissiveIntensity: 0.2,
        })
      }
      child.castShadow    = true
      child.receiveShadow = true
    })

    const mixer = new THREE.AnimationMixer(scene)
    mixerRef.current = mixer

    const action = mixer.clipAction(animations[0])
    action.play()
    action.timeScale = 0.4
    actionRef.current = action

    return () => {
      mixer.stopAllAction()
      mixer.uncacheRoot(scene)
    }
  }, [scene, animations])

  useEffect(() => {
    if (!actionRef.current) return
    actionRef.current.timeScale = diceState === 'rolling' ? 3.0 : 0.4
  }, [diceState])

  useFrame((_, delta) => {
    timeRef.current += delta
    mixerRef.current?.update(delta)

    if (groupRef.current) {
      const bobSpeed = diceState === 'rolling' ? 4 : 0.6
      const bobAmount = diceState === 'rolling' ? 0.5 : 0.15
      groupRef.current.position.y =
        SCENE_CONFIG.dicePosition[1] +
        Math.sin(timeRef.current * bobSpeed) * bobAmount

      if (diceState === 'rolling') {
        groupRef.current.rotation.y += delta * 2
      }
    }
  })

  if (!scene) return null

  return (
    <group ref={groupRef} position={SCENE_CONFIG.dicePosition}>
      <primitive object={scene} scale={[SCENE_CONFIG.diceScale, SCENE_CONFIG.diceScale, SCENE_CONFIG.diceScale]} />
      {/* Main uplight — brand purple from below-front */}
      <pointLight color="#9381FF" intensity={10} distance={12} decay={2} position={[-2, -2, 3]} />
      {/* Counter uplight — peach from below-right */}
      <pointLight color="#FFD8BE" intensity={8} distance={10} decay={2} position={[3, -1, 2]} />
      {/* Top halo — soft lavender */}
      <pointLight color="#B8B8FF" intensity={4} distance={8} decay={2} position={[0, 8, 0]} />
      {/* Back rim — keep darkness behind */}
      <pointLight color="#0D0A1A" intensity={2} distance={6} decay={2} position={[0, 2, -4]} />
    </group>
  )
}
