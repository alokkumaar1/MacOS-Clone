'use client'
import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useSystemStore } from '@/store/systemStore'
import { Wifi, Bluetooth, Moon, Sun, Volume2, Airplay } from 'lucide-react'

function Toggle({ on, onToggle, color = '#34C759' }: { on: boolean; onToggle: () => void; color?: string }) {
  return (
    <button onClick={onToggle}
      className="relative w-11 h-6 rounded-full transition-all duration-200 flex-shrink-0"
      style={{ background: on ? color : 'rgba(0,0,0,0.15)' }}>
      <span className="absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow-md transition-transform duration-200"
        style={{ transform: on ? 'translateX(20px)' : 'translateX(0)', boxShadow: '0 2px 5px rgba(0,0,0,0.3)' }} />
    </button>
  )
}

function Slider({ value, onChange, color = '#007AFF' }: { value: number; onChange: (v: number) => void; color?: string }) {
  return (
    <div className="relative h-1.5 w-full">
      <div className="w-full h-full rounded-full bg-black/10">
        <div className="h-full rounded-full transition-all" style={{ width: `${value}%`, background: color }} />
      </div>
      <input type="range" min={0} max={100} value={value} onChange={e => onChange(Number(e.target.value))}
        className="absolute inset-0 w-full opacity-0 cursor-pointer" />
    </div>
  )
}

function Tile({ icon, label, sublabel, active, onToggle, color }: {
  icon: React.ReactNode; label: string; sublabel: string; active: boolean; onToggle: () => void; color: string
}) {
  return (
    <button onClick={onToggle}
      className="flex items-center gap-2.5 p-2.5 rounded-xl transition-all text-left"
      style={{ background: active ? `${color}18` : 'rgba(0,0,0,0.03)' }}>
      <div className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 transition-colors"
        style={{ background: active ? color : 'rgba(0,0,0,0.10)', color: active ? 'white' : '#666' }}>
        {icon}
      </div>
      <div>
        <p className="text-xs font-semibold text-gray-800 leading-tight">{label}</p>
        <p className="text-[10px] text-gray-500 leading-tight">{sublabel}</p>
      </div>
    </button>
  )
}

export function ControlCenter() {
  const { isControlCenterOpen, toggleControlCenter, settings, updateSettings } = useSystemStore()
  const [wifi, setWifi] = useState(true)
  const [bt, setBt] = useState(true)
  const [airdrop, setAirdrop] = useState(false)
  const [focus, setFocus] = useState(false)
  const [brightness, setBrightness] = useState(78)
  const [volume, setVolume] = useState(62)

  return (
    <AnimatePresence>
      {isControlCenterOpen && (
        <>
          <div className="fixed inset-0 z-[8900]" onClick={toggleControlCenter} />
          <motion.div
            initial={{ opacity: 0, scale: 0.90, y: -10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.90, y: -10 }}
            transition={{ type: 'spring', stiffness: 340, damping: 28 }}
            className="fixed top-8 right-2 w-72 z-[8901] rounded-2xl overflow-hidden"
            style={{
              background: 'rgba(242,242,247,0.88)',
              backdropFilter: 'blur(44px) saturate(200%)',
              WebkitBackdropFilter: 'blur(44px) saturate(200%)',
              boxShadow: '0 16px 56px rgba(0,0,0,0.32),0 0 0 0.5px rgba(0,0,0,0.09)',
            }}
          >
            <div className="p-3 space-y-2.5">
              {/* Network tiles 2x2 */}
              <div className="grid grid-cols-2 gap-2">
                <Tile icon={<Wifi size={16}/>} label="Wi-Fi" sublabel={wifi ? 'Home Network' : 'Off'} active={wifi} onToggle={() => setWifi(v=>!v)} color="#007AFF"/>
                <Tile icon={<Bluetooth size={16}/>} label="Bluetooth" sublabel={bt ? 'On' : 'Off'} active={bt} onToggle={() => setBt(v=>!v)} color="#007AFF"/>
                <Tile icon={<Airplay size={16}/>} label="AirDrop" sublabel={airdrop ? 'Contacts' : 'Off'} active={airdrop} onToggle={() => setAirdrop(v=>!v)} color="#007AFF"/>
                <Tile icon={<Moon size={16}/>} label="Focus" sublabel={focus ? 'Do Not Disturb' : 'Off'} active={focus} onToggle={() => setFocus(v=>!v)} color="#8E44AD"/>
              </div>

              {/* Brightness */}
              <div className="bg-white/60 rounded-xl p-3">
                <div className="flex items-center gap-2 mb-2">
                  <Sun size={13} className="text-gray-500"/>
                  <span className="text-xs font-semibold text-gray-700">Display</span>
                  <span className="ml-auto text-xs text-gray-400">{brightness}%</span>
                </div>
                <Slider value={brightness} onChange={setBrightness} color="#FFCC00"/>
              </div>

              {/* Volume */}
              <div className="bg-white/60 rounded-xl p-3">
                <div className="flex items-center gap-2 mb-2">
                  <Volume2 size={13} className="text-gray-500"/>
                  <span className="text-xs font-semibold text-gray-700">Sound</span>
                  <span className="ml-auto text-xs text-gray-400">{volume}%</span>
                </div>
                <Slider value={volume} onChange={setVolume} color="#007AFF"/>
              </div>

              {/* Dark mode */}
              <div className="bg-white/60 rounded-xl p-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  {settings.darkMode ? <Moon size={14} className="text-indigo-500"/> : <Sun size={14} className="text-yellow-500"/>}
                  <span className="text-xs font-semibold text-gray-700">{settings.darkMode ? 'Dark Mode' : 'Light Mode'}</span>
                </div>
                <Toggle on={settings.darkMode} onToggle={() => updateSettings({ darkMode: !settings.darkMode })} color="#5856D6"/>
              </div>

              {/* Battery */}
              <div className="bg-white/60 rounded-xl p-3">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-xs font-semibold text-gray-700">Battery</span>
                  <span className="text-xs text-gray-500">87% — Not Charging</span>
                </div>
                <div className="h-1.5 bg-gray-200 rounded-full overflow-hidden">
                  <div className="h-full bg-green-500 rounded-full" style={{ width: '87%' }}/>
                </div>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
