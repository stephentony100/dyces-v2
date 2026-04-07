import type { Metadata } from 'next'
import { Space_Grotesk, Inter } from 'next/font/google'
import './globals.css'
import { SolanaWalletProvider } from '@/components/providers/WalletProvider'
import { AudioProvider } from '@/components/providers/AudioProvider'
import { SceneProvider } from '@/components/providers/SceneProvider'
import { SceneRoot } from '@/components/scene/SceneRoot'
import { DuckReactionProvider } from '@/components/providers/DuckReactionProvider'
import { Cursor } from '@/components/ui/Cursor'
import { Loader } from '@/components/ui/Loader'
import { ShareTooltip } from '@/components/ui/ShareTooltip'
import { Toast } from '@/components/ui/Toast'

const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  variable: '--font-display',
  weight: ['300', '400', '500', '600', '700'],
})

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-sans',
})

export const metadata: Metadata = {
  title: 'Dyces Fun — The Arena',
  description: '10,000 shares. Two sides. One resolution.',
  openGraph: {
    title: 'Dyces Fun — The Arena',
    description: '10,000 shares. Two sides. One resolution.',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className={`${spaceGrotesk.variable} ${inter.variable}`}>
      <body>
        <SolanaWalletProvider>
          <AudioProvider>
            <SceneProvider>

              {/*
                LAYER 0 — The 3D Scene (z-index: 0)
                Fixed, full viewport, never unmounts.
                All routes share this same canvas instance.
              */}
              <SceneRoot />
              <DuckReactionProvider />

              {/*
                LAYER 1 — UI Overlays (z-index: 10)
                Fixed, full viewport, pointer-events: none by default.
                Individual interactive elements override pointer-events.
                This is where page content renders.
              */}
              <div
                id="ui-layer"
                className="fixed inset-0 z-10 pointer-events-none"
              >
                {children}
              </div>

              {/*
                LAYER 2 — Cursor (z-index: 50)
                Always on top, never affected by page content.
              */}
              <Cursor />
              <ShareTooltip />
              <Toast />

              {/*
                LAYER 3 — Loader (z-index: 100)
                Covers everything until assets are ready.
              */}
              <Loader />

            </SceneProvider>
          </AudioProvider>
        </SolanaWalletProvider>
      </body>
    </html>
  )
}
