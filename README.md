# 🖥️ macOS Clone

A **pixel-perfect, fully functional macOS clone** built with Next.js 14, TypeScript, TailwindCSS, Framer Motion, and Zustand. Runs entirely in the browser — no native code required.

---

## ✨ Features

### System UI
- 🎨 **Glassmorphism UI** — blur effects, translucency, and frosted glass surfaces
- 🌅 **8 Dynamic Wallpapers** — Sonoma, Monterey, Ventura, Sequoia, Aurora, Sunset, Space, Dark
- 🖱️ **Draggable & Resizable Windows** — full drag, resize, minimize, maximize, close
- ⚡ **Framer Motion Animations** — spring-based, GPU-accelerated, 60fps
- 🔍 **Spotlight Search** — app/file/web search with keyboard navigation
- 🚀 **Launchpad** — full-screen app grid with search
- 🎛️ **Control Center** — WiFi, Bluetooth, brightness, volume, dark mode
- 🔔 **Notification Center** — toast notifications + weather/clock widgets
- 📋 **Context Menus** — right-click anywhere
- ⌘ **Menu Bar** — dropdown menus, live clock, battery indicator
- 🔒 **Lock Screen** — with password (leave blank or use "1234")
- 🌊 **Mission Control** — window overview + virtual desktops
- 🌙 **Dark / Light Mode** — system-wide toggle
- 🎨 **Accent Color Picker** — 8 accent colors
- 🔋 **Boot Screen** — Apple logo + progress bar animation

### Built-in Apps
| App | Features |
|-----|---------|
| 🗂️ **Finder** | Sidebar navigation, icon/list views, breadcrumb, search, rename, context menus, file creation |
| 🌐 **Safari** | Multi-tab browser, real iframe loading, URL bar, new tab page with bookmarks |
| ⬛ **Terminal** | 20+ real commands (ls, cd, cat, git, neofetch, cowsay…), command history, syntax highlighting |
| 📝 **Notes** | Create/edit/delete/pin notes, color coding, search, Markdown content |
| 🧮 **Calculator** | Full arithmetic, keyboard support, memory operations |
| 📅 **Calendar** | Month/week/day views, events, mini calendar sidebar |
| 🎵 **Music** | Track list, play/pause/skip, progress bar, volume, shuffle, repeat, like |
| 🌸 **Photos** | Grid view, lightbox, favorites, albums sidebar, adjustable grid size |
| 💻 **Code Editor** | Syntax highlighting, file tree, tabs, line numbers, multiple languages |
| ⚙️ **System Settings** | Wallpaper picker, accent color, dark mode, dock settings, notifications |
| 🏪 **App Store** | App listings, install simulation, ratings, categories, detail views |
| 🗑️ **Trash** | View/restore/permanently delete trashed files |
| 🗺️ **Maps** | Decorative map view |
| ☁️ **Weather** | 7-day forecast widget |

### Keyboard Shortcuts
| Shortcut | Action |
|----------|--------|
| `⌘ Space` | Spotlight Search |
| `F3` | Mission Control |
| `⌘ F` | Open Finder |
| `⌘ T` | Open Terminal |
| `Escape` | Close Spotlight |
| `↑ ↓` | Navigate Spotlight results |
| `Enter` | Open selected Spotlight result |

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- npm / yarn / pnpm

### Installation

```bash
# Clone the project
git clone https://github.com/yourusername/macos-clone.git
cd macos-clone

# Install dependencies
npm install

# Copy environment variables
cp .env.example .env.local

# Run development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) — that's it! No database required for the frontend.

---

## 🗄️ Full Stack Setup (Optional)

For authentication, file persistence, and real backend:

### 1. Database (PostgreSQL)

```bash
# Using Docker
docker run -d \
  --name macos-postgres \
  -e POSTGRES_PASSWORD=password \
  -e POSTGRES_DB=macos_clone \
  -p 5432:5432 \
  postgres:15-alpine
