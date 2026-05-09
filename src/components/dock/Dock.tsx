'use client'
import { useRef, useState, useCallback } from 'react'
import { motion, AnimatePresence, useMotionValue, useSpring, useTransform } from 'framer-motion'
import { useSystemStore } from '@/store/systemStore'
import { APP_REGISTRY, APP_ICON_COLORS } from '@/lib/apps'
import type { AppId, DockItem } from '@/types'
import { cn } from '@/lib/utils'

const BASE = 54
const MAX = 84
const RADIUS = 130

function DockIcon({ item, mouseX, idx }: { item: DockItem; mouseX: number | null; idx: number }) {
  const ref = useRef<HTMLDivElement>(null)
  const [hover, setHover] = useState(false)
  const { openWindow, settings, bounceDockItem } = useSystemStore()
  const app = APP_REGISTRY[item.appId]

  const getScale = useCallback(() => {
    if (!settings.dockMagnify || mouseX === null || !ref.current) return 1
    const rect = ref.current.getBoundingClientRect()
    const center = rect.left + rect.width / 2
    const dist = Math.abs(mouseX - center)
    if (dist > RADIUS) return 1
    return 1 + (1 - dist / RADIUS) * ((MAX - BASE) / BASE)
  }, [mouseX, settings.dockMagnify])

  const scale = getScale()
  const yOffset = (1 - scale) * BASE * 0.45

  const handleClick = () => {
    bounceDockItem(item.appId)
    if (item.appId === 'launchpad') {
      useSystemStore.getState().toggleLaunchpad()
    } else {
      openWindow(item.appId)
    }
  }

  return (
    <div
      ref={ref}
      className="relative flex flex-col items-center"
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
    >
      {/* Tooltip */}
      <AnimatePresence>
        {hover && (
          <motion.div
            className="dock-label absolute"
            initial={{ opacity: 0, y: 4, scale: 0.88 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.88 }}
            transition={{ duration: 0.14, ease: [0.34,1.56,0.64,1] }}
          >
            {app?.name || item.appId}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Icon */}
      <motion.div
        onClick={handleClick}
        animate={{
          scale: item.isBouncing ? [1, 1.45, 1, 1.25, 1, 1.12, 1] : scale,
          y: item.isBouncing ? [0, -24, 0, -12, 0, -5, 0] : yOffset,
        }}
        transition={{
          scale: item.isBouncing
            ? { duration: 0.65, times: [0,0.18,0.36,0.54,0.72,0.88,1] }
            : { type: 'spring', stiffness: 280, damping: 22 },
          y: item.isBouncing
            ? { duration: 0.65 }
            : { type: 'spring', stiffness: 280, damping: 22 },
        }}
        whileTap={{ scale: scale * 0.9 }}
        className="relative cursor-pointer"
        style={{ transformOrigin: 'bottom center' }}
      >
        <div
          className="app-icon flex items-center justify-center"
          style={{
            width: BASE, height: BASE,
            background: APP_ICON_COLORS[item.appId] || '#555',
            borderRadius: BASE * 0.2237,
            fontSize: BASE * 0.52,
          }}
        >
          {app?.icon}
        </div>

        {/* Notification badge */}
        {item.hasNotification && (
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="absolute -top-1 -right-1 flex items-center justify-center min-w-[16px] h-4 px-1 rounded-full text-white text-[9px] font-bold"
            style={{ background: '#FF3B30', boxShadow: '0 1px 4px rgba(255,59,48,0.7)' }}
          >
            {item.notificationCount || ''}
          </motion.div>
        )}
      </motion.div>

      {/* Running dot */}
      {item.isRunning && <div className="dock-dot" />}
    </div>
  )
}

export function Dock() {
  const { dockItems } = useSystemStore()
  const dockRef = useRef<HTMLDivElement>(null)
  const [mouseX, setMouseX] = useState<number | null>(null)

  const regular = dockItems.filter(d => d.appId !== 'trash')
  const trash = dockItems.find(d => d.appId === 'trash')

  return (
    <motion.div
      className="fixed bottom-0 left-0 right-0 z-[9000] pb-2 pointer-events-none"
      initial={{ y: 100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ delay: 0.6, type: 'spring', stiffness: 180, damping: 24 }}
      style={{ display: 'flex', justifyContent: 'center' }}
    >
      <div
        ref={dockRef}
        className="dock-container pointer-events-auto hw-accel"
        onMouseMove={e => setMouseX(e.clientX)}
        onMouseLeave={() => setMouseX(null)}
      >
        {regular.map((item, idx) => (
          <DockIcon key={item.appId} item={item} mouseX={mouseX} idx={idx} />
        ))}
        <div className="w-px self-stretch mx-1" style={{ background: 'rgba(255,255,255,0.22)' }} />
        {trash && <DockIcon item={trash} mouseX={mouseX} idx={regular.length + 1} />}
      </div>
    </motion.div>
  )
}
