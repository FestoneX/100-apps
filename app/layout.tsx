import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'InsureMatch Health - Georgia & Turkey',
  description: 'Privacy-first symptom-to-insurance matcher for Georgia and Turkey',
  manifest: '/manifest.json',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={`${inter.className} bg-stone-50 text-stone-800 min-h-screen`}>
        {children}
      </body>
    </html>
  )
}
