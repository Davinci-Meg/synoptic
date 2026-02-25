import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Synoptic Viewer',
  description: 'PDF Structure Visualization & Analysis',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen bg-synoptic-bg text-synoptic-text antialiased">
        {children}
      </body>
    </html>
  )
}
