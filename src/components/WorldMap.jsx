import world from '../data/world.json'

const countries = new Set(['Belarus', 'Bosnia and Herzegovina', 'Democratic Republic of the Congo', 'Germany', 'Kosovo', 'Montenegro', 'Romania', 'Saudi Arabia', 'Turkey', 'Ukraine'])
// A regional equirectangular view keeps country boundaries in their source coordinates.
const ringPath = ring => ring.map(([lon, lat], i) => `${i ? 'L' : 'M'}${lon.toFixed(2)},${(-lat).toFixed(2)}`).join(' ') + ' Z'
export default function WorldMap() {
  return <svg className="world-map" viewBox="-22 -73 98 87" role="img" aria-label="Project locations across Europe, the Middle East and Africa"><g stroke="white" strokeWidth=".15">{world.features.filter(f => f.geometry).map((f, i) => {
    const polygons = f.geometry.type === 'MultiPolygon' ? f.geometry.coordinates : [f.geometry.coordinates]
    return <path key={i} fill={countries.has(f.properties.name) ? '#adb1c3' : '#e6e7ee'} d={polygons.flatMap(p => p.map(ringPath)).join(' ')}><title>{f.properties.name}</title></path>
  })}</g></svg>
}
