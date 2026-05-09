'use client'
import { useState, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useSystemStore } from '@/store/systemStore'
import { cn } from '@/lib/utils'
import { Wifi, Search } from 'lucide-react'

function Clock() {
  const [time, setTime] = useState(new Date())
  useEffect(() => { const t = setInterval(() => setTime(new Date()), 10000); return () => clearInterval(t) }, [])
  const days = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat']
  const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']
  const h = time.getHours() % 12 || 12
  const m = String(time.getMinutes()).padStart(2,'0')
  const ap = time.getHours() >= 12 ? 'PM' : 'AM'
  return <span className="text-xs font-medium tabular-nums">{days[time.getDay()]} {months[time.getMonth()]} {time.getDate()} &nbsp;{h}:{m} {ap}</span>
}

function MenuDropdown({ items, onClose }: { items: any[]; onClose: () => void }) {
  return (
    <>
      <div className="fixed inset-0 z-[9998]" onClick={onClose} />
      <motion.div
        initial={{ opacity: 0, y: -6, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: -6, scale: 0.96 }}
        transition={{ duration: 0.14, ease: [0.16,1,0.3,1] }}
        className="ctx-menu absolute top-full left-0 mt-1 z-[9999]"
      >
        {items.map((item, i) => item.separator
          ? <div key={i} className="ctx-sep" />
          : <button key={i} onClick={() => { item.action?.(); onClose() }}
              className="ctx-item w-full text-left text-sm flex justify-between">
              <span>{item.label}</span>
              {item.shortcut && <span className="text-xs opacity-40 ml-4">{item.shortcut}</span>}
            </button>
        )}
      </motion.div>
    </>
  )
}

