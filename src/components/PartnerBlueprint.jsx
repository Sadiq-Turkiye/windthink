import { Turbine } from './PartnersVisual.jsx'

export default function PartnerBlueprint() {
  return <svg className="partner-blueprint-art" viewBox="30 0 620 270" role="img" aria-label="Technical illustration of four wind turbines with rotating blades">
    <g color="#505d78"><Turbine x={160} y={104} scale={1.12} /></g>
    <g color="#8d9baa"><Turbine x={351} y={161} scale={.4} /><Turbine x={421} y={134} scale={.62} /><Turbine x={508} y={114} scale={.8} /></g>
    <g fill="none" stroke="#acadae"><path d="M270 242Q365 219 580 218M289 253Q434 226 590 231M71 105H251M160 3V258" /></g>
  </svg>
}
