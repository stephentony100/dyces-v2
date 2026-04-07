import { useGameStore } from '@/store/gameStore'
import { useSceneStore } from '@/store/sceneStore'

export function startMockGameData(): () => void {
  const game  = useGameStore.getState()
  const scene = useSceneStore.getState()

  // Set initial state
  game.updateVaults(12450, 8320)
  game.updateShareCounts(5234, 4766)
  game.setGameActive(true)

  const interval = setInterval(() => {
    const side    = (Math.random() > 0.48 ? 'p1' : 'p2') as 'p1' | 'p2'
    const shareId = Math.floor(Math.random() * 10000)
    const price   = 20 + Math.random() * 40

    const trade = {
      shareId,
      side,
      price,
      buyer:       `${Math.random().toString(36).slice(2, 6)}...${Math.random().toString(36).slice(2, 6)}`,
      seller:      `${Math.random().toString(36).slice(2, 6)}...${Math.random().toString(36).slice(2, 6)}`,
      timestamp:   Date.now(),
      txSignature: Math.random().toString(36).slice(2, 20),
    }

    game.processTradeEvent(trade)
    scene.triggerTradeEffect(shareId, side)

    // Update vaults incrementally
    const cur = useGameStore.getState()
    game.updateVaults(
      cur.p1Vault + (side === 'p1' ? price * 0.35 : 0),
      cur.p2Vault + (side === 'p2' ? price * 0.35 : 0)
    )
  }, 2000 + Math.random() * 2000)

  return () => clearInterval(interval)
}
