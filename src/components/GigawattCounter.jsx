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
    <div className="gw-counter" ref={ref} role="img" aria-label={`Over ${to} GW`}>
      <span className="gw-plus" aria-hidden="true">+</span>
      <span className="gw-value" key={value} aria-hidden="true">{value}</span>
      <span className="gw-unit" aria-hidden="true">GW</span>
    </div>
  )
}
