'use client'

import { MacWindow } from '@/components/windows/MacWindow'
import { useSystemStore } from '@/store/systemStore'
import { Finder } from '@/components/apps/finder/Finder'
import { Terminal } from '@/components/apps/terminal/Terminal'
import { Notes } from '@/components/apps/notes/Notes'
import { Calculator } from '@/components/apps/calculator/Calculator'
import { Safari } from '@/components/apps/safari/Safari'
import { VSCode } from '@/components/apps/vscode/VSCode'
import { SystemSettings } from '@/components/apps/settings/SystemSettings'
import { CalendarApp } from '@/components/apps/calendar/Calendar'
import { Music } from '@/components/apps/music/Music'
import { Photos } from '@/components/apps/photos/Photos'
import { AppStore } from '@/components/apps/appstore/AppStore'
import { TrashApp } from '@/components/apps/trash/Trash'
import type { WindowState, AppId } from '@/types'

const APP_COMPONENTS: Record<AppId, React.ComponentType<Record<string, unknown>>> = {
  finder:     Finder as React.ComponentType<Record<string, unknown>>,
  terminal:   Terminal as React.ComponentType<Record<string, unknown>>,
  notes:      Notes as React.ComponentType<Record<string, unknown>>,
  calculator: Calculator as React.ComponentType<Record<string, unknown>>,
  safari:     Safari as React.ComponentType<Record<string, unknown>>,
  vscode:     VSCode as React.ComponentType<Record<string, unknown>>,
  settings:   SystemSettings as React.ComponentType<Record<string, unknown>>,
  calendar:   CalendarApp as React.ComponentType<Record<string, unknown>>,
  music:      Music as React.ComponentType<Record<string, unknown>>,
  photos:     Photos as React.ComponentType<Record<string, unknown>>,
  appstore:   AppStore as React.ComponentType<Record<string, unknown>>,
  trash:      TrashApp as React.ComponentType<Record<string, unknown>>,
  // Placeholder apps
  mail:       MailPlaceholder as React.ComponentType<Record<string, unknown>>,
  maps:       MapsPlaceholder as React.ComponentType<Record<string, unknown>>,
  weather:    WeatherPlaceholder as React.ComponentType<Record<string, unknown>>,
  launchpad:  (() => null) as React.ComponentType<Record<string, unknown>>,
}

// Dark apps (terminal, vscode)
const DARK_APPS = new Set<AppId>(['terminal', 'vscode'])

export function WindowRenderer() {
  const { windows } = useSystemStore()

  return (
    <>
      {windows.map(win => {
        const AppComponent = APP_COMPONENTS[win.appId]
        if (!AppComponent) return null
        return (
          <MacWindow key={win.id} window={win} isDark={DARK_APPS.has(win.appId)}>
            <AppComponent {...(win.props || {})} />
          </MacWindow>
        )
      })}
    </>
  )
}

// Placeholder apps
function MailPlaceholder() {
  return <AppPlaceholder icon="✉️" name="Mail" desc="Email client coming soon" />
}

function MapsPlaceholder() {
  return (
    <div className="h-full relative overflow-hidden">
      <div className="absolute inset-0" style={{
        background: 'linear-gradient(135deg, #a8d5a2 0%, #7dbf7d 30%, #5fa85f 60%, #4a914a 100%)',
      }}>
        {/* Fake map grid */}
        <svg className="absolute inset-0 w-full h-full opacity-20" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M 40 0 L 0 0 0 40" fill="none" stroke="white" strokeWidth="0.5"/>
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid)" />
        </svg>
        {/* Fake roads */}
        <svg className="absolute inset-0 w-full h-full" xmlns="http://www.w3.org/2000/svg">
          <line x1="0" y1="40%" x2="100%" y2="40%" stroke="white" strokeWidth="2" opacity="0.6"/>
          <line x1="0" y1="65%" x2="100%" y2="65%" stroke="white" strokeWidth="1.5" opacity="0.5"/>
          <line x1="30%" y1="0" x2="30%" y2="100%" stroke="white" strokeWidth="1.5" opacity="0.5"/>
          <line x1="70%" y1="0" x2="70%" y2="100%" stroke="white" strokeWidth="1" opacity="0.4"/>
        </svg>
      </div>
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="bg-white/90 backdrop-blur-sm rounded-2xl px-6 py-4 text-center shadow-xl">
          <div className="text-4xl mb-2">🗺️</div>
          <p className="text-gray-800 font-semibold">Maps</p>
          <p className="text-gray-500 text-xs mt-1">Your location</p>
        </div>
      </div>
    </div>
  )
}

function WeatherPlaceholder() {
  const days = [
    { day: 'Today', icon: '⛅', high: 72, low: 58 },
    { day: 'Mon', icon: '☀️', high: 75, low: 61 },
    { day: 'Tue', icon: '🌧️', high: 63, low: 54 },
    { day: 'Wed', icon: '⛅', high: 68, low: 57 },
    { day: 'Thu', icon: '☀️', high: 77, low: 62 },
    { day: 'Fri', icon: '☀️', high: 80, low: 65 },
    { day: 'Sat', icon: '🌤️', high: 74, low: 60 },
  ]
  return (
    <div className="h-full flex flex-col" style={{ background: 'linear-gradient(180deg, #1e90ff 0%, #87ceeb 100%)' }}>
      <div className="flex-1 flex flex-col items-center justify-center text-white px-6">
        <p className="text-lg font-medium opacity-80">My Location</p>
        <div className="text-8xl font-thin mt-2">72°</div>
        <p className="text-xl mt-1">Partly Cloudy</p>
        <p className="text-sm opacity-70 mt-1">H:75°  L:58°</p>
        <div className="text-6xl mt-4">⛅</div>
      </div>
      <div className="border-t border-white/20 px-4 py-3">
        <div className="flex justify-between">
          {days.map(d => (
            <div key={d.day} className="flex flex-col items-center gap-1 text-white">
              <span className="text-xs opacity-70">{d.day}</span>
              <span className="text-lg">{d.icon}</span>
              <span className="text-xs font-semibold">{d.high}°</span>
              <span className="text-xs opacity-60">{d.low}°</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function AppPlaceholder({ icon, name, desc }: { icon: string; name: string; desc: string }) {
  return (
    <div className="h-full flex flex-col items-center justify-center gap-3 bg-white">
      <span className="text-5xl">{icon}</span>
      <p className="text-gray-800 font-semibold">{name}</p>
      <p className="text-gray-400 text-sm">{desc}</p>
    </div>
  )
}
