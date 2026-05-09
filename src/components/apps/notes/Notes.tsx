'use client'
import { useState } from 'react'
import { Plus, Search, Trash2, Pin, PinOff } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { formatDate } from '@/lib/utils'
import { cn } from '@/lib/utils'
import { useSystemStore } from '@/store/systemStore'
import type { Note } from '@/types'

const NOTE_COLORS = ['#fef9c3','#bbf7d0','#bfdbfe','#e9d5ff','#fed7aa','#fecdd3','#f0fdf4','#f8fafc']
const INIT: Note[] = [
  { id:'1', title:'Welcome to Notes', content:'# Welcome!\n\nStart writing your notes here.\n\n- Create notes with the **+** button\n- Pin important notes\n- Color code notes for organization\n- Search all your notes instantly', color:'#fef9c3', createdAt:new Date(Date.now()-86400000), updatedAt:new Date(Date.now()-3600000), isPinned:true },
  { id:'2', title:'Shopping List', content:'- [ ] Apples\n- [ ] Milk\n- [ ] Bread\n- [x] Coffee\n- [ ] Eggs\n- [ ] Butter', color:'#bbf7d0', createdAt:new Date(Date.now()-172800000), updatedAt:new Date(Date.now()-7200000), isPinned:false },
  { id:'3', title:'Project Ideas', content:'macOS Clone ✅\nNext.js 14 upgrade ✅\nAI assistant integration\nMobile-responsive design\nDark mode polish', color:'#bfdbfe', createdAt:new Date(Date.now()-259200000), updatedAt:new Date(Date.now()-86400000), isPinned:false },
]

