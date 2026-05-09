'use client'
import { useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useSystemStore } from '@/store/systemStore'
import { cn } from '@/lib/utils'
import type { ContextMenuItem } from '@/types'

export function ContextMenu() {
  const { isContextMenuOpen, contextMenuPosition, contextMenuItems, closeContextMenu } = useSystemStore()
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const h = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) closeContextMenu()
    }
    if (isContextMenuOpen) setTimeout(() => document.addEventListener('mousedown', h), 0)
    return () => document.removeEventListener('mousedown', h)
  }, [isContextMenuOpen, closeContextMenu])

  const x = Math.min(contextMenuPosition.x, window.innerWidth - 220)
  const y = Math.min(contextMenuPosition.y, window.innerHeight - 280)

  return (
    <AnimatePresence>
      {isContextMenuOpen && (
        <motion.div
          ref={ref}
          className="ctx-menu fixed z-[9500]"
          style={{ left: x, top: y }}
          initial={{ opacity: 0, scale: 0.92, y: -6 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.92, y: -6 }}
          transition={{ duration: 0.12, ease: [0.16,1,0.3,1] }}
        >
          {contextMenuItems.map((item, i) => item.separator
            ? <div key={i} className="ctx-sep"/>
            : <button key={item.id || i}
                className={cn('ctx-item w-full text-left', item.destructive && 'destructive', item.disabled && 'opacity-40 pointer-events-none')}
                onClick={() => { if (!item.disabled) { item.action?.(); closeContextMenu() } }}>
                {item.icon && <span className="text-sm w-4">{item.icon}</span>}
                <span className="flex-1">{item.label}</span>
                {item.shortcut && <span className="text-xs opacity-40 ml-4 font-mono">{item.shortcut}</span>}
                {item.submenu && <span className="ml-2 opacity-40">›</span>}
              </button>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  )
}
