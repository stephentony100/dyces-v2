import { create } from 'zustand'
import { subscribeWithSelector } from 'zustand/middleware'

export type SceneMode =
  | 'landing'
  | 'wallet-gate'
  | 'arena'
  | 'marketplace'
  | 'portfolio'
  | 'settlement-pending'
  | 'settlement-active'
  | 'settlement-complete'

export interface TradeEffect {
  shareId: number
  side: 'p1' | 'p2'
  timestamp: number
}

interface SceneState {
  // Scene mode drives which animations/states are active
  mode: SceneMode

  // Loading
  assetsLoaded: boolean
  loaderComplete: boolean

  // Interaction state
  hoveredShareId: number | null
  selectedShareId: number | null
  cursorSide: 'p1' | 'p2' | null // which side cursor is over

  // Duck states
  p1DuckState: 'idle' | 'track' | 'victory' | 'defeat' | 'thinking' | 'react'
  p2DuckState: 'idle' | 'track' | 'victory' | 'defeat' | 'thinking' | 'react'
  ducksVisible: boolean

  // Dice state
  diceState: 'idle' | 'rolling' | 'p1-glow' | 'p2-glow' | 'shatter'

  // Effects queue — consumed by scene, then cleared
  pendingTradeEffects: TradeEffect[]
  settlementSequenceActive: boolean

  // Post-processing overrides
  bloomIntensity: number
  vignetteIntensity: number
  dofEnabled: boolean

  // Actions
  setMode: (mode: SceneMode) => void
  setAssetsLoaded: (loaded: boolean) => void
  setLoaderComplete: (complete: boolean) => void
  setHoveredShare: (id: number | null) => void
  setSelectedShare: (id: number | null) => void
  setCursorSide: (side: 'p1' | 'p2' | null) => void
  setDuckState: (duck: 'p1' | 'p2', state: SceneState['p1DuckState']) => void
  setDucksVisible: (visible: boolean) => void
  setDiceState: (state: SceneState['diceState']) => void
  triggerTradeEffect: (shareId: number, side: 'p1' | 'p2') => void
  consumeTradeEffects: () => TradeEffect[]
  triggerSettlementSequence: (winner: 'p1' | 'p2') => void
  setBloom: (intensity: number) => void
  setVignette: (intensity: number) => void
  setDOF: (enabled: boolean) => void
}

export const useSceneStore = create<SceneState>()(
  subscribeWithSelector((set, get) => ({
    mode: 'landing',
    assetsLoaded: false,
    loaderComplete: false,
    hoveredShareId: null,
    selectedShareId: null,
    cursorSide: null,
    p1DuckState: 'idle',
    p2DuckState: 'idle',
    ducksVisible: false,
    diceState: 'idle',
    pendingTradeEffects: [],
    settlementSequenceActive: false,
    bloomIntensity: 0.8,
    vignetteIntensity: 0.6,
    dofEnabled: false,

    setMode: (mode) => set({ mode }),
    setAssetsLoaded: (loaded) => set({ assetsLoaded: loaded }),
    setLoaderComplete: (complete) => set({ loaderComplete: complete }),
    setHoveredShare: (id) => set({ hoveredShareId: id }),
    setSelectedShare: (id) => set({ selectedShareId: id }),
    setCursorSide: (side) => set({ cursorSide: side }),

    setDuckState: (duck, state) =>
      duck === 'p1'
        ? set({ p1DuckState: state })
        : set({ p2DuckState: state }),

    setDucksVisible: (visible) => set({ ducksVisible: visible }),

    setDiceState: (state) => set({ diceState: state }),

    triggerTradeEffect: (shareId, side) =>
      set((s) => ({
        pendingTradeEffects: [
          ...s.pendingTradeEffects,
          { shareId, side, timestamp: Date.now() },
        ],
      })),

    consumeTradeEffects: () => {
      const effects = get().pendingTradeEffects
      set({ pendingTradeEffects: [] })
      return effects
    },

    triggerSettlementSequence: (winner) => {
      set({ settlementSequenceActive: true, diceState: 'rolling' })
      // After sequence completes (8 seconds), mark complete
      setTimeout(() => {
        set({
          settlementSequenceActive: false,
          diceState: winner === 'p1' ? 'p1-glow' : 'p2-glow',
          mode: 'settlement-complete',
        })
      }, 8000)
    },

    setBloom: (intensity) => set({ bloomIntensity: intensity }),
    setVignette: (intensity) => set({ vignetteIntensity: intensity }),
    setDOF: (enabled) => set({ dofEnabled: enabled }),
  }))
)
