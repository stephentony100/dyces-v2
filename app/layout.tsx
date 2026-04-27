import type { Metadata } from 'next'
import { Playfair_Display, Inter } from 'next/font/google'
import './globals.css'

const playfairDisplay = Playfair_Display({
  subsets: ['latin'],
  variable: '--font-heading',
  weight: ['400', '500', '600', '700', '800', '900'],
})

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-body',
})

export const metadata: Metadata = {
  title: 'Cove — Creative Agency',
  description: 'A boutique creative agency building brand identities, digital experiences, and strategies for founders who take design seriously.',
  openGraph: {
    title: 'Cove — Creative Agency',
    description: 'A boutique creative agency building brand identities, digital experiences, and strategies for founders who take design seriously.',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className={`${playfairDisplay.variable} ${inter.variable}`}>
      <body className="bg-cove-cream text-cove-black">
        {children}
      </body>
    </html>
  )
}
