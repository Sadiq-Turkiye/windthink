import { useState } from 'react'
import { Wind, Zap, Building2, Columns3, Layers, ChartNoAxesCombined } from 'lucide-react'
import { Logo } from './Icons.jsx'
import '../styles/who-visual.css'

const DISCIPLINES = [
  { id: 'wind', label: 'Wind assessment', Icon: Wind, x: 400, y: 50 },
  { id: 'electrical', label: 'Electrical', Icon: Zap, x: 672, y: 132 },
  { id: 'civil', label: 'Civil', Icon: Building2, x: 672, y: 318 },
  { id: 'structural', label: 'PCV', Icon: Columns3, x: 400, y: 400 },
  { id: 'geotechnical', label: 'Geotechnical', Icon: Layers, x: 128, y: 318 },
  { id: 'financial', label: 'Financial', Icon: ChartNoAxesCombined, x: 128, y: 132 },
]

export default function WhoVisual() {
  // Boxes only highlight while a mouse or pen is over them; they are labels, not controls, so nothing stays pressed.
  const [hovered, setHovered] = useState(null)

  return <div className="who-visual" role="group" aria-label="Engineering disciplines connected through WINDTHINK">
    <div className="who-diagram">
      <svg className="who-connections" viewBox="0 0 800 450" preserveAspectRatio="none" fill="none" aria-hidden="true">
        {DISCIPLINES.map(({ id, x, y }) => <line key={id} data-discipline={id}
          className={`who-connection${hovered === id ? ' is-active' : ''}`}
          x1="400" y1="225" x2={x} y2={y} />)}
      </svg>
      <div className="who-team-hub">
        <Logo />
        <span className="who-team-caption">One connected team</span>
      </div>
      <ul className="who-discipline-list">
        {DISCIPLINES.map(({ id, label, Icon, x, y }) => <li
          key={id} data-discipline={id}
          className={`who-discipline${hovered === id ? ' is-active' : ''}`}
          style={{ left: `${x / 8}%`, top: `${y / 4.5}%` }}
          onPointerEnter={event => { if (event.pointerType !== 'touch') setHovered(id) }}
          onPointerLeave={() => setHovered(null)}
        >
          <Icon aria-hidden="true" strokeWidth={1.6} />
          <span>{label}</span>
        </li>)}
      </ul>
    </div>
  </div>
}
