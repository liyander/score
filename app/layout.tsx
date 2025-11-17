import './globals.css'
import type { Metadata } from 'next'
import { PlayerProvider } from '@/components/PlayerProvider'

export const metadata: Metadata = {
  title: 'Score - Music Streaming',
  description: 'Stream music from YouTube with Score',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>
        <PlayerProvider>
          {children}
        </PlayerProvider>
      </body>
    </html>
  )
}
