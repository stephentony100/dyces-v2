export const COLOURS = {
  world: {
    void: '#07080F',
    obsidian: '#0D0D1A',
    ghost: 'rgba(248,247,255,0.08)',
  },
  p1: {
    DEFAULT: '#9381FF',
    light: '#B8B8FF',
    dark: '#6B5CE7',
    glow: 'rgba(147,129,255,0.15)',
    border: 'rgba(147,129,255,0.25)',
    surface: 'rgba(147,129,255,0.06)',
    // 3D scene lights (keep these for the Three.js scene)
    primary: '#9381FF',
    accent: '#B8B8FF',
    emissive: '#C8B8FF',
  },
  p2: {
    DEFAULT: '#FFD8BE',
    light: '#FFEEDD',
    dark: '#E8A882',
    glow: 'rgba(255,216,190,0.15)',
    border: 'rgba(255,216,190,0.25)',
    surface: 'rgba(255,216,190,0.06)',
    // 3D scene lights
    primary: '#FFD8BE',
    accent: '#FFD8BE',
    emissive: '#FFE8D0',
  },
  text: {
    primary: '#F8F7FF',
    secondary: 'rgba(248,247,255,0.6)',
    tertiary: 'rgba(248,247,255,0.4)',
    muted: 'rgba(248,247,255,0.25)',
    ghost: 'rgba(248,247,255,0.12)',
  },
  border: {
    strong: 'rgba(248,247,255,0.15)',
    DEFAULT: 'rgba(248,247,255,0.08)',
    subtle: 'rgba(248,247,255,0.04)',
  },
} as const

export const TYPOGRAPHY = {
  display: 'font-display',
  sans: 'font-sans',
  gradientText: 'bg-gradient-text bg-clip-text text-transparent',
} as const

export const SPACING = {
  page: '64px',
  pageMobile: '24px',
  section: '120px',
  sectionMobile: '64px',
  component: '48px',
  element: '24px',
  item: '12px',
} as const

export const CAMERA_CONFIG = {
  fov: 45,
  near: 0.1,
  far: 1000,
  transitionDuration: 2.4,
  parallaxStrength: { x: 0.8, y: 0.4 },
  lerpFactor: 0.04,
  mouseLerpFactor: 0.04,
} as const

export const CAMERA_POSITIONS: Record<string, {
  position: [number, number, number],
  target: [number, number, number]
}> = {
  '/': {
    position: [0, 12, 20],
    target: [0, 0, 0],
  },
  '/app': {
    position: [0, 8, 16],
    target: [0, 0, 0],
  },
  '/app/arena': {
    position: [0, 8, 16],
    target: [0, 0, 0],
  },
  '/app/marketplace': {
    position: [0, 30, 0.01],
    target: [0, 0, 0],
  },
  '/app/portfolio': {
    position: [-5, 10, 14],
    target: [0, 0, 0],
  },
  '/app/settlement': {
    position: [0, 6, 18],
    target: [0, 4, 0],
  },
  '/app/referral': {
    position: [0, 8, 16],
    target: [0, 0, 0],
  },
}

export const GAME_CONFIG = {
  totalShares: 10000,
  splits: {
    seller: 0.50,
    pot: 0.35,
    platform: 0.13,
    referral: 0.02,
  },
  settlementPenalty: 0.20,
} as const

export const SCENE_CONFIG = {
  arenaSize: 100,
  tileSize: 0.88,
  tileGap: 0.12,
  tilesPerRow: 100,
  vaultMaxHeight: 20,
  particleCount: 350,
  duckPositions: {
    p1: [-8, 0, 2] as [number, number, number],
    p2: [8, 0, 2] as [number, number, number],
  },
  dicePosition: [0, -1, 4] as [number, number, number],
  // Duck GLB: ~41-47 units tall at cm scale. 0.10 ≈ 4 scene units.
  duckScale: 0.10,
  // BDoll GLB: ~144 units. 0.030 ≈ 4.3 scene units — hero-scale, fills frame.
  diceScale: 0.030,
} as const
