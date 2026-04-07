import { create } from 'zustand'
import { subscribeWithSelector } from 'zustand/middleware'

export interface Share {
  id: number
  side: 'p1' | 'p2' | null
  price: number
  owner: string | null
  lastTraded: number | null
}

export interface TradeEvent {
  shareId: number
  side: 'p1' | 'p2'
  price: number
  buyer: string
  seller: string
  timestamp: number
  txSignature: string
}

export interface SettlementData {
  winner: 'p1' | 'p2'
  p1VaultFinal: number
  p2VaultFinal: number
  totalPool: number
  dividendPerShare: number
  timestamp: number
}

interface GameState {
  // Connection
  isConnected: boolean

  // Game lifecycle
  gameActive: boolean
  settlementFired: boolean
  settlementData: SettlementData | null
  winningSide: 'p1' | 'p2' | null

  // Vault data (in USDC, stored as cents to avoid float issues)
  p1Vault: number
  p2Vault: number

  // Share counts
  p1ShareCount: number
  p2ShareCount: number

  // Share map — keyed by share ID
  shares: Map<number, Share>

  // Live trade feed — last 20 trades
  recentTrades: TradeEvent[]

  // Actions
  setConnected: (connected: boolean) => void
  setGameActive: (active: boolean) => void
  updateVaults: (p1: number, p2: number) => void
  updateShareCounts: (p1: number, p2: number) => void
  processTradeEvent: (trade: TradeEvent) => void
  bulkLoadShares: (shares: Share[]) => void
  triggerSettlement: (data: SettlementData) => void
  reset: () => void
}

const initialState = {
  isConnected: false,
  gameActive: false,
  settlementFired: false,
  settlementData: null,
  winningSide: null,
  p1Vault: 0,
  p2Vault: 0,
  p1ShareCount: 0,
  p2ShareCount: 0,
  shares: new Map(),
  recentTrades: [],
}

export const useGameStore = create<GameState>()(
  subscribeWithSelector((set) => ({
    ...initialState,

    setConnected: (connected) => set({ isConnected: connected }),

    setGameActive: (active) => set({ gameActive: active }),

    updateVaults: (p1, p2) => set({ p1Vault: p1, p2Vault: p2 }),

    updateShareCounts: (p1, p2) => set({
      p1ShareCount: p1,
      p2ShareCount: p2
    }),

    processTradeEvent: (trade) =>
      set((state) => {
        const shares = new Map(state.shares)
        shares.set(trade.shareId, {
          id: trade.shareId,
          side: trade.side,
          price: trade.price,
          owner: trade.buyer,
          lastTraded: trade.timestamp,
        })
        const recentTrades = [trade, ...state.recentTrades].slice(0, 20)
        return { shares, recentTrades }
      }),

    bulkLoadShares: (sharesArray) =>
      set(() => {
        const shares = new Map<number, Share>()
        sharesArray.forEach((s) => shares.set(s.id, s))
        return { shares }
      }),

    triggerSettlement: (data) =>
      set({
        settlementFired: true,
        winningSide: data.winner,
        settlementData: data,
        gameActive: false,
      }),

    reset: () => set({ ...initialState, shares: new Map() }),
  }))
)
