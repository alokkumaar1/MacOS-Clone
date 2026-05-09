'use client'

import { useState, useRef, useEffect, useCallback } from 'react'
import { Play, Pause, SkipBack, SkipForward, Volume2, Repeat, Shuffle, Heart, Search, Plus, ChevronRight } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useSystemStore } from '@/store/systemStore'

interface Track {
  id: string; title: string; artist: string; album: string
  duration: number; artwork: string; color: string
}

const TRACKS: Track[] = [
  { id: '1', title: 'Blinding Lights', artist: 'The Weeknd', album: 'After Hours', duration: 200, artwork: '🎵', color: '#e53935' },
  { id: '2', title: 'Levitating', artist: 'Dua Lipa', album: 'Future Nostalgia', duration: 203, artwork: '🎶', color: '#8e24aa' },
  { id: '3', title: 'Stay', artist: 'The Kid LAROI', album: 'F*ck Love', duration: 141, artwork: '🎸', color: '#1e88e5' },
  { id: '4', title: 'Shivers', artist: 'Ed Sheeran', album: '=', duration: 207, artwork: '🎹', color: '#43a047' },
  { id: '5', title: 'Bad Habits', artist: 'Ed Sheeran', album: '=', duration: 231, artwork: '🎷', color: '#e65100' },
  { id: '6', title: 'Montero', artist: 'Lil Nas X', album: 'Montero', duration: 137, artwork: '🎺', color: '#6a1b9a' },
  { id: '7', title: 'Peaches', artist: 'Justin Bieber', album: 'Justice', duration: 198, artwork: '🥭', color: '#f57c00' },
  { id: '8', title: 'Kiss Me More', artist: 'Doja Cat ft. SZA', album: 'Planet Her', duration: 208, artwork: '💫', color: '#c2185b' },
  { id: '9', title: 'Good 4 U', artist: 'Olivia Rodrigo', album: 'SOUR', duration: 178, artwork: '🌟', color: '#00897b' },
  { id: '10', title: 'Butter', artist: 'BTS', album: 'Butter', duration: 164, artwork: '🧈', color: '#fdd835' },
]

const PLAYLISTS = [
  { id: '1', name: 'Favorites', count: 23, color: '#e53935' },
  { id: '2', name: 'Chill Vibes', count: 18, color: '#1e88e5' },
  { id: '3', name: 'Workout Mix', count: 31, color: '#43a047' },
  { id: '4', name: 'Late Night', count: 15, color: '#8e24aa' },
]

function formatTime(sec: number) {
  const m = Math.floor(sec / 60)
  const s = String(Math.floor(sec % 60)).padStart(2, '0')
  return `${m}:${s}`
}

