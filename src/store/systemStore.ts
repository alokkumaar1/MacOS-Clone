import { create } from 'zustand'
import { immer } from 'zustand/middleware/immer'
import { persist } from 'zustand/middleware'
import type {
  WindowState, AppId, DockItem, Notification,
  DesktopIcon, UserSettings, FileSystemItem, SpotlightResult
} from '@/types'

interface SystemState {
  // Windows
  windows: WindowState[]
  nextZIndex: number
  // Dock
  dockItems: DockItem[]
  // Notifications
  notifications: Notification[]
  // Desktop
  desktopIcons: DesktopIcon[]
  // System UI
  isSpotlightOpen: boolean
  isMissionControlOpen: boolean
  isLaunchpadOpen: boolean
  isNotificationCenterOpen: boolean
  isControlCenterOpen: boolean
  isContextMenuOpen: boolean
  contextMenuPosition: { x: number; y: number }
  contextMenuItems: import('@/types').ContextMenuItem[]
  // Settings
  settings: UserSettings
  // File System
  fileSystem: FileSystemItem[]
  // Auth
  isLocked: boolean
  isBooting: boolean
  isShuttingDown: boolean
}

interface SystemActions {
  // Window management
  openWindow: (appId: AppId, props?: Record<string, unknown>, title?: string) => void
  closeWindow: (windowId: string) => void
  minimizeWindow: (windowId: string) => void
  maximizeWindow: (windowId: string) => void
  restoreWindow: (windowId: string) => void
  focusWindow: (windowId: string) => void
  updateWindowPosition: (windowId: string, x: number, y: number) => void
  updateWindowSize: (windowId: string, w: number, h: number) => void
  toggleFullscreen: (windowId: string) => void

  // Dock
  updateDockItem: (appId: AppId, updates: Partial<DockItem>) => void
  bounceDockItem: (appId: AppId) => void

  // Notifications
  addNotification: (n: Omit<Notification, 'id' | 'timestamp' | 'isRead'>) => void
  markNotificationRead: (id: string) => void
  clearNotifications: () => void

  // System UI
  openSpotlight: () => void
  closeSpotlight: () => void
  toggleMissionControl: () => void
  toggleLaunchpad: () => void
  toggleNotificationCenter: () => void
  toggleControlCenter: () => void
  openContextMenu: (x: number, y: number, items: import('@/types').ContextMenuItem[]) => void
  closeContextMenu: () => void

  // Settings
  updateSettings: (updates: Partial<UserSettings>) => void

  // File system
  createFile: (item: Omit<FileSystemItem, 'id' | 'createdAt' | 'updatedAt'>) => void
  deleteFile: (id: string) => void
  renameFile: (id: string, name: string) => void
  moveToTrash: (id: string) => void
  restoreFromTrash: (id: string) => void

  // Auth
  lock: () => void
  unlock: () => void
  setBooting: (val: boolean) => void
  shutdown: () => void
}

const DEFAULT_DOCK_ITEMS: DockItem[] = [
  { appId: 'finder', isRunning: true, isBouncing: false, hasNotification: false },
  { appId: 'safari', isRunning: false, isBouncing: false, hasNotification: false },
  { appId: 'mail', isRunning: false, isBouncing: false, hasNotification: true, notificationCount: 3 },
  { appId: 'notes', isRunning: false, isBouncing: false, hasNotification: false },
  { appId: 'music', isRunning: false, isBouncing: false, hasNotification: false },
  { appId: 'photos', isRunning: false, isBouncing: false, hasNotification: false },
  { appId: 'calendar', isRunning: false, isBouncing: false, hasNotification: false },
  { appId: 'maps', isRunning: false, isBouncing: false, hasNotification: false },
  { appId: 'vscode', isRunning: false, isBouncing: false, hasNotification: false },
  { appId: 'terminal', isRunning: false, isBouncing: false, hasNotification: false },
  { appId: 'calculator', isRunning: false, isBouncing: false, hasNotification: false },
  { appId: 'settings', isRunning: false, isBouncing: false, hasNotification: false },
  { appId: 'appstore', isRunning: false, isBouncing: false, hasNotification: false },
  { appId: 'trash', isRunning: false, isBouncing: false, hasNotification: false },
]

