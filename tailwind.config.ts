import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        sf: ['-apple-system','BlinkMacSystemFont','SF Pro Display','SF Pro Text','Helvetica Neue','sans-serif'],
        mono: ['SF Mono','Menlo','Monaco','Courier New','monospace'],
      },
      colors: {
        mac: {
          blue:'#007AFF',green:'#34C759',red:'#FF3B30',yellow:'#FFCC00',
          orange:'#FF9500',purple:'#AF52DE',pink:'#FF2D55',teal:'#5AC8FA',
          gray: { 50:'#F2F2F7',100:'#E5E5EA',200:'#D1D1D6',300:'#C7C7CC',400:'#AEAEB2',500:'#8E8E93',600:'#636366',700:'#48484A',800:'#3A3A3C',900:'#2C2C2E',950:'#1C1C1E' },
        },
      },
      backdropBlur: { xs:'2px','4xl':'72px' },
      animation: {
        'bounce-dock':  'dockBounce 0.65s ease',
        'fade-up':      'fadeUp 0.3s ease',
        'scale-in':     'scaleIn 0.2s ease',
        'float':        'float 4s ease-in-out infinite',
        'spin-slow':    'spinSlow 3s linear infinite',
        'gradient':     'gradientShift 8s ease infinite',
        'pulse-glow':   'pulseGlow 2s ease-in-out infinite',
      },
      keyframes: {
        dockBounce: { '0%,100%':{transform:'translateY(0)'},'18%':{transform:'translateY(-22px)'},'36%':{transform:'translateY(0)'},'54%':{transform:'translateY(-11px)'},'72%':{transform:'translateY(0)'},'88%':{transform:'translateY(-4px)'} },
        fadeUp: { from:{opacity:'0',transform:'translateY(12px)'},to:{opacity:'1',transform:'translateY(0)'} },
        scaleIn:{ from:{opacity:'0',transform:'scale(0.90)'},to:{opacity:'1',transform:'scale(1)'} },
        float:  { '0%,100%':{transform:'translateY(0)'},'50%':{transform:'translateY(-6px)'} },
        spinSlow:{ from:{transform:'rotate(0deg)'},to:{transform:'rotate(360deg)'} },
        gradientShift:{ '0%':{backgroundPosition:'0% 50%'},'50%':{backgroundPosition:'100% 50%'},'100%':{backgroundPosition:'0% 50%'} },
        pulseGlow:{ '0%,100%':{boxShadow:'0 0 12px rgba(0,122,255,0.4)'},'50%':{boxShadow:'0 0 28px rgba(0,122,255,0.7)'} },
      },
      boxShadow: {
        'window': '0 28px 80px rgba(0,0,0,0.50),0 8px 24px rgba(0,0,0,0.28),0 0 0 0.5px rgba(255,255,255,0.18)',
        'dock':   '0 8px 40px rgba(0,0,0,0.45),0 2px 8px rgba(0,0,0,0.25),inset 0 1px 0 rgba(255,255,255,0.25)',
        'menu':   '0 8px 32px rgba(0,0,0,0.28),0 2px 8px rgba(0,0,0,0.14),0 0 0 0.5px rgba(0,0,0,0.10)',
        'notif':  '0 16px 48px rgba(0,0,0,0.35),0 4px 16px rgba(0,0,0,0.18)',
        'glow':   '0 0 20px rgba(0,122,255,0.5),0 0 60px rgba(0,122,255,0.2)',
      },
    },
  },
  plugins: [],
}
export default config
