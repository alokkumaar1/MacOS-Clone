'use client'

import { useState } from 'react'
import { Search, Grid, Heart, Share2, Trash2, ChevronLeft, ZoomIn } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useSystemStore } from '@/store/systemStore'
import { motion, AnimatePresence } from 'framer-motion'

const PHOTO_COLORS = [
  '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7', '#DDA0DD',
  '#98D8C8', '#F7DC6F', '#BB8FCE', '#85C1E9', '#F1948A', '#82E0AA',
  '#F8C471', '#AED6F1', '#D7BDE2', '#A9DFBF', '#FDEBD0', '#D5D8DC',
  '#FF9FF3', '#54A0FF', '#5F27CD', '#48DBFB', '#FF9F43', '#EE5A24',
]

const EMOJIS = ['🌅', '🏔️', '🌊', '🌸', '🌿', '🦋', '🌙', '⭐', '🎨', '🏙️', '🌺', '🦅',
  '🌻', '🎭', '🌈', '🦁', '🐬', '🌴', '🎪', '🦜', '🌵', '🎠', '🏄', '🦚']

interface Photo {
  id: string; emoji: string; color: string; title: string
  date: string; liked: boolean; width: number; height: number
}

const PHOTOS: Photo[] = EMOJIS.map((emoji, i) => ({
  id: String(i + 1),
  emoji,
  color: PHOTO_COLORS[i % PHOTO_COLORS.length],
  title: `Photo ${i + 1}`,
  date: new Date(Date.now() - i * 86400000 * Math.floor(Math.random() * 7)).toLocaleDateString(),
  liked: i % 5 === 0,
  width: [1, 1, 1.5, 1, 0.75][i % 5],
  height: [1, 1.5, 1, 1, 1][i % 5],
}))

const ALBUMS = [
  { id: 'recents', name: 'Recents', count: PHOTOS.length, emoji: '🕐' },
  { id: 'favorites', name: 'Favorites', count: PHOTOS.filter(p => p.liked).length, emoji: '❤️' },
  { id: 'nature', name: 'Nature', count: 8, emoji: '🌿' },
  { id: 'travel', name: 'Travel', count: 12, emoji: '✈️' },
  { id: 'food', name: 'Food', count: 6, emoji: '🍕' },
]

