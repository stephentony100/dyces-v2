'use client'
import {
  EffectComposer,
  Bloom,
  Vignette,
  DepthOfField,
} from '@react-three/postprocessing'
import { BlendFunction } from 'postprocessing'
import { useSceneStore } from '@/store/sceneStore'

export function PostProcessing() {
  const bloomIntensity = useSceneStore((s) => s.bloomIntensity)
  const vignetteIntensity = useSceneStore((s) => s.vignetteIntensity)
  const dofEnabled = useSceneStore((s) => s.dofEnabled)

  return (
    <EffectComposer>
      <Bloom
        intensity={bloomIntensity}
        luminanceThreshold={0.45}
        luminanceSmoothing={0.5}
        mipmapBlur
        radius={0.8}
      />
      <Vignette
        offset={0.3}
        darkness={vignetteIntensity}
        blendFunction={BlendFunction.NORMAL}
      />
      {dofEnabled ? (
        <DepthOfField
          focusDistance={0.02}
          focalLength={0.5}
          bokehScale={6}
        />
      ) : <></>}
    </EffectComposer>
  )
}
