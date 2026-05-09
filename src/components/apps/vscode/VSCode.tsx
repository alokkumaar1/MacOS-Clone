'use client'

import { useState, useRef, useCallback } from 'react'
import { cn } from '@/lib/utils'
import { ChevronRight, ChevronDown, Search, GitBranch, Files, Settings, Play, X, Plus } from 'lucide-react'

interface EditorTab { id: string; name: string; content: string; language: string; modified: boolean }
interface FileNode { name: string; type: 'file' | 'folder'; children?: FileNode[]; language?: string; content?: string }

const FILE_TREE: FileNode[] = [
  { name: 'src', type: 'folder', children: [
    { name: 'app', type: 'folder', children: [
      { name: 'page.tsx', type: 'file', language: 'tsx', content: `'use client'\n\nimport { Desktop } from '@/components/Desktop'\n\nexport default function Home() {\n  return <Desktop />\n}` },
      { name: 'layout.tsx', type: 'file', language: 'tsx', content: `import type { Metadata } from 'next'\n\nexport const metadata: Metadata = {\n  title: 'macOS Clone',\n  description: 'A realistic macOS clone',\n}\n\nexport default function RootLayout({\n  children,\n}: { children: React.ReactNode }) {\n  return (\n    <html lang="en">\n      <body>{children}</body>\n    </html>\n  )\n}` },
    ]},
    { name: 'components', type: 'folder', children: [
      { name: 'Desktop.tsx', type: 'file', language: 'tsx', content: `'use client'\n\nimport { Dock } from './Dock'\nimport { MenuBar } from './MenuBar'\nimport { Wallpaper } from './Wallpaper'\n\nexport function Desktop() {\n  return (\n    <div className="w-screen h-screen relative overflow-hidden">\n      <Wallpaper />\n      <MenuBar />\n      <Dock />\n    </div>\n  )\n}` },
      { name: 'Dock.tsx', type: 'file', language: 'tsx', content: `'use client'\n\nexport function Dock() {\n  return (\n    <div className="fixed bottom-2 left-0 right-0 flex justify-center z-50">\n      <div className="flex items-end gap-2 px-3 py-2 glass-dock rounded-2xl">\n        {/* Dock items */}\n      </div>\n    </div>\n  )\n}` },
    ]},
    { name: 'store', type: 'folder', children: [
      { name: 'systemStore.ts', type: 'file', language: 'ts', content: `import { create } from 'zustand'\n\ninterface SystemState {\n  windows: Window[]\n  openWindow: (app: string) => void\n  closeWindow: (id: string) => void\n}\n\nexport const useSystemStore = create<SystemState>((set) => ({\n  windows: [],\n  openWindow: (app) => set((state) => ({ windows: [...state.windows] })),\n  closeWindow: (id) => set((state) => ({ windows: state.windows.filter(w => w.id !== id) })),\n}))` },
    ]},
  ]},
  { name: 'public', type: 'folder', children: [
    { name: 'favicon.ico', type: 'file', language: 'binary', content: '// Binary file' },
  ]},
  { name: 'package.json', type: 'file', language: 'json', content: `{\n  "name": "macos-clone",\n  "version": "1.0.0",\n  "dependencies": {\n    "next": "14.1.3",\n    "react": "^18",\n    "framer-motion": "^11.0.6",\n    "zustand": "^4.5.2",\n    "tailwindcss": "^3.3.0"\n  }\n}` },
  { name: 'tailwind.config.ts', type: 'file', language: 'ts', content: `import type { Config } from 'tailwindcss'\n\nconst config: Config = {\n  content: ['./src/**/*.{js,ts,jsx,tsx}'],\n  theme: {\n    extend: {\n      colors: {\n        mac: { blue: '#007AFF', green: '#34C759' }\n      }\n    }\n  },\n  plugins: [],\n}\nexport default config` },
  { name: 'README.md', type: 'file', language: 'md', content: `# macOS Clone\n\nA pixel-perfect macOS clone built with:\n- Next.js 14\n- TypeScript\n- TailwindCSS\n- Framer Motion\n- Zustand\n\n## Getting Started\n\n\`\`\`bash\nnpm install\nnpm run dev\n\`\`\`\n\nOpen [http://localhost:3000](http://localhost:3000)` },
]

const SYNTAX_KEYWORDS = ['import', 'export', 'default', 'function', 'const', 'let', 'var', 'return', 'from', 'interface', 'type', 'class', 'extends', 'implements', 'async', 'await', 'if', 'else', 'for', 'while', 'new', 'this', 'true', 'false', 'null', 'undefined', 'void', 'string', 'number', 'boolean']