const DEFAULT_SETTINGS: UserSettings = {
  wallpaper: 'sonoma',
  accentColor: '#007AFF',
  darkMode: false,
  dockPosition: 'bottom',
  dockMagnify: true,
  notificationsOn: true,
  soundOn: true,
  fontSize: 'medium',
}

const DEFAULT_FS: FileSystemItem[] = [
  { id: 'root', name: 'Macintosh HD', type: 'folder', path: '/', parentId: null, size: 0, createdAt: new Date(), updatedAt: new Date(), isTrashed: false },
  { id: 'home', name: 'Home', type: 'folder', path: '/home', parentId: 'root', size: 0, createdAt: new Date(), updatedAt: new Date(), isTrashed: false },
  { id: 'desktop', name: 'Desktop', type: 'folder', path: '/home/Desktop', parentId: 'home', size: 0, createdAt: new Date(), updatedAt: new Date(), isTrashed: false },
  { id: 'documents', name: 'Documents', type: 'folder', path: '/home/Documents', parentId: 'home', size: 0, createdAt: new Date(), updatedAt: new Date(), isTrashed: false },
  { id: 'downloads', name: 'Downloads', type: 'folder', path: '/home/Downloads', parentId: 'home', size: 0, createdAt: new Date(), updatedAt: new Date(), isTrashed: false },
  { id: 'pictures', name: 'Pictures', type: 'folder', path: '/home/Pictures', parentId: 'home', size: 0, createdAt: new Date(), updatedAt: new Date(), isTrashed: false },
  { id: 'music', name: 'Music', type: 'folder', path: '/home/Music', parentId: 'home', size: 0, createdAt: new Date(), updatedAt: new Date(), isTrashed: false },
  { id: 'readme', name: 'README.md', type: 'file', path: '/home/Documents/README.md', parentId: 'documents', content: '# Welcome to macOS Clone\n\nThis is a fully functional macOS clone built with Next.js, TypeScript, and Tailwind CSS.\n\n## Features\n- Draggable windows\n- Finder file manager\n- Terminal emulator\n- Notes app\n- Calculator\n- And much more!\n', mimeType: 'text/markdown', size: 256, createdAt: new Date(), updatedAt: new Date(), isTrashed: false },
]

const APP_DEFAULTS: Record<AppId, Partial<WindowState>> = {
  finder:    { title: 'Finder',          width: 760, height: 480, minWidth: 500, minHeight: 320 },
  safari:    { title: 'Safari',          width: 900, height: 580, minWidth: 600, minHeight: 400 },
  terminal:  { title: 'Terminal',        width: 620, height: 420, minWidth: 400, minHeight: 280 },
  notes:     { title: 'Notes',           width: 680, height: 520, minWidth: 400, minHeight: 300 },
  calculator:{ title: 'Calculator',      width: 280, height: 460, minWidth: 280, minHeight: 460 },
  calendar:  { title: 'Calendar',        width: 800, height: 540, minWidth: 600, minHeight: 400 },
  music:     { title: 'Music',           width: 860, height: 560, minWidth: 600, minHeight: 420 },
  photos:    { title: 'Photos',          width: 860, height: 580, minWidth: 600, minHeight: 400 },
  vscode:    { title: 'Code — Editor',   width: 980, height: 640, minWidth: 600, minHeight: 420 },
  settings:  { title: 'System Settings', width: 760, height: 520, minWidth: 600, minHeight: 400 },
  appstore:  { title: 'App Store',       width: 800, height: 560, minWidth: 600, minHeight: 400 },
  trash:     { title: 'Trash',           width: 680, height: 440, minWidth: 400, minHeight: 300 },
  launchpad: { title: 'Launchpad',       width: 800, height: 600, minWidth: 800, minHeight: 600 },
  mail:      { title: 'Mail',            width: 860, height: 580, minWidth: 600, minHeight: 400 },
  maps:      { title: 'Maps',            width: 860, height: 580, minWidth: 600, minHeight: 400 },
  weather:   { title: 'Weather',         width: 360, height: 600, minWidth: 360, minHeight: 400 },
}

let windowCounter = 0

