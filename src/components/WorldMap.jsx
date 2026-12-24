import { useEffect, useMemo, useRef, useState } from 'react'
import { Compass, RotateCcw } from 'lucide-react'
import world from '../data/world.json'
import { PROJECT_COUNTRIES } from '../data/projectCountries.js'
import '../styles/project-map.css'

// Mercator projection, 10 units per degree of longitude.
const SCALE = 10
const mercator = latitude => Math.log(Math.tan(Math.PI / 4 + (Math.max(-80, Math.min(80, latitude)) * Math.PI) / 360)) * 180 / Math.PI
const project = ([longitude, latitude]) => [(longitude + 180) * SCALE, (90 - mercator(latitude)) * SCALE]
const ringPath = ring => ring.map((point, index) => `${index ? 'L' : 'M'}${project(point).map(value => value.toFixed(1)).join(',')}`).join(' ') + ' Z'

const byMapName = new Map(PROJECT_COUNTRIES.map(country => [country.mapName, country]))
const land = world.features.filter(feature => feature.geometry).map(feature => {
  const polygons = feature.geometry.type === 'MultiPolygon' ? feature.geometry.coordinates : [feature.geometry.coordinates]
  const box = [Infinity, Infinity, -Infinity, -Infinity]
  polygons.forEach(polygon => polygon[0].forEach(point => {
    const [x, y] = project(point)
    box[0] = Math.min(box[0], x); box[1] = Math.min(box[1], y); box[2] = Math.max(box[2], x); box[3] = Math.max(box[3], y)
  }))
  return { name: feature.properties.name, country: byMapName.get(feature.properties.name), box, path: polygons.flatMap(polygon => polygon.map(ringPath)).join(' ') }
})
const boxes = new Map(land.filter(item => item.country).map(item => [item.country.id, item.box]))
// Türkiye first, then the rest in alphabetical order.
const COUNTRIES = [...PROJECT_COUNTRIES].sort((a, b) => (b.hub ? 1 : 0) - (a.hub ? 1 : 0) || a.name.localeCompare(b.name))

const RATIO = 1.7
const fit = ([x0, y0, x1, y1], padding, minWidth) => {
  let width = Math.max(x1 - x0 + padding * 2, minWidth)
  let height = y1 - y0 + padding * 2
  if (width / height < RATIO) width = height * RATIO; else height = width / RATIO
  return [(x0 + x1) / 2 - width / 2, (y0 + y1) / 2 - height / 2, width, height]
}
const ALL = fit([...boxes.values()].reduce((a, b) => [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[2], b[2]), Math.max(a[3], b[3])]), 40, 0)
const viewFor = id => id ? fit(boxes.get(id), 70, 260) : ALL

function useAnimatedView(target) {
  const [view, setView] = useState(target)
  const current = useRef(target)
  useEffect(() => {
    const from = current.current
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { current.current = target; setView(target); return }
    let frame
    const start = performance.now()
    const step = now => {
      const t = Math.min(1, (now - start) / 650)
      const ease = 1 - Math.pow(1 - t, 3)
      const next = from.map((value, index) => value + (target[index] - value) * ease)
      current.current = next
      setView(next)
      if (t < 1) frame = requestAnimationFrame(step)
    }
    frame = requestAnimationFrame(step)
    return () => cancelAnimationFrame(frame)
  }, [target])
  return view
}

export default function WorldMap() {
  const [selected, setSelected] = useState(null)
  const target = useMemo(() => viewFor(selected), [selected])
  const view = useAnimatedView(target)
  const zoom = view[2] / ALL[2]
  const active = COUNTRIES.find(country => country.id === selected)
  const toggle = id => setSelected(current => current === id ? null : id)

  return <section className="project-footprint" id="project-footprint" tabIndex={-1} aria-labelledby="project-footprint-title">
    <div className="container">
      <h2 id="project-footprint-title" className="footprint-title">Our project footprint</h2>
      <div className="footprint-card">
        <aside className="footprint-list">
          <div className="footprint-list-head">
            <span>Explore by country</span>
            <span className="footprint-badge">{COUNTRIES.length}</span>
          </div>
          <ol>
            {COUNTRIES.map((country, index) => <li key={country.id}>
              <button type="button" aria-pressed={selected === country.id} onClick={() => toggle(country.id)}>
                <span className="footprint-index">{String(index + 1).padStart(2, '0')}</span>
                <span>{country.name}</span>
              </button>
            </li>)}
          </ol>
        </aside>
        <div className="footprint-map-panel">
          <svg className="footprint-map" viewBox={view.map(value => value.toFixed(1)).join(' ')} preserveAspectRatio="xMidYMid slice"
            role="img" aria-labelledby="footprint-map-title footprint-map-desc">
            <title id="footprint-map-title">Countries where WINDTHINK has been active</title>
            <desc id="footprint-map-desc">{COUNTRIES.map(country => country.name).join(', ')}.{active ? ` Showing ${active.name}.` : ''}</desc>
            <rect className="footprint-sea" x="0" y="0" width={360 * SCALE} height={180 * SCALE * 1.2} />
            <g className="footprint-land" style={{ strokeWidth: 1.1 * zoom }}>
              {land.map(item => <path key={item.name} d={item.path} data-country={item.country?.id}
                className={item.country ? (item.country.id === selected ? 'is-active is-selected' : 'is-active') : undefined}
                onClick={item.country ? () => toggle(item.country.id) : undefined} />)}
            </g>
            <g className="footprint-tags" style={{ fontSize: 20 * zoom, strokeWidth: 5 * zoom }}>
              {COUNTRIES.map(country => {
                // Zoomed in, each name sits on its country; the overview uses offset tags with leader lines.
                const [x, y] = project(selected ? country.point : country.tag)
                const [px, py] = project(country.point)
                const leader = country.leader && !selected
                const dimmed = selected && selected !== country.id
                return <g key={country.id} className={dimmed ? 'is-dimmed' : undefined} onClick={() => toggle(country.id)}>
                  {leader && <path className="footprint-leader" d={`M${px},${py} L${x},${y}`} style={{ strokeWidth: zoom }} />}
                  <text x={x} y={y} dy=".35em" textAnchor={selected ? 'middle' : country.anchor || 'middle'}>{country.name}</text>
                </g>
              })}
            </g>
          </svg>
          <div className="footprint-bar">
            <span className="footprint-bar-icon" aria-hidden="true"><Compass size={18} strokeWidth={1.6} /></span>
            <div className="footprint-bar-text" aria-live="polite">
              <strong>{active ? active.name : 'An international presence'}</strong>
              <span>{active ? (active.hub ? 'Headquarters in Istanbul' : 'Country of activity') : 'Select a country to explore the map'}</span>
            </div>
            {active && <button type="button" className="footprint-reset" onClick={() => setSelected(null)}><RotateCcw size={14} aria-hidden="true" />All countries</button>}
            <span className="footprint-legend"><i aria-hidden="true" />Countries of activity</span>
          </div>
        </div>
      </div>
    </div>
  </section>
}