export function MenuBar() {
  const { windows, openSpotlight, toggleNotificationCenter, toggleControlCenter, lock, openWindow, shutdown } = useSystemStore()
  const [openMenu, setOpenMenu] = useState<string | null>(null)
  const focused = windows.find(w => w.isFocused && !w.isMinimized)
  const appName = focused ? (focused.appId.charAt(0).toUpperCase() + focused.appId.slice(1)) : 'Finder'

  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if ((e.metaKey||e.ctrlKey) && e.key===' ') { e.preventDefault(); openSpotlight() }
    }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [openSpotlight])

  const menus = [
    { id: 'apple', label: null, items: [
      { label: 'About This Mac', action: () => {} },
      { separator: true },
      { label: 'System Settings…', action: () => openWindow('settings') },
      { separator: true },
      { label: 'Sleep', action: () => {} },
      { label: 'Restart…', action: () => {} },
      { label: 'Shut Down…', action: shutdown },
      { separator: true },
      { label: 'Lock Screen', shortcut: '⌃⌘Q', action: lock },
    ]},
    { id: 'app', label: appName, bold: true, items: [
      { label: `About ${appName}`, action: () => {} },
      { separator: true },
      { label: `Quit ${appName}`, shortcut: '⌘Q', action: () => {} },
    ]},
    { id: 'file', label: 'File', items: [
      { label: 'New Window', shortcut: '⌘N', action: () => {} },
      { label: 'New Tab', shortcut: '⌘T', action: () => {} },
      { separator: true },
      { label: 'Open…', shortcut: '⌘O', action: () => {} },
      { label: 'Close Window', shortcut: '⌘W', action: () => {} },
    ]},
    { id: 'edit', label: 'Edit', items: [
      { label: 'Undo', shortcut: '⌘Z', action: () => {} },
      { label: 'Redo', shortcut: '⇧⌘Z', action: () => {} },
      { separator: true },
      { label: 'Cut', shortcut: '⌘X', action: () => {} },
      { label: 'Copy', shortcut: '⌘C', action: () => {} },
      { label: 'Paste', shortcut: '⌘V', action: () => {} },
      { label: 'Select All', shortcut: '⌘A', action: () => {} },
    ]},
    { id: 'view', label: 'View', items: [
      { label: 'as Icons', action: () => {} },
      { label: 'as List', action: () => {} },
      { separator: true },
      { label: 'Show Toolbar', shortcut: '⌥⌘T', action: () => {} },
    ]},
    { id: 'window', label: 'Window', items: [
      { label: 'Minimize', shortcut: '⌘M', action: () => {} },
      { label: 'Zoom', action: () => {} },
      { separator: true },
      { label: 'Bring All to Front', action: () => {} },
    ]},
    { id: 'help', label: 'Help', items: [
      { label: 'macOS Clone Help', shortcut: '⌘?', action: () => {} },
    ]},
  ]

  return (
    <div className="menubar">
      <div className="menubar-bg" />
      {/* Left menus */}
      <div className="flex items-center h-full relative z-10">
        {menus.map(menu => (
          <div key={menu.id} className="relative h-full flex items-center">
            <button
              onClick={() => setOpenMenu(p => p === menu.id ? null : menu.id)}
              className={cn('menubar-item h-full flex items-center', menu.id==='app' && 'font-semibold', openMenu===menu.id && 'active')}
              style={{ fontSize: 13 }}
            >
              {menu.id === 'apple'
                ? <svg width="13" height="16" viewBox="0 0 814 1000" fill="currentColor"><path d="M788.1 340.9c-5.8 4.5-108.2 62.2-108.2 190.5 0 148.4 130.3 200.9 134.2 202.2-.6 3.2-20.7 71.9-68.7 141.9-42.8 61.6-87.5 123.1-155.5 123.1s-85.5-39.5-161-39.5c-74 0-106.3 40.8-169.2 40.8s-103.6-57.3-155.6-127.3c-59.7-78.9-107.4-198.3-107.4-312.7 0-167.8 109.9-256.1 217.1-256.1 59.8 0 109.5 39.5 147 39.5 35.8 0 91.9-41.8 158.6-41.8 26 0 122.8 2.6 185.1 83.4zm-158.5-216.7c31.2-36.9 53.1-88.1 53.1-139.3 0-7.1-.6-14.3-1.9-20.1-50.6 1.9-110.8 33.7-147.1 75.8-28.5 32.4-55.1 83.6-55.1 135.5 0 7.8 1.3 15.6 1.9 18.1 3.2.6 8.4 1.3 13.6 1.3 45.4 0 102.5-30.4 135.5-71.3z"/></svg>
                : menu.label}
            </button>
            <AnimatePresence>
              {openMenu === menu.id && <MenuDropdown items={menu.items} onClose={() => setOpenMenu(null)} />}
            </AnimatePresence>
          </div>
        ))}
      </div>

      {/* Right status items */}
      <div className="ml-auto flex items-center gap-0.5 relative z-10">
        {/* Battery */}
        <div className="menubar-item flex items-center gap-1 text-xs cursor-default">
          <div className="relative flex items-center">
            <div className="w-5 h-2.5 rounded-sm border border-white/70 p-px flex items-center">
              <div className="h-full rounded-sm bg-white/80" style={{ width: '87%' }} />
            </div>
            <div className="w-0.5 h-1.5 bg-white/60 rounded-r-sm ml-px" />
          </div>
          <span className="text-[11px]">87%</span>
        </div>

        {/* WiFi */}
        <button className="menubar-item flex items-center"><Wifi size={13} strokeWidth={2} /></button>

        {/* Spotlight */}
        <button onClick={openSpotlight} className="menubar-item flex items-center" title="⌘Space">
          <Search size={13} strokeWidth={2} />
        </button>

        {/* Control Center */}
        <button onClick={toggleControlCenter} className="menubar-item flex items-center" title="Control Center">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
            <rect x="3" y="3" width="7" height="7" rx="2"/>
            <rect x="14" y="3" width="7" height="7" rx="2"/>
            <rect x="3" y="14" width="7" height="7" rx="2"/>
            <rect x="14" y="14" width="7" height="7" rx="2"/>
          </svg>
        </button>

        {/* Notification center */}
        <button onClick={toggleNotificationCenter} className="menubar-item flex items-center">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
            <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/>
            <path d="M13.73 21a2 2 0 0 1-3.46 0"/>
          </svg>
        </button>

        <div className="menubar-item cursor-default"><Clock /></div>
      </div>
    </div>
  )
}
