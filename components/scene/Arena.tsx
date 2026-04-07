'use client'
import { useRef, useMemo, useEffect } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { useGameStore } from '@/store/gameStore'
import { useSceneStore } from '@/store/sceneStore'
import { SCENE_CONFIG } from '@/lib/constants'

const TILE_GEOMETRY = new THREE.BoxGeometry(
  SCENE_CONFIG.tileSize,
  0.08,
  SCENE_CONFIG.tileSize
)

const P1_COLOUR      = new THREE.Color('#9381FF')
const P2_COLOUR      = new THREE.Color('#FFD8BE')
const NEUTRAL_COLOUR = new THREE.Color('#16102A')

export function Arena() {
  const meshRef    = useRef<THREE.InstancedMesh>(null)
  const shares     = useGameStore((s) => s.shares)
  const pendingEffects  = useSceneStore((s) => s.pendingTradeEffects)
  const consumeEffects  = useSceneStore((s) => s.consumeTradeEffects)
  const setHoveredShare = useSceneStore((s) => s.setHoveredShare)

  const { raycaster, camera, mouse } = useThree()

  // Persistent scratch objects — allocated once, reused every frame
  const _matrix  = useRef(new THREE.Matrix4())
  const _pos     = useRef(new THREE.Vector3())
  const _colour  = useRef(new THREE.Color())
  const prevHoveredRef = useRef<number | null>(null)

  const { positions, count } = useMemo(() => {
    const total  = SCENE_CONFIG.tilesPerRow * SCENE_CONFIG.tilesPerRow
    const step   = SCENE_CONFIG.tileSize + SCENE_CONFIG.tileGap
    const offset = ((SCENE_CONFIG.tilesPerRow - 1) * step) / 2
    const positions: [number, number, number][] = []

    for (let row = 0; row < SCENE_CONFIG.tilesPerRow; row++) {
      for (let col = 0; col < SCENE_CONFIG.tilesPerRow; col++) {
        positions.push([col * step - offset, 0, row * step - offset])
      }
    }

    return { positions, count: total }
  }, [])

  // Initialise all tile transforms
  useEffect(() => {
    if (!meshRef.current) return
    const matrix = new THREE.Matrix4()
    const colour = new THREE.Color()

    for (let i = 0; i < count; i++) {
      matrix.setPosition(...positions[i])
      meshRef.current.setMatrixAt(i, matrix)
      meshRef.current.setColorAt(i, colour.copy(NEUTRAL_COLOUR))
    }

    meshRef.current.instanceMatrix.needsUpdate = true
    if (meshRef.current.instanceColor) {
      meshRef.current.instanceColor.needsUpdate = true
    }
  }, [positions, count])

  // Update tile colours when shares change
  useEffect(() => {
    if (!meshRef.current) return
    const colour = new THREE.Color()

    shares.forEach((share, id) => {
      if (id < 0 || id >= count) return
      if (share.side === 'p1')       colour.copy(P1_COLOUR)
      else if (share.side === 'p2')  colour.copy(P2_COLOUR)
      else                           colour.copy(NEUTRAL_COLOUR)
      meshRef.current!.setColorAt(id, colour)
    })

    if (meshRef.current.instanceColor) {
      meshRef.current.instanceColor.needsUpdate = true
    }
  }, [shares, count])

  useFrame(() => {
    if (!meshRef.current) return
    const mesh = meshRef.current

    // ── Flash effect on trade events ──────────────────────────────────────
    if (pendingEffects.length > 0) {
      const effects = consumeEffects()

      effects.forEach((effect) => {
        const id = effect.shareId
        if (id < 0 || id >= count) return
        _colour.current.set('#ffffff')
        mesh.setColorAt(id, _colour.current)
      })

      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true

      // Restore colour after 200ms
      setTimeout(() => {
        if (!meshRef.current) return
        effects.forEach((effect) => {
          const share = useGameStore.getState().shares.get(effect.shareId)
          if (share?.side === 'p1')       _colour.current.copy(P1_COLOUR)
          else if (share?.side === 'p2')  _colour.current.copy(P2_COLOUR)
          else                            _colour.current.copy(NEUTRAL_COLOUR)
          meshRef.current!.setColorAt(effect.shareId, _colour.current)
        })
        if (meshRef.current?.instanceColor) {
          meshRef.current.instanceColor.needsUpdate = true
        }
      }, 200)
    }

    // ── Tile raycasting ───────────────────────────────────────────────────
    raycaster.setFromCamera(mouse, camera)
    const intersects = raycaster.intersectObject(mesh)

    if (intersects.length > 0 && intersects[0].instanceId !== undefined) {
      const id = intersects[0].instanceId

      if (id !== prevHoveredRef.current) {
        // Reset previously hovered tile to Y=0
        if (prevHoveredRef.current !== null) {
          mesh.getMatrixAt(prevHoveredRef.current, _matrix.current)
          _pos.current.setFromMatrixPosition(_matrix.current)
          _pos.current.y = 0
          _matrix.current.setPosition(_pos.current)
          mesh.setMatrixAt(prevHoveredRef.current, _matrix.current)
        }

        // Raise newly hovered tile
        mesh.getMatrixAt(id, _matrix.current)
        _pos.current.setFromMatrixPosition(_matrix.current)
        _pos.current.y = 0.15
        _matrix.current.setPosition(_pos.current)
        mesh.setMatrixAt(id, _matrix.current)

        mesh.instanceMatrix.needsUpdate = true
        prevHoveredRef.current = id
        setHoveredShare(id)
      }
    } else if (prevHoveredRef.current !== null) {
      // No intersection — reset previously hovered tile
      mesh.getMatrixAt(prevHoveredRef.current, _matrix.current)
      _pos.current.setFromMatrixPosition(_matrix.current)
      _pos.current.y = 0
      _matrix.current.setPosition(_pos.current)
      mesh.setMatrixAt(prevHoveredRef.current, _matrix.current)
      mesh.instanceMatrix.needsUpdate = true
      prevHoveredRef.current = null
      setHoveredShare(null)
    }
  })

  return (
    <instancedMesh
      ref={meshRef}
      args={[TILE_GEOMETRY, undefined, count]}
      receiveShadow
    >
      <meshStandardMaterial
        vertexColors
        roughness={0.7}
        metalness={0.3}
        envMapIntensity={0.5}
      />
    </instancedMesh>
  )
}
