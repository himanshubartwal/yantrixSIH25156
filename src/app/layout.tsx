import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Yantrix - Exploring Ancient Astronomical Instruments',
  description: 'Discover the geometry and beauty of ancient astronomical instruments. Interactive yantra calculator and visualization.',
  keywords: 'yantra, astronomy, ancient instruments, Jantar Mantar, sundial, astronomical calculator',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className="antialiased">
        {children}
      </body>
    </html>
  )
}
