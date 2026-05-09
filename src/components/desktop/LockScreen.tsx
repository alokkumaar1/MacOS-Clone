'use client'
import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useSystemStore } from '@/store/systemStore'

export function LockScreen() {
  const { isLocked, unlock } = useSystemStore()
  const [password, setPassword] = useState('')
  const [time, setTime] = useState(new Date())
  const [error, setError] = useState(false)
  const [showInput, setShowInput] = useState(false)

  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 1000)
    return () => clearInterval(t)
  }, [])

  useEffect(() => {
    if (isLocked) { setPassword(''); setShowInput(false); setError(false) }
  }, [isLocked])

  const tryUnlock = () => {
    if (['', '1234', 'password', 'alok'].includes(password)) {
      unlock()
    } else {
      setError(true); setPassword('')
      setTimeout(() => setError(false), 1500)
    }
  }

  const hours = String(time.getHours() % 12 || 12).padStart(2, '0')
  const mins = String(time.getMinutes()).padStart(2, '0')
  const days = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday']
  const months = ['January','February','March','April','May','June','July','August','September','October','November','December']

  return (
    <AnimatePresence>
      {isLocked && (
        <motion.div
          className="fixed inset-0 z-[99998] flex flex-col items-center justify-center overflow-hidden"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.06 }}
          transition={{ duration: 0.6, ease: [0.16,1,0.3,1] }}
          onClick={() => !showInput && setShowInput(true)}
        >
          {/* Animated wallpaper bg */}
          <div className="absolute inset-0" style={{
            background: 'linear-gradient(135deg,#0f2b55 0%,#1e4d8c 18%,#2e7dd4 35%,#4fa8e8 50%,#f5b87a 65%,#e87050 80%,#c03828 100%)',
          }} />
          <div className="absolute inset-0" style={{ backdropFilter: 'blur(60px)', background: 'rgba(0,0,0,0.25)' }} />

          {/* Animated orbs */}
          {[
            { w: '50vw', top: '-5%', left: '-8%', color: 'rgba(100,180,255,0.15)', dur: 16 },
            { w: '40vw', bottom: '5%', right: '5%', color: 'rgba(255,140,100,0.12)', dur: 12 },
          ].map((orb, i) => (
            <motion.div key={i} className="absolute rounded-full pointer-events-none"
              style={{ width: orb.w, height: orb.w, top: orb.top, left: orb.left, bottom: orb.bottom, right: orb.right,
                background: `radial-gradient(circle,${orb.color} 0%,transparent 70%)`, filter: 'blur(40px)' }}
              animate={{ x: [0,30,0], y: [0,20,0] }}
              transition={{ duration: orb.dur, repeat: Infinity, ease: 'easeInOut', delay: i * 4 }}
            />
          ))}

          <div className="relative z-10 flex flex-col items-center gap-8 px-8">
            {/* Time */}
            <motion.div className="text-center" initial={{ y: -30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.15, duration: 0.7, ease: [0.16,1,0.3,1] }}>
              <div className="font-thin text-white tabular-nums leading-none"
                style={{ fontSize: 'clamp(72px,14vw,112px)', textShadow: '0 4px 32px rgba(0,0,0,0.4)' }}>
                {hours}:{mins}
              </div>
              <div className="text-white/75 font-light mt-2" style={{ fontSize: 'clamp(16px,2.5vw,22px)' }}>
                {days[time.getDay()]}, {months[time.getMonth()]} {time.getDate()}
              </div>
            </motion.div>

            {/* Avatar */}
            <motion.div className="flex flex-col items-center gap-3"
              initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: 0.3, type: 'spring', stiffness: 280, damping: 24 }}>
              <div className="w-20 h-20 rounded-full flex items-center justify-center text-4xl font-bold text-white"
                style={{ background: 'linear-gradient(135deg,#5b8dee,#a855f7)', boxShadow: '0 8px 32px rgba(0,0,0,0.4), 0 0 0 3px rgba(255,255,255,0.2)' }}>
                A
              </div>
              <p className="text-white text-lg font-medium" style={{ textShadow: '0 2px 8px rgba(0,0,0,0.5)' }}>Alok</p>
            </motion.div>

            {/* Password input */}
            <AnimatePresence>
              {showInput && (
                <motion.div
                  initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 16 }}
                  className="flex flex-col items-center gap-3"
                  onClick={e => e.stopPropagation()}
                >
                  <motion.input
                    type="password"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && tryUnlock()}
                    placeholder="Enter Password"
                    autoFocus
                    animate={error ? { x: [-10,10,-10,10,-6,6,0] } : {}}
                    transition={{ duration: 0.35 }}
                    className="text-center text-white placeholder-white/40 text-sm font-medium outline-none"
                    style={{
                      background: 'rgba(255,255,255,0.18)', backdropFilter: 'blur(12px)',
                      border: error ? '1px solid rgba(255,80,80,0.8)' : '1px solid rgba(255,255,255,0.32)',
                      borderRadius: 12, padding: '10px 20px', width: 200, userSelect: 'text',
                    }}
                  />
                  {error && <p className="text-red-300 text-xs font-medium">Incorrect password</p>}
                  <p className="text-white/40 text-xs">Hint: leave blank or type &quot;alok&quot;</p>
                  <button onClick={tryUnlock}
                    className="text-white text-sm font-semibold px-7 py-2.5 rounded-xl transition-all hover:bg-white/30 active:scale-95"
                    style={{ background: 'rgba(255,255,255,0.22)', backdropFilter: 'blur(10px)', border: '1px solid rgba(255,255,255,0.25)' }}>
                    Unlock →
                  </button>
                </motion.div>
              )}
            </AnimatePresence>

            {!showInput && (
              <motion.p className="text-white/50 text-sm" animate={{ opacity: [0.4, 0.8, 0.4] }}
                transition={{ duration: 2.5, repeat: Infinity }}>
                Click to unlock
              </motion.p>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
