import { useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { Logo } from './Icons.jsx'
import world from '../data/world.json'
import { PROJECT_COUNTRIES } from '../data/projectCountries.js'
import '../styles/project-map.css'

const project = ([longitude, latitude]) => [(longitude + 45) * 8, (72 - latitude) * 8]
const ringPath = ring => ring.map((point, index) => `${index ? 'L' : 'M'}${project(point).map(value => value.toFixed(2)).join(',')}`).join(' ') + ' Z'
const land = world.features.filter(feature => feature.geometry).map(feature => {
  const polygons = feature.geometry.type === 'MultiPolygon' ? feature.geometry.coordinates : [feature.geometry.coordinates]
  return { name: feature.properties.name, path: polygons.flatMap(polygon => polygon.map(ringPath)).join(' ') }
})
const footprint = new Map(PROJECT_COUNTRIES.map(country => [country.mapName, country.id]))
const hub = project(PROJECT_COUNTRIES.find(country => country.hub).point)
const routePath = country => {
  const [x, y] = project(country.point)
  const distance = Math.hypot(x - hub[0], y - hub[1])
  return `M${hub} Q${(hub[0] + x) / 2 - distance * 0.2},${(hub[1] + y) / 2 - distance * 0.16} ${x},${y}`
}

export default function WorldMap() {
  const [selected, setSelected] = useState('TR')
  const active = PROJECT_COUNTRIES.find(country => country.id === selected)
  return <section className="project-footprint" id="project-footprint" tabIndex={-1} aria-labelledby="project-footprint-title">
    <div className="container">
      <div className="footprint-heading">
        <h2 id="project-footprint-title">Our project footprint</h2>
        <span className="footprint-count">10 countries</span>
      </div>
      <div className="footprint-country-control">
        <label htmlFor="footprint-country">Country</label>
        <div className="footprint-select">
          <select id="footprint-country" value={selected} onChange={event => setSelected(event.target.value)}>
            {PROJECT_COUNTRIES.map(country => <option key={country.id} value={country.id}>{country.name}</option>)}
          </select>
          <ChevronDown size={18} aria-hidden="true" />
        </div>
      </div>
      <div className="footprint-map-stage">
        <div className="footprint-map-canvas">
        <svg className="footprint-map" viewBox="0 0 1200 680" role="img" aria-labelledby="footprint-map-title" aria-describedby="footprint-map-description">
          <title id="footprint-map-title">WINDTHINK project countries connected to Istanbul, T&#252;rkiye</title>
          <desc id="footprint-map-description">Country-level project footprint: {PROJECT_COUNTRIES.map(country => country.name).join(', ')}. Highlighted country: {active.name}. Markers do not indicate individual project sites.</desc>
          <g className="footprint-land" aria-hidden="true">
            {land.map(country => <path key={country.name} d={country.path}
              className={`${footprint.has(country.name) ? 'is-project-country' : ''} ${footprint.get(country.name) === selected ? 'is-selected-country' : ''}`}
              data-country={footprint.get(country.name)} />)}
          </g>
          <g className="footprint-routes" aria-hidden="true">
            {PROJECT_COUNTRIES.filter(country => !country.hub).map(country => <path key={country.id} d={routePath(country)} data-route={country.id}
              className={selected === country.id ? 'is-selected-route' : ''} />)}
          </g>
          <g className="footprint-leaders" aria-hidden="true">
            {PROJECT_COUNTRIES.map(country => {
              const point = project(country.point)
              const [x, y] = country.label
              const end = x + (country.side === 'left' ? 7 : -7)
              return <path key={country.id} d={`M${point} L${(point[0] + end) / 2},${y} H${end}`} />
            })}
          </g>
          <g className="footprint-markers" aria-hidden="true">
            {PROJECT_COUNTRIES.map(country => <g key={country.id} data-marker={country.id} transform={`translate(${project(country.point)})`}
              className={`${country.hub ? 'is-hub' : ''} ${selected === country.id ? 'is-selected-marker' : ''}`}>
              {!country.hub && <>
                <circle className="footprint-marker-ring" r={8} />
                <circle className="footprint-marker-dot" r={3} />
              </>}
            </g>)}
          </g>
        </svg>
        <span className="footprint-hub-logo" role="img" aria-label="WINDTHINK, Istanbul headquarters"
          style={{ left: `${hub[0] / 12}%`, top: `${hub[1] / 6.8}%` }}>
          <Logo />
        </span>
        <div className="footprint-labels" role="group" aria-label="Project countries">
          {PROJECT_COUNTRIES.map(country => <button key={country.id} type="button"
            className={`footprint-label ${country.side === 'left' ? 'is-left' : ''} ${country.hub ? 'is-hub' : ''}`}
            style={{ left: `${country.label[0] / 12}%`, top: `${country.label[1] / 6.8}%` }}
            aria-pressed={selected === country.id} onClick={() => setSelected(country.id)}>
            <span>{country.name}</span>{country.hub && <small>Istanbul</small>}
          </button>)}
        </div>
        </div>
      </div>
    </div>
  </section>
}
