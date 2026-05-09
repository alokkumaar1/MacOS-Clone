'use client'
import { useState, useCallback } from 'react'
import { useSystemStore } from '@/store/systemStore'
import { getFileIcon, formatFileSize, formatDate } from '@/lib/utils'
import type { FileSystemItem } from '@/types'
import { ChevronLeft, ChevronRight, LayoutGrid, Rows3, Search, Plus } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { cn } from '@/lib/utils'

const SIDEBAR = [
  { title: 'Favourites', items: [
    { id: 'home', label: 'Home', icon: '🏠' },
    { id: 'desktop', label: 'Desktop', icon: '🖥️' },
    { id: 'documents', label: 'Documents', icon: '📄' },
    { id: 'downloads', label: 'Downloads', icon: '⬇️' },
    { id: 'pictures', label: 'Pictures', icon: '🖼️' },
    { id: 'music', label: 'Music', icon: '🎵' },
  ]},
  { title: 'Locations', items: [
    { id: 'root', label: 'Macintosh HD', icon: '💻' },
    { id: 'network', label: 'Network', icon: '🌐' },
  ]},
  { title: 'Tags', items: [
    { id: 'red', label: 'Red', icon: '🔴' },
    { id: 'orange', label: 'Orange', icon: '🟠' },
    { id: 'green', label: 'Green', icon: '🟢' },
  ]},
]

function getBreadcrumb(fs: FileSystemItem[], id: string): { id: string; name: string }[] {
  const item = fs.find(f => f.id === id)
  if (!item) return []
  if (!item.parentId) return [{ id: item.id, name: item.name }]
  return [...getBreadcrumb(fs, item.parentId), { id: item.id, name: item.name }]
}

