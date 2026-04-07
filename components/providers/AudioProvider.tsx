'use client'
import { createContext, useContext, useEffect, useRef, useState } from 'react'
import { Howl, Howler } from 'howler'

interface AudioContextType {
  playAmbient: () => void
  stopAmbient: () => void
  playTrade: () => void
  playSettlement: () => void
  setVolume: (v: number) => void
  muted: boolean
  toggleMute: () => void
}

const AudioCtx = createContext<AudioContextType | null>(null)

export function AudioProvider({ children }: { children: React.ReactNode }) {
  const ambientRef = useRef<Howl | null>(null)
  const [muted, setMuted] = useState(false)

  useEffect(() => {
    return () => { ambientRef.current?.unload() }
  }, [])

  // Lazy-init ambient — don't request the file until first play attempt
  const getAmbient = () => {
    if (!ambientRef.current) {
      ambientRef.current = new Howl({
        src: ['/assets/audio/ambient.mp3'],
        loop: true,
        volume: 0.3,
        html5: true,
        onloaderror: () => { /* Audio asset not yet present — skip */ },
      })
    }
    return ambientRef.current
  }

  const playAmbient = () => {
    if (!muted) getAmbient().play()
  }

  const stopAmbient = () => {
    ambientRef.current?.fade(0.3, 0, 1000)
  }

  const playTrade = () => {
    if (muted) return
    const sound = new Howl({
      src: ['/assets/audio/trade.mp3'],
      volume: 0.5,
    })
    sound.play()
  }

  const playSettlement = () => {
    if (muted) return
    const sound = new Howl({
      src: ['/assets/audio/settlement.mp3'],
      volume: 0.8,
    })
    sound.play()
  }

  const setVolume = (v: number) => {
    Howler.volume(v)
  }

  const toggleMute = () => {
    setMuted((prev) => {
      Howler.mute(!prev)
      return !prev
    })
  }

  return (
    <AudioCtx.Provider
      value={{
        playAmbient,
        stopAmbient,
        playTrade,
        playSettlement,
        setVolume,
        muted,
        toggleMute,
      }}
    >
      {children}
    </AudioCtx.Provider>
  )
}

export const useAudio = () => {
  const ctx = useContext(AudioCtx)
  if (!ctx) throw new Error('useAudio must be used inside AudioProvider')
  return ctx
}