function highlightCode(code: string, lang: string): string {
  if (lang === 'json') {
    return code
      .replace(/(".*?")\s*:/g, '<span style="color:#9CDCFE">$1</span>:')
      .replace(/:\s*(".*?")/g, ': <span style="color:#CE9178">$1</span>')
      .replace(/:\s*(\d+)/g, ': <span style="color:#B5CEA8">$1</span>')
  }
  if (lang === 'md') {
    return code
      .replace(/^(#{1,6})\s(.+)$/gm, '<span style="color:#569CD6">$1</span> <span style="color:#4EC9B0;font-weight:bold">$2</span>')
      .replace(/`([^`]+)`/g, '<span style="color:#CE9178">`$1`</span>')
  }
  let result = code
  // Strings
  result = result.replace(/(["'`])((?:\\.|[^\\])*?)\1/g, '<span style="color:#CE9178">$1$2$1</span>')
  // Comments
  result = result.replace(/(\/\/[^\n]*)/g, '<span style="color:#6A9955">$1</span>')
  // Keywords
  SYNTAX_KEYWORDS.forEach(kw => {
    result = result.replace(new RegExp(`\\b(${kw})\\b`, 'g'), '<span style="color:#569CD6">$1</span>')
  })
  // Numbers
  result = result.replace(/\b(\d+)\b/g, '<span style="color:#B5CEA8">$1</span>')
  // JSX tags
  result = result.replace(/(&lt;\/?[A-Z][A-Za-z]*)/g, '<span style="color:#4EC9B0">$1</span>')
  return result
}