export function Finder() {
  const { fileSystem, openContextMenu, createFile, moveToTrash, renameFile, settings } = useSystemStore()
  const dark = settings.darkMode
  const [path, setPath] = useState('home')
  const [view, setView] = useState<'icons'|'list'>('icons')
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState<string[]>([])
  const [history, setHistory] = useState(['home'])
  const [histIdx, setHistIdx] = useState(0)
  const [renaming, setRenaming] = useState<string|null>(null)
  const [newName, setNewName] = useState('')

  const items = fileSystem.filter(f =>
    !f.isTrashed && (search ? f.name.toLowerCase().includes(search.toLowerCase()) : f.parentId === path)
  )
  const crumbs = getBreadcrumb(fileSystem, path)

  const nav = (id: string) => {
    const h = history.slice(0, histIdx + 1)
    h.push(id); setHistory(h); setHistIdx(h.length - 1); setPath(id); setSelected([])
  }

  const bg        = dark ? '#1c1c1e' : '#ffffff'
  const sidebarBg = dark ? '#2a2a2c' : '#f0f0f5'
  const toolbarBg = dark ? '#252527' : '#f7f7f9'
  const textPri   = dark ? 'rgba(255,255,255,0.88)'  : 'rgba(0,0,0,0.85)'
  const textSec   = dark ? 'rgba(255,255,255,0.45)'  : 'rgba(0,0,0,0.40)'
  const border    = dark ? 'rgba(255,255,255,0.08)'   : 'rgba(0,0,0,0.08)'
  const hoverBg   = dark ? 'rgba(255,255,255,0.06)'  : 'rgba(0,0,0,0.04)'
  const selBg     = dark ? 'rgba(0,122,255,0.22)'     : 'rgba(0,122,255,0.12)'

  const onCtx = (e: React.MouseEvent, item?: FileSystemItem) => {
    e.preventDefault(); e.stopPropagation()
    openContextMenu(e.clientX, e.clientY, item ? [
      { id: 'open',   label: 'Open', action: () => item.type==='folder' && nav(item.id) },
      { id: 'info',   label: 'Get Info', icon: 'ℹ️', action: () => {} },
      { id: 's1', label: '', separator: true },
      { id: 'rename', label: 'Rename', action: () => { setRenaming(item.id); setNewName(item.name) } },
      { id: 'trash',  label: 'Move to Trash', icon: '🗑️', destructive: true, action: () => moveToTrash(item.id) },
    ] : [
      { id: 'folder', label: 'New Folder', icon: '📁', action: () =>
        createFile({ name:'New Folder', type:'folder', path:`/${path}/New Folder`, parentId:path, size:0, isTrashed:false }) },
      { id: 'file',   label: 'New Text File', icon: '📄', action: () =>
        createFile({ name:'Untitled.txt', type:'file', path:`/${path}/Untitled.txt`, parentId:path, content:'', mimeType:'text/plain', size:0, isTrashed:false }) },
      { id: 's1', label: '', separator: true },
      { id: 'icons',  label: 'View as Icons', action: () => setView('icons') },
      { id: 'list',   label: 'View as List',  action: () => setView('list')  },
    ])
  }

  return (
    <div className="flex h-full" style={{ background: bg, color: textPri, fontSize: 13 }}>
      {/* Sidebar */}
      <div className="w-44 flex-shrink-0 flex flex-col py-2 overflow-y-auto" style={{ background: sidebarBg, borderRight: `0.5px solid ${border}` }}>
        {SIDEBAR.map(sec => (
          <div key={sec.title} className="mb-1">
            <p className="px-3 py-1 text-[10.5px] font-semibold uppercase tracking-wider" style={{ color: textSec }}>{sec.title}</p>
            {sec.items.map(item => (
              <button key={item.id} onClick={() => nav(item.id)}
                className="finder-sidebar-item w-full"
                style={{ color: path===item.id ? '#007AFF' : textPri, background: path===item.id ? (dark?'rgba(0,122,255,0.18)':'rgba(0,122,255,0.10)') : undefined }}>
                <span className="text-sm">{item.icon}</span>
                <span className="text-xs font-medium">{item.label}</span>
              </button>
            ))}
          </div>
        ))}
      </div>

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Toolbar */}
        <div className="flex items-center gap-2 px-3 py-2 flex-shrink-0"
          style={{ background: toolbarBg, borderBottom: `0.5px solid ${border}` }}>
          <button onClick={() => { if(histIdx>0){const i=histIdx-1;setHistIdx(i);setPath(history[i])} }}
            disabled={histIdx===0}
            className="p-1 rounded-md disabled:opacity-25 hover:bg-black/8 transition-colors">
            <ChevronLeft size={16} style={{ color: textPri }}/>
          </button>
          <button onClick={() => { if(histIdx<history.length-1){const i=histIdx+1;setHistIdx(i);setPath(history[i])} }}
            disabled={histIdx===history.length-1}
            className="p-1 rounded-md disabled:opacity-25 hover:bg-black/8 transition-colors">
            <ChevronRight size={16} style={{ color: textPri }}/>
          </button>

          {/* Breadcrumb */}
          <div className="flex items-center gap-1 flex-1 text-xs overflow-hidden min-w-0">
            {crumbs.map((c, i) => (
              <span key={c.id} className="flex items-center gap-1 flex-shrink-0">
                {i > 0 && <span style={{ color: textSec }}>›</span>}
                <button onClick={() => nav(c.id)}
                  className={cn('hover:underline truncate', i===crumbs.length-1 ? 'font-semibold' : '')}
                  style={{ color: i===crumbs.length-1 ? textPri : textSec }}>{c.name}</button>
              </span>
            ))}
          </div>

          {/* View toggles */}
          <div className="flex rounded-lg overflow-hidden" style={{ border: `0.5px solid ${border}` }}>
            {[{m:'icons',I:<LayoutGrid size={13}/>},{m:'list',I:<Rows3 size={13}/>}].map(({m,I}) => (
              <button key={m} onClick={() => setView(m as any)}
                className="p-1.5 transition-colors"
                style={{ background: view===m ? (dark?'rgba(255,255,255,0.15)':'rgba(0,0,0,0.12)') : 'transparent', color: textPri }}>
                {I}
              </button>
            ))}
          </div>

          {/* Search */}
          <div className="relative">
            <Search size={11} className="absolute left-2 top-1/2 -translate-y-1/2" style={{ color: textSec }}/>
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search"
              className="pl-6 pr-2 py-1 rounded-lg text-xs outline-none w-32"
              style={{ background: dark?'rgba(255,255,255,0.08)':'rgba(0,0,0,0.06)', border: `0.5px solid ${border}`, color: textPri, userSelect:'text' }}/>
          </div>
        </div>

        {/* Files */}
        <div className="flex-1 overflow-auto p-3" onContextMenu={onCtx} onClick={() => setSelected([])}>
          {view === 'icons' ? (
            <div className="grid gap-1" style={{ gridTemplateColumns: 'repeat(auto-fill,84px)' }}>
              {items.map(item => (
                <motion.div key={item.id} layout
                  className="flex flex-col items-center gap-1 p-2 rounded-xl cursor-default text-center"
                  style={{ background: selected.includes(item.id) ? selBg : 'transparent' }}
                  whileHover={{ background: selected.includes(item.id) ? selBg : hoverBg }}
                  onClick={e => { e.stopPropagation(); setSelected([item.id]) }}
                  onDoubleClick={() => item.type==='folder' && nav(item.id)}
                  onContextMenu={e => onCtx(e, item)}
                >
                  {renaming === item.id ? (
                    <>
                      <span className="text-4xl leading-none">{getFileIcon(item.name,item.type)}</span>
                      <input value={newName} onChange={e=>setNewName(e.target.value)} autoFocus
                        onBlur={() => setRenaming(null)}
                        onKeyDown={e => { if(e.key==='Enter'){renameFile(item.id,newName);setRenaming(null)} if(e.key==='Escape')setRenaming(null) }}
                        className="text-xs text-center bg-blue-500 text-white rounded px-1 w-full outline-none"
                        style={{ userSelect:'text' }}/>
                    </>
                  ) : (
                    <>
                      <span className="text-4xl leading-none">{getFileIcon(item.name,item.type)}</span>
                      <span className="text-xs leading-tight break-words w-full" style={{ color: textPri, wordBreak:'break-word', maxWidth:76 }}>{item.name}</span>
                    </>
                  )}
                </motion.div>
              ))}
            </div>
          ) : (
            <table className="w-full text-xs">
              <thead>
                <tr style={{ borderBottom: `0.5px solid ${border}`, color: textSec }}>
                  <th className="pb-1 font-semibold text-left pl-2">Name</th>
                  <th className="pb-1 font-semibold text-left">Modified</th>
                  <th className="pb-1 font-semibold text-left">Size</th>
                  <th className="pb-1 font-semibold text-left">Kind</th>
                </tr>
              </thead>
              <tbody>
                {items.map(item => (
                  <tr key={item.id}
                    className="cursor-default rounded"
                    style={{ background: selected.includes(item.id) ? selBg : 'transparent' }}
                    onClick={() => setSelected([item.id])}
                    onDoubleClick={() => item.type==='folder' && nav(item.id)}
                    onContextMenu={e => onCtx(e, item)}>
                    <td className="py-1 pl-2 flex items-center gap-2">
                      <span>{getFileIcon(item.name,item.type)}</span>
                      <span style={{ color: textPri }}>{item.name}</span>
                    </td>
                    <td className="py-1" style={{ color: textSec }}>{formatDate(item.updatedAt)}</td>
                    <td className="py-1" style={{ color: textSec }}>{item.type==='folder'?'—':formatFileSize(item.size)}</td>
                    <td className="py-1" style={{ color: textSec }}>{item.type==='folder'?'Folder':item.mimeType||'Document'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {items.length === 0 && (
            <div className="flex flex-col items-center justify-center h-40 gap-2">
              <span className="text-4xl opacity-20">📂</span>
              <p className="text-sm" style={{ color: textSec }}>{search?'No results found':'This folder is empty'}</p>
            </div>
          )}
        </div>

        {/* Status bar */}
        <div className="px-4 py-1 flex items-center gap-2 text-xs"
          style={{ background: toolbarBg, borderTop:`0.5px solid ${border}`, color: textSec }}>
          <span>{items.length} items</span>
          {selected.length>0 && <span>· {selected.length} selected</span>}
          <span className="ml-auto">847 GB available</span>
        </div>
      </div>
    </div>
  )
}
