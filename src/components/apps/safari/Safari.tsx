'use client'
import { useState, useRef, useCallback } from 'react'
import { ChevronLeft, ChevronRight, RotateCcw, Search, X, Plus, Lock, Shield, Bookmark } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useSystemStore } from '@/store/systemStore'
import { motion, AnimatePresence } from 'framer-motion'

interface Tab { id: string; url: string; title: string; favicon: string; loading: boolean }

const TOP_SITES = [
  { title: 'Apple',   url: 'https://apple.com',     icon: '🍎', bg: '#000' },
  { title: 'Google',  url: 'https://google.com',    icon: '🔍', bg: '#fff' },
  { title: 'GitHub',  url: 'https://github.com',    icon: '🐙', bg: '#24292f' },
  { title: 'YouTube', url: 'https://youtube.com',   icon: '▶️', bg: '#ff0000' },
  { title: 'X',       url: 'https://x.com',         icon: '𝕏',  bg: '#000' },
  { title: 'Reddit',  url: 'https://reddit.com',    icon: '🤖', bg: '#ff4500' },
  { title: 'Netflix', url: 'https://netflix.com',   icon: '🎬', bg: '#e50914' },
  { title: 'Spotify', url: 'https://spotify.com',   icon: '🎵', bg: '#1db954' },
]

const BLOCKED_IFRAME_HOSTS = new Set([
  'google.com',
  'www.google.com',
  'github.com',
  'www.github.com',
])

function normalizeUrl(raw: string): string {
  const t = raw.trim()
  if (!t) return ''
  if (t.includes(' ') || !t.includes('.')) return `https://www.google.com/search?q=${encodeURIComponent(t)}`
  return t.startsWith('http') ? t : `https://${t}`
}

function getHost(url: string): string {
  try {
    return new URL(url).hostname
  } catch {
    return ''
  }
}

