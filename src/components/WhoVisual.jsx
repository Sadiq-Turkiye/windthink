import { useState } from 'react'
import { Wind, Zap, Building2, Columns3, Layers, ChartNoAxesCombined } from 'lucide-react'
import { Logo } from './Icons.jsx'
import '../styles/who-visual.css'

const DISCIPLINES = [
  { id: 'wind', label: 'Wind assessment', Icon: Wind, x: 400, y: 42, href: '/services/wind-energy' },
  { id: 'electrical', label: 'Electrical', Icon: Zap, x: 668, y: 132, href: '/services/electrical-engineering' },
  { id: 'civil', label: 'Civil', Icon: Building2, x: 668, y: 318, href: '/services/civil-geotechnical' },
  { id: 'structural', label: 'PCV', Icon: Columns3, x: 400, y: 408, href: '/services/project-contract-management' },
  { id: 'geotechnical', label: 'Geotechnical', Icon: Layers, x: 132, y: 318, href: '/services/civil-geotechnical' },
  { id: 'financial', label: 'Financial', Icon: ChartNoAxesCombined, x: 132, y: 132, href: '/services/lenders-engineering' },
]

export default function WhoVisual() {
  // Each box links to its service page; it highlights while a mouse or pen is over it or it has keyboard focus.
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
        {DISCIPLINES.map(({ id, label, Icon, x, y, href }) => <li
          key={id} data-discipline={id}
          className={`who-discipline${hovered === id ? ' is-active' : ''}`}
          style={{ left: `${x / 8}%`, top: `${y / 4.5}%` }}
          onPointerEnter={event => { if (event.pointerType !== 'touch') setHovered(id) }}
          onPointerLeave={() => setHovered(null)}
        >
          <a className="who-discipline-link" href={href}
            onFocus={() => setHovered(id)} onBlur={() => setHovered(null)}>
            <Icon aria-hidden="true" strokeWidth={1.6} />
            <span>{label}</span>
          </a>
        </li>)}
      </ul>
    </div>
  </div>
}
