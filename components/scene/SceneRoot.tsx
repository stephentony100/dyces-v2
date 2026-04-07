'use client'
import { Canvas } from '@react-three/fiber'
import { Suspense } from 'react'
import * as THREE from 'three'
import { Camera } from './Camera'
import { Arena } from './Arena'
import { DiceModel } from './DiceModel'
import { DuckModel } from './DuckModel'
import { Particles } from './Particles'
import { Environment } from './Environment'
import { PostProcessing } from './PostProcessing'
import { CAMERA_CONFIG } from '@/lib/constants'

export function SceneRoot() {
  return (
    <div className="fixed inset-0 z-0">
      <Canvas
        gl={{
          antialias: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.0,
          outputColorSpace: THREE.SRGBColorSpace,
          powerPreference: 'high-performance',
        }}
        camera={{
          fov: CAMERA_CONFIG.fov,
          near: CAMERA_CONFIG.near,
          far: CAMERA_CONFIG.far,
          position: [0, 12, 20],
        }}
        shadows="soft"
        dpr={[1, 1.5]}
      >
        <Suspense fallback={null}>
          <Environment />
          <Camera />
          <Arena />
          <DiceModel />
          <DuckModel side="p1" />
          <DuckModel side="p2" />
          <Particles />
          <PostProcessing />
        </Suspense>
      </Canvas>
    </div>
  )
}