export function VSCode() {
  const [openTabs, setOpenTabs] = useState<EditorTab[]>([
    { id: '1', name: 'page.tsx', content: FILE_TREE[0].children![0].children![0].content!, language: 'tsx', modified: false }
  ])
  const [activeTabId, setActiveTabId] = useState('1')
  const [expanded, setExpanded] = useState<Set<string>>(new Set(['src', 'src/app', 'src/components']))
  const [sidebarTab, setSidebarTab] = useState<'files' | 'search'>('files')
  const [searchQuery, setSearchQuery] = useState('')
  const [terminal, setTerminal] = useState(false)

  const activeTab = openTabs.find(t => t.id === activeTabId) || openTabs[0]

  const openFile = (node: FileNode, path: string) => {
    if (node.type === 'folder') {
      setExpanded(prev => {
        const next = new Set(prev)
        next.has(path) ? next.delete(path) : next.add(path)
        return next
      })
      return
    }
    if (!node.content) return
    const existing = openTabs.find(t => t.name === node.name)
    if (existing) { setActiveTabId(existing.id); return }
    const id = String(Date.now())
    setOpenTabs(prev => [...prev, { id, name: node.name, content: node.content!, language: node.language || 'txt', modified: false }])
    setActiveTabId(id)
  }

  const closeTab = (id: string, e: React.MouseEvent) => {
    e.stopPropagation()
    const remaining = openTabs.filter(t => t.id !== id)
    setOpenTabs(remaining)
    if (activeTabId === id && remaining.length > 0) setActiveTabId(remaining[remaining.length - 1].id)
  }

  const updateContent = (content: string) => {
    setOpenTabs(prev => prev.map(t => t.id === activeTabId ? { ...t, content, modified: true } : t))
  }

  const getFileIcon = (name: string) => {
    if (name.endsWith('.tsx') || name.endsWith('.jsx')) return '⚛️'
    if (name.endsWith('.ts') || name.endsWith('.js')) return '📜'
    if (name.endsWith('.json')) return '📋'
    if (name.endsWith('.md')) return '📖'
    if (name.endsWith('.css')) return '🎨'
    if (name.endsWith('.ico')) return '🖼️'
    return '📄'
  }

  return (
    <div className="h-full flex flex-col bg-[#1e1e1e] text-white text-xs font-mono">
      {/* Activity bar */}
      <div className="flex h-full">
        <div className="w-12 bg-[#333333] flex flex-col items-center py-2 gap-4 flex-shrink-0">
          {[
            { icon: <Files size={22} />, id: 'files' },
            { icon: <Search size={22} />, id: 'search' },
            { icon: <GitBranch size={22} />, id: 'git' },
          ].map(item => (
            <button
              key={item.id}
              onClick={() => setSidebarTab(item.id as any)}
              className={cn(
                'p-2 rounded transition-colors',
                sidebarTab === item.id ? 'text-white' : 'text-white/40 hover:text-white/70'
              )}
            >
              {item.icon}
            </button>
          ))}
          <div className="flex-1" />
          <button className="p-2 text-white/40 hover:text-white/70">
            <Settings size={22} />
          </button>
        </div>

        {/* Sidebar */}
        <div className="w-52 bg-[#252526] flex flex-col flex-shrink-0 border-r border-white/8">
          <div className="px-3 py-2 text-[11px] font-semibold uppercase tracking-widest text-white/50">
            {sidebarTab === 'files' ? 'Explorer' : 'Search'}
          </div>
          {sidebarTab === 'search' ? (
            <div className="px-2">
              <input
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Search"
                className="w-full bg-[#3c3c3c] text-white text-xs px-2 py-1 rounded outline-none border border-white/10"
                style={{ userSelect: 'text' }}
              />
            </div>
          ) : (
            <div className="flex-1 overflow-y-auto">
              <FileTree nodes={FILE_TREE} path="" expanded={expanded} onOpen={openFile} getIcon={getFileIcon} />
            </div>
          )}
        </div>

        {/* Editor area */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* Tabs */}
          <div className="flex bg-[#252526] border-b border-[#1e1e1e] overflow-x-auto flex-shrink-0">
            {openTabs.map(tab => (
              <div
                key={tab.id}
                onClick={() => setActiveTabId(tab.id)}
                className={cn(
                  'flex items-center gap-1.5 px-3 py-1.5 cursor-pointer flex-shrink-0 border-r border-[#1e1e1e] group',
                  tab.id === activeTabId ? 'bg-[#1e1e1e] text-white' : 'text-white/50 hover:text-white/80'
                )}
              >
                <span>{getFileIcon(tab.name)}</span>
                <span className="text-xs">{tab.name}</span>
                {tab.modified && <span className="w-1.5 h-1.5 rounded-full bg-white/60" />}
                <button
                  onClick={e => closeTab(tab.id, e)}
                  className="opacity-0 group-hover:opacity-100 hover:bg-white/15 rounded w-4 h-4 flex items-center justify-center ml-1"
                >
                  <X size={10} />
                </button>
              </div>
            ))}
          </div>

          {/* Code editor */}
          {activeTab ? (
            <div className="flex-1 overflow-hidden flex">
              {/* Line numbers */}
              <div className="bg-[#1e1e1e] text-white/25 text-right pr-3 pt-2 select-none flex-shrink-0 leading-5 text-xs overflow-hidden"
                style={{ minWidth: 44 }}>
                {activeTab.content.split('\n').map((_, i) => (
                  <div key={i}>{i + 1}</div>
                ))}
              </div>

              {/* Code area */}
              <div className="flex-1 relative overflow-auto">
                <div
                  className="absolute inset-0 p-2 pt-2 leading-5 pointer-events-none text-xs"
                  style={{ whiteSpace: 'pre', color: '#d4d4d4', fontFamily: 'SF Mono, Menlo, Monaco, monospace' }}
                  dangerouslySetInnerHTML={{ __html: highlightCode(activeTab.content, activeTab.language) }}
                />
                <textarea
                  value={activeTab.content}
                  onChange={e => updateContent(e.target.value)}
                  className="absolute inset-0 w-full h-full p-2 pt-2 bg-transparent text-transparent caret-white outline-none resize-none leading-5 text-xs"
                  style={{ fontFamily: 'SF Mono, Menlo, Monaco, monospace', userSelect: 'text', caretColor: 'white' }}
                  spellCheck={false}
                />
              </div>
            </div>
          ) : (
            <div className="flex-1 flex items-center justify-center text-white/20">
              <div className="text-center">
                <div className="text-6xl mb-4">💻</div>
                <p>Open a file to start editing</p>
              </div>
            </div>
          )}

          {/* Status bar */}
          <div className="flex items-center justify-between bg-[#007ACC] px-3 py-0.5 text-white text-[11px] flex-shrink-0">
            <div className="flex items-center gap-3">
              <span className="flex items-center gap-1"><GitBranch size={11} /> main</span>
              <span>0 errors, 0 warnings</span>
            </div>
            <div className="flex items-center gap-3">
              <span>{activeTab?.language?.toUpperCase() || 'TEXT'}</span>
              <span>UTF-8</span>
              <span>Ln {(activeTab?.content || '').split('\n').length}, Col 1</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function FileTree({ nodes, path, expanded, onOpen, getIcon }: {
  nodes: FileNode[]; path: string; expanded: Set<string>
  onOpen: (node: FileNode, path: string) => void; getIcon: (name: string) => string
}) {
  return (
    <>
      {nodes.map(node => {
        const fullPath = path ? `${path}/${node.name}` : node.name
        const isExpanded = expanded.has(fullPath)
        return (
          <div key={fullPath}>
            <button
              onClick={() => onOpen(node, fullPath)}
              className="w-full flex items-center gap-1 px-2 py-0.5 text-left hover:bg-white/8 text-white/80 text-xs"
              style={{ paddingLeft: (path.split('/').length) * 12 + 8 }}
            >
              {node.type === 'folder' ? (
                isExpanded ? <ChevronDown size={12} className="text-white/40 flex-shrink-0" /> : <ChevronRight size={12} className="text-white/40 flex-shrink-0" />
              ) : <span className="w-3 flex-shrink-0" />}
              <span className="mr-1">{node.type === 'folder' ? (isExpanded ? '📂' : '📁') : getIcon(node.name)}</span>
              <span className="truncate">{node.name}</span>
            </button>
            {node.type === 'folder' && isExpanded && node.children && (
              <FileTree nodes={node.children} path={fullPath} expanded={expanded} onOpen={onOpen} getIcon={getIcon} />
            )}
          </div>
        )
      })}
    </>
  )
}
