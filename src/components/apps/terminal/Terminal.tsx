'use client'
import { useState, useRef, useEffect, useCallback } from 'react'
import { cn } from '@/lib/utils'

interface Line { id: string; type: 'prompt'|'output'|'error'; content: string; path?: string }

const FS: Record<string, string[]> = {
  '/': ['home','usr','etc','bin','tmp'],
  '/home': ['Desktop','Documents','Downloads','Pictures','Music'],
  '/home/Documents': ['README.md','project.txt'],
  '/home/Desktop': ['getting-started.txt'],
  '/etc': ['hosts','passwd'],
}

const FILES: Record<string, string> = {
  '/home/Documents/README.md': '# macOS Clone\n\nBuilt with Next.js 14, TypeScript, TailwindCSS, Framer Motion.\n\n## Features\n- Draggable windows\n- Full terminal\n- File system\n- 12+ apps\n\n## Quick Start\n```bash\nnpm install\nnpm run dev\n```',
  '/home/Desktop/getting-started.txt': 'Welcome to macOS Clone!\n\nExplore the Finder, Terminal, or Launchpad to get started.',
  '/etc/hosts': '127.0.0.1\tlocalhost\n::1\t\tlocalhost\n255.255.255.255\tbroadcasthost',
}

const COMMANDS: Record<string, (a: string[], cwd: string) => { out: string[]; cwd?: string; err?: boolean }> = {
  help: () => ({ out: [
    'Available commands:', '',
    '  ls, cd, pwd, cat, echo, clear', '  mkdir, touch, rm, date, uname',
    '  whoami, uptime, ps, history',   '  neofetch, cowsay, node, python3, git',
  ]}),
  ls: (a, cwd) => {
    const p = a[0] ? (a[0].startsWith('/') ? a[0] : `${cwd}/${a[0]}`) : cwd
    const items = FS[p]
    if (!items) return { out: [`ls: ${p}: No such file or directory`], err: true }
    if (a.includes('-la') || a.includes('-l')) {
      return { out: [`total ${items.length*8}`, ...items.map(f => `drwxr-xr-x  1 alok  staff  ${Math.floor(Math.random()*4096+128).toString().padStart(6)}  May  9 ${String(Math.floor(Math.random()*23)).padStart(2,'0')}:${String(Math.floor(Math.random()*59)).padStart(2,'0')} \x1b[34m${f}\x1b[0m`)] }
    }
    return { out: [items.join('  ')] }
  },
  cd: (a, cwd) => {
    if (!a[0] || a[0]==='~') return { out: [], cwd: '/home' }
    const t = a[0].startsWith('/') ? a[0] : a[0]=='..' ? cwd.split('/').slice(0,-1).join('/')||'/' : `${cwd}/${a[0]}`
    return FS[t] !== undefined ? { out: [], cwd: t } : { out: [`cd: ${a[0]}: No such file or directory`], err: true }
  },
  pwd: (_, cwd) => ({ out: [cwd] }),
  echo: (a) => ({ out: [a.join(' ')] }),
  cat: (a, cwd) => {
    const p = a[0]?.startsWith('/') ? a[0] : `${cwd}/${a[0]}`
    return FILES[p] ? { out: FILES[p].split('\n') } : { out: [`cat: ${a[0]}: No such file or directory`], err: true }
  },
  clear: () => ({ out: ['__CLEAR__'] }),
  mkdir: (a) => a[0] ? { out: [] } : { out: ['mkdir: missing operand'], err: true },
  touch: (a) => a[0] ? { out: [] } : { out: ['touch: missing file operand'], err: true },
  rm: (a) => {
    if (!a[0]) return { out: ['rm: missing operand'], err: true }
    if (!a.includes('-rf') && !a.includes('-f') && !a.includes('-r')) return { out: [`rm: ${a[a.length-1]}: is a directory`], err: true }
    return { out: [] }
  },
  date: () => ({ out: [new Date().toString()] }),
  uname: (a) => ({ out: [a.includes('-a')
    ? 'Darwin MacBook-Pro.local 23.4.0 Darwin Kernel Version 23.4.0 arm64 arm64 Darwin'
    : 'Darwin'] }),
  whoami: () => ({ out: ['alok'] }),
  uptime: () => ({ out: [`${new Date().toLocaleTimeString()} up 3:42, 1 user, load averages: 1.23 0.98 0.87`] }),
  ps: () => ({ out: ['  PID TTY          TIME CMD','  1 ??         0:00.12 launchd',' 98 ??         1:23.45 WindowServer','234 ttys000    0:00.12 -zsh','235 ttys000    0:02.34 node','236 ttys000    0:00.05 ps'] }),
  history: () => ({ out: ['    1  ls -la','    2  cd Documents','    3  cat README.md','    4  cd ..','    5  history'] }),
  neofetch: () => ({ out: [
    "                    'c.          \x1b[1malok\x1b[0m@\x1b[1mMacBook-Pro\x1b[0m",
    "                 ,xNMM.          \x1b[1m-----------------\x1b[0m",
    "               .OMMMMo           \x1b[1mOS:\x1b[0m macOS Sequoia 15.0",
    "               OMMM0,            \x1b[1mHost:\x1b[0m MacBook Pro (M3 Pro)",
    "     .;loddo:' loolloddol;.      \x1b[1mKernel:\x1b[0m Darwin 23.4.0",
    "   cKMMMMMMMMMMNWMMMMMMMMMM0:    \x1b[1mShell:\x1b[0m zsh 5.9",
    " .KMMMMMMMMMMMMMMMMMMMMMMMWd.    \x1b[1mResolution:\x1b[0m 2560x1664",
    " XMMMMMMMMMMMMMMMMMMMMMMMX.      \x1b[1mDE:\x1b[0m Aqua",
    ";MMMMMMMMMMMMMMMMMMMMMMMM:       \x1b[1mWM:\x1b[0m Quartz Compositor",
    ":MMMMMMMMMMMMMMMMMMMMMMMM:       \x1b[1mTerminal:\x1b[0m macOS Clone",
    ".MMMMMMMMMMMMMMMMMMMMMMMMX.      \x1b[1mCPU:\x1b[0m Apple M3 Pro (11) @ 3.7GHz",
    " kMMMMMMMMMMMMMMMMMMMMMMMMWd.    \x1b[1mMemory:\x1b[0m 3891MiB / 18432MiB",
    " .XMMMMMMMMMMMMMMMMMMMMMMMMMMk   ",
    "  .XMMMMMMMMMMMMMMMMMMMMMMMMK.   \x1b[31m███\x1b[33m███\x1b[32m███\x1b[36m███\x1b[34m███\x1b[35m███\x1b[0m",
    "    kMMMMMMMMMMMMMMMMMMMMMMd      ",
  ]}),
  cowsay: (a) => {
    const msg = a.join(' ') || 'Moo!'
    const l = msg.length+2
    return { out: [' '+`_`.repeat(l),`< ${msg} >`,' '+`-`.repeat(l),'        \\   ^__^','         \\  (oo)\\_______','            (__)\\       )\\/\\','                ||----w |','                ||     ||'] }
  },
  node:    () => ({ out: ['Welcome to Node.js v21.0.0.','Type ".help" for more information.','> '] }),
  python3: () => ({ out: ['Python 3.12.0 (main, Oct  2 2023)','Type "help" for more information.','>>> '] }),
  git: (a) => {
    if (a[0]==='status') return { out: ['On branch main','Your branch is up to date with \'origin/main\'.','','nothing to commit, working tree clean'] }
    if (a[0]==='log') return { out: [`commit a1b2c3d (HEAD -> main, origin/main)`,`Author: Alok <alok@example.com>`,`Date:   ${new Date().toDateString()}`,'','    Initial commit'] }
    if (a[0]==='branch') return { out: ['* main','  dev','  feature/ui-upgrade'] }
    return { out: ['usage: git [--version] [--help] <command> [<args>]'] }
  },
}

