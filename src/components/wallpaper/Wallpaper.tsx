'use client'
import { useSystemStore } from '@/store/systemStore'
import { motion } from 'framer-motion'

const WALLPAPERS: Record<string, { gradient: string; animated?: boolean }> = {
  sonoma: {
    gradient: 'linear-gradient(135deg,#0f2b55 0%,#1e4d8c 18%,#2e7dd4 35%,#4fa8e8 50%,#f5b87a 65%,#e87050 80%,#c03828 100%)',
    animated: true,
  },
  monterey: {
    gradient: 'linear-gradient(145deg,#050e2e 0%,#0a1f6b 25%,#1840a0 50%,#3672d8 70%,#72a8f0 100%)',
    animated: true,
  },
  ventura: {
    gradient: 'linear-gradient(160deg,#1a0430 0%,#3d0a68 22%,#7020a0 44%,#c050a8 66%,#f09acd 88%,#ffd0e8 100%)',
    animated: true,
  },
  sequoia: {
    gradient: 'linear-gradient(150deg,#071a0c 0%,#0f3d1e 22%,#1e7038 44%,#38b860 65%,#80e0a0 85%,#c0f0cc 100%)',
    animated: true,
  },
  aurora: {
    gradient: 'linear-gradient(120deg,#000820 0%,#003870 20%,#006ab0 38%,#00a8a0 55%,#00d878 72%,#60f0a0 88%,#b0ffe0 100%)',
    animated: true,
  },
  sunset: {
    gradient: 'linear-gradient(135deg,#1a0530 0%,#5a0a70 22%,#c02060 40%,#f05040 58%,#f8a030 76%,#f8d060 100%)',
    animated: true,
  },
  space: {
    gradient: 'linear-gradient(160deg,#000008 0%,#080820 25%,#101838 50%,#182040 75%,#202850 100%)',
  },
  dark: {
    gradient: 'linear-gradient(135deg,#0a0a0c 0%,#141416 40%,#1c1c1e 70%,#242426 100%)',
  },
}

export function Wallpaper() {
  const wallpaper = useSystemStore(s => s.settings.wallpaper)
  const wp = WALLPAPERS[wallpaper] || WALLPAPERS.sonoma

  return (
    <div className="absolute inset-0 overflow-hidden">
      {/* Base gradient */}
      <motion.div
        key={wallpaper}
        className="absolute inset-0"
        style={{ background: wp.gradient }}
        initial={{ opacity: 0, scale: 1.04 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1.2, ease: [0.16,1,0.3,1] }}
      />

      {/* Animated light orbs for dynamic wallpapers */}
      {wp.animated && (
        <>
          <motion.div
            className="absolute rounded-full pointer-events-none"
            style={{
              width: '60vw', height: '60vw',
              top: '-10%', left: '-10%',
              background: 'radial-gradient(circle,rgba(255,255,255,0.07) 0%,transparent 70%)',
              filter: 'blur(40px)',
            }}
            animate={{ x: [0, 40, 0], y: [0, 30, 0] }}
            transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }}
          />
          <motion.div
            className="absolute rounded-full pointer-events-none"
            style={{
              width: '45vw', height: '45vw',
              bottom: '5%', right: '5%',
              background: 'radial-gradient(circle,rgba(255,255,255,0.06) 0%,transparent 70%)',
              filter: 'blur(50px)',
            }}
            animate={{ x: [0, -30, 0], y: [0, -20, 0] }}
            transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut', delay: 3 }}
          />
        </>
      )}

      {/* Subtle noise texture */}
      <div
        className="absolute inset-0 pointer-events-none opacity-[0.028]"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
          backgroundSize: '128px',
        }}
      />

      {/* Vignette */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{ background: 'radial-gradient(ellipse at 50% 40%,transparent 45%,rgba(0,0,0,0.32) 100%)' }}
      />
    </div>
  )
}
