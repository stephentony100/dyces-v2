'use client'
import { useEffect, useRef } from 'react'
import { useGameStore } from '@/store/gameStore'
import { useSceneStore } from '@/store/sceneStore'

const RECONNECT_DELAY = 3000
const MAX_RECONNECT_ATTEMPTS = 10

export function useGameSocket() {
  const wsRef = useRef<WebSocket | null>(null)
  const reconnectAttempts = useRef(0)
  const shouldReconnect = useRef(true)

  useEffect(() => {
    const connect = () => {
      const wsUrl = process.env.NEXT_PUBLIC_WS_URL
      if (!wsUrl) {
        console.warn('NEXT_PUBLIC_WS_URL not set — WebSocket disabled')
        return
      }

      try {
        const ws = new WebSocket(wsUrl)
        wsRef.current = ws

        ws.onopen = () => {
          console.log('[WS] Connected to Protocol Bridge')
          reconnectAttempts.current = 0
          useGameStore.getState().setConnected(true)
        }

        ws.onmessage = (event) => {
          try {
            const msg = JSON.parse(event.data)
            handleMessage(msg)
          } catch (e) {
            console.error('[WS] Failed to parse message', e)
          }
        }

        ws.onclose = () => {
          console.log('[WS] Disconnected')
          useGameStore.getState().setConnected(false)

          if (
            shouldReconnect.current &&
            reconnectAttempts.current < MAX_RECONNECT_ATTEMPTS
          ) {
            reconnectAttempts.current++
            console.log(`[WS] Reconnecting (${reconnectAttempts.current})...`)
            setTimeout(connect, RECONNECT_DELAY)
          }
        }

        ws.onerror = () => {
          // Silently swallow — onerror fires before onclose, which handles retry logging
        }
      } catch (e) {
        console.error('[WS] Failed to connect', e)
      }
    }

    connect()

    return () => {
      shouldReconnect.current = false
      wsRef.current?.close()
    }
  }, [])
}

function handleMessage(msg: { type: string; payload: unknown }) {
  const game = useGameStore.getState()
  const scene = useSceneStore.getState()

  switch (msg.type) {
    case 'GAME_STATE': {
      const p = msg.payload as {
        gameActive: boolean
        p1Vault: number
        p2Vault: number
        p1ShareCount: number
        p2ShareCount: number
        shares?: Parameters<typeof game.bulkLoadShares>[0]
      }
      game.setGameActive(p.gameActive)
      game.updateVaults(p.p1Vault, p.p2Vault)
      game.updateShareCounts(p.p1ShareCount, p.p2ShareCount)
      if (p.shares) game.bulkLoadShares(p.shares)
      break
    }
    case 'TRADE': {
      const p = msg.payload as Parameters<typeof game.processTradeEvent>[0]
      game.processTradeEvent(p)
      scene.triggerTradeEffect(p.shareId, p.side)
      break
    }
    case 'VAULT_UPDATE': {
      const p = msg.payload as { p1: number; p2: number }
      game.updateVaults(p.p1, p.p2)
      break
    }
    case 'SETTLEMENT': {
      const p = msg.payload as Parameters<typeof game.triggerSettlement>[0]
      game.triggerSettlement(p)
      scene.triggerSettlementSequence(p.winner)
      break
    }
    default:
      console.log('[WS] Unknown message type:', msg.type)
  }
}
