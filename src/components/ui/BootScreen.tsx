'use client'
import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

export function BootScreen({ onComplete }: { onComplete: () => void }) {
  const [progress, setProgress] = useState(0)
  const [phase, setPhase] = useState<'logo'|'bar'|'done'>('logo')

  useEffect(() => {
    const t1 = setTimeout(() => setPhase('bar'), 900)
    let p = 0
    const iv = setInterval(() => {
      p += Math.random() * 9 + 3
      if (p >= 100) {
        p = 100
        clearInterval(iv)
        setTimeout(() => { setPhase('done'); setTimeout(onComplete, 600) }, 300)
      }
      setProgress(p)
    }, 90)
    return () => { clearTimeout(t1); clearInterval(iv) }
  }, [onComplete])

  return (
    <AnimatePresence>
      {phase !== 'done' && (
        <motion.div
          className="fixed inset-0 z-[99999] flex flex-col items-center justify-center bg-black"
          exit={{ opacity: 0 }}
          transition={{ duration: 0.9, ease: [0.16,1,0.3,1] }}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.7 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, ease: [0.34,1.56,0.64,1] }}
            className="mb-16"
          >
            <svg width="56" height="68" viewBox="0 0 814 1000" fill="white" style={{ filter: 'drop-shadow(0 0 30px rgba(255,255,255,0.3))' }}>
              <path d="M788.1 340.9c-5.8 4.5-108.2 62.2-108.2 190.5 0 148.4 130.3 200.9 134.2 202.2-.6 3.2-20.7 71.9-68.7 141.9-42.8 61.6-87.5 123.1-155.5 123.1s-85.5-39.5-161-39.5c-74 0-106.3 40.8-169.2 40.8s-103.6-57.3-155.6-127.3c-59.7-78.9-107.4-198.3-107.4-312.7 0-167.8 109.9-256.1 217.1-256.1 59.8 0 109.5 39.5 147 39.5 35.8 0 91.9-41.8 158.6-41.8 26 0 122.8 2.6 185.1 83.4zm-158.5-216.7c31.2-36.9 53.1-88.1 53.1-139.3 0-7.1-.6-14.3-1.9-20.1-50.6 1.9-110.8 33.7-147.1 75.8-28.5 32.4-55.1 83.6-55.1 135.5 0 7.8 1.3 15.6 1.9 18.1 3.2.6 8.4 1.3 13.6 1.3 45.4 0 102.5-30.4 135.5-71.3z"/>
            </svg>
          </motion.div>
          <AnimatePresence>
            {phase === 'bar' && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="w-44"
              >
                <div className="w-full h-1 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.15)' }}>
                  <motion.div
                    className="h-full rounded-full"
                    style={{ background: 'rgba(255,255,255,0.85)', width: `${Math.min(progress,100)}%`, transition: 'width 0.12s ease' }}
                  />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
