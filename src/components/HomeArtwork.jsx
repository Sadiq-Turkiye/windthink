import { useId } from 'react'
import { BadgeCheck, HardHat, ScanLine, Zap } from 'lucide-react'

export function HomeTurbine({ className = '', priority = false }) {
  return <div className={`home-turbine ${className}`} aria-hidden="true">
    <div className="home-turbine-mast" data-home-mast />
    <img className="home-turbine-rotor home-motion" data-home-rotor src="/assets/home/motion-rotor-1024.webp" srcSet="/assets/home/motion-rotor-512.webp 512w, /assets/home/motion-rotor-1024.webp 1024w" sizes={priority ? '(max-width: 700px) 80vw, 60vw' : '360px'} width="1024" height="1024" alt="" loading={priority ? 'eager' : 'lazy'} fetchpriority={priority ? 'high' : undefined} />
  </div>
}

export function WindTrails({ className = '' }) {
  const paths = ['M-20 68C94 16 130 179 260 92S386 114 430 126', 'M-20 234C99 288 227 174 430 249']
  return <svg className={`home-wind-trails ${className}`} viewBox="0 0 420 310" fill="none" aria-hidden="true" focusable="false">
    {paths.map((path, index) => <g key={path}>
      <path d={path} stroke="currentColor" strokeOpacity={index ? '.22' : '.4'} />
      <circle className="home-wind-particle home-motion" r="2.5" fill="currentColor" style={{ offsetPath: `path('${path}')`, animationDelay: `${index * -5}s` }} />
      <circle className="home-wind-particle home-motion" r="1.8" fill="currentColor" style={{ offsetPath: `path('${path}')`, animationDelay: `${index * -5 - 6}s` }} />
    </g>)}
  </svg>
}

function SolarArray() {
  const id = `wt-home-solar-${useId().replace(/:/g, '')}`
  return <svg className="home-solar-array" viewBox="0 0 580 310" aria-hidden="true" focusable="false">
    <defs>
      <linearGradient id={`${id}-cells`} x1="0" y1="0" x2="1" y2="1"><stop stopColor="#202344" /><stop offset="1" stopColor="#424f68" /></linearGradient>
      <linearGradient id={`${id}-shine`}><stop stopColor="white" stopOpacity="0" /><stop offset=".5" stopColor="white" stopOpacity=".38" /><stop offset="1" stopColor="white" stopOpacity="0" /></linearGradient>
      <clipPath id={`${id}-clip`}><path d="M92 64 542 17 570 236 8 230Z" /></clipPath>
    </defs>
    <g stroke="#8d9baa" strokeWidth="7"><path d="M73 228V280M236 230V293M418 232V295M553 234V278" /></g>
    <g stroke="#e7ebf0" strokeWidth="4"><path d="m8 230 562 6-4 10L8 240ZM92 64 542 17 570 236 8 230Z" fill={`url(#${id}-cells)`} /></g>
    <g clipPath={`url(#${id}-clip)`}>
      <g stroke="#8d9baa" strokeWidth="1.2" opacity=".85">
        {Array.from({ length: 14 }, (_, index) => <path key={index} d={`M${88 + index * 34} 5 ${-6 + index * 44} 254`} />)}
        {Array.from({ length: 9 }, (_, index) => <path key={index} d={`M-10 ${68 + index * 22} 585 ${4 + index * 28}`} />)}
      </g>
      <path className="home-solar-reflection home-motion" d="M-145 0H-20L80 260H-45Z" fill={`url(#${id}-shine)`} />
    </g>
  </svg>
}

function EngineeringScene() {
  const id = `wt-home-engineering-${useId().replace(/:/g, '')}`
  return <svg className="home-engineering-art" viewBox="0 0 620 420" aria-hidden="true" focusable="false">
    <defs><pattern id={`${id}-grid`} width="24" height="24" patternUnits="userSpaceOnUse"><path d="M24 0H0V24" fill="none" stroke="#e7ebf0" strokeWidth=".7" /></pattern></defs>
    <path d="M74 135 457 67 583 317 199 390Z" fill="#e7ebf0" />
    <g className="home-engineering-sheet home-motion">
      <path d="M61 115 444 47 570 297 186 370Z" fill="#f7f8fa" stroke="#8d9baa" />
      <path d="M61 115 444 47 570 297 186 370Z" fill={`url(#${id}-grid)`} />
      <g fill="none" stroke="#424f68" strokeWidth="2">
        <path d="m187 234 200-38 57 79-204 37ZM194 238v-88l196-34v88M246 224v-86M315 212v-86M386 198v-83M194 168l196-34M208 146l-1 15m43-22-1 15m62-25-1 15m61-26-1 15" />
        <path d="m262 212 39-7 27 42-40 8ZM349 196l40-7 27 41-40 8ZM137 131l275-49M181 322l299-56M123 167l62 121" strokeWidth="1" />
      </g>
      <g fill="#acadae"><path d="m238 278 160-29 3 5-160 30ZM247 292l78-14 3 5-78 15Z" /></g>
    </g>
    <g transform="translate(380 41)"><HardHat width="142" height="142" stroke="#424f68" strokeWidth=".65" fill="#f7f8fa" /></g>
    <g transform="translate(67 251) rotate(-18)"><ScanLine width="90" height="90" stroke="#8d9baa" strokeWidth=".8" /></g>
    <g transform="translate(340 332) rotate(-12)"><path d="M0 0H142V9H0L-17 4Z" fill="#202344" /><path d="M132 0H142V9H132Z" fill="#8d9baa" /></g>
  </svg>
}

function ConsultancyScene() {
  return <svg className="home-consultancy-art" viewBox="0 0 620 420" aria-hidden="true" focusable="false">
    <g transform="translate(306 69) rotate(9)"><rect width="223" height="286" rx="3" fill="#e7ebf0" stroke="#acadae" /><path d="M30 55H188M30 81H154M30 106H189M30 220H187M30 238H151" stroke="#acadae" strokeWidth="4" /></g>
    <g className="home-document home-motion">
      <g transform="translate(140 51) rotate(-8)">
        <rect x="5" y="9" width="237" height="300" rx="3" fill="#e7ebf0" />
        <rect width="237" height="300" rx="3" fill="#fff" stroke="#8d9baa" />
        <path d="M29 38H159M29 58H118" stroke="#8d9baa" strokeWidth="5" />
        <path d="M30 187H207M30 88V187" fill="none" stroke="#8d9baa" />
        <g fill="#8d9baa"><path d="M51 145h25v41H51ZM93 125h25v61H93ZM135 101h25v85h-25ZM177 84h25v102h-25Z" /></g>
        <path d="M29 220H202M29 239H180M29 258H121" stroke="#e7ebf0" strokeWidth="4" />
      </g>
    </g>
    <g transform="translate(396 273)"><circle r="58" fill="#f7f8fa" stroke="#8d9baa" /><BadgeCheck x="-36" y="-36" width="72" height="72" stroke="#202344" strokeWidth="1" /></g>
    <g transform="translate(79 300)"><Zap width="58" height="58" stroke="#8d9baa" strokeWidth="1" /></g>
  </svg>
}

export function ServiceScene({ category }) {
  return <div className="home-scene-parallax home-parallax">
    <WindTrails />
    {category === 'energy' ? <div className="home-energy-art"><HomeTurbine className="home-turbine--service" /><SolarArray /></div> : category === 'engineering' ? <EngineeringScene /> : <ConsultancyScene />}
  </div>
}