export function Music() {
  const { settings } = useSystemStore()
  const dark = settings.darkMode

  const [currentTrack, setCurrentTrack] = useState<Track>(TRACKS[0])
  const [isPlaying, setIsPlaying] = useState(false)
  const [progress, setProgress] = useState(0)
  const [volume, setVolume] = useState(80)
  const [liked, setLiked] = useState<Set<string>>(new Set(['1', '3']))
  const [shuffle, setShuffle] = useState(false)
  const [repeat, setRepeat] = useState(false)
  const [activeSection, setActiveSection] = useState('library')
  const [searchQuery, setSearchQuery] = useState('')
  const progressTimer = useRef<NodeJS.Timeout>()

  useEffect(() => {
    if (isPlaying) {
      progressTimer.current = setInterval(() => {
        setProgress(p => {
          if (p >= currentTrack.duration) { handleNext(); return 0 }
          return p + 0.5
        })
      }, 500)
    } else {
      clearInterval(progressTimer.current)
    }
    return () => clearInterval(progressTimer.current)
  }, [isPlaying, currentTrack])

  const handleNext = useCallback(() => {
    const idx = TRACKS.findIndex(t => t.id === currentTrack.id)
    const next = shuffle
      ? TRACKS[Math.floor(Math.random() * TRACKS.length)]
      : TRACKS[(idx + 1) % TRACKS.length]
    setCurrentTrack(next)
    setProgress(0)
  }, [currentTrack, shuffle])

  const handlePrev = useCallback(() => {
    if (progress > 5) { setProgress(0); return }
    const idx = TRACKS.findIndex(t => t.id === currentTrack.id)
    const prev = TRACKS[(idx - 1 + TRACKS.length) % TRACKS.length]
    setCurrentTrack(prev)
    setProgress(0)
  }, [currentTrack, progress])

  const playTrack = (track: Track) => {
    setCurrentTrack(track)
    setProgress(0)
    setIsPlaying(true)
  }

  const filteredTracks = searchQuery
    ? TRACKS.filter(t => t.title.toLowerCase().includes(searchQuery.toLowerCase()) || t.artist.toLowerCase().includes(searchQuery.toLowerCase()))
    : TRACKS

  const bg = dark ? 'bg-[#1e1e1e]' : 'bg-white'
  const sidebarBg = dark ? 'bg-[#2a2a2c]' : 'bg-[#f5f5f5]'
  const textColor = dark ? 'text-white' : 'text-gray-900'
  const subText = dark ? 'text-white/50' : 'text-gray-500'
  const borderColor = dark ? 'border-white/8' : 'border-gray-100'
  const hoverBg = dark ? 'hover:bg-white/8' : 'hover:bg-gray-50'
  const activeBg = dark ? 'bg-white/12' : 'bg-gray-100'

  const progressPct = (progress / currentTrack.duration) * 100

  return (
    <div className={cn('flex h-full flex-col', bg, textColor)}>
      <div className="flex flex-1 min-h-0">
        {/* Sidebar */}
        <div className={cn('w-52 flex-shrink-0 border-r flex flex-col', sidebarBg, borderColor)}>
          <div className="p-3 space-y-0.5">
            {[
              { id: 'library', label: 'Library', icon: '🎵' },
              { id: 'recent', label: 'Recently Added', icon: '🕐' },
              { id: 'albums', label: 'Albums', icon: '💿' },
              { id: 'artists', label: 'Artists', icon: '🎤' },
              { id: 'songs', label: 'Songs', icon: '🎶' },
              { id: 'genres', label: 'Genres', icon: '🎸' },
            ].map(item => (
              <button
                key={item.id}
                onClick={() => setActiveSection(item.id)}
                className={cn('w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg text-xs transition-colors',
                  activeSection === item.id ? activeBg : hoverBg, textColor)}
              >
                <span>{item.icon}</span>
                <span className="font-medium">{item.label}</span>
              </button>
            ))}
          </div>

          <div className="px-3 mt-3">
            <div className={cn('flex items-center justify-between mb-2', subText)}>
              <span className="text-[11px] font-semibold uppercase tracking-wider">Playlists</span>
              <button className="hover:text-blue-500"><Plus size={13} /></button>
            </div>
            {PLAYLISTS.map(pl => (
              <button key={pl.id} className={cn('w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs', hoverBg, textColor)}>
                <div className="w-6 h-6 rounded flex items-center justify-center text-white text-xs font-bold"
                  style={{ background: pl.color }}>
                  ♪
                </div>
                <span>{pl.name}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Main content */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* Search */}
          <div className={cn('flex items-center gap-3 px-4 py-3 border-b', borderColor, dark ? 'bg-[#252525]' : 'bg-[#fafafa]')}>
            <div className="relative flex-1 max-w-xs">
              <Search size={13} className={cn('absolute left-2.5 top-1/2 -translate-y-1/2', subText)} />
              <input
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Search your library"
                className={cn('w-full pl-7 pr-3 py-1.5 rounded-lg text-xs outline-none',
                  dark ? 'bg-white/10 text-white placeholder-white/30' : 'bg-black/6 placeholder-gray-400')}
                style={{ userSelect: 'text' }}
              />
            </div>
            <span className={cn('text-sm font-semibold', textColor)}>
              {activeSection.charAt(0).toUpperCase() + activeSection.slice(1)}
            </span>
          </div>

          {/* Track list */}
          <div className="flex-1 overflow-y-auto">
            {/* Header row */}
            <div className={cn('grid px-4 py-2 text-[11px] font-semibold uppercase tracking-wider sticky top-0 z-10 border-b', subText, borderColor,
              dark ? 'bg-[#1e1e1e]' : 'bg-white')}
              style={{ gridTemplateColumns: '40px 1fr 1fr 60px' }}>
              <span>#</span><span>Title</span><span>Album</span><span className="text-right">Time</span>
            </div>
            {filteredTracks.map((track, i) => {
              const isActive = track.id === currentTrack.id
              return (
                <div
                  key={track.id}
                  onDoubleClick={() => playTrack(track)}
                  onClick={() => setCurrentTrack(track)}
                  className={cn('grid px-4 py-2 cursor-default transition-colors group rounded-lg mx-1',
                    isActive ? (dark ? 'bg-white/8' : 'bg-gray-100') : hoverBg)}
                  style={{ gridTemplateColumns: '40px 1fr 1fr 60px' }}
                >
                  {/* # / play indicator */}
                  <div className="flex items-center">
                    {isActive && isPlaying ? (
                      <span className="text-pink-500 text-xs font-bold animate-pulse">♫</span>
                    ) : (
                      <span className={cn('text-xs', isActive ? 'text-pink-500' : subText)}>{i + 1}</span>
                    )}
                  </div>
                  {/* Title + artist */}
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-8 h-8 rounded flex items-center justify-center text-lg flex-shrink-0"
                      style={{ background: track.color + '33' }}>
                      {track.artwork}
                    </div>
                    <div className="min-w-0">
                      <p className={cn('text-xs font-semibold truncate', isActive ? 'text-pink-500' : textColor)}>{track.title}</p>
                      <p className={cn('text-[11px] truncate', subText)}>{track.artist}</p>
                    </div>
                  </div>
                  {/* Album */}
                  <div className="flex items-center min-w-0">
                    <span className={cn('text-xs truncate', subText)}>{track.album}</span>
                  </div>
                  {/* Duration + heart */}
                  <div className="flex items-center justify-end gap-2">
                    <button
                      onClick={e => { e.stopPropagation(); setLiked(s => { const n = new Set(s); n.has(track.id) ? n.delete(track.id) : n.add(track.id); return n }) }}
                      className={cn('opacity-0 group-hover:opacity-100 transition-opacity', liked.has(track.id) ? 'text-pink-500 opacity-100' : subText)}
                    >
                      <Heart size={13} fill={liked.has(track.id) ? 'currentColor' : 'none'} />
                    </button>
                    <span className={cn('text-xs tabular-nums', subText)}>{formatTime(track.duration)}</span>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>

      {/* Player bar */}
      <div className={cn('flex-shrink-0 border-t px-4 py-3', borderColor, dark ? 'bg-[#252525]' : 'bg-[#fafafa]')}>
        <div className="flex items-center gap-4">
          {/* Track info */}
          <div className="flex items-center gap-3 w-56 flex-shrink-0">
            <div className="w-10 h-10 rounded-lg flex items-center justify-center text-xl flex-shrink-0"
              style={{ background: currentTrack.color + '33', boxShadow: `0 0 12px ${currentTrack.color}44` }}>
              {currentTrack.artwork}
            </div>
            <div className="min-w-0">
              <p className={cn('text-xs font-semibold truncate', textColor)}>{currentTrack.title}</p>
              <p className={cn('text-[11px] truncate', subText)}>{currentTrack.artist}</p>
            </div>
            <button onClick={() => setLiked(s => { const n = new Set(s); n.has(currentTrack.id) ? n.delete(currentTrack.id) : n.add(currentTrack.id); return n })}
              className={liked.has(currentTrack.id) ? 'text-pink-500' : subText}>
              <Heart size={14} fill={liked.has(currentTrack.id) ? 'currentColor' : 'none'} />
            </button>
          </div>

          {/* Controls + progress */}
          <div className="flex-1 flex flex-col items-center gap-1.5">
            <div className="flex items-center gap-5">
              <button onClick={() => setShuffle(s => !s)} className={shuffle ? 'text-pink-500' : subText}>
                <Shuffle size={15} />
              </button>
              <button onClick={handlePrev} className={cn('hover:text-pink-500 transition-colors', textColor)}>
                <SkipBack size={19} fill="currentColor" />
              </button>
              <button
                onClick={() => setIsPlaying(p => !p)}
                className="w-9 h-9 rounded-full bg-white flex items-center justify-center shadow-md hover:scale-105 transition-transform flex-shrink-0"
              >
                {isPlaying
                  ? <Pause size={18} fill="black" className="text-black" />
                  : <Play size={18} fill="black" className="text-black ml-0.5" />
                }
              </button>
              <button onClick={handleNext} className={cn('hover:text-pink-500 transition-colors', textColor)}>
                <SkipForward size={19} fill="currentColor" />
              </button>
              <button onClick={() => setRepeat(s => !s)} className={repeat ? 'text-pink-500' : subText}>
                <Repeat size={15} />
              </button>
            </div>

            {/* Progress bar */}
            <div className="flex items-center gap-2 w-full max-w-md">
              <span className={cn('text-[10px] tabular-nums w-8 text-right flex-shrink-0', subText)}>{formatTime(progress)}</span>
              <div className="flex-1 relative h-1 group">
                <div className={cn('h-full rounded-full', dark ? 'bg-white/15' : 'bg-gray-200')}>
                  <div className="h-full rounded-full bg-gray-400 group-hover:bg-pink-500 transition-colors"
                    style={{ width: `${progressPct}%` }} />
                </div>
                <input type="range" min={0} max={currentTrack.duration} value={progress}
                  onChange={e => setProgress(Number(e.target.value))}
                  className="absolute inset-0 w-full opacity-0 cursor-pointer" />
              </div>
              <span className={cn('text-[10px] tabular-nums w-8 flex-shrink-0', subText)}>{formatTime(currentTrack.duration)}</span>
            </div>
          </div>

          {/* Volume */}
          <div className="flex items-center gap-2 w-36 flex-shrink-0">
            <Volume2 size={14} className={subText} />
            <div className="flex-1 relative h-1">
              <div className={cn('h-full rounded-full', dark ? 'bg-white/15' : 'bg-gray-200')}>
                <div className="h-full rounded-full bg-gray-400" style={{ width: `${volume}%` }} />
              </div>
              <input type="range" min={0} max={100} value={volume}
                onChange={e => setVolume(Number(e.target.value))}
                className="absolute inset-0 w-full opacity-0 cursor-pointer" />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
