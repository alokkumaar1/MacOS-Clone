'use client'
import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useSystemStore } from '@/store/systemStore'
import { X } from 'lucide-react'
import { APP_REGISTRY, APP_ICON_COLORS } from '@/lib/apps'
import type { Notification, AppId } from '@/types'

export function ToastNotifications() {
  const { notifications, markNotificationRead, settings } = useSystemStore()
  const [visible, setVisible] = useState<Notification[]>([])

  useEffect(() => {
    const unread = notifications.filter(n => !n.isRead)
    if (!unread.length) return
    const latest = unread[0]
    setVisible(prev => prev.find(n => n.id === latest.id) ? prev : [latest, ...prev].slice(0, 4))
    const t = setTimeout(() => {
      setVisible(prev => prev.filter(n => n.id !== latest.id))
      markNotificationRead(latest.id)
    }, 5000)
    return () => clearTimeout(t)
  }, [notifications, markNotificationRead])

  const dismiss = (id: string) => {
    setVisible(prev => prev.filter(n => n.id !== id))
    markNotificationRead(id)
  }

  if (!settings.notificationsOn) return null

  return (
    <div className="fixed top-8 right-3 z-[9600] flex flex-col gap-2 pointer-events-none">
      <AnimatePresence mode="popLayout">
        {visible.map(n => {
          const appIconBg = APP_ICON_COLORS[n.appId as AppId] || '#888'
          return (
            <motion.div
              key={n.id}
              layout
              initial={{ opacity: 0, x: 60, scale: 0.88 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 60, scale: 0.88, transition: { duration: 0.22 } }}
              transition={{ type: 'spring', stiffness: 320, damping: 28 }}
              className="notification-toast pointer-events-auto"
              style={{ width: 320 }}
            >
              <div className="flex items-start gap-3 p-3">
                <div className="w-11 h-11 rounded-xl flex items-center justify-center text-2xl flex-shrink-0"
                  style={{ background: appIconBg }}>
                  {APP_REGISTRY[n.appId as AppId]?.icon || '🔔'}
                </div>
                <div className="flex-1 min-w-0 pt-0.5">
                  <div className="flex items-center justify-between mb-0.5">
                    <span className="text-[11px] font-semibold text-black/45 uppercase tracking-wide">
                      {APP_REGISTRY[n.appId as AppId]?.name || n.appId}
                    </span>
                    <span className="text-[10px] text-black/30">now</span>
                  </div>
                  <p className="text-sm font-semibold text-black/88 leading-tight">{n.title}</p>
                  <p className="text-xs text-black/50 mt-0.5 line-clamp-2 leading-relaxed">{n.message}</p>
                </div>
                <button onClick={() => dismiss(n.id)}
                  className="w-5 h-5 rounded-full bg-black/7 flex items-center justify-center hover:bg-black/15 transition-colors mt-0.5 flex-shrink-0">
                  <X size={10} className="text-black/45"/>
                </button>
              </div>
            </motion.div>
          )
        })}
      </AnimatePresence>
    </div>
  )
}
