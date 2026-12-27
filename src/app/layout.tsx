import type { Metadata, Viewport } from 'next'
import { connection } from 'next/server'
import './globals.css'

// The home page is plain HTML built by scripts/build-story.mjs. This layout only wraps the 404 page.
export const metadata: Metadata = {
  title: { default: 'Amin Kaibov', template: '%s — Amin Kaibov' },
  icons: { icon: '/favicon.ico', apple: '/apple-touch-icon.png' },
}

export const viewport: Viewport = { themeColor: '#070707' }

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  // Rendered per request so the proxy's CSP nonce reaches Next's scripts.
  await connection()
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
