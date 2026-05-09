import type { Metadata } from 'next'
import '@/styles/globals.css'

export const metadata: Metadata = {
  title: 'macOS Clone',
  description: 'A realistic macOS clone built with Next.js',
  manifest: '/manifest.json',
  icons: { icon: '/favicon.ico' },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="theme-color" content="#000000" />
      </head>
      <body className="overflow-hidden w-screen h-screen">
        {children}
      </body>
    </html>
  )
}
