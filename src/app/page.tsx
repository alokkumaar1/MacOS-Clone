'use client'

import dynamic from 'next/dynamic'

const Desktop = dynamic(() => import('@/components/desktop/Desktop'), {
  ssr: false,
  loading: () => (
    <div className="w-screen h-screen bg-black flex items-center justify-center">
      <div className="text-white text-lg font-light">Loading...</div>
    </div>
  ),
})

export default function Home() {
  return <Desktop />
}
