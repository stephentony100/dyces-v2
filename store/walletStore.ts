import { create } from 'zustand'
import { subscribeWithSelector } from 'zustand/middleware'

export interface UserShare {
  shareId: number
  side: 'p1' | 'p2'
  purchasePrice: number
  currentPrice: number
}

interface WalletState {
  // Connection
  connected: boolean
  publicKey: string | null

  // Balances
  usdcBalance: number

  // Holdings
  userShares: UserShare[]
  totalInvested: number

  // Referral
  referralCode: string | null
  referralEarnings: number
  referredUsers: number

  // Actions
  setConnected: (connected: boolean, publicKey?: string) => void
  setUsdcBalance: (balance: number) => void
  setUserShares: (shares: UserShare[]) => void
  addUserShare: (share: UserShare) => void
  removeUserShare: (shareId: number) => void
  setReferralData: (code: string, earnings: number, users: number) => void
  disconnect: () => void
}

export const useWalletStore = create<WalletState>()(
  subscribeWithSelector((set) => ({
    connected: false,
    publicKey: null,
    usdcBalance: 0,
    userShares: [],
    totalInvested: 0,
    referralCode: null,
    referralEarnings: 0,
    referredUsers: 0,

    setConnected: (connected, publicKey) =>
      set({ connected, publicKey: publicKey || null }),

    setUsdcBalance: (balance) => set({ usdcBalance: balance }),

    setUserShares: (shares) => {
      const totalInvested = shares.reduce((sum, s) => sum + s.purchasePrice, 0)
      set({ userShares: shares, totalInvested })
    },

    addUserShare: (share) =>
      set((state) => ({
        userShares: [...state.userShares, share],
        totalInvested: state.totalInvested + share.purchasePrice,
      })),

    removeUserShare: (shareId) =>
      set((state) => {
        const share = state.userShares.find((s) => s.shareId === shareId)
        return {
          userShares: state.userShares.filter((s) => s.shareId !== shareId),
          totalInvested: state.totalInvested - (share?.purchasePrice || 0),
        }
      }),

    setReferralData: (code, earnings, users) =>
      set({ referralCode: code, referralEarnings: earnings, referredUsers: users }),

    disconnect: () =>
      set({
        connected: false,
        publicKey: null,
        usdcBalance: 0,
        userShares: [],
        totalInvested: 0,
      }),
  }))
)
