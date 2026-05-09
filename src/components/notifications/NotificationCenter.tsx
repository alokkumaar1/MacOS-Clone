'use client'
import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useSystemStore } from '@/store/systemStore'
import { X, BellOff } from 'lucide-react'
import { formatDate } from '@/lib/utils'
import { APP_REGISTRY } from '@/lib/apps'
import type { AppId } from '@/types'

function LiveClock() {
  const [t, setT] = useState(new Date())
  useEffect(()=>{ const iv=setInterval(()=>setT(new Date()),1000); return()=>clearInterval(iv) },[])
  return (
    <div className="rounded-2xl p-4 text-center" style={{ background:'rgba(255,255,255,0.6)', backdropFilter:'blur(10px)' }}>
      <div className="text-4xl font-thin text-black/80 tabular-nums">{t.toLocaleTimeString('en-US',{hour:'2-digit',minute:'2-digit'})}</div>
      <div className="text-xs text-black/45 mt-1">{t.toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric'})}</div>
    </div>
  )
}

function WeatherWidget() {
  return (
    <div className="rounded-2xl overflow-hidden" style={{ background:'linear-gradient(135deg,#4facfe,#00f2fe)', boxShadow:'0 4px 20px rgba(79,172,254,0.3)' }}>
      <div className="p-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-white/70 text-xs font-medium">My Location</p>
            <div className="text-4xl font-thin text-white mt-1">72°F</div>
            <p className="text-white/80 text-sm mt-0.5">Partly Cloudy</p>
          </div>
          <div className="text-5xl">⛅</div>
        </div>
        <div className="flex gap-2 mt-3 pt-3 border-t border-white/20">
          {[['Mon','☀️','75'],['Tue','⛅','68'],['Wed','🌧️','61'],['Thu','⛅','65'],['Fri','☀️','74']].map(([day,icon,temp])=>(
            <div key={day} className="flex-1 text-center">
              <p className="text-white/60 text-[10px]">{day}</p>
              <p className="text-sm mt-0.5">{icon}</p>
              <p className="text-white text-[10px] font-semibold mt-0.5">{temp}°</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export function NotificationCenter() {
  const { isNotificationCenterOpen, notifications, markNotificationRead, clearNotifications, toggleNotificationCenter, settings } = useSystemStore()
  const unread = notifications.filter(n=>!n.isRead)
  const read   = notifications.filter(n=>n.isRead)

  return (
    <AnimatePresence>
      {isNotificationCenterOpen && (
        <>
          <div className="fixed inset-0 z-[8000]" onClick={toggleNotificationCenter}/>
          <motion.div
            initial={{ x:320, opacity:0 }}
            animate={{ x:0,   opacity:1 }}
            exit={{ x:320,    opacity:0 }}
            transition={{ type:'spring', stiffness:300, damping:30 }}
            className="fixed top-[26px] right-0 bottom-0 w-80 z-[8001] overflow-y-auto"
            style={{ background:settings.darkMode?'rgba(28,28,30,0.88)':'rgba(240,240,245,0.88)', backdropFilter:'blur(40px) saturate(200%)', WebkitBackdropFilter:'blur(40px) saturate(200%)', borderLeft:`0.5px solid ${settings.darkMode?'rgba(255,255,255,0.08)':'rgba(0,0,0,0.08)'}` }}
          >
            <div className="p-4 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold" style={{ color:settings.darkMode?'rgba(255,255,255,0.88)':'rgba(0,0,0,0.80)' }}>Notification Center</h2>
                {notifications.length>0 && <button onClick={clearNotifications} className="text-xs text-blue-500 hover:text-blue-600 font-medium">Clear All</button>}
              </div>

              {notifications.length===0 ? (
                <div className="flex flex-col items-center py-12 gap-3 text-black/30">
                  <BellOff size={32} strokeWidth={1}/>
                  <p className="text-sm">No Notifications</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {unread.length>0 && (
                    <div>
                      <p className="text-[10.5px] font-semibold uppercase tracking-wider mb-2 text-black/40">Recent</p>
                      {unread.map(n=>(
                        <div key={n.id} className="notification-toast p-3 mb-2 cursor-pointer" onClick={()=>markNotificationRead(n.id)}>
                          <div className="flex items-start gap-3">
                            <div className="w-9 h-9 rounded-xl flex items-center justify-center text-xl flex-shrink-0 bg-blue-100">
                              {APP_REGISTRY[n.appId as AppId]?.icon||'🔔'}
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex justify-between items-center">
                                <span className="text-[10px] font-semibold text-black/45 uppercase tracking-wide">{APP_REGISTRY[n.appId as AppId]?.name||n.appId}</span>
                                <span className="text-[9px] text-black/30">{formatDate(n.timestamp,'time')}</span>
                              </div>
                              <p className="text-sm font-semibold text-black/85 mt-0.5 leading-tight">{n.title}</p>
                              <p className="text-xs text-black/50 mt-0.5 line-clamp-2">{n.message}</p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              <LiveClock/>
              <WeatherWidget/>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
