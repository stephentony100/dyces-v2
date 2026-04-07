import * as THREE from 'three'

// Timestamps (in seconds) for each behaviour segment of
// "duck multi animation inplace" (50s, 30fps).
// These are placeholder ranges — replace with exact values
// found by scrubbing the animation slider.
export const DUCK_CLIPS = {
  idle:     { start: 0,  end: 8  },
  walk:     { start: 8,  end: 16 },
  victory:  { start: 16, end: 24 },
  defeat:   { start: 24, end: 32 },
  react:    { start: 32, end: 35 },
  thinking: { start: 35, end: 42 },
} as const

export type DuckClipName = keyof typeof DUCK_CLIPS

// Clips that loop indefinitely
export const LOOPING_CLIPS = new Set<DuckClipName>(['idle', 'walk', 'thinking'])

/**
 * Slice the full 50s clip into a named sub-clip.
 * THREE.AnimationUtils.subclip uses frame numbers, not seconds.
 */
export function createSubClip(
  clip: THREE.AnimationClip,
  name: DuckClipName
): THREE.AnimationClip {
  const { start, end } = DUCK_CLIPS[name]
  return THREE.AnimationUtils.subclip(clip, name, start * 30, end * 30)
}
