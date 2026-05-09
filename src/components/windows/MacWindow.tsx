'use client'
import { useRef, useCallback, useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useSystemStore } from '@/store/systemStore'
import type { WindowState } from '@/types'
import { cn } from '@/lib/utils'

interface Props { window: WindowState; children: React.ReactNode; isDark?: boolean }

export function MacWindow({ window: win, children, isDark = false }: Props) {
  const { closeWindow, minimizeWindow, maximizeWindow, focusWindow,
    updateWindowPosition, updateWindowSize, settings } = useSystemStore()
  const dark = isDark || settings.darkMode

  const [pos, setPos] = useState({ x: win.x, y: win.y })
  const [size, setSize] = useState({ w: win.width, h: win.height })
  const dragging = useRef(false)
  const resizing = useRef(false)
  const dragOrigin = useRef({ mx: 0, my: 0, wx: 0, wy: 0 })
  const resizeOrigin = useRef({ mx: 0, my: 0, w: 0, h: 0 })

  useEffect(() => setPos({ x: win.x, y: win.y }), [win.x, win.y])
  useEffect(() => setSize({ w: win.width, h: win.height }), [win.width, win.height])

  const onTitleMouseDown = useCallback((e: React.MouseEvent) => {
    if ((e.target as HTMLElement).closest('.no-drag')) return
    focusWindow(win.id)
    dragging.current = true
    dragOrigin.current = { mx: e.clientX, my: e.clientY, wx: pos.x, wy: pos.y }
    e.preventDefault()
  }, [win.id, focusWindow, pos])

  const onResizeMouseDown = useCallback((e: React.MouseEvent) => {
    e.stopPropagation()
    resizing.current = true
    resizeOrigin.current = { mx: e.clientX, my: e.clientY, w: size.w, h: size.h }
    e.preventDefault()
  }, [size])

  useEffect(() => {
    const move = (e: MouseEvent) => {
      if (dragging.current) {
        const nx = Math.max(0, Math.min(dragOrigin.current.wx + e.clientX - dragOrigin.current.mx, window.innerWidth - size.w))
        const ny = Math.max(26, Math.min(dragOrigin.current.wy + e.clientY - dragOrigin.current.my, window.innerHeight - 100))
        setPos({ x: nx, y: ny })
      }
      if (resizing.current) {
        const nw = Math.max(win.minWidth, resizeOrigin.current.w + e.clientX - resizeOrigin.current.mx)
        const nh = Math.max(win.minHeight, resizeOrigin.current.h + e.clientY - resizeOrigin.current.my)
        setSize({ w: nw, h: nh })
      }
    }
    const up = () => {
      if (dragging.current) { dragging.current = false; updateWindowPosition(win.id, pos.x, pos.y) }
      if (resizing.current) { resizing.current = false; updateWindowSize(win.id, size.w, size.h) }
    }
    window.addEventListener('mousemove', move)
    window.addEventListener('mouseup', up)
    return () => { window.removeEventListener('mousemove', move); window.removeEventListener('mouseup', up) }
  }, [win.id, win.minWidth, win.minHeight, pos, size, updateWindowPosition, updateWindowSize])

  if (win.isMinimized) return null

  const style = win.isMaximized
    ? { top: 26, left: 0, width: '100vw', height: 'calc(100vh - 26px)', borderRadius: 0 }
    : { top: pos.y, left: pos.x, width: size.w, height: size.h }

  return (
    <AnimatePresence>
      <motion.div
        className={cn('mac-window mac-window-chrome', dark ? 'dark' : 'light', win.isFocused && 'focused')}
        style={{ ...style, zIndex: win.zIndex }}
        initial={{ scale: 0.86, opacity: 0, y: 18 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.86, opacity: 0, y: 18 }}
        transition={{ type: 'spring', stiffness: 340, damping: 30 }}
        onClick={() => focusWindow(win.id)}
        onMouseDown={() => focusWindow(win.id)}
      >
        {/* Titlebar */}
        <div
          onMouseDown={onTitleMouseDown}
          className={cn('mac-titlebar', dark ? 'titlebar-dark' : 'titlebar-light')}
        >
          <div className="traffic-lights no-drag">
            <button className="tl tl-close" onClick={e => { e.stopPropagation(); closeWindow(win.id) }} title="Close">
              <span className="tl-icon">✕</span>
            </button>
            <button className="tl tl-min" onClick={e => { e.stopPropagation(); minimizeWindow(win.id) }} title="Minimize">
              <span className="tl-icon">−</span>
            </button>
            <button className="tl tl-max" onClick={e => { e.stopPropagation(); maximizeWindow(win.id) }} title="Zoom">
              <span className="tl-icon">+</span>
            </button>
          </div>
          <span className={cn('window-title text-xs', dark ? 'text-white/70' : 'text-black/65')}>
            {win.title}
          </span>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-hidden relative" style={{ minHeight: 0 }}>
          {children}
        </div>

        {/* Resize SE handle */}
        {!win.isMaximized && <div className="resize-se" onMouseDown={onResizeMouseDown} />}
      </motion.div>
    </AnimatePresence>
  )
}
