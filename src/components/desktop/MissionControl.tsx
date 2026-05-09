'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { useSystemStore } from '@/store/systemStore'
import { APP_REGISTRY } from '@/lib/apps'

export function MissionControl() {
  const { isMissionControlOpen, toggleMissionControl, windows, focusWindow } = useSystemStore()

  return (
    <AnimatePresence>
      {isMissionControlOpen && (
        <motion.div
          className="fixed inset-0 z-[9700]"
          style={{ background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(20px)' }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={toggleMissionControl}
        >
          <div className="pt-16 px-8">
            <p className="text-white/60 text-center text-sm mb-6 font-medium">Mission Control</p>

            {windows.length === 0 ? (
              <div className="flex items-center justify-center h-48 text-white/40 text-sm">
                No open windows
              </div>
            ) : (
              <div className="grid gap-4" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))' }}>
                {windows.filter(w => !w.isMinimized).map(win => (
                  <motion.div
                    key={win.id}
                    layout
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    whileHover={{ scale: 1.03 }}
                    onClick={e => { e.stopPropagation(); focusWindow(win.id); toggleMissionControl() }}
                    className="cursor-pointer rounded-xl overflow-hidden border-2 border-white/20 hover:border-white/50 transition-colors"
                    style={{ aspectRatio: '16/10', boxShadow: '0 8px 32px rgba(0,0,0,0.4)' }}
                  >
                    {/* Window preview */}
                    <div className="h-full flex flex-col">
                      {/* Fake titlebar */}
                      <div className="flex items-center gap-1 px-2 py-1 bg-gray-200/90 flex-shrink-0">
                        <div className="w-2 h-2 rounded-full bg-red-400" />
                        <div className="w-2 h-2 rounded-full bg-yellow-400" />
                        <div className="w-2 h-2 rounded-full bg-green-400" />
                        <span className="flex-1 text-center text-[9px] text-gray-600 font-medium">{win.title}</span>
                      </div>
                      {/* Preview content */}
                      <div className="flex-1 bg-gray-100 flex items-center justify-center">
                        <span className="text-3xl">{APP_REGISTRY[win.appId]?.icon || '📱'}</span>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}

            {/* Desktop switcher */}
            <div className="fixed bottom-20 left-0 right-0 flex justify-center gap-3">
              {[1, 2, 3].map(i => (
                <div key={i}
                  className={`w-28 h-20 rounded-lg border-2 ${i === 1 ? 'border-white' : 'border-white/30'} overflow-hidden cursor-pointer`}
                  style={{ background: 'rgba(255,255,255,0.1)' }}>
                  <div className="w-full h-full flex items-center justify-center text-white/40 text-xs">
                    Desktop {i}
                  </div>
                </div>
              ))}
              <div className="w-20 h-20 rounded-lg border-2 border-dashed border-white/30 flex items-center justify-center cursor-pointer hover:border-white/60">
                <span className="text-white/40 text-2xl">+</span>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
