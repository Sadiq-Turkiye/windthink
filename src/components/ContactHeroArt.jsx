import { Turbine } from './PartnersVisual.jsx'

export default function ContactHeroArt() {
  return <svg className="contact-hero-art" viewBox="0 0 520 300" role="img" aria-label="Line illustration of wind turbines on rolling hills">
    <g fill="none" stroke="#e7ebf0"><path d="M150 118H350M250 18V218" /><circle cx="250" cy="118" r="92" strokeDasharray="3 6" /></g>
    <g color="#424f68"><Turbine x={250} y={118} scale={1.25} /></g>
    <g color="#8d9baa" className="contact-art-back"><g className="lag-1"><Turbine x={400} y={170} scale={.6} /></g><g className="lag-2"><Turbine x={470} y={196} scale={.42} /></g><g className="lag-3"><Turbine x={92} y={186} scale={.5} /></g></g>
    <g fill="none" stroke="#acadae"><path d="M10 270Q150 238 300 262T515 250" /><path d="M40 288Q220 262 510 280" strokeOpacity=".6" /></g>
  </svg>
}
