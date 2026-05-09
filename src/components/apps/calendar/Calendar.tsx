'use client'

import { useState } from 'react'
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useSystemStore } from '@/store/systemStore'

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']

interface CalEvent { id: string; title: string; day: number; hour: number; duration: number; color: string }

const INITIAL_EVENTS: CalEvent[] = [
  { id: '1', title: 'Team Standup', day: new Date().getDate(), hour: 9, duration: 1, color: '#007AFF' },
  { id: '2', title: 'Design Review', day: new Date().getDate(), hour: 14, duration: 2, color: '#FF9500' },
  { id: '3', title: 'Product Demo', day: new Date().getDate() + 2, hour: 11, duration: 1, color: '#34C759' },
  { id: '4', title: 'Sprint Planning', day: new Date().getDate() + 1, hour: 10, duration: 3, color: '#AF52DE' },
  { id: '5', title: 'Lunch Break', day: new Date().getDate() + 3, hour: 12, duration: 1, color: '#FF3B30' },
]

export function CalendarApp() {
  const { settings } = useSystemStore()
  const dark = settings.darkMode
  const today = new Date()
  const [currentMonth, setCurrentMonth] = useState(today.getMonth())
  const [currentYear, setCurrentYear] = useState(today.getFullYear())
  const [selectedDay, setSelectedDay] = useState(today.getDate())
  const [view, setView] = useState<'month' | 'week' | 'day'>('month')
  const [events, setEvents] = useState<CalEvent[]>(INITIAL_EVENTS)

  const firstDay = new Date(currentYear, currentMonth, 1).getDay()
  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate()
  const daysInPrev = new Date(currentYear, currentMonth, 0).getDate()

  const prevMonth = () => {
    if (currentMonth === 0) { setCurrentMonth(11); setCurrentYear(y => y - 1) }
    else setCurrentMonth(m => m - 1)
  }
  const nextMonth = () => {
    if (currentMonth === 11) { setCurrentMonth(0); setCurrentYear(y => y + 1) }
    else setCurrentMonth(m => m + 1)
  }

  const isToday = (day: number) =>
    day === today.getDate() && currentMonth === today.getMonth() && currentYear === today.getFullYear()

  const getEventsForDay = (day: number) =>
    events.filter(e => e.day === day)

  const bg = dark ? 'bg-[#1e1e1e]' : 'bg-white'
  const sidebarBg = dark ? 'bg-[#2a2a2c]' : 'bg-[#f5f5f5]'
  const textColor = dark ? 'text-white' : 'text-gray-900'
  const subText = dark ? 'text-white/50' : 'text-gray-400'
  const borderColor = dark ? 'border-white/8' : 'border-gray-100'
  const hoverBg = dark ? 'hover:bg-white/8' : 'hover:bg-gray-50'

  return (
    <div className={cn('flex h-full', bg, textColor)}>
      {/* Sidebar - mini calendar + calendars list */}
      <div className={cn('w-48 flex-shrink-0 border-r p-3 flex flex-col gap-4', sidebarBg, borderColor)}>
        {/* Mini calendar */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold">{MONTHS[currentMonth].slice(0, 3)} {currentYear}</span>
            <div className="flex gap-0.5">
              <button onClick={prevMonth} className="p-0.5 rounded hover:bg-black/8"><ChevronLeft size={12} /></button>
              <button onClick={nextMonth} className="p-0.5 rounded hover:bg-black/8"><ChevronRight size={12} /></button>
            </div>
          </div>
          <div className="grid grid-cols-7 gap-0">
            {DAYS.map(d => <div key={d} className={cn('text-center text-[10px] pb-1', subText)}>{d[0]}</div>)}
            {Array(firstDay).fill(null).map((_, i) => (
              <div key={`prev-${i}`} className={cn('text-center text-[10px] p-0.5', subText)}>
                {daysInPrev - firstDay + i + 1}
              </div>
            ))}
            {Array(daysInMonth).fill(null).map((_, i) => {
              const day = i + 1
              const hasEvent = getEventsForDay(day).length > 0
              return (
                <button
                  key={day}
                  onClick={() => setSelectedDay(day)}
                  className={cn('text-center text-[10px] p-0.5 rounded-full transition-colors',
                    isToday(day) ? 'bg-red-500 text-white' :
                    selectedDay === day ? 'bg-blue-500 text-white' :
                    cn(hoverBg, textColor)
                  )}
                >
                  {day}
                  {hasEvent && !isToday(day) && selectedDay !== day && (
                    <span className="block w-1 h-1 rounded-full bg-blue-400 mx-auto -mt-0.5" />
                  )}
                </button>
              )
            })}
          </div>
        </div>

        {/* Calendar list */}
        <div>
          <p className={cn('text-[11px] font-semibold uppercase tracking-wider mb-2', subText)}>My Calendars</p>
          {[
            { name: 'Personal', color: '#FF3B30' },
            { name: 'Work', color: '#007AFF' },
            { name: 'Family', color: '#34C759' },
          ].map(cal => (
            <div key={cal.name} className="flex items-center gap-2 py-0.5 text-xs">
              <div className="w-3 h-3 rounded-sm" style={{ background: cal.color }} />
              <span>{cal.name}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Main calendar */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Toolbar */}
        <div className={cn('flex items-center gap-3 px-4 py-2 border-b flex-shrink-0', borderColor,
          dark ? 'bg-[#252525]' : 'bg-[#f7f7f7]')}>
          <button
            onClick={() => { setCurrentMonth(today.getMonth()); setCurrentYear(today.getFullYear()); setSelectedDay(today.getDate()) }}
            className={cn('px-3 py-1 rounded-lg text-sm font-medium border',
              dark ? 'border-white/15 hover:bg-white/8' : 'border-gray-200 hover:bg-gray-50')}
          >
            Today
          </button>
          <div className="flex">
            <button onClick={prevMonth} className="p-1 rounded hover:bg-black/8"><ChevronLeft size={16} /></button>
            <button onClick={nextMonth} className="p-1 rounded hover:bg-black/8"><ChevronRight size={16} /></button>
          </div>
          <h2 className="text-base font-semibold flex-1">
            {MONTHS[currentMonth]} {currentYear}
          </h2>
          <div className={cn('flex rounded-lg overflow-hidden border', dark ? 'border-white/15' : 'border-gray-200')}>
            {['Day', 'Week', 'Month'].map(v => (
              <button
                key={v}
                onClick={() => setView(v.toLowerCase() as any)}
                className={cn('px-3 py-1 text-xs font-medium transition-colors',
                  view === v.toLowerCase() ? 'bg-blue-500 text-white' : cn(textColor, hoverBg))}
              >
                {v}
              </button>
            ))}
          </div>
          <button className="flex items-center gap-1 px-3 py-1 rounded-lg bg-red-500 text-white text-xs font-medium hover:bg-red-600">
            <Plus size={13} /> Add
          </button>
        </div>

        {/* Month grid */}
        <div className="flex-1 overflow-auto">
          <div className="grid grid-cols-7 border-b border-gray-100 sticky top-0 z-10" style={{ background: dark ? '#1e1e1e' : '#fff' }}>
            {DAYS.map(d => (
              <div key={d} className={cn('py-2 text-center text-xs font-semibold', subText)}>{d}</div>
            ))}
          </div>

          <div className="grid grid-cols-7" style={{ gridAutoRows: '100px' }}>
            {/* Previous month days */}
            {Array(firstDay).fill(null).map((_, i) => (
              <div key={`prev-${i}`} className={cn('border-b border-r p-1', borderColor, dark ? 'bg-[#252525]' : 'bg-gray-50/50')}>
                <span className={cn('text-xs', subText)}>{daysInPrev - firstDay + i + 1}</span>
              </div>
            ))}

            {/* Current month days */}
            {Array(daysInMonth).fill(null).map((_, i) => {
              const day = i + 1
              const dayEvents = getEventsForDay(day)
              return (
                <div
                  key={day}
                  onClick={() => setSelectedDay(day)}
                  className={cn('border-b border-r p-1 cursor-pointer transition-colors', borderColor,
                    selectedDay === day ? (dark ? 'bg-blue-900/20' : 'bg-blue-50') : hoverBg)}
                >
                  <div className={cn('text-xs font-medium w-6 h-6 flex items-center justify-center rounded-full mb-1',
                    isToday(day) ? 'bg-red-500 text-white' :
                    selectedDay === day ? 'bg-blue-500 text-white' : textColor
                  )}>
                    {day}
                  </div>
                  {dayEvents.slice(0, 2).map(ev => (
                    <div
                      key={ev.id}
                      className="text-[10px] px-1.5 py-0.5 rounded-md text-white mb-0.5 truncate font-medium"
                      style={{ background: ev.color }}
                    >
                      {ev.title}
                    </div>
                  ))}
                  {dayEvents.length > 2 && (
                    <div className={cn('text-[10px]', subText)}>+{dayEvents.length - 2} more</div>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}
