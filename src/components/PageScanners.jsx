import { useEffect, useState } from 'react'
import { Radar, Sun, Wind, Droplets } from 'lucide-react'

const objects = [Radar, Sun, Wind, Droplets]

export default function PageScanners() {
  const [positions, setPositions] = useState([])
  useEffect(() => {
    const main = document.querySelector('main')
    let frame
    const place = () => {
      const bounds = main.getBoundingClientRect()
      const gutter = main.querySelector('.container').getBoundingClientRect().left
      const size = Math.max(10, Math.min(38, gutter - 12))
      const inset = (gutter - size) / 2
      setPositions([0.16, 0.32, 0.62, 0.81].map((fraction, i) => ({
        x: i % 2 === 0 ? inset : document.documentElement.clientWidth - inset - size,
        y: bounds.top + scrollY + fraction * (bounds.height - size),
        width: size,
        height: size,
      })))
    }
    const schedule = () => { cancelAnimationFrame(frame); frame = requestAnimationFrame(place) }
    const observer = new ResizeObserver(schedule)
    observer.observe(main)
    window.addEventListener('resize', schedule)
    document.fonts.ready.then(schedule)
    schedule()
    return () => { observer.disconnect(); window.removeEventListener('resize', schedule); cancelAnimationFrame(frame) }
  }, [])
  return <div className="energy-objects" aria-hidden="true">{positions.map((position, i) => {
    const Icon = objects[i % objects.length]
    return <Icon key={i} className={`energy-object ${[0,1,7].includes(i % objects.length) ? 'energy-turn' : 'energy-drift'}`} strokeWidth={1} style={{ left: position.x, top: position.y, width: position.width, height: position.height, animationDelay: `${-i * 2}s` }} />
  })}</div>
}
