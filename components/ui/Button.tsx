'use client'
import { ReactNode, ButtonHTMLAttributes } from 'react'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'ghost' | 'outline' | 'p1' | 'p2'
  size?: 'sm' | 'md' | 'lg'
  children: ReactNode
  arrow?: boolean
}

const VARIANTS = {
  primary: {
    background: '#9381FF',
    color: '#07080F',
    border: 'none',
    hoverBackground: '#B8B8FF',
    hoverBorderColor: '',
  },
  ghost: {
    background: 'transparent',
    color: 'rgba(248,247,255,0.7)',
    border: '0.5px solid rgba(248,247,255,0.2)',
    hoverBackground: 'rgba(248,247,255,0.05)',
    hoverBorderColor: 'rgba(248,247,255,0.4)',
  },
  outline: {
    background: 'transparent',
    color: '#F8F7FF',
    border: '0.5px solid rgba(248,247,255,0.15)',
    hoverBackground: 'rgba(248,247,255,0.03)',
    hoverBorderColor: 'rgba(248,247,255,0.3)',
  },
  p1: {
    background: 'rgba(147,129,255,0.1)',
    color: '#B8B8FF',
    border: '0.5px solid rgba(147,129,255,0.3)',
    hoverBackground: 'rgba(147,129,255,0.18)',
    hoverBorderColor: '#9381FF',
  },
  p2: {
    background: 'rgba(255,216,190,0.08)',
    color: '#FFEEDD',
    border: '0.5px solid rgba(255,216,190,0.25)',
    hoverBackground: 'rgba(255,216,190,0.14)',
    hoverBorderColor: '#FFD8BE',
  },
}

const SIZES = {
  sm: 'px-5 py-2.5 text-label-sm',
  md: 'px-8 py-4 text-label-md',
  lg: 'px-12 py-5 text-label-md',
}

export function Button({
  variant = 'primary',
  size = 'md',
  children,
  arrow = false,
  className = '',
  style,
  onMouseEnter,
  onMouseLeave,
  ...props
}: ButtonProps) {
  const v = VARIANTS[variant]

  return (
    <button
      data-cursor-hover
      className={`
        inline-flex items-center gap-2
        tracking-widest uppercase font-medium
        rounded-none transition-all duration-200
        ${SIZES[size]} ${className}
      `}
      style={{
        background: v.background,
        color: v.color,
        border: v.border,
        fontFamily: 'var(--font-sans)',
        ...style,
      }}
      onMouseEnter={(e) => {
        const el = e.currentTarget
        el.style.background = v.hoverBackground
        if (v.hoverBorderColor) el.style.borderColor = v.hoverBorderColor
        onMouseEnter?.(e)
      }}
      onMouseLeave={(e) => {
        const el = e.currentTarget
        el.style.background = v.background
        if (v.border !== 'none') {
          // Restore original border color from the border shorthand
          el.style.borderColor = v.border.replace('0.5px solid ', '')
        }
        onMouseLeave?.(e)
      }}
      {...props}
    >
      {children}
      {arrow && <span>↗</span>}
    </button>
  )
}
