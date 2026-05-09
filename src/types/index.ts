// System-wide types for macOS clone

export type AppId =
  | 'finder'
  | 'safari'
  | 'terminal'
  | 'notes'
  | 'calculator'
  | 'calendar'
  | 'music'
  | 'photos'
  | 'vscode'
  | 'settings'
  | 'appstore'
  | 'trash'
  | 'launchpad'
  | 'mail'
  | 'maps'
  | 'weather'

export interface AppConfig {
  id: AppId
  name: string
  icon: string
  category: 'system' | 'productivity' | 'media' | 'utility' | 'development'
  description: string
  version: string
}

export interface WindowState {
  id: string
  appId: AppId
  title: string
  x: number
  y: number
  width: number
  height: number
  minWidth: number
  minHeight: number
  isMinimized: boolean
  isMaximized: boolean
  isFullscreen: boolean
  isFocused: boolean
  zIndex: number
  props?: Record<string, unknown>
}

export interface FileSystemItem {
  id: string
  name: string
  type: 'file' | 'folder'
  path: string
  parentId: string | null
  content?: string
  mimeType?: string
  size: number
  createdAt: Date
  updatedAt: Date
  isTrashed: boolean
  children?: FileSystemItem[]
  icon?: string
  color?: string
}

export interface Notification {
  id: string
  appId: AppId
  title: string
  message: string
  timestamp: Date
  isRead: boolean
  icon?: string
  action?: () => void
}

export interface DockItem {
  appId: AppId
  isRunning: boolean
  isBouncing: boolean
  hasNotification: boolean
  notificationCount?: number
}

export interface DesktopIcon {
  id: string
  name: string
  icon: string
  x: number
  y: number
  type: 'app' | 'file' | 'folder'
  appId?: AppId
  fileId?: string
}

export interface WallpaperConfig {
  id: string
  name: string
  url: string
  type: 'static' | 'dynamic' | 'gradient'
  gradient?: string
}

export interface UserSettings {
  wallpaper: string
  accentColor: string
  darkMode: boolean
  dockPosition: 'bottom' | 'left' | 'right'
  dockMagnify: boolean
  notificationsOn: boolean
  soundOn: boolean
  fontSize: 'small' | 'medium' | 'large'
}

export interface SpotlightResult {
  id: string
  type: 'app' | 'file' | 'note' | 'contact' | 'web'
  title: string
  subtitle?: string
  icon: string
  action: () => void
}

export interface ContextMenuItem {
  id: string
  label: string
  icon?: string
  shortcut?: string
  action?: () => void
  submenu?: ContextMenuItem[]
  separator?: boolean
  destructive?: boolean
  disabled?: boolean
}

export interface CalendarEvent {
  id: string
  title: string
  start: Date
  end: Date
  color: string
  allDay: boolean
  notes?: string
}

export interface MusicTrack {
  id: string
  title: string
  artist: string
  album: string
  duration: number
  artwork?: string
  url?: string
}

export interface Note {
  id: string
  title: string
  content: string
  color: string
  createdAt: Date
  updatedAt: Date
  isPinned: boolean
}
