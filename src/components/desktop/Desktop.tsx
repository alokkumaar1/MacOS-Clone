'use client'
import { useEffect, useCallback } from 'react'
import { useSystemStore } from '@/store/systemStore'
import { Wallpaper } from '@/components/wallpaper/Wallpaper'
import { MenuBar } from '@/components/menubar/MenuBar'
import { Dock } from '@/components/dock/Dock'
import { WindowRenderer } from '@/components/windows/WindowRenderer'
import { Spotlight } from '@/components/spotlight/Spotlight'
import { NotificationCenter } from '@/components/notifications/NotificationCenter'
import { ControlCenter } from '@/components/notifications/ControlCenter'
import { ToastNotifications } from '@/components/notifications/ToastNotifications'
import { ContextMenu } from '@/components/ui/ContextMenu'
import { Launchpad } from '@/components/desktop/Launchpad'
import { LockScreen } from '@/components/desktop/LockScreen'
import { MissionControl } from '@/components/desktop/MissionControl'
import { BootScreen } from '@/components/ui/BootScreen'

export default function Desktop() {
  const {
    isBooting, setBooting, isLocked, openWindow, openSpotlight, closeSpotlight,
    isSpotlightOpen, openContextMenu, closeContextMenu, toggleMissionControl,
    addNotification, settings, isShuttingDown,
  } = useSystemStore()

  useEffect(() => {
    if (!isBooting) return
    const t = setTimeout(() => {
      addNotification({
        appId: 'finder',
        title: 'Welcome to macOS Clone',
        message: 'Click apps in the Dock to open them. Press ⌘Space for Spotlight.',
        icon: '🗂️',
      })
    }, 2200)
    return () => clearTimeout(t)
  }, [isBooting, addNotification])

  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      const meta = e.metaKey || e.ctrlKey
      if (meta && e.key === ' ') { e.preventDefault(); isSpotlightOpen ? closeSpotlight() : openSpotlight() }
      if (e.key === 'F3') { e.preventDefault(); toggleMissionControl() }
      if (e.key === 'Escape') closeSpotlight()
      if (meta && e.key === 'f') { e.preventDefault(); openWindow('finder') }
      if (meta && e.key === 't') { e.preventDefault(); openWindow('terminal') }
    }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [openSpotlight, closeSpotlight, isSpotlightOpen, toggleMissionControl, openWindow])

  const onContextMenu = useCallback((e: React.MouseEvent) => {
    if ((e.target as HTMLElement).closest('.mac-window')) return
    e.preventDefault()
    openContextMenu(e.clientX, e.clientY, [
      { id: 'new-folder', label: 'New Folder', icon: '📁', action: () => {} },
      { id: 'sep1', label: '', separator: true },
      { id: 'wallpaper', label: 'Change Wallpaper…', icon: '🖼️', action: () => openWindow('settings') },
      { id: 'sep2', label: '', separator: true },
      { id: 'sort-name', label: 'Sort By Name', action: () => {} },
      { id: 'sort-date', label: 'Sort By Date Modified', action: () => {} },
      { id: 'sep3', label: '', separator: true },
      { id: 'get-info', label: 'Get Info', icon: 'ℹ️', action: () => {} },
    ])
  }, [openContextMenu, openWindow])

  if (isBooting) return <BootScreen onComplete={() => setBooting(false)} />

  if (isShuttingDown) return (
    <div className="w-screen h-screen bg-black flex items-center justify-center overflow-hidden">
      <div className="flex flex-col items-center gap-8">
        <div className="text-white text-7xl">🍎</div>
        <div className="w-48 h-2 bg-gray-700 rounded-full overflow-hidden">
          <div className="h-full bg-white animate-pulse" style={{ width: '60%' }} />
        </div>
      </div>
    </div>
  )

  return (
    <div
      className="w-screen h-screen overflow-hidden relative select-none"
      onContextMenu={onContextMenu}
      onClick={closeContextMenu}
      style={{ fontFamily: 'var(--font-sf)' }}
    >
      <Wallpaper />
      <MenuBar />

      <div className="absolute inset-0 top-[26px]">
        <WindowRenderer />
        <DesktopIcons />
      </div>

      <Dock />
      <Spotlight />
      <Launchpad />
      <MissionControl />
      <NotificationCenter />
      <ControlCenter />
      <ToastNotifications />
      <ContextMenu />
      <LockScreen />
    </div>
  )
}

function DesktopIcons() {
  const { openWindow } = useSystemStore()
  return (
    <div className="absolute top-3 right-3 flex flex-col gap-3">
      {[
        { label: 'Macintosh HD', icon: '💻', fn: () => openWindow('finder') },
        { label: 'Trash', icon: '🗑️', fn: () => openWindow('trash') },
      ].map(item => (
        <button key={item.label} onDoubleClick={item.fn}
          className="flex flex-col items-center gap-1 p-2 rounded-xl hover:bg-white/12 transition-colors group w-20">
          <div className="text-[44px] leading-none" style={{ filter: 'drop-shadow(0 2px 6px rgba(0,0,0,0.5))' }}>
            {item.icon}
          </div>
          <span className="text-white text-[11px] font-medium text-center leading-tight"
            style={{ textShadow: '0 1px 4px rgba(0,0,0,0.8)' }}>
            {item.label}
          </span>
        </button>
      ))}
    </div>
  )
}