```

Update `.env.local`:
```
DATABASE_URL="postgresql://postgres:password@localhost:5432/macos_clone"
```

### 2. Push Schema

```bash
npm run db:push
npm run db:seed
```

### 3. Redis (for sessions)

```bash
docker run -d --name macos-redis -p 6379:6379 redis:7-alpine
```

---

## 🐳 Docker

Run everything with Docker Compose:

```bash
docker-compose up --build
```

Visit [http://localhost:3000](http://localhost:3000)

---

## 📁 Project Structure

```
macos-clone/
├── src/
│   ├── app/                    # Next.js App Router
│   │   ├── layout.tsx          # Root layout
│   │   └── page.tsx            # Entry point → Desktop
│   ├── components/
│   │   ├── apps/               # Individual app components
│   │   │   ├── finder/         # Finder file manager
│   │   │   ├── safari/         # Safari browser
│   │   │   ├── terminal/       # Terminal emulator
│   │   │   ├── notes/          # Notes app
│   │   │   ├── calculator/     # Calculator
│   │   │   ├── calendar/       # Calendar
│   │   │   ├── music/          # Music player
│   │   │   ├── photos/         # Photos app
│   │   │   ├── vscode/         # Code editor
│   │   │   ├── settings/       # System Settings
│   │   │   ├── appstore/       # App Store
│   │   │   └── trash/          # Trash
│   │   ├── desktop/            # Desktop, Launchpad, LockScreen, MissionControl
│   │   ├── dock/               # Dock with magnification
│   │   ├── menubar/            # Menu bar
│   │   ├── notifications/      # Notification Center, Control Center, Toasts
│   │   ├── spotlight/          # Spotlight search
│   │   ├── ui/                 # Shared UI (BootScreen, ContextMenu)
│   │   ├── wallpaper/          # Wallpaper renderer
│   │   └── windows/            # MacWindow base + WindowRenderer
│   ├── lib/
│   │   ├── apps.ts             # App registry & icon colors
│   │   └── utils.ts            # Utility functions
│   ├── store/
│   │   └── systemStore.ts      # Zustand global state
│   ├── styles/
│   │   └── globals.css         # Global CSS + animations
│   └── types/
│       └── index.ts            # TypeScript types
├── prisma/
│   └── schema.prisma           # Database schema
├── public/
│   └── manifest.json           # PWA manifest
├── docker-compose.yml
├── Dockerfile
├── tailwind.config.ts
├── tsconfig.json
└── next.config.js
```

---

## 🎨 Customization

### Adding a New App

1. Create component in `src/components/apps/yourapp/YourApp.tsx`
2. Add to `APP_REGISTRY` in `src/lib/apps.ts`
3. Add icon color in `APP_ICON_COLORS`
4. Add to `APP_COMPONENTS` in `src/components/windows/WindowRenderer.tsx`
5. Add to `DEFAULT_DOCK_ITEMS` in `src/store/systemStore.ts`

### Changing Wallpapers

Edit `WALLPAPERS` in `src/components/wallpaper/Wallpaper.tsx` — any CSS gradient works.

### Custom Keyboard Shortcuts

Add handlers in `src/components/desktop/Desktop.tsx` in the keyboard shortcut `useEffect`.

---

## 🔧 Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 14 (App Router) |
| Language | TypeScript |
| Styling | TailwindCSS |
| Animation | Framer Motion |
| State | Zustand + Immer + Persist |
| Database | PostgreSQL + Prisma ORM |
| Auth | NextAuth.js |
| Caching | Redis |
| Container | Docker |

---

## 📦 Build & Deploy

```bash
# Production build
npm run build
npm start

# Type check
npm run type-check

# Lint
npm run lint
```

### Deploy to Vercel

```bash
npm i -g vercel
vercel --prod
```

---

## 📄 License

MIT — use it, fork it, ship it. Have fun!

---

Built with ❤️ using Next.js, TypeScript, TailwindCSS, Framer Motion