export function Photos() {
  const { settings } = useSystemStore()
  const dark = settings.darkMode
  const [photos, setPhotos] = useState(PHOTOS)
  const [selectedAlbum, setSelectedAlbum] = useState('recents')
  const [selectedPhoto, setSelectedPhoto] = useState<Photo | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [gridSize, setGridSize] = useState<'small' | 'medium' | 'large'>('medium')

  const toggleLike = (id: string) => {
    setPhotos(prev => prev.map(p => p.id === id ? { ...p, liked: !p.liked } : p))
    if (selectedPhoto?.id === id) setSelectedPhoto(prev => prev ? { ...prev, liked: !prev.liked } : null)
  }

  const filteredPhotos = photos.filter(p => {
    if (selectedAlbum === 'favorites') return p.liked
    return !searchQuery || p.title.toLowerCase().includes(searchQuery.toLowerCase())
  })

  const colCount = gridSize === 'small' ? 8 : gridSize === 'medium' ? 5 : 3
  const bg = dark ? 'bg-[#1e1e1e]' : 'bg-white'
  const sidebarBg = dark ? 'bg-[#2a2a2c]' : 'bg-[#f5f5f5]'
  const textColor = dark ? 'text-white' : 'text-gray-900'
  const subText = dark ? 'text-white/50' : 'text-gray-500'
  const borderColor = dark ? 'border-white/8' : 'border-gray-100'

  return (
    <div className={cn('flex h-full', bg, textColor)}>
      {/* Sidebar */}
      <div className={cn('w-48 flex-shrink-0 border-r py-3 flex flex-col', sidebarBg, borderColor)}>
        <div className="px-3 mb-1">
          <p className={cn('text-[11px] font-semibold uppercase tracking-wider mb-1', subText)}>Library</p>
          {[
            { id: 'recents', label: 'Photos', icon: '📷' },
            { id: 'memories', label: 'Memories', icon: '⭐' },
            { id: 'people', label: 'People', icon: '👤' },
            { id: 'places', label: 'Places', icon: '📍' },
          ].map(item => (
            <button key={item.id} onClick={() => setSelectedAlbum(item.id)}
              className={cn('w-full flex items-center gap-2 px-2 py-1.5 rounded-lg text-xs transition-colors',
                selectedAlbum === item.id ? (dark ? 'bg-white/12' : 'bg-gray-200') : (dark ? 'hover:bg-white/8' : 'hover:bg-gray-100'),
                textColor)}>
              <span>{item.icon}</span>
              <span>{item.label}</span>
            </button>
          ))}
        </div>

        <div className="px-3 mt-3">
          <p className={cn('text-[11px] font-semibold uppercase tracking-wider mb-1', subText)}>Albums</p>
          {ALBUMS.map(album => (
            <button key={album.id} onClick={() => setSelectedAlbum(album.id)}
              className={cn('w-full flex items-center gap-2 px-2 py-1.5 rounded-lg text-xs transition-colors',
                selectedAlbum === album.id ? (dark ? 'bg-white/12' : 'bg-gray-200') : (dark ? 'hover:bg-white/8' : 'hover:bg-gray-100'),
                textColor)}>
              <span>{album.emoji}</span>
              <span className="flex-1 text-left">{album.name}</span>
              <span className={cn('text-[10px]', subText)}>{album.count}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Main area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Toolbar */}
        <div className={cn('flex items-center gap-2 px-4 py-2 border-b', borderColor, dark ? 'bg-[#252525]' : 'bg-[#fafafa]')}>
          <span className="text-sm font-semibold flex-1">{ALBUMS.find(a => a.id === selectedAlbum)?.name || 'All Photos'}</span>

          {/* Grid size */}
          <div className={cn('flex rounded-md overflow-hidden border', borderColor)}>
            {(['small', 'medium', 'large'] as const).map(size => (
              <button key={size} onClick={() => setGridSize(size)}
                className={cn('p-1.5 transition-colors',
                  gridSize === size ? 'bg-blue-500 text-white' : (dark ? 'hover:bg-white/8 text-white/50' : 'hover:bg-gray-100 text-gray-500'))}>
                <Grid size={size === 'small' ? 11 : size === 'medium' ? 13 : 15} />
              </button>
            ))}
          </div>

          <div className="relative">
            <Search size={12} className={cn('absolute left-2 top-1/2 -translate-y-1/2', subText)} />
            <input value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search" className={cn('pl-6 pr-2 py-1 rounded-md text-xs outline-none w-28',
                dark ? 'bg-white/8 text-white placeholder-white/30' : 'bg-black/6 placeholder-gray-400')}
              style={{ userSelect: 'text' }} />
          </div>
        </div>

        {/* Photo grid */}
        <div className="flex-1 overflow-y-auto p-2">
          <div className="grid gap-1" style={{ gridTemplateColumns: `repeat(${colCount}, 1fr)` }}>
            {filteredPhotos.map(photo => (
              <motion.div
                key={photo.id}
                layout
                className="relative cursor-pointer group rounded-md overflow-hidden"
                style={{ aspectRatio: '1' }}
                onClick={() => setSelectedPhoto(photo)}
                whileHover={{ scale: 1.02 }}
                transition={{ duration: 0.15 }}
              >
                <div className="absolute inset-0 flex items-center justify-center text-4xl"
                  style={{ background: photo.color + '88', fontSize: gridSize === 'small' ? 20 : gridSize === 'medium' ? 30 : 48 }}>
                  {photo.emoji}
                </div>
                {/* Hover overlay */}
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors" />
                {/* Like button */}
                <button
                  className={cn('absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity',
                    photo.liked && 'opacity-100')}
                  onClick={e => { e.stopPropagation(); toggleLike(photo.id) }}
                >
                  <Heart size={gridSize === 'small' ? 12 : 16}
                    className={photo.liked ? 'text-pink-500' : 'text-white'}
                    fill={photo.liked ? 'currentColor' : 'none'} />
                </button>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Count */}
        <div className={cn('px-4 py-1 border-t text-xs', borderColor, subText, dark ? 'bg-[#252525]' : 'bg-[#fafafa]')}>
          {filteredPhotos.length} Photos
        </div>
      </div>

      {/* Lightbox */}
      <AnimatePresence>
        {selectedPhoto && (
          <motion.div
            className="absolute inset-0 bg-black/90 z-50 flex flex-col"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedPhoto(null)}
          >
            {/* Toolbar */}
            <div className="flex items-center justify-between px-4 py-3" onClick={e => e.stopPropagation()}>
              <button onClick={() => setSelectedPhoto(null)} className="text-white/70 hover:text-white flex items-center gap-1 text-sm">
                <ChevronLeft size={16} /> Photos
              </button>
              <div className="flex items-center gap-3">
                <button onClick={() => toggleLike(selectedPhoto.id)}>
                  <Heart size={18} className={selectedPhoto.liked ? 'text-pink-500' : 'text-white/70'}
                    fill={selectedPhoto.liked ? 'currentColor' : 'none'} />
                </button>
                <button className="text-white/70 hover:text-white"><Share2 size={18} /></button>
                <button className="text-red-400 hover:text-red-300"><Trash2 size={18} /></button>
              </div>
            </div>

            {/* Photo */}
            <div className="flex-1 flex items-center justify-center">
              <motion.div
                className="rounded-2xl flex items-center justify-center"
                style={{ width: 400, height: 400, background: selectedPhoto.color + '55', fontSize: 120 }}
                initial={{ scale: 0.8 }}
                animate={{ scale: 1 }}
                exit={{ scale: 0.8 }}
                onClick={e => e.stopPropagation()}
              >
                {selectedPhoto.emoji}
              </motion.div>
            </div>

            {/* Caption */}
            <div className="text-center pb-6 text-white/60 text-sm">
              {selectedPhoto.title} · {selectedPhoto.date}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
