import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        display: ['var(--font-display)', 'system-ui', 'sans-serif'],
        sans: ['var(--font-sans)', 'system-ui', 'sans-serif'],
        mono: ['var(--font-sans)', 'monospace'],
      },
      colors: {
        void: '#07080F',
        obsidian: '#0D0D1A',
        p1: {
          DEFAULT: '#9381FF',
          light: '#B8B8FF',
          dark: '#6B5CE7',
          glow: 'rgba(147,129,255,0.15)',
          border: 'rgba(147,129,255,0.25)',
          surface: 'rgba(147,129,255,0.06)',
        },
        p2: {
          DEFAULT: '#FFD8BE',
          light: '#FFEEDD',
          dark: '#E8A882',
          glow: 'rgba(255,216,190,0.15)',
          border: 'rgba(255,216,190,0.25)',
          surface: 'rgba(255,216,190,0.06)',
        },
        cream: '#F8F7FF',
        'cream-60': 'rgba(248,247,255,0.6)',
        'cream-40': 'rgba(248,247,255,0.4)',
        'cream-25': 'rgba(248,247,255,0.25)',
        'cream-15': 'rgba(248,247,255,0.15)',
        'cream-08': 'rgba(248,247,255,0.08)',
        'cream-04': 'rgba(248,247,255,0.04)',
      },
      fontSize: {
        'display-2xl': ['120px', { lineHeight: '1.0', letterSpacing: '-0.04em', fontWeight: '700' }],
        'display-xl': ['96px', { lineHeight: '1.0', letterSpacing: '-0.03em', fontWeight: '700' }],
        'display-lg': ['72px', { lineHeight: '1.02', letterSpacing: '-0.03em', fontWeight: '700' }],
        'display-md': ['56px', { lineHeight: '1.05', letterSpacing: '-0.02em', fontWeight: '700' }],
        'display-sm': ['40px', { lineHeight: '1.1', letterSpacing: '-0.02em', fontWeight: '600' }],
        'heading-xl': ['32px', { lineHeight: '1.15', letterSpacing: '-0.015em', fontWeight: '600' }],
        'heading-lg': ['24px', { lineHeight: '1.2', letterSpacing: '-0.01em', fontWeight: '600' }],
        'heading-md': ['20px', { lineHeight: '1.3', letterSpacing: '-0.01em', fontWeight: '600' }],
        'body-lg': ['16px', { lineHeight: '1.75', letterSpacing: '0em', fontWeight: '400' }],
        'body-md': ['14px', { lineHeight: '1.7', letterSpacing: '0em', fontWeight: '400' }],
        'body-sm': ['13px', { lineHeight: '1.65', letterSpacing: '0em', fontWeight: '400' }],
        'label-lg': ['12px', { lineHeight: '1', letterSpacing: '0.15em', fontWeight: '500' }],
        'label-md': ['11px', { lineHeight: '1', letterSpacing: '0.18em', fontWeight: '500' }],
        'label-sm': ['10px', { lineHeight: '1', letterSpacing: '0.22em', fontWeight: '500' }],
        'data-lg': ['22px', { lineHeight: '1', letterSpacing: '-0.02em', fontWeight: '400' }],
        'data-md': ['18px', { lineHeight: '1', letterSpacing: '-0.02em', fontWeight: '400' }],
        'data-sm': ['14px', { lineHeight: '1', letterSpacing: '-0.01em', fontWeight: '400' }],
      },
      spacing: {
        '18': '72px',
        '22': '88px',
        '26': '104px',
        '30': '120px',
        '34': '136px',
        '42': '168px',
        '50': '200px',
        '58': '232px',
        '66': '264px',
        'page': '64px',
        'section': '120px',
      },
      letterSpacing: {
        'tightest': '-0.04em',
        'tighter': '-0.03em',
        'tight': '-0.02em',
        'snug': '-0.01em',
        'wide': '0.1em',
        'wider': '0.15em',
        'widest': '0.22em',
        'ultra': '0.35em',
      },
      backgroundImage: {
        'gradient-brand': 'linear-gradient(135deg, #9381FF 0%, #B8B8FF 50%, #FFD8BE 100%)',
        'gradient-p1': 'linear-gradient(135deg, #9381FF 0%, #B8B8FF 100%)',
        'gradient-p2': 'linear-gradient(135deg, #FFEEDD 0%, #FFD8BE 100%)',
        'gradient-text': 'linear-gradient(90deg, #9381FF 0%, #B8B8FF 40%, #FFD8BE 80%)',
      },
      animation: {
        'pulse-slow': 'pulse 3s ease-in-out infinite',
        'float': 'float 4s ease-in-out infinite',
        'pip-pulse': 'pipPulse 1.5s ease-in-out infinite',
        'scroll-line': 'scrollLine 2s ease-in-out infinite',
        'reveal-up': 'revealUp 0.9s cubic-bezier(0.16, 1, 0.3, 1) forwards',
        'count-up': 'countUp 1s ease-out forwards',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-8px)' },
        },
        pipPulse: {
          '0%, 100%': {
            opacity: '0.3',
            boxShadow: '0 0 4px rgba(147,129,255,0.3)',
          },
          '50%': {
            opacity: '1',
            boxShadow: '0 0 16px rgba(147,129,255,0.8), 0 0 32px rgba(147,129,255,0.4)',
          },
        },
        scrollLine: {
          '0%, 100%': { opacity: '0.2', transform: 'scaleY(0.6) translateY(-4px)' },
          '50%': { opacity: '0.8', transform: 'scaleY(1) translateY(4px)' },
        },
        revealUp: {
          from: {
            opacity: '0',
            transform: 'translateY(24px)',
            clipPath: 'inset(100% 0 0 0)',
          },
          to: {
            opacity: '1',
            transform: 'translateY(0)',
            clipPath: 'inset(0% 0 0 0)',
          },
        },
      },
    },
  },
  plugins: [],
}

export default config
