import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'Mapbox Earth Recorder - Open Source by Wplace.ai',
  description: 'Open source Earth zoom animation recording tool by Wplace.ai. Create professional videos showcasing locations, travel routes, and geographic stories.',
  keywords: 'mapbox, earth, recorder, animation, video, nextjs, zoom, world, map, wplace.ai, location, geography, travel, open-source',
  authors: [{ name: 'Wplace.ai', url: 'https://wplace.ai' }],
  viewport: 'width=device-width, initial-scale=1',
  robots: 'index, follow',
  openGraph: {
    title: 'Mapbox Earth Recorder - Open Source by Wplace.ai',
    description: 'Create stunning Earth zoom videos showcasing locations and travel routes with this open source tool.',
    url: 'https://wplace.ai',
    siteName: 'Wplace.ai',
    type: 'website',
  }
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={inter.className}>
        {children}
      </body>
    </html>
  )
}