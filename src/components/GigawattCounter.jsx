import { useEffect, useRef, useState } from 'react'

// "+5 GW" for the References hero: counts 1 → 5, holds, then starts again while on screen.
// The pre-rendered page shows 5, and visitors who prefer reduced motion see 5 without counting.
export default function GigawattCounter({ to = 5, stepMs = 700, holdMs = 2200 }) {
  const ref = useRef(null)
  const [value, setValue] = useState(to)

  useEffect(() => {
    const node = ref.current
    if (!node || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let timer
    let running = false
    let n = 1

    const tick = () => {
      setValue(n)
      const atEnd = n >= to
      n = atEnd ? 1 : n + 1
      timer = setTimeout(tick, atEnd ? holdMs : stepMs)
    }
    const start = () => { if (running) return; running = true; n = 1; tick() }
    const stop = () => { running = false; clearTimeout(timer); setValue(to) }

    if (!('IntersectionObserver' in window)) { start(); return () => clearTimeout(timer) }
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => (entry.isIntersecting ? start() : stop()))
    }, { threshold: 0.4 })
    observer.observe(node)
    return () => { observer.disconnect(); clearTimeout(timer) }
  }, [to, stepMs, holdMs])

  return (
    <div className="gw-counter" ref={ref} role="img" aria-label={`Over ${to} GW of wind energy project experience`}>
      <div className="gw-figure" aria-hidden="true">
        <span className="gw-plus">+</span>
        <span className="gw-value" key={value}>{value}</span>
        <span className="gw-unit">GW</span>
      </div>
      <div className="gw-steps" aria-hidden="true">
        {Array.from({ length: to }, (_, index) => <span key={index} className={index < value ? 'is-on' : undefined} />)}
      </div>
      <p className="gw-caption" aria-hidden="true">Wind energy project experience</p>
    </div>
  )
}