export function Notes() {
  const { settings } = useSystemStore()
  const dark = settings.darkMode
  const [notes, setNotes]     = useState<Note[]>(INIT)
  const [selId, setSelId]     = useState<string|null>('1')
  const [search, setSearch]   = useState('')
  const [content, setContent] = useState(INIT[0].content)

  const sel = notes.find(n=>n.id===selId)

  const filtered = notes.filter(n=>!search || n.title.toLowerCase().includes(search.toLowerCase()) || n.content.toLowerCase().includes(search.toLowerCase()))
  const pinned   = filtered.filter(n=>n.isPinned)
  const unpinned = filtered.filter(n=>!n.isPinned)

  const create = () => {
    const n: Note = { id:String(Date.now()), title:'New Note', content:'', color:NOTE_COLORS[Math.floor(Math.random()*NOTE_COLORS.length)], createdAt:new Date(), updatedAt:new Date(), isPinned:false }
    setNotes(p=>[n,...p]); setSelId(n.id); setContent('')
  }
  const update = (id:string, txt:string) => {
    const title = txt.split('\n')[0].replace(/^#+\s*/,'').trim()||'New Note'
    setNotes(p=>p.map(n=>n.id===id?{...n,content:txt,title,updatedAt:new Date()}:n))
    setContent(txt)
  }
  const del = (id:string) => {
    const rem = notes.filter(n=>n.id!==id)
    setNotes(rem)
    if (selId===id) { setSelId(rem[0]?.id||null); setContent(rem[0]?.content||'') }
  }
  const pin = (id:string) => setNotes(p=>p.map(n=>n.id===id?{...n,isPinned:!n.isPinned}:n))
  const color = (id:string, c:string) => setNotes(p=>p.map(n=>n.id===id?{...n,color:c}:n))
  const pick = (n: Note) => { setSelId(n.id); setContent(n.content) }

  const bg      = dark ? '#1c1c1e' : '#ffffff'
  const sidebarBg = dark ? '#2a2a2c' : '#f5f5f0'
  const border  = dark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)'
  const textPri = dark ? 'rgba(255,255,255,0.88)' : 'rgba(0,0,0,0.85)'
  const textSec = dark ? 'rgba(255,255,255,0.45)' : 'rgba(0,0,0,0.40)'

  const NoteItem = ({ note }: { note: Note }) => (
    <button onClick={()=>pick(note)}
      className="w-full text-left px-3 py-2.5 transition-colors"
      style={{ borderBottom:`0.5px solid ${border}`, background: selId===note.id ? (dark?'rgba(255,255,255,0.10)':'rgba(0,0,0,0.06)') : 'transparent' }}>
      <div className="flex items-start gap-2">
        <div className="w-2 h-2 rounded-full mt-1.5 flex-shrink-0" style={{ background: note.color==='#f8fafc'?'#ccc':note.color }}/>
        <div className="flex-1 min-w-0">
          <p className="text-xs font-semibold truncate" style={{ color:textPri }}>{note.title}</p>
          <p className="text-[11px] truncate mt-0.5" style={{ color:textSec }}>
            {formatDate(note.updatedAt,'short')} &nbsp; {note.content.replace(/^#+\s*[^\n]*\n?/,'').trim().slice(0,40)}
          </p>
        </div>
        {note.isPinned && <span className="text-[10px] opacity-40 mt-0.5">📌</span>}
      </div>
    </button>
  )

  return (
    <div className="flex h-full" style={{ background: bg, color: textPri, fontSize:13 }}>
      {/* Sidebar */}
      <div className="w-64 flex-shrink-0 flex flex-col" style={{ background:sidebarBg, borderRight:`0.5px solid ${border}` }}>
        <div className="flex items-center gap-2 p-3" style={{ borderBottom:`0.5px solid ${border}` }}>
          <div className="relative flex-1">
            <Search size={12} className="absolute left-2.5 top-1/2 -translate-y-1/2" style={{ color:textSec }}/>
            <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search"
              className="pl-7 pr-2 py-1.5 rounded-xl text-xs w-full outline-none"
              style={{ background:dark?'rgba(255,255,255,0.08)':'rgba(0,0,0,0.07)', color:textPri, border:`0.5px solid ${border}`, userSelect:'text' }}/>
          </div>
          <button onClick={create} className="p-1.5 rounded-xl transition-colors hover:bg-yellow-100">
            <Plus size={16} strokeWidth={2} style={{ color:'#f59e0b' }}/>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto">
          {pinned.length > 0 && (
            <div>
              <p className="px-3 pt-3 pb-1 text-[10.5px] font-semibold uppercase tracking-wider" style={{ color:textSec }}>Pinned</p>
              {pinned.map(n=><NoteItem key={n.id} note={n}/>)}
            </div>
          )}
          {unpinned.length > 0 && (
            <div>
              {pinned.length>0 && <p className="px-3 pt-3 pb-1 text-[10.5px] font-semibold uppercase tracking-wider" style={{ color:textSec }}>Notes</p>}
              {unpinned.map(n=><NoteItem key={n.id} note={n}/>)}
            </div>
          )}
          {filtered.length === 0 && (
            <div className="flex flex-col items-center justify-center h-32 gap-2">
              <span className="text-3xl opacity-20">📝</span>
              <p className="text-xs" style={{ color:textSec }}>No notes</p>
            </div>
          )}
        </div>
      </div>

      {/* Editor */}
      {sel ? (
        <div className="flex-1 flex flex-col" style={{ background: sel.color }}>
          <div className="flex items-center justify-between px-4 py-2" style={{ borderBottom:'0.5px solid rgba(0,0,0,0.08)' }}>
            <div className="flex gap-1">
              {NOTE_COLORS.map(c=>(
                <button key={c} onClick={()=>color(sel.id,c)}
                  className="w-4 h-4 rounded-full border transition-transform hover:scale-110"
                  style={{ background:c, borderColor:'rgba(0,0,0,0.15)', outline:sel.color===c?`2px solid #007AFF`:'none', outlineOffset:1 }}/>
              ))}
            </div>
            <div className="flex items-center gap-1">
              <button onClick={()=>pin(sel.id)} className="p-1.5 rounded-lg hover:bg-black/8 transition-colors">
                {sel.isPinned ? <PinOff size={14}/> : <Pin size={14}/>}
              </button>
              <button onClick={()=>del(sel.id)} className="p-1.5 rounded-lg hover:bg-red-100 text-red-500 transition-colors">
                <Trash2 size={14}/>
              </button>
            </div>
          </div>
          <div className="text-center py-1.5 text-xs text-black/35">{formatDate(sel.updatedAt,'long')}</div>
          <textarea value={content} onChange={e=>update(sel.id,e.target.value)}
            className="flex-1 p-6 pt-2 resize-none outline-none text-sm leading-relaxed bg-transparent text-gray-800"
            placeholder="Start writing…" style={{ userSelect:'text', fontFamily:'var(--font-sf)' }}/>
        </div>
      ) : (
        <div className="flex-1 flex flex-col items-center justify-center gap-3 bg-[#fffef5]">
          <span className="text-5xl opacity-20">📝</span>
          <p className="text-sm text-gray-400">Select a note or create a new one</p>
          <button onClick={create} className="mac-btn mac-btn-primary text-xs"><Plus size={13} className="mr-1"/> New Note</button>
        </div>
      )}
    </div>
  )
}
