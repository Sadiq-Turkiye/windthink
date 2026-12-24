import { useState } from 'react'
import { Wind, Zap, Building2, Columns3, Layers, ChartNoAxesCombined } from 'lucide-react'
import { Logo } from './Icons.jsx'
import '../styles/who-visual.css'

const DISCIPLINES = [
  { id: 'wind', label: 'Wind assessment', Icon: Wind, x: 400, y: 58 },
  { id: 'electrical', label: 'Electrical', Icon: Zap, x: 625, y: 142 },
  { id: 'civil', label: 'Civil', Icon: Building2, x: 625, y: 308 },
  { id: 'structural', label: 'Structural', Icon: Columns3, x: 400, y: 392 },
  { id: 'geotechnical', label: 'Geotechnical', Icon: Layers, x: 175, y: 308 },
  { id: 'financial', label: 'Financial', Icon: ChartNoAxesCombined, x: 175, y: 142 },
]

export default function WhoVisual() {
  const [selected, setSelected] = useState(null)
  const [hovered, setHovered] = useState(null)
  const [focused, setFocused] = useState(null)
  const active = hovered || focused || selected

  function clear(event) {
    if (event.key === 'Escape') {
      setSelected(null)
      setHovered(null)
      setFocused(null)
    }
  }

  return <div className="who-visual" role="group" aria-label="Engineering disciplines connected through WINDTHINK" onKeyDown={clear}>
    <div className="who-diagram">
      <svg className="who-connections" viewBox="0 0 800 450" preserveAspectRatio="none" fill="none" aria-hidden="true">
        {DISCIPLINES.map(({ id, x, y }) => <line key={id} data-discipline={id}
          className={`who-connection${active === id ? ' is-active' : ''}`}
          x1="400" y1="225" x2={x} y2={y} />)}
      </svg>
      <div className="who-team-hub">
        <Logo />
        <span className="who-team-caption">One connected team</span>
      </div>
      {DISCIPLINES.map(({ id, label, Icon, x, y }) => <button
        key={id} type="button" data-discipline={id}
        className={`who-discipline${active === id ? ' is-active' : ''}`}
        style={{ left: `${x / 8}%`, top: `${y / 4.5}%` }}
        aria-pressed={selected === id}
        onPointerEnter={event => { if (event.pointerType === 'mouse') setHovered(id) }}
        onPointerLeave={() => setHovered(null)}
        onFocus={event => { if (event.currentTarget.matches(':focus-visible')) setFocused(id) }}
        onBlur={() => setFocused(null)}
        onClick={() => setSelected(current => current === id ? null : id)}
      >
        <Icon aria-hidden="true" strokeWidth={1.6} />
        <span>{label}</span>
      </button>)}
    </div>
  </div>
}
