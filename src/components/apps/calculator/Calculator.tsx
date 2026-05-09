'use client'

import { useState, useCallback, useEffect } from 'react'
import { cn } from '@/lib/utils'

type CalcOp = '+' | '-' | '×' | '÷' | null

const BUTTONS = [
  [{ label: 'AC', type: 'fn' }, { label: '+/-', type: 'fn' }, { label: '%', type: 'fn' }, { label: '÷', type: 'op' }],
  [{ label: '7', type: 'num' }, { label: '8', type: 'num' }, { label: '9', type: 'num' }, { label: '×', type: 'op' }],
  [{ label: '4', type: 'num' }, { label: '5', type: 'num' }, { label: '6', type: 'num' }, { label: '-', type: 'op' }],
  [{ label: '1', type: 'num' }, { label: '2', type: 'num' }, { label: '3', type: 'num' }, { label: '+', type: 'op' }],
  [{ label: '0', type: 'num', wide: true }, { label: '.', type: 'num' }, { label: '=', type: 'eq' }],
]

export function Calculator() {
  const [display, setDisplay] = useState('0')
  const [prev, setPrev] = useState<number | null>(null)
  const [op, setOp] = useState<CalcOp>(null)
  const [waitingForOperand, setWaitingForOperand] = useState(false)

  const handleNumber = useCallback((num: string) => {
    if (waitingForOperand) {
      setDisplay(num)
      setWaitingForOperand(false)
    } else {
      setDisplay(d => {
        if (num === '.' && d.includes('.')) return d
        if (d === '0' && num !== '.') return num
        return d + num
      })
    }
  }, [waitingForOperand])

  const handleOp = useCallback((newOp: CalcOp) => {
    const current = parseFloat(display)
    if (prev !== null && op && !waitingForOperand) {
      const result = calculate(prev, current, op)
      setDisplay(formatNum(result))
      setPrev(result)
    } else {
      setPrev(current)
    }
    setOp(newOp)
    setWaitingForOperand(true)
  }, [display, prev, op, waitingForOperand])

  const handleEquals = useCallback(() => {
    if (prev === null || !op) return
    const current = parseFloat(display)
    const result = calculate(prev, current, op)
    setDisplay(formatNum(result))
    setPrev(null)
    setOp(null)
    setWaitingForOperand(true)
  }, [display, prev, op])

  const handleFn = useCallback((fn: string) => {
    const val = parseFloat(display)
    if (fn === 'AC') { setDisplay('0'); setPrev(null); setOp(null); setWaitingForOperand(false) }
    if (fn === '+/-') setDisplay(formatNum(-val))
    if (fn === '%') setDisplay(formatNum(val / 100))
  }, [display])

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ('0123456789'.includes(e.key)) handleNumber(e.key)
      else if (e.key === '.') handleNumber('.')
      else if (e.key === '+') handleOp('+')
      else if (e.key === '-') handleOp('-')
      else if (e.key === '*') handleOp('×')
      else if (e.key === '/') { e.preventDefault(); handleOp('÷') }
      else if (e.key === 'Enter' || e.key === '=') handleEquals()
      else if (e.key === 'Escape') handleFn('AC')
      else if (e.key === 'Backspace') {
        setDisplay(d => d.length > 1 ? d.slice(0, -1) : '0')
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [handleNumber, handleOp, handleEquals, handleFn])

  const handleBtn = (label: string, type: string) => {
    if (type === 'num') handleNumber(label)
    else if (type === 'op') handleOp(label as CalcOp)
    else if (type === 'eq') handleEquals()
    else if (type === 'fn') handleFn(label)
  }

  const displayText = display.length > 9 ? parseFloat(display).toExponential(3) : display

  return (
    <div className="h-full flex flex-col bg-[#1c1c1e] select-none">
      {/* Display */}
      <div className="flex-1 flex flex-col items-end justify-end px-5 py-4 min-h-0">
        {/* Operation indicator */}
        <div className="text-white/30 text-sm mb-1 h-5">
          {prev !== null && op ? `${formatNum(prev)} ${op}` : ''}
        </div>
        {/* Main display */}
        <div
          className="text-white font-thin leading-none"
          style={{ fontSize: Math.min(72, 72 * (9 / Math.max(9, displayText.length))) }}
        >
          {displayText}
        </div>
      </div>

      {/* Buttons */}
      <div className="p-3 pt-0 grid grid-cols-4 gap-2.5">
        {BUTTONS.map((row, ri) =>
          row.map((btn, bi) => {
            const isActiveOp = op === btn.label && waitingForOperand
            return (
              <button
                key={`${ri}-${bi}`}
                onClick={() => handleBtn(btn.label, btn.type)}
                className={cn(
                  'flex items-center justify-center rounded-full text-xl font-medium transition-all active:scale-95 active:brightness-75',
                  (btn as any).wide && 'col-span-2 rounded-full justify-start pl-7',
                  btn.type === 'fn' && 'bg-[#a5a5a5] text-black hover:brightness-110',
                  btn.type === 'num' && 'bg-[#333335] text-white hover:brightness-125',
                  btn.type === 'op' && !isActiveOp && 'bg-[#ff9f0a] text-white hover:brightness-110',
                  btn.type === 'op' && isActiveOp && 'bg-white text-[#ff9f0a]',
                  btn.type === 'eq' && 'bg-[#ff9f0a] text-white hover:brightness-110',
                )}
                style={{ height: 64, fontSize: btn.label === '÷' || btn.label === '×' ? 26 : 22 }}
              >
                {btn.label}
              </button>
            )
          })
        )}
      </div>
    </div>
  )
}

function calculate(a: number, b: number, op: CalcOp): number {
  switch (op) {
    case '+': return a + b
    case '-': return a - b
    case '×': return a * b
    case '÷': return b !== 0 ? a / b : 0
    default: return b
  }
}

function formatNum(n: number): string {
  if (!isFinite(n)) return 'Error'
  const str = String(parseFloat(n.toPrecision(12)))
  return str.length > 12 ? n.toExponential(5) : str
}
