'use client'
import { useState, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useSystemStore } from '@/store/systemStore'
import { APP_REGISTRY, APP_ICON_COLORS } from '@/lib/apps'
import type { AppId } from '@/types'
import { Search } from 'lucide-react'

const ALL = Object.values(APP_REGISTRY).filter(a => a.id !== 'launchpad')

export function Launchpad() {
  const { isLaunchpadOpen, toggleLaunchpad, openWindow } = useSystemStore()
  const [query, setQuery] = useState('')

  const filtered = query
    ? ALL.filter(a => a.name.toLowerCase().includes(query.toLowerCase()))
    : ALL

  const open = useCallback((id: AppId) => {
    openWindow(id); toggleLaunchpad()
  }, [openWindow, toggleLaunchpad])

  return (
    <AnimatePresence>
      {isLaunchpadOpen && (
        <motion.div
          className="fixed inset-0 z-[9800] flex flex-col items-center"
          style={{ background: 'rgba(0,0,0,0.65)', backdropFilter: 'blur(40px)' }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          onClick={toggleLaunchpad}
        >
          {/* Search bar */}
          <motion.div
            initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05, duration: 0.3, ease: [0.16,1,0.3,1] }}
            className="mt-16 mb-10" onClick={e => e.stopPropagation()}
          >
            <div className="flex items-center gap-2.5 px-4 py-2.5 rounded-xl"
              style={{ background: 'rgba(255,255,255,0.18)', backdropFilter: 'blur(12px)', width: 260, border: '0.5px solid rgba(255,255,255,0.25)' }}>
              <Search size={15} className="text-white/60" />
              <input value={query} onChange={e => setQuery(e.target.value)}
                placeholder="Search" autoFocus
                className="bg-transparent outline-none text-white text-sm placeholder-white/45 w-full"
                style={{ userSelect: 'text' }} />
            </div>
          </motion.div>

          {/* App grid */}
          <div className="grid gap-y-8 gap-x-6 px-12 overflow-y-auto"
            style={{ gridTemplateColumns: 'repeat(auto-fill, 100px)', maxHeight: 'calc(100vh - 220px)' }}
            onClick={e => e.stopPropagation()}>
            {filtered.map((app, i) => (
              <motion.button
                key={app.id}
                initial={{ opacity: 0, scale: 0.6, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ delay: i * 0.025, type: 'spring', stiffness: 320, damping: 26 }}
                whileHover={{ scale: 1.14, y: -4 }}
                whileTap={{ scale: 0.94 }}
                onClick={() => open(app.id as AppId)}
                className="flex flex-col items-center gap-2.5"
              >
                <div className="app-icon flex items-center justify-center text-3xl"
                  style={{
                    width: 68, height: 68, borderRadius: 15,
                    background: APP_ICON_COLORS[app.id as AppId] || '#555',
                    boxShadow: '0 6px 20px rgba(0,0,0,0.45)',
                    fontSize: 34,
                  }}>
                  {app.icon}
                </div>
                <span className="text-white text-[12px] font-medium text-center leading-tight"
                  style={{ textShadow: '0 1px 4px rgba(0,0,0,0.6)', maxWidth: 88 }}>
                  {app.name}
                </span>
              </motion.button>
            ))}
          </div>

          {/* Dots */}
          <div className="fixed bottom-24 flex gap-2">
            <div className="w-1.5 h-1.5 rounded-full bg-white/80" />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
