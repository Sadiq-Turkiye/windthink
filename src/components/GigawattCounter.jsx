import { useEffect, useRef, useState } from 'react'

// "+5 GW" for the References hero: the number counts 1 → 5 when it comes into view.
// The pre-rendered page shows 5, so it reads correctly without JavaScript.
export default function GigawattCounter({ to = 5, stepMs = 260 }) {
  const ref = useRef(null)
  const [value, setValue] = useState(to)

  useEffect(() => {
    const node = ref.current
    if (!node || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let timer
    let started = false
    const run = () => {
      started = true
      let n = 1
      setValue(n)
      timer = setInterval(() => {
        n += 1
        setValue(n)
        if (n >= to) clearInterval(timer)
      }, stepMs)
    }
    setValue(1)
    if (!('IntersectionObserver' in window)) { run(); return () => clearInterval(timer) }
    const observer = new IntersectionObserver(entries => {
      if (!started && entries.some(entry => entry.isIntersecting)) { observer.disconnect(); run() }
    }, { threshold: 0.4 })
    observer.observe(node)
    return () => { observer.disconnect(); clearInterval(timer) }
  }, [to, stepMs])

  return (
    <div className="gw-counter" ref={ref} role="img" aria-label={`Over ${to} GW`}>
      <span className="gw-plus" aria-hidden="true">+</span>
      <span className="gw-value" aria-hidden="true">{value}</span>
      <span className="gw-unit" aria-hidden="true">GW</span>
    </div>
  )
}
