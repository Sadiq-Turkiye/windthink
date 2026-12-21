import { useState } from 'react'
import { UsersRound, Pause, Play, Zap } from 'lucide-react'

export function Turbine({ x, y, scale = 1 }) {
  return <g transform={`translate(${x} ${y}) scale(${scale})`} stroke="currentColor" strokeWidth="1.4" fill="white">
    <path d="M-3 8-6 123H6L3 8" />
    <circle r="68" fill="none" strokeOpacity=".12" strokeDasharray="2 5" />
    <g className="partner-blades">
      {[0,120,240].map(angle => <path key={angle} transform={`rotate(${angle})`} d="M-3-6C-6-27-3-59 0-76C5-71 4-24 3-6Z" />)}
    </g>
    <circle r="7" /><circle r="3" />
  </g>
}

export default function PartnersVisual() {
  const [paused, setPaused] = useState(false)
  return <div className={`partners-visual${paused ? ' is-paused' : ''}`}>
    <svg viewBox="0 0 620 360" role="img" aria-label="Animated wind turbines and solar panels connected through a shared engineering team">
      <g fill="none" stroke="#e7ebf0" strokeWidth="1">
        <ellipse cx="318" cy="288" rx="261" ry="48" />
        <ellipse cx="318" cy="288" rx="232" ry="31" />
        <path d="M35 288H588M318 33V338" strokeDasharray="3 7" />
        <circle cx="318" cy="177" r="112" strokeDasharray="2 8" />
      </g>
      <g fill="none" stroke="#8d9baa" strokeWidth="1.4">
        <path d="M151 229 275 196M358 201 455 248M320 133V73" />
        <g className="partner-energy" stroke="#424f68" strokeWidth="2.2" strokeDasharray="3 17">
          <path d="M151 229 275 196M358 201 455 248M320 133V73" />
        </g>
      </g>
      <g color="#424f68"><Turbine x={149} y={107} /><Turbine x={231} y={134} scale={.57} /></g>
      <g stroke="#424f68" strokeWidth="1.3" strokeLinejoin="round">
        <path d="M426 242V279M516 237V274" fill="none" />
        <path d="M413 276H441M502 272H530" fill="none" />
        <path d="M411 196 518 190 553 243 435 252Z" fill="#e7ebf0" />
        <path d="m411 196 24 56 118-9" fill="none" />
        <path d="m437 195 27 55m0-57 28 55m0-57 30 55M419 214l111-7M427 232l114-8" fill="none" stroke="#acadae" />
      </g>
      <g transform="translate(493 101)" stroke="#acadae" fill="none">
        <circle r="15" />
        <g className="partner-sun">{Array.from({length:8},(_,i) => <path key={i} d="M0-23V-31" transform={`rotate(${i*45})`} />)}</g>
      </g>
      <circle cx="318" cy="177" r="47" fill="white" stroke="#acadae" />
      <circle cx="318" cy="177" r="38" fill="#f7f8fa" stroke="#424f68" strokeWidth="1.4" />
      <UsersRound x="298" y="157" width="40" height="40" color="#202344" strokeWidth="1.2" />
      <circle cx="320" cy="58" r="22" fill="white" stroke="#acadae" />
      <Zap x="309" y="47" width="22" height="22" color="#424f68" strokeWidth="1.3" />
      <g fill="#424f68"><circle cx="151" cy="229" r="3" /><circle cx="455" cy="248" r="3" /></g>
    </svg>
    <button className="visual-motion-toggle" type="button" onClick={() => setPaused(value => !value)} aria-label={paused ? 'Play illustration' : 'Pause illustration'} title={paused ? 'Play illustration' : 'Pause illustration'}>{paused ? <Play size={15} /> : <Pause size={15} />}</button>
  </div>
}
