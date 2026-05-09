'use client'
import { useState } from 'react'
import { useSystemStore } from '@/store/systemStore'
import { cn } from '@/lib/utils'
import { User, Monitor, Wifi, Bluetooth, Bell, Lock, Brush, Globe, Volume2, ChevronRight } from 'lucide-react'

const WALLPAPERS = [
  { id: 'sonoma',   name: 'Sonoma',   g: 'linear-gradient(135deg,#0f2b55,#2e7dd4,#4fa8e8,#f5b87a,#c03828)' },
  { id: 'monterey', name: 'Monterey', g: 'linear-gradient(145deg,#050e2e,#0a1f6b,#1840a0,#3672d8,#72a8f0)' },
  { id: 'ventura',  name: 'Ventura',  g: 'linear-gradient(160deg,#1a0430,#7020a0,#c050a8,#f09acd)' },
  { id: 'sequoia',  name: 'Sequoia',  g: 'linear-gradient(150deg,#071a0c,#1e7038,#38b860,#c0f0cc)' },
  { id: 'aurora',   name: 'Aurora',   g: 'linear-gradient(120deg,#000820,#006ab0,#00a8a0,#00d878)' },
  { id: 'sunset',   name: 'Sunset',   g: 'linear-gradient(135deg,#1a0530,#c02060,#f05040,#f8d060)' },
  { id: 'space',    name: 'Space',    g: 'linear-gradient(160deg,#000008,#101838,#202850)' },
  { id: 'dark',     name: 'Dark',     g: 'linear-gradient(135deg,#0a0a0c,#1c1c1e,#242426)' },
]

const ACCENT_COLORS = [
  { name: 'Blue',     v: '#007AFF' },
  { name: 'Purple',   v: '#AF52DE' },
  { name: 'Pink',     v: '#FF2D55' },
  { name: 'Red',      v: '#FF3B30' },
  { name: 'Orange',   v: '#FF9500' },
  { name: 'Yellow',   v: '#FFCC00' },
  { name: 'Green',    v: '#34C759' },
  { name: 'Graphite', v: '#8E8E93' },
]

const SIDEBAR_ITEMS = [
  { id: 'appearance',     label: 'Appearance',       icon: <Brush size={15}/> },
  { id: 'wallpaper',      label: 'Wallpaper',         icon: <Monitor size={15}/> },
  { id: 'dock',           label: 'Dock & Menu Bar',   icon: '🚀' },
  { id: 'notifications',  label: 'Notifications',     icon: <Bell size={15}/> },
  { id: 'sound',          label: 'Sound',             icon: <Volume2 size={15}/> },
  { id: 'wifi',           label: 'Wi-Fi',             icon: <Wifi size={15}/> },
  { id: 'bluetooth',      label: 'Bluetooth',         icon: <Bluetooth size={15}/> },
  { id: 'lock',           label: 'Lock Screen',       icon: <Lock size={15}/> },
  { id: 'users',          label: 'Users & Groups',    icon: <User size={15}/> },
  { id: 'language',       label: 'Language & Region', icon: <Globe size={15}/> },
]

function Toggle({ on, onToggle, accentColor }: { on: boolean; onToggle: () => void; accentColor: string }) {
  return (
    <button onClick={onToggle}
      className="relative w-11 h-[26px] rounded-full transition-all duration-200 flex-shrink-0"
      style={{ background: on ? accentColor : 'rgba(0,0,0,0.15)' }}>
      <span className="absolute top-[3px] left-[3px] w-5 h-5 rounded-full bg-white shadow-md transition-transform duration-200"
        style={{ transform: on ? 'translateX(18px)' : 'none', boxShadow: '0 2px 5px rgba(0,0,0,0.28)' }} />
    </button>
  )
}