export const useSystemStore = create<SystemState & SystemActions>()(
  persist(
    immer((set, get) => ({
      windows: [],
      nextZIndex: 100,
      dockItems: DEFAULT_DOCK_ITEMS,
      notifications: [],
      desktopIcons: [],
      isSpotlightOpen: false,
      isMissionControlOpen: false,
      isLaunchpadOpen: false,
      isNotificationCenterOpen: false,
      isControlCenterOpen: false,
      isContextMenuOpen: false,
      contextMenuPosition: { x: 0, y: 0 },
      contextMenuItems: [],
      settings: DEFAULT_SETTINGS,
      fileSystem: DEFAULT_FS,
      isLocked: false,
      isBooting: true,
      isShuttingDown: false,

      openWindow: (appId, props, title) => {
        set(state => {
          const defaults = APP_DEFAULTS[appId] || {}
          const id = `${appId}-${++windowCounter}-${Date.now()}`
          const baseX = 80 + (windowCounter % 5) * 30
          const baseY = 50 + (windowCounter % 5) * 25
          const zIdx = state.nextZIndex + 1

          // Close existing single-instance apps
          const existingIdx = state.windows.findIndex(w => w.appId === appId && !w.isMinimized)
          if (existingIdx !== -1) {
            state.windows.forEach(w => w.isFocused = false)
            state.windows[existingIdx].isFocused = true
            state.windows[existingIdx].zIndex = zIdx
            state.nextZIndex = zIdx
            return
          }

          // Restore minimized
          const minIdx = state.windows.findIndex(w => w.appId === appId && w.isMinimized)
          if (minIdx !== -1) {
            state.windows.forEach(w => w.isFocused = false)
            state.windows[minIdx].isMinimized = false
            state.windows[minIdx].isFocused = true
            state.windows[minIdx].zIndex = zIdx
            state.nextZIndex = zIdx
            return
          }

          state.windows.forEach(w => w.isFocused = false)
          state.windows.push({
            id,
            appId,
            title: title || defaults.title || appId,
            x: baseX,
            y: baseY,
            width: defaults.width || 700,
            height: defaults.height || 480,
            minWidth: defaults.minWidth || 400,
            minHeight: defaults.minHeight || 300,
            isMinimized: false,
            isMaximized: false,
            isFullscreen: false,
            isFocused: true,
            zIndex: zIdx,
            props,
          })
          state.nextZIndex = zIdx

          // Mark dock item as running
          const dockIdx = state.dockItems.findIndex(d => d.appId === appId)
          if (dockIdx !== -1) state.dockItems[dockIdx].isRunning = true
        })
      },

      closeWindow: (windowId) => {
        set(state => {
          const win = state.windows.find(w => w.id === windowId)
          if (!win) return
          state.windows = state.windows.filter(w => w.id !== windowId)
          const stillRunning = state.windows.some(w => w.appId === win.appId)
          if (!stillRunning) {
            const dockIdx = state.dockItems.findIndex(d => d.appId === win.appId)
            if (dockIdx !== -1) state.dockItems[dockIdx].isRunning = false
          }
          // Focus next window
          const remaining = state.windows.filter(w => !w.isMinimized)
          if (remaining.length > 0) {
            const top = remaining.reduce((a, b) => a.zIndex > b.zIndex ? a : b)
            top.isFocused = true
          }
        })
      },

      minimizeWindow: (windowId) => {
        set(state => {
          const win = state.windows.find(w => w.id === windowId)
          if (win) { win.isMinimized = true; win.isFocused = false }
        })
      },

      maximizeWindow: (windowId) => {
        set(state => {
          const win = state.windows.find(w => w.id === windowId)
          if (win) win.isMaximized = !win.isMaximized
        })
      },

      restoreWindow: (windowId) => {
        set(state => {
          const win = state.windows.find(w => w.id === windowId)
          if (win) { win.isMinimized = false; win.isMaximized = false }
        })
      },

      focusWindow: (windowId) => {
        set(state => {
          const zIdx = state.nextZIndex + 1
          state.windows.forEach(w => w.isFocused = false)
          const win = state.windows.find(w => w.id === windowId)
          if (win) { win.isFocused = true; win.zIndex = zIdx }
          state.nextZIndex = zIdx
        })
      },

      updateWindowPosition: (windowId, x, y) => {
        set(state => {
          const win = state.windows.find(w => w.id === windowId)
          if (win) { win.x = x; win.y = y }
        })
      },

      updateWindowSize: (windowId, w, h) => {
        set(state => {
          const win = state.windows.find(w2 => w2.id === windowId)
          if (win) { win.width = w; win.height = h }
        })
      },

      toggleFullscreen: (windowId) => {
        set(state => {
          const win = state.windows.find(w => w.id === windowId)
          if (win) win.isFullscreen = !win.isFullscreen
        })
      },

      updateDockItem: (appId, updates) => {
        set(state => {
          const idx = state.dockItems.findIndex(d => d.appId === appId)
          if (idx !== -1) Object.assign(state.dockItems[idx], updates)
        })
      },

      bounceDockItem: (appId) => {
        set(state => {
          const idx = state.dockItems.findIndex(d => d.appId === appId)
          if (idx !== -1) state.dockItems[idx].isBouncing = true
        })
        setTimeout(() => {
          set(state => {
            const idx = state.dockItems.findIndex(d => d.appId === appId)
            if (idx !== -1) state.dockItems[idx].isBouncing = false
          })
        }, 700)
      },

      addNotification: (n) => {
        set(state => {
          state.notifications.unshift({
            ...n,
            id: `notif-${Date.now()}`,
            timestamp: new Date(),
            isRead: false,
          })
          if (state.notifications.length > 50) state.notifications.pop()
        })
      },

      markNotificationRead: (id) => {
        set(state => {
          const n = state.notifications.find(n => n.id === id)
          if (n) n.isRead = true
        })
      },

      clearNotifications: () => {
        set(state => { state.notifications = [] })
      },

      openSpotlight: () => set(state => { state.isSpotlightOpen = true }),
      closeSpotlight: () => set(state => { state.isSpotlightOpen = false }),

      toggleMissionControl: () => {
        set(state => {
          state.isMissionControlOpen = !state.isMissionControlOpen
        })
      },

      toggleLaunchpad: () => {
        set(state => { state.isLaunchpadOpen = !state.isLaunchpadOpen })
      },

      toggleNotificationCenter: () => {
        set(state => {
          state.isNotificationCenterOpen = !state.isNotificationCenterOpen
          state.isControlCenterOpen = false
        })
      },

      toggleControlCenter: () => {
        set(state => {
          state.isControlCenterOpen = !state.isControlCenterOpen
          state.isNotificationCenterOpen = false
        })
      },

      openContextMenu: (x, y, items) => {
        set(state => {
          state.isContextMenuOpen = true
          state.contextMenuPosition = { x, y }
          state.contextMenuItems = items
        })
      },

      closeContextMenu: () => {
        set(state => { state.isContextMenuOpen = false })
      },

      updateSettings: (updates) => {
        set(state => { Object.assign(state.settings, updates) })
      },

      createFile: (item) => {
        set(state => {
          state.fileSystem.push({
            ...item,
            id: `file-${Date.now()}`,
            createdAt: new Date(),
            updatedAt: new Date(),
          })
        })
      },

      deleteFile: (id) => {
        set(state => {
          state.fileSystem = state.fileSystem.filter(f => f.id !== id)
        })
      },

      renameFile: (id, name) => {
        set(state => {
          const f = state.fileSystem.find(f => f.id === id)
          if (f) { f.name = name; f.updatedAt = new Date() }
        })
      },

      moveToTrash: (id) => {
        set(state => {
          const f = state.fileSystem.find(f => f.id === id)
          if (f) { f.isTrashed = true; f.updatedAt = new Date() }
        })
      },

      restoreFromTrash: (id) => {
        set(state => {
          const f = state.fileSystem.find(f => f.id === id)
          if (f) { f.isTrashed = false; f.updatedAt = new Date() }
        })
      },

      lock: () => set(state => { state.isLocked = true }),
      unlock: () => set(state => { state.isLocked = false }),
      setBooting: (val) => set(state => { state.isBooting = val }),
    })),
    {
      name: 'macos-system-store',
      partialize: (state) => ({
        settings: state.settings,
        fileSystem: state.fileSystem,
        dockItems: state.dockItems,
      }),
    }
  )
)
