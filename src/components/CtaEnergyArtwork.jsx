import { Radar, Sun } from 'lucide-react'
import { Turbine } from './PartnersVisual.jsx'
import '../styles/cta-energy.css'

export default function CtaEnergyArtwork() {
  return <div className="cta-energy-art" aria-hidden="true">
    <svg viewBox="2.5 8.5 320 190" fill="none" focusable="false">
      <g color="#505d78">
        <Turbine x={112} y={75} scale={.72} />
        <Turbine x={214} y={110} scale={.4} />
      </g>
      <g stroke="#acadae" strokeWidth="1.1">
        <path d="M15 175Q111 147 306 163M38 187Q171 160 310 175" />
        <path d="M42 73Q80 19 142 48T266 65" strokeDasharray="2 6" />
        <path className="cta-energy-flow" d="M42 73Q80 19 142 48T266 65" stroke="#8d9baa" strokeDasharray="3 25" strokeWidth="2" />
      </g>
      <g transform="translate(38 57)"><g className="cta-energy-sun"><Sun x={-16} y={-16} width={32} height={32} color="#8d9baa" strokeWidth={1.2} /></g></g>
      <g transform="translate(281.5 64.5)"><g className="cta-energy-radar"><Radar x={-18.5} y={-18.5} width={37} height={37} color="#8d9baa" strokeWidth={1.2} /></g></g>
    </svg>
  </div>
}
