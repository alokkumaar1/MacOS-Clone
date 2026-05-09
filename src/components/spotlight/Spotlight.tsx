'use client'
import { useState, useEffect, useRef, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useSystemStore } from '@/store/systemStore'
import { APP_REGISTRY, APP_ICON_COLORS } from '@/lib/apps'
import type { AppId } from '@/types'
import { Search, Command } from 'lucide-react'

const ALL_APPS = Object.values(APP_REGISTRY).filter(a => a.id !== 'launchpad')

const SUGGESTIONS = [
  'Weather in New York', 'Convert 100 USD to EUR', 'What is 2+2?',
  'Remind me at 5pm', 'Open Terminal', 'Search Wikipedia',
]

export function Spotlight() {
  const { isSpotlightOpen, closeSpotlight, openWindow } = useSystemStore()
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (isSpotlightOpen) { setQuery(''); setSelected(0); setTimeout(() => inputRef.current?.focus(), 80) }
  }, [isSpotlightOpen])

  const results = query.trim()
    ? ALL_APPS.filter(a => a.name.toLowerCase().includes(query.toLowerCase()) || a.description.toLowerCase().includes(query.toLowerCase()))
    : []

  const webResult = query.trim()
    ? [{ id: 'web', name: `Search the web for "${query}"`, icon: '🌐', description: 'Web Search', isWeb: true }]
    : []

  const allResults = [...results.map(a => ({ ...a, isWeb: false })), ...webResult]

  const handleKey = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Escape') { closeSpotlight(); return }
    if (e.key === 'ArrowDown') { e.preventDefault(); setSelected(s => Math.min(s + 1, allResults.length - 1)) }
    if (e.key === 'ArrowUp') { e.preventDefault(); setSelected(s => Math.max(s - 1, 0)) }
    if (e.key === 'Enter' && allResults[selected]) {
      if (!allResults[selected].isWeb) openWindow(allResults[selected].id as AppId)
      closeSpotlight()
    }
  }, [allResults, selected, closeSpotlight, openWindow])

  return (
    <AnimatePresence>
      {isSpotlightOpen && (
        <motion.div
          className="spotlight-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={closeSpotlight}
        >
          <motion.div
            className="spotlight-box"
            initial={{ scale: 0.90, opacity: 0, y: -20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.90, opacity: 0, y: -20 }}
            transition={{ type: 'spring', stiffness: 340, damping: 28 }}
            onClick={e => e.stopPropagation()}
          >
            {/* Input */}
            <div className="flex items-center px-5 py-4 border-b border-black/8">
              <Search size={20} className="text-black/35 mr-3 flex-shrink-0" strokeWidth={2.5} />
              <input
                ref={inputRef}
                value={query}
                onChange={e => { setQuery(e.target.value); setSelected(0) }}
                onKeyDown={handleKey}
                placeholder="Spotlight Search"
                className="flex-1 bg-transparent outline-none text-[22px] font-light text-black/90 placeholder-black/25"
                style={{ userSelect: 'text' }}
              />
              {query && (
                <button onClick={() => setQuery('')} className="text-black/25 hover:text-black/50 text-base px-1 transition-colors">✕</button>
              )}
            </div>

            {/* Results */}
            {allResults.length > 0 ? (
              <div className="py-2 overflow-y-auto" style={{ maxHeight: '55vh' }}>
                {results.length > 0 && (
                  <div>
                    <p className="px-5 pt-2 pb-1 text-[11px] font-semibold text-black/40 uppercase tracking-wider">Applications</p>
                    {results.map((app, i) => (
                      <button
                        key={app.id}
                        onClick={() => { openWindow(app.id as AppId); closeSpotlight() }}
                        className="w-full flex items-center gap-3 px-4 py-2.5 mx-1 rounded-xl text-left transition-colors"
                        style={{ width: 'calc(100% - 8px)', background: selected === i ? 'rgba(0,122,255,0.14)' : 'transparent' }}
                        onMouseEnter={() => setSelected(i)}
                      >
                        <div className="w-9 h-9 rounded-xl flex items-center justify-center text-xl flex-shrink-0"
                          style={{ background: APP_ICON_COLORS[app.id as AppId] || '#666' }}>
                          {app.icon}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold text-black/90 truncate">{app.name}</p>
                          <p className="text-xs text-black/45 truncate">{app.description}</p>
                        </div>
                        {selected === i && <span className="text-xs text-black/30">↵</span>}
                      </button>
                    ))}
                  </div>
                )}
                {webResult.length > 0 && (
                  <div>
                    <p className="px-5 pt-3 pb-1 text-[11px] font-semibold text-black/40 uppercase tracking-wider">Siri Suggestions</p>
                    <button
                      onClick={closeSpotlight}
                      className="w-full flex items-center gap-3 px-4 py-2.5 mx-1 rounded-xl text-left"
                      style={{ width: 'calc(100% - 8px)', background: selected === results.length ? 'rgba(0,122,255,0.14)' : 'transparent' }}
                    >
                      <div className="w-9 h-9 rounded-xl flex items-center justify-center text-xl flex-shrink-0 bg-blue-100">🌐</div>
                      <div>
                        <p className="text-sm font-semibold text-black/90">Search the web for &ldquo;{query}&rdquo;</p>
                        <p className="text-xs text-black/45">Web Search</p>
                      </div>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="py-10 flex flex-col items-center gap-3 text-black/25">
                <Command size={36} strokeWidth={1} />
                <p className="text-sm">{query ? `No results for "${query}"` : 'Type to search apps, files, and more'}</p>
                {!query && (
                  <div className="flex flex-wrap gap-2 justify-center mt-2 px-8">
                    {SUGGESTIONS.map(s => (
                      <button key={s} onClick={() => setQuery(s)}
                        className="text-xs px-3 py-1.5 rounded-full bg-black/6 text-black/50 hover:bg-black/10 transition-colors">
                        {s}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
