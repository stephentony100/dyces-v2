'use client'
import { useCallback, useEffect, useRef, useState } from 'react'
import { COLOURS } from '@/lib/constants'

export interface ToastMessage {
  id: string
  type: 'trade' | 'success' | 'error' | 'info'
  title: string
  body?: string
  side?: 'p1' | 'p2'
  duration?: number
}

// Global singleton — import triggerToast from any component
type ToastFn = (msg: Omit<ToastMessage, 'id'>) => void
let _globalToast: ToastFn | null = null

export function triggerToast(msg: Omit<ToastMessage, 'id'>) {
  _globalToast?.(msg)
}

export function Toast() {
  const [toasts, setToasts] = useState<ToastMessage[]>([])

  const addToast = useCallback((msg: Omit<ToastMessage, 'id'>) => {
    const id = Math.random().toString(36).slice(2)
    setToasts((prev) => [...prev.slice(-2), { ...msg, id }])
  }, [])

  useEffect(() => {
    _globalToast = addToast
    return () => { _globalToast = null }
  }, [addToast])

  const dismiss = (id: string) =>
    setToasts((prev) => prev.filter((t) => t.id !== id))

  return (
    <div
      className="fixed right-6 flex flex-col gap-3 pointer-events-none z-30"
      style={{ top: '88px' }}
    >
      {toasts.map((toast) => {
        const colour =
          toast.side === 'p1'      ? COLOURS.p1.DEFAULT :
          toast.side === 'p2'      ? COLOURS.p2.DEFAULT :
          toast.type === 'error'   ? '#FF4444' :
          toast.type === 'success' ? '#4CAF50' :
          'rgba(248,247,255,0.6)'
        return (
          <ToastItem
            key={toast.id}
            toast={toast}
            colour={colour}
            onDismiss={() => dismiss(toast.id)}
          />
        )
      })}
    </div>
  )
}

function ToastItem({
  toast,
  colour,
  onDismiss,
}: {
  toast: ToastMessage
  colour: string
  onDismiss: () => void
}) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    el.style.transform = 'translateX(110%)'
    el.style.opacity   = '0'
    requestAnimationFrame(() => {
      el.style.transition = 'transform 0.3s ease, opacity 0.3s ease'
      el.style.transform  = 'translateX(0)'
      el.style.opacity    = '1'
    })

    const timer = setTimeout(() => {
      el.style.transform = 'translateX(110%)'
      el.style.opacity   = '0'
      setTimeout(onDismiss, 300)
    }, toast.duration ?? 4000)

    return () => clearTimeout(timer)
  }, [toast.duration, onDismiss])

  return (
    <div
      ref={ref}
      className="pointer-events-auto"
      style={{
        background:   'rgba(7,8,15,0.95)',
        border:       `0.5px solid ${colour}40`,
        borderLeft:   `2px solid ${colour}`,
        padding:      '12px 16px',
        minWidth:     '260px',
        maxWidth:     '320px',
      }}
    >
      <div className="flex items-center gap-2.5 mb-1">
        {/* 7px pip */}
        <span
          className="rounded-full shrink-0"
          style={{ width: '7px', height: '7px', background: colour, boxShadow: `0 0 5px ${colour}` }}
        />
        <span className="text-label-md font-medium" style={{ color: 'rgba(248,247,255,0.9)' }}>
          {toast.title}
        </span>
        <button
          className="ml-auto text-label-sm"
          style={{ color: 'rgba(248,247,255,0.2)' }}
          onClick={onDismiss}
        >
          ✕
        </button>
      </div>
      {toast.body && (
        <p className="text-label-sm pl-[15px]" style={{ color: 'rgba(248,247,255,0.4)' }}>
          {toast.body}
        </p>
      )}
    </div>
  )
}