let uid = 100

export function Terminal() {
  const [lines, setLines] = useState<Line[]>([
    { id: '0', type:'output', content: `Last login: ${new Date().toDateString()} on ttys000` },
    { id: '1', type:'output', content: 'macOS Clone Terminal — Type "help" for commands.' },
    { id: '2', type:'output', content: '' },
  ])
  const [input, setInput] = useState('')
  const [cwd, setCwd] = useState('/home')
  const [cmdHist, setCmdHist] = useState<string[]>([])
  const [histIdx, setHistIdx] = useState(-1)
  const bottomRef = useRef<HTMLDivElement>(null)
  const inputRef  = useRef<HTMLInputElement>(null)

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [lines])

  const run = useCallback((cmd: string) => {
    const t = cmd.trim()
    if (!t) return
    const [c, ...args] = t.split(/\s+/)
    const handler = COMMANDS[c]
    const promptLine: Line = { id: String(uid++), type: 'prompt', content: t, path: cwd === '/home' ? '~' : cwd.split('/').pop() }

    if (!handler) {
      setLines(prev => [...prev, promptLine, { id: String(uid++), type:'error', content: `zsh: command not found: ${c}` }])
    } else {
      const result = handler(args, cwd)
      if (result.out[0] === '__CLEAR__') { setLines([]); setCmdHist(h=>[t,...h]); setHistIdx(-1); setInput(''); return }
      if (result.cwd) setCwd(result.cwd)
      setLines(prev => [...prev, promptLine, ...result.out.map(l => ({ id: String(uid++), type: result.err ? 'error' as const : 'output' as const, content: l }))])
    }
    setCmdHist(h => [t, ...h]); setHistIdx(-1); setInput('')
  }, [cwd])

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') { run(input) }
    else if (e.key === 'ArrowUp') { e.preventDefault(); const i = Math.min(histIdx+1, cmdHist.length-1); setHistIdx(i); setInput(cmdHist[i]||'') }
    else if (e.key === 'ArrowDown') { e.preventDefault(); const i = Math.max(histIdx-1,-1); setHistIdx(i); setInput(i===-1?'':cmdHist[i]) }
    else if (e.key==='l' && e.ctrlKey) { e.preventDefault(); setLines([]) }
    else if (e.key==='c' && e.ctrlKey) {
      e.preventDefault()
      setLines(prev=>[...prev,{ id:String(uid++), type:'prompt', content:input, path: cwd==='/home'?'~':cwd.split('/').pop() },{ id:String(uid++), type:'output', content:'^C' }])
      setInput('')
    }
  }

  const dispPath = cwd === '/home' ? '~' : cwd.split('/').pop() || '/'

  // Simple ANSI color renderer
  const renderLine = (content: string) => {
    return content
      .replace(/\x1b\[1m(.*?)\x1b\[0m/g, '<span style="font-weight:700">$1</span>')
      .replace(/\x1b\[34m(.*?)\x1b\[0m/g, '<span style="color:#64B5F6">$1</span>')
      .replace(/\x1b\[31m(.*?)/g, '<span style="color:#EF5350">$1</span>')
      .replace(/\x1b\[33m(.*?)/g, '<span style="color:#FFCA28">$1</span>')
      .replace(/\x1b\[32m(.*?)/g, '<span style="color:#66BB6A">$1</span>')
      .replace(/\x1b\[36m(.*?)/g, '<span style="color:#26C6DA">$1</span>')
      .replace(/\x1b\[35m(.*?)/g, '<span style="color:#AB47BC">$1</span>')
      .replace(/\x1b\[0m/g, '</span>')
  }

  return (
    <div className="h-full flex flex-col font-mono text-[12.5px]"
      style={{ background: '#1a1a1a', color: '#e8e8e8' }}
      onClick={() => inputRef.current?.focus()}>
      <div className="flex-1 overflow-y-auto px-3 py-2 leading-[1.6]">
        {lines.map(line => (
          <div key={line.id} style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-all' }}>
            {line.type === 'prompt' ? (
              <span>
                <span style={{ color: '#4CAF50', fontWeight: 600 }}>alok</span>
                <span style={{ color: '#666' }}>@</span>
                <span style={{ color: '#64B5F6', fontWeight: 600 }}>MacBook-Pro</span>
                <span style={{ color: '#888' }}> {line.path} </span>
                <span style={{ color: '#BB86FC' }}>%</span>
                <span style={{ color: '#e8e8e8' }}> {line.content}</span>
              </span>
            ) : line.type === 'error' ? (
              <span style={{ color: '#EF5350' }}>{line.content}</span>
            ) : (
              <span dangerouslySetInnerHTML={{ __html: renderLine(line.content) }} style={{ color: '#d0d0d0' }} />
            )}
          </div>
        ))}

        {/* Live input prompt */}
        <div className="flex items-center">
          <span style={{ color: '#4CAF50', fontWeight: 600 }}>alok</span>
          <span style={{ color: '#666' }}>@</span>
          <span style={{ color: '#64B5F6', fontWeight: 600 }}>MacBook-Pro</span>
          <span style={{ color: '#888' }}> {dispPath} </span>
          <span style={{ color: '#BB86FC' }}>%</span>
          <span className="ml-1 flex-1 flex items-center">
            <span style={{ color: '#e8e8e8' }}>{input}</span>
            <span className="term-cursor" />
          </span>
        </div>
        <div ref={bottomRef} />
      </div>

      <input ref={inputRef} value={input} onChange={e=>setInput(e.target.value)} onKeyDown={onKey}
        className="absolute opacity-0 w-0 h-0" autoFocus style={{ userSelect:'text' }} aria-label="Terminal input" />
    </div>
  )
}
