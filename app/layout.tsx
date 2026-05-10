import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'ZK Lottery — Provably Fair on Fermah',
  description: 'A zero-knowledge lottery where every draw is cryptographically provable. Powered by Fermah.',
  openGraph: {
    title: 'ZK Lottery — Provably Fair',
    description: 'Zero-knowledge proof lottery. No trust required.',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