export function Safari() {
  const { settings } = useSystemStore()
  const dark = settings.darkMode
  const [tabs, setTabs]     = useState<Tab[]>([{ id:'1', url:'', title:'New Tab', favicon:'🌐', loading:false }])
  const [activeId, setActiveId] = useState('1')
  const [urlInput, setUrlInput] = useState('')
  const [editing, setEditing]   = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const active = tabs.find(t=>t.id===activeId) || tabs[0]
  const activeHost = active?.url ? getHost(active.url) : ''
  const isIframeBlocked = activeHost ? BLOCKED_IFRAME_HOSTS.has(activeHost) : false

  const navigate = useCallback((raw: string) => {
    if (!raw.trim()) return
    const url = normalizeUrl(raw)
    setTabs(p=>p.map(t=>t.id===activeId?{...t,url,title:new URL(url).hostname,loading:true}:t))
    setEditing(false)
    setTimeout(()=>setTabs(p=>p.map(t=>t.id===activeId?{...t,loading:false}:t)),1500)
  }, [activeId])

  const newTab = () => {
    const id = String(Date.now())
    setTabs(p=>[...p,{id,url:'',title:'New Tab',favicon:'🌐',loading:false}])
    setActiveId(id); setUrlInput(''); setEditing(false)
  }

  const closeTab = (id: string, e: React.MouseEvent) => {
    e.stopPropagation()
    if (tabs.length === 1) return
    const idx = tabs.findIndex(t=>t.id===id)
    const next = tabs.filter(t=>t.id!==id)
    setTabs(next)
    if (activeId===id) setActiveId(next[Math.min(idx,next.length-1)].id)
  }

  const displayUrl = active?.url
    ? (() => { try { return new URL(active.url).hostname } catch { return active.url } })()
    : 'Search or enter website name'

  const bg      = dark ? '#1c1c1e' : '#ffffff'
  const toolBg  = dark ? '#2a2a2c' : '#f0f0f5'
  const border  = dark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)'
  const textPri = dark ? 'rgba(255,255,255,0.88)' : 'rgba(0,0,0,0.85)'
  const textSec = dark ? 'rgba(255,255,255,0.45)' : 'rgba(0,0,0,0.40)'

  return (
    <div className="h-full flex flex-col" style={{ background: bg, color: textPri }}>
      {/* Tab bar */}
      <div className="flex items-end px-2 pt-1.5 gap-0.5 flex-shrink-0" style={{ background: toolBg, borderBottom: `0.5px solid ${border}` }}>
        {tabs.map(tab => (
          <button key={tab.id} onClick={()=>{setActiveId(tab.id);setUrlInput('');setEditing(false)}}
            className="group flex items-center gap-1.5 px-3 py-1.5 rounded-t-xl text-xs font-medium max-w-[180px] flex-shrink-0 transition-all"
            style={{
              background: tab.id===activeId ? bg : 'transparent',
              color: tab.id===activeId ? textPri : textSec,
              boxShadow: tab.id===activeId ? `0 1px 0 ${bg}` : 'none',
            }}>
            <span className="text-sm">{tab.favicon}</span>
            <span className="truncate flex-1 max-w-[100px]">{tab.title}</span>
            {tabs.length > 1 && (
              <span onClick={e=>closeTab(tab.id,e)}
                className="opacity-0 group-hover:opacity-100 w-4 h-4 rounded-full flex items-center justify-center hover:bg-black/10 transition-all">
                <X size={10}/>
              </span>
            )}
          </button>
        ))}
        <button onClick={newTab} className="p-1.5 mb-1 rounded-md transition-colors hover:bg-black/8">
          <Plus size={14} style={{ color: textSec }}/>
        </button>
      </div>

      {/* Navigation bar */}
      <div className="flex items-center gap-2 px-3 py-2 flex-shrink-0" style={{ background: toolBg, borderBottom: `0.5px solid ${border}` }}>
        <button className="p-1 rounded-lg disabled:opacity-25 hover:bg-black/8 transition-colors" disabled><ChevronLeft size={16}/></button>
        <button className="p-1 rounded-lg disabled:opacity-25 hover:bg-black/8 transition-colors" disabled><ChevronRight size={16}/></button>
        <button className="p-1 rounded-lg hover:bg-black/8 transition-colors" onClick={()=>setTabs(p=>p.map(t=>t.id===activeId?{...t,loading:true}:t))}>
          {active?.loading ? <X size={14}/> : <RotateCcw size={14}/>}
        </button>

        {/* URL bar */}
        <form className="flex-1" onSubmit={e=>{e.preventDefault();navigate(urlInput)}}>
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl cursor-text transition-all"
            style={{
              background: editing ? (dark?'#3a3a3c':'#fff') : (dark?'rgba(255,255,255,0.06)':'rgba(0,0,0,0.05)'),
              border: editing ? `1.5px solid #007AFF` : `0.5px solid ${border}`,
              boxShadow: editing ? '0 0 0 3px rgba(0,122,255,0.18)' : 'none',
            }}
            onClick={()=>{setEditing(true);setUrlInput(active?.url||'');setTimeout(()=>{inputRef.current?.select()},50)}}>
            {active?.url ? <Lock size={11} style={{ color:'#34C759',flexShrink:0 }}/> : <Search size={11} style={{ color:textSec,flexShrink:0 }}/>}
            {editing ? (
              <input ref={inputRef} value={urlInput} onChange={e=>setUrlInput(e.target.value)}
                onBlur={()=>{setEditing(false);setUrlInput('')}}
                className="flex-1 outline-none text-xs bg-transparent" style={{ color:textPri,userSelect:'text' }}
                placeholder="Search or enter website name"/>
            ) : (
              <span className="flex-1 text-xs truncate" style={{ color: active?.url ? textPri : textSec }}>{displayUrl}</span>
            )}
            {active?.loading && <div className="w-3 h-3 rounded-full border-2 border-blue-500 border-t-transparent animate-spin flex-shrink-0"/>}
          </div>
        </form>

        <button className="p-1 rounded-lg hover:bg-black/8 transition-colors"><Bookmark size={14} style={{ color:textSec }}/></button>
        <button className="p-1 rounded-lg hover:bg-black/8 transition-colors"><Shield size={14} style={{ color:textSec }}/></button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-hidden relative">
        {active?.loading && <div className="absolute top-0 left-0 right-0 h-0.5 bg-blue-500 z-10 animate-pulse"/>}

        {!active?.url ? (
          /* New Tab Page */
          <div className="h-full flex flex-col items-center pt-12 px-8" style={{ background: dark?'#1e1e1e':'#f7f7f7' }}>
            <div className="text-5xl mb-4">🌐</div>
            <h1 className="text-2xl font-light mb-8" style={{ color: textPri }}>Safari</h1>
            <form onSubmit={e=>{e.preventDefault();navigate(urlInput)}} className="w-full max-w-lg mb-10">
              <div className="flex items-center gap-2 px-4 py-3 rounded-2xl shadow-sm" style={{ background:dark?'#2a2a2c':'#fff', border:`0.5px solid ${border}` }}>
                <Search size={16} style={{ color:textSec }}/>
                <input value={urlInput} onChange={e=>setUrlInput(e.target.value)} placeholder="Search or enter website name"
                  className="flex-1 outline-none text-sm bg-transparent" style={{ color:textPri, userSelect:'text' }} autoFocus/>
              </div>
            </form>
            <div className="w-full max-w-2xl">
              <p className="text-xs font-semibold mb-3 uppercase tracking-wider" style={{ color:textSec }}>Favorites</p>
              <div className="grid grid-cols-4 gap-4">
                {TOP_SITES.map(s => (
                  <button key={s.title} onClick={()=>navigate(s.url)}
                    className="flex flex-col items-center gap-2 p-3 rounded-2xl transition-all hover:scale-105"
                    style={{ background: dark?'rgba(255,255,255,0.06)':'rgba(0,0,0,0.04)' }}>
                    <div className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl"
                      style={{ background:s.bg, boxShadow:'0 2px 8px rgba(0,0,0,0.25)' }}>{s.icon}</div>
                    <span className="text-xs font-medium" style={{ color:textSec }}>{s.title}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : isIframeBlocked ? (
          <div className="h-full flex flex-col items-center justify-center gap-3 px-6 text-center"
            style={{ background: dark?'#1e1e1e':'#f7f7f7' }}>
            <div className="text-3xl">🧱</div>
            <div className="text-sm" style={{ color: textPri }}>This site blocks embedding in an iframe.</div>
            <div className="text-xs" style={{ color: textSec }}>Open it in a new tab to continue.</div>
            <button
              className="px-3 py-1.5 rounded-md text-xs font-semibold"
              style={{ background: '#007AFF', color: '#fff' }}
              onClick={() => window.open(active.url, '_blank', 'noopener,noreferrer')}
            >
              Open in New Tab
            </button>
          </div>
        ) : (
          <iframe src={active.url} className="w-full h-full border-none"
            title={active.title} sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
            onLoad={()=>setTabs(p=>p.map(t=>t.id===activeId?{...t,loading:false}:t))}/>
        )}
      </div>
    </div>
  )
}
