'use client'

import { useState } from 'react'
import { Search, Star, Download, ChevronRight } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useSystemStore } from '@/store/systemStore'

interface AppListing {
  id: string; name: string; developer: string; category: string
  rating: number; reviews: number; icon: string; color: string
  price: string; description: string; isInstalled: boolean; size: string
}

const FEATURED_APPS: AppListing[] = [
  { id: 'a1', name: 'Notion', developer: 'Notion Labs', category: 'Productivity', rating: 4.8, reviews: 124000, icon: '📝', color: '#000', price: 'Free', description: 'All-in-one workspace for notes, tasks, wikis, and databases.', isInstalled: false, size: '42 MB' },
  { id: 'a2', name: 'Figma', developer: 'Figma Inc.', category: 'Design', rating: 4.9, reviews: 89000, icon: '🎨', color: '#F24E1E', price: 'Free', description: 'The collaborative interface design tool.', isInstalled: false, size: '156 MB' },
  { id: 'a3', name: '1Password', developer: 'AgileBits', category: 'Utilities', rating: 4.7, reviews: 56000, icon: '🔐', color: '#1A8CFF', price: '$35.99/yr', description: 'Password manager and secure digital wallet.', isInstalled: false, size: '28 MB' },
  { id: 'a4', name: 'Bear', developer: 'Shiny Frog', category: 'Productivity', rating: 4.6, reviews: 43000, icon: '🐻', color: '#FF3D00', price: 'Free', description: 'Beautiful, focused note-taking for iPhone, iPad, and Mac.', isInstalled: true, size: '14 MB' },
  { id: 'a5', name: 'Affinity Photo', developer: 'Serif Labs', category: 'Photo & Video', rating: 4.8, reviews: 78000, icon: '📸', color: '#7B2FF7', price: '$69.99', description: 'Professional photo editing and retouching.', isInstalled: false, size: '820 MB' },
  { id: 'a6', name: 'Spark Mail', developer: 'Readdle', category: 'Productivity', rating: 4.5, reviews: 32000, icon: '✉️', color: '#FF4040', price: 'Free', description: 'Smart, beautiful, and collaborative email client.', isInstalled: false, size: '52 MB' },
  { id: 'a7', name: 'CleanMyMac', developer: 'MacPaw', category: 'Utilities', rating: 4.4, reviews: 98000, icon: '🧹', color: '#00C2FF', price: '$89.95/yr', description: 'The ultimate Mac optimization tool.', isInstalled: false, size: '34 MB' },
  { id: 'a8', name: 'Tot', developer: 'iconfactory', category: 'Productivity', rating: 4.3, reviews: 12000, icon: '📋', color: '#5856D6', price: '$19.99', description: 'A tiny multi-scratchpad for your Mac.', isInstalled: true, size: '8 MB' },
]

const CATEGORIES = ['All', 'Productivity', 'Design', 'Utilities', 'Photo & Video', 'Developer Tools', 'Games', 'Music']

function Stars({ rating }: { rating: number }) {
  return (
    <div className="flex items-center gap-0.5">
      {[1,2,3,4,5].map(i => (
        <Star key={i} size={10}
          className={i <= Math.round(rating) ? 'text-yellow-400' : 'text-gray-300'}
          fill={i <= Math.round(rating) ? 'currentColor' : 'none'} />
      ))}
    </div>
  )
}

