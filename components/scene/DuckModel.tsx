'use client'
import { useEffect, useRef } from 'react'
import { useGLTF } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { clone as skeletonClone } from 'three/examples/jsm/utils/SkeletonUtils.js'
import { useSceneStore } from '@/store/sceneStore'
import { SCENE_CONFIG } from '@/lib/constants'
import { applyDuckMaterials } from '@/lib/duckMaterials'
import {
  createSubClip,
  DUCK_CLIPS,
  LOOPING_CLIPS,
  type DuckClipName,
} from '@/lib/animationClips'

interface Props {
  side: 'p1' | 'p2'
}

const DUCK_SCALE = SCENE_CONFIG.duckScale

// Measured minY in model space for each duck group — brings feet to Y=0
const FLOOR_OFFSET = { p1: -43.2, p2: -47.3 }

const TARGET_GROUP  = { p1: 'Group', p2: 'duck_animation_Group' }
const HEAD_BONE     = { p1: 'Head_M', p2: 'duck_animation_Head_M' }
const ALL_DUCK_GROUPS = [
  'Group', 'duck_animation_Group',
  'duck_animation1_Group', 'duck_animation2_Group',
]

// State → clip mapping
const STATE_TO_CLIP: Record<string, DuckClipName> = {
  idle:     'idle',
  track:    'walk',
  react:    'react',
  thinking: 'thinking',
  victory:  'victory',
  defeat:   'defeat',
}

// Shared mouse position updated once at module level
const mouse = { x: 0, y: 0 }
if (typeof window !== 'undefined') {
  window.addEventListener('mousemove', (e) => {
    mouse.x = (e.clientX / window.innerWidth - 0.5) * 2
    mouse.y = -(e.clientY / window.innerHeight - 0.5) * 2
  })
}

useGLTF.preload('/assets/models/ducks_inplace-compressed.glb')

export function DuckModel({ side }: Props) {
  const scaleRef       = useRef<THREE.Group>(null)
  const mixerRef       = useRef<THREE.AnimationMixer | null>(null)
  const clipActionsRef = useRef<Map<DuckClipName, THREE.AnimationAction>>(new Map())
  const currentClipRef = useRef<DuckClipName>('idle')
  const headBoneRef    = useRef<THREE.Bone | null>(null)
  const lerpedMouse    = useRef({ x: 0, y: 0 })

  const duckState    = useSceneStore((s) => side === 'p1' ? s.p1DuckState : s.p2DuckState)
  const ducksVisible = useSceneStore((s) => s.ducksVisible)

  const { scene, animations } = useGLTF(
    '/assets/models/ducks_inplace-compressed.glb'
  )

  // ── Setup: clone, tint, build sub-clip actions ──────────────────────────
  useEffect(() => {
    if (!scene || !scaleRef.current || !animations.length) return

    const targetName = TARGET_GROUP[side]
    const clone = skeletonClone(scene) as THREE.Group

    // Show only the correct duck group
    clone.traverse((child) => {
      if (ALL_DUCK_GROUPS.includes(child.name)) {
        child.visible = child.name === targetName
      }
    })

    // Apply brand material overrides (maps GLB material names → our palette)
    applyDuckMaterials(clone, side)

    // Find and cache head bone
    const headBoneName = HEAD_BONE[side]
    clone.traverse((child) => {
      if (child instanceof THREE.Bone && child.name === headBoneName) {
        headBoneRef.current = child
      }
    })

    // Apply known floor offset
    clone.position.y = FLOOR_OFFSET[side]

    // Build mixer + all sub-clip actions
    const mixer = new THREE.AnimationMixer(clone)
    mixerRef.current = mixer
    const fullClip = animations[0]
    const actions = new Map<DuckClipName, THREE.AnimationAction>()

    for (const clipName of Object.keys(DUCK_CLIPS) as DuckClipName[]) {
      const subClip = createSubClip(fullClip, clipName)
      const action  = mixer.clipAction(subClip)
      action.setLoop(
        LOOPING_CLIPS.has(clipName) ? THREE.LoopRepeat : THREE.LoopOnce,
        Infinity
      )
      action.clampWhenFinished = true
      actions.set(clipName, action)
    }

    clipActionsRef.current = actions
    currentClipRef.current = 'idle'
    actions.get('idle')?.play()

    // Mount clone
    while (scaleRef.current.children.length > 0) {
      scaleRef.current.remove(scaleRef.current.children[0])
    }
    scaleRef.current.add(clone)

    return () => {
      mixer.stopAllAction()
      mixer.uncacheRoot(clone)
      headBoneRef.current = null
      clipActionsRef.current = new Map()
    }
  }, [scene, animations, side])

  // ── State changes → crossfade to new sub-clip ────────────────────────────
  useEffect(() => {
    const targetClip = (STATE_TO_CLIP[duckState] ?? 'idle') as DuckClipName
    if (targetClip === currentClipRef.current) return

    const from = clipActionsRef.current.get(currentClipRef.current)
    const to   = clipActionsRef.current.get(targetClip)
    if (!from || !to) return

    to.reset().play()
    from.crossFadeTo(to, 0.3, true)
    currentClipRef.current = targetClip
  }, [duckState])

  // ── Per-frame: advance mixer + head tracking ─────────────────────────────
  useFrame((_, delta) => {
    mixerRef.current?.update(delta)

    const bone = headBoneRef.current
    if (!bone) return

    // Smooth mouse lerp
    lerpedMouse.current.x += (mouse.x - lerpedMouse.current.x) * 0.05
    lerpedMouse.current.y += (mouse.y - lerpedMouse.current.y) * 0.05

    // P2 is mirrored (facing opposite direction), so negate X rotation
    const targetY = side === 'p1'
      ?  lerpedMouse.current.x *  0.3
      : -lerpedMouse.current.x *  0.3
    const targetX = lerpedMouse.current.y * -0.15

    bone.rotation.x += (targetX - bone.rotation.x) * 0.05
    bone.rotation.y += (targetY - bone.rotation.y) * 0.05
  })

  const xPos = side === 'p1' ? -8 : 8

  return (
    <group
      position={[xPos, 0, 0]}
      rotation-y={side === 'p2' ? Math.PI : 0}
      visible={ducksVisible}
    >
      <group ref={scaleRef} scale={[DUCK_SCALE, DUCK_SCALE, DUCK_SCALE]} />
      {side === 'p1' ? (
        <>
          {/* Key — lavender from front-above */}
          <pointLight color="#B8B8FF" intensity={5} distance={9} decay={2} position={[1, 4, 3]} />
          {/* Rim — brand purple from behind */}
          <pointLight color="#9381FF" intensity={8} distance={7} decay={2} position={[-2, 2, -3]} />
          {/* Fill — deep purple from below */}
          <pointLight color="#2D1F6E" intensity={3} distance={5} decay={2} position={[0, -1, 1]} />
        </>
      ) : (
        <>
          {/* Key — warm cream from front-above */}
          <pointLight color="#FFEEDD" intensity={5} distance={9} decay={2} position={[-1, 4, 3]} />
          {/* Rim — apricot from behind */}
          <pointLight color="#FFD8BE" intensity={8} distance={7} decay={2} position={[2, 2, -3]} />
          {/* Fill — dark warm from below */}
          <pointLight color="#3A2210" intensity={3} distance={5} decay={2} position={[0, -1, 1]} />
        </>
      )}
    </group>
  )
}