export function SystemSettings() {
  const { settings, updateSettings } = useSystemStore()
  const [section, setSection] = useState('appearance')
  const dark = settings.darkMode
  const acc  = settings.accentColor

  const bg       = dark ? '#1c1c1e' : '#f2f2f7'
  const sidebarBg= dark ? '#2a2a2c' : '#e8e8ed'
  const cardBg   = dark ? '#2c2c2e' : '#ffffff'
  const textPri  = dark ? 'rgba(255,255,255,0.88)' : 'rgba(0,0,0,0.85)'
  const textSec  = dark ? 'rgba(255,255,255,0.45)' : 'rgba(0,0,0,0.42)'
  const border   = dark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)'

  const Card = ({ children, className = '' }: { children: React.ReactNode; className?: string }) => (
    <div className={`rounded-2xl overflow-hidden ${className}`} style={{ background: cardBg, border: `0.5px solid ${border}` }}>
      {children}
    </div>
  )

  const Row = ({ label, sub, control, last = false }: { label: string; sub?: string; control: React.ReactNode; last?: boolean }) => (
    <div className="flex items-center justify-between px-4 py-3" style={{ borderBottom: last ? 'none' : `0.5px solid ${border}` }}>
      <div>
        <p className="text-sm font-medium" style={{ color: textPri }}>{label}</p>
        {sub && <p className="text-xs mt-0.5" style={{ color: textSec }}>{sub}</p>}
      </div>
      {control}
    </div>
  )

  const renderSection = () => {
    switch (section) {
      case 'appearance': return (
        <div className="space-y-5">
          <h2 className="text-xl font-semibold" style={{ color: textPri }}>Appearance</h2>
          <Card>
            <Row label="Appearance" sub="Choose light or dark interface" control={
              <div className="flex gap-3">
                {['Light','Dark','Auto'].map(m => (
                  <button key={m} onClick={() => updateSettings({ darkMode: m==='Dark' })}
                    className="flex flex-col items-center gap-1.5 p-2 rounded-xl border-2 transition-all"
                    style={{ borderColor: (m==='Dark')===dark ? acc : 'transparent', background: dark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.04)' }}>
                    <div className="w-14 h-9 rounded-lg" style={{ background: m==='Dark' ? '#1c1c1e' : '#f2f2f7', border: `0.5px solid ${border}` }}/>
                    <span className="text-[11px] font-medium" style={{ color: textSec }}>{m}</span>
                  </button>
                ))}
              </div>
            } />
            <Row label="Accent Color" control={
              <div className="flex gap-1.5">
                {ACCENT_COLORS.map(c => (
                  <button key={c.v} onClick={() => updateSettings({ accentColor: c.v })}
                    title={c.name}
                    className="w-5 h-5 rounded-full transition-transform hover:scale-110"
                    style={{
                      background: c.v,
                      outline: acc === c.v ? `2.5px solid ${c.v}` : 'none',
                      outlineOffset: 2,
                      boxShadow: '0 1px 4px rgba(0,0,0,0.2)',
                    }}/>
                ))}
              </div>
            } />
            <Row label="Font Size" last control={
              <div className="flex rounded-lg overflow-hidden" style={{ border: `0.5px solid ${border}` }}>
                {['Small','Medium','Large'].map(s => (
                  <button key={s} onClick={() => updateSettings({ fontSize: s.toLowerCase() as any })}
                    className="px-3 py-1 text-xs font-medium transition-colors"
                    style={{ background: settings.fontSize===s.toLowerCase() ? acc : 'transparent', color: settings.fontSize===s.toLowerCase() ? 'white' : textPri }}>
                    {s}
                  </button>
                ))}
              </div>
            }/>
          </Card>
        </div>
      )

      case 'wallpaper': return (
        <div className="space-y-5">
          <h2 className="text-xl font-semibold" style={{ color: textPri }}>Wallpaper</h2>
          <Card>
            <div className="p-4 grid grid-cols-4 gap-3">
              {WALLPAPERS.map(wp => (
                <button key={wp.id} onClick={() => updateSettings({ wallpaper: wp.id })}
                  className="flex flex-col gap-2 p-1 rounded-xl border-2 transition-all hover:scale-105"
                  style={{ borderColor: settings.wallpaper===wp.id ? acc : 'transparent' }}>
                  <div className="w-full h-14 rounded-lg" style={{ background: wp.g }}/>
                  <span className="text-[11px] text-center font-medium" style={{ color: textSec }}>{wp.name}</span>
                </button>
              ))}
            </div>
          </Card>
        </div>
      )

      case 'dock': return (
        <div className="space-y-5">
          <h2 className="text-xl font-semibold" style={{ color: textPri }}>Dock & Menu Bar</h2>
          <Card>
            <Row label="Magnification" sub="Enlarge icons when hovering" control={<Toggle on={settings.dockMagnify} onToggle={() => updateSettings({ dockMagnify: !settings.dockMagnify })} accentColor={acc}/>} />
            <Row label="Automatically hide and show the Dock" control={<Toggle on={false} onToggle={() => {}} accentColor={acc}/>} />
            <Row label="Show recent applications in Dock" control={<Toggle on={true} onToggle={() => {}} accentColor={acc}/>} />
            <Row label="Animate opening applications" last control={<Toggle on={true} onToggle={() => {}} accentColor={acc}/>} />
          </Card>
        </div>
      )

      case 'notifications': return (
        <div className="space-y-5">
          <h2 className="text-xl font-semibold" style={{ color: textPri }}>Notifications</h2>
          <Card>
            <Row label="Allow Notifications" sub="Receive alerts from apps" control={<Toggle on={settings.notificationsOn} onToggle={() => updateSettings({ notificationsOn: !settings.notificationsOn })} accentColor={acc}/>} />
            <Row label="Show on Lock Screen" control={<Toggle on={true} onToggle={() => {}} accentColor={acc}/>} />
            <Row label="Notification Grouping" last control={<span className="text-sm" style={{ color: textSec }}>Automatic</span>} />
          </Card>
        </div>
      )

      case 'sound': return (
        <div className="space-y-5">
          <h2 className="text-xl font-semibold" style={{ color: textPri }}>Sound</h2>
          <Card>
            <Row label="Sound Effects" control={<Toggle on={settings.soundOn} onToggle={() => updateSettings({ soundOn: !settings.soundOn })} accentColor={acc}/>} />
            <Row label="Play sound on startup" control={<Toggle on={true} onToggle={() => {}} accentColor={acc}/>} />
            <Row label="Play user interface sounds" last control={<Toggle on={true} onToggle={() => {}} accentColor={acc}/>} />
          </Card>
        </div>
      )

      default: return (
        <div className="flex flex-col items-center justify-center h-48 gap-3">
          <span className="text-5xl opacity-20">⚙️</span>
          <p className="text-sm" style={{ color: textSec }}>This section coming soon</p>
        </div>
      )
    }
  }

  return (
    <div className="flex h-full" style={{ background: bg, color: textPri, fontSize: 13 }}>
      {/* Sidebar */}
      <div className="w-52 flex-shrink-0 flex flex-col overflow-y-auto py-3" style={{ background: sidebarBg, borderRight: `0.5px solid ${border}` }}>
        {/* User card */}
        <div className="mx-3 mb-3 p-3 rounded-2xl" style={{ background: cardBg, border: `0.5px solid ${border}` }}>
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full flex items-center justify-center text-white text-xl font-bold flex-shrink-0"
              style={{ background: `linear-gradient(135deg,${acc},#AF52DE)` }}>A</div>
            <div>
              <p className="text-sm font-semibold" style={{ color: textPri }}>Alok</p>
              <p className="text-xs" style={{ color: textSec }}>Apple ID</p>
            </div>
          </div>
        </div>

        {SIDEBAR_ITEMS.map(item => (
          <button key={item.id} onClick={() => setSection(item.id)}
            className="flex items-center gap-2.5 px-3 py-2 mx-1 rounded-xl text-sm transition-colors"
            style={{
              background: section===item.id ? `${acc}22` : 'transparent',
              color: section===item.id ? acc : textPri,
            }}>
            <span className="w-5 flex-shrink-0 flex items-center justify-center" style={{ color: section===item.id ? acc : textSec }}>
              {typeof item.icon === 'string' ? item.icon : item.icon}
            </span>
            {item.label}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-6">{renderSection()}</div>
    </div>
  )
}