export function AppStore() {
  const { settings } = useSystemStore()
  const dark = settings.darkMode
  const [apps, setApps] = useState(FEATURED_APPS)
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedApp, setSelectedApp] = useState<AppListing | null>(null)
  const [installing, setInstalling] = useState<string | null>(null)

  const filtered = apps.filter(a => {
    const matchesCat = selectedCategory === 'All' || a.category === selectedCategory
    const matchesSearch = !searchQuery || a.name.toLowerCase().includes(searchQuery.toLowerCase())
    return matchesCat && matchesSearch
  })

  const handleInstall = (app: AppListing) => {
    if (app.isInstalled) return
    setInstalling(app.id)
    setTimeout(() => {
      setApps(prev => prev.map(a => a.id === app.id ? { ...a, isInstalled: true } : a))
      if (selectedApp?.id === app.id) setSelectedApp(prev => prev ? { ...prev, isInstalled: true } : null)
      setInstalling(null)
    }, 2000)
  }

  const bg = dark ? 'bg-[#1e1e1e]' : 'bg-[#f5f5f5]'
  const cardBg = dark ? 'bg-[#2c2c2e]' : 'bg-white'
  const textColor = dark ? 'text-white' : 'text-gray-900'
  const subText = dark ? 'text-white/50' : 'text-gray-500'
  const borderColor = dark ? 'border-white/8' : 'border-gray-100'

  if (selectedApp) {
    return (
      <div className={cn('h-full flex flex-col', bg, textColor)}>
        {/* App detail toolbar */}
        <div className={cn('flex items-center gap-3 px-4 py-3 border-b', borderColor, dark ? 'bg-[#252525]' : 'bg-white')}>
          <button onClick={() => setSelectedApp(null)} className="text-blue-500 text-sm flex items-center gap-1">
            ← App Store
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {/* Hero */}
          <div className="flex items-start gap-5 mb-8">
            <div className="w-24 h-24 rounded-2xl flex items-center justify-center text-5xl flex-shrink-0"
              style={{ background: selectedApp.color + '22', boxShadow: '0 4px 20px rgba(0,0,0,0.15)' }}>
              {selectedApp.icon}
            </div>
            <div className="flex-1">
              <h1 className="text-2xl font-bold">{selectedApp.name}</h1>
              <p className={cn('text-sm mt-1', subText)}>{selectedApp.developer}</p>
              <div className="flex items-center gap-2 mt-2">
                <Stars rating={selectedApp.rating} />
                <span className={cn('text-xs', subText)}>{selectedApp.reviews.toLocaleString()} ratings</span>
              </div>
              <div className="flex items-center gap-3 mt-3">
                <button
                  onClick={() => handleInstall(selectedApp)}
                  disabled={selectedApp.isInstalled || installing === selectedApp.id}
                  className={cn('px-5 py-2 rounded-full text-sm font-semibold transition-all',
                    selectedApp.isInstalled ? 'bg-gray-200 text-gray-500 cursor-default' :
                    installing === selectedApp.id ? 'bg-blue-300 text-white cursor-wait' :
                    'bg-blue-500 text-white hover:bg-blue-600')}
                >
                  {selectedApp.isInstalled ? 'Open' : installing === selectedApp.id ? 'Installing…' : selectedApp.price === 'Free' ? 'Get' : selectedApp.price}
                </button>
                <span className={cn('text-xs', subText)}>{selectedApp.size}</span>
              </div>
            </div>
          </div>

          {/* Description */}
          <div className={cn('rounded-xl p-4 mb-4', cardBg)}>
            <h3 className="font-semibold mb-2">Description</h3>
            <p className={cn('text-sm leading-relaxed', subText)}>{selectedApp.description}</p>
          </div>

          {/* Info */}
          <div className={cn('rounded-xl overflow-hidden', cardBg)}>
            {[
              { label: 'Category', value: selectedApp.category },
              { label: 'Developer', value: selectedApp.developer },
              { label: 'Size', value: selectedApp.size },
              { label: 'Rating', value: `${selectedApp.rating} / 5.0` },
            ].map((row, i, arr) => (
              <div key={row.label} className={cn('flex items-center justify-between px-4 py-3',
                i < arr.length - 1 ? `border-b ${borderColor}` : '')}>
                <span className={cn('text-sm', subText)}>{row.label}</span>
                <span className="text-sm font-medium">{row.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className={cn('h-full flex flex-col', bg, textColor)}>
      {/* Toolbar */}
      <div className={cn('flex items-center gap-3 px-4 py-3 border-b', borderColor, dark ? 'bg-[#252525]' : 'bg-white')}>
        <div className="relative flex-1 max-w-xs">
          <Search size={13} className={cn('absolute left-2.5 top-1/2 -translate-y-1/2', subText)} />
          <input value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
            placeholder="Search App Store"
            className={cn('w-full pl-7 pr-3 py-1.5 rounded-lg text-xs outline-none',
              dark ? 'bg-white/10 placeholder-white/30' : 'bg-black/6 placeholder-gray-400')}
            style={{ userSelect: 'text' }} />
        </div>
      </div>

      {/* Category tabs */}
      <div className={cn('flex gap-1 px-4 py-2 border-b overflow-x-auto', borderColor, dark ? 'bg-[#252525]' : 'bg-white')}>
        {CATEGORIES.map(cat => (
          <button key={cat} onClick={() => setSelectedCategory(cat)}
            className={cn('px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap transition-colors flex-shrink-0',
              selectedCategory === cat ? 'bg-blue-500 text-white' : cn(subText, dark ? 'hover:bg-white/8' : 'hover:bg-gray-100'))}>
            {cat}
          </button>
        ))}
      </div>

      {/* Apps grid */}
      <div className="flex-1 overflow-y-auto p-4">
        {!searchQuery && selectedCategory === 'All' && (
          <div className={cn('rounded-2xl overflow-hidden mb-6 p-6', cardBg)}
            style={{ background: 'linear-gradient(135deg, #667eea, #764ba2)' }}>
            <p className="text-white/70 text-sm font-medium">Featured</p>
            <h2 className="text-white text-2xl font-bold mt-1">Editor's Choice</h2>
            <p className="text-white/80 text-sm mt-1">Curated apps for creativity and productivity</p>
          </div>
        )}

        <div className="space-y-2">
          {filtered.map((app, i) => (
            <div key={app.id}
              onClick={() => setSelectedApp(app)}
              className={cn('flex items-center gap-3 p-3 rounded-xl cursor-pointer transition-colors', cardBg, dark ? 'hover:bg-white/8' : 'hover:bg-gray-50')}>
              <div className="w-14 h-14 rounded-xl flex items-center justify-center text-3xl flex-shrink-0"
                style={{ background: app.color + '22' }}>
                {app.icon}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold truncate">{app.name}</p>
                <p className={cn('text-xs truncate', subText)}>{app.developer}</p>
                <div className="flex items-center gap-1 mt-0.5">
                  <Stars rating={app.rating} />
                  <span className={cn('text-[10px]', subText)}>{(app.reviews / 1000).toFixed(0)}K</span>
                </div>
              </div>
              <div className="flex flex-col items-end gap-1">
                <button
                  onClick={e => { e.stopPropagation(); handleInstall(app) }}
                  disabled={app.isInstalled || installing === app.id}
                  className={cn('px-3 py-1 rounded-full text-xs font-semibold',
                    app.isInstalled ? 'bg-gray-100 text-gray-500' :
                    installing === app.id ? 'bg-blue-200 text-blue-500' :
                    'bg-blue-100 text-blue-600 hover:bg-blue-200')}
                >
                  {app.isInstalled ? 'Open' : installing === app.id ? '…' : 'Get'}
                </button>
                <span className={cn('text-[10px]', subText)}>{app.price}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
