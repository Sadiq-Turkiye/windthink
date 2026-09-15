import { useLayoutEffect, useRef } from 'react'

const cycleMs = 10000

const stages = [
  ['Site selection', 'Identify the right opportunities.'],
  ['Pre-feasibility', 'Assess technical, environmental and economic viability.'],
  ['Resource assessment', 'Measure and analyse wind and solar resources.'],
  ['Engineering & design', 'Develop optimised, buildable solutions.'],
  ['Owner\u2019s engineering', 'Support procurement, construction and commissioning.'],
]

export default function AboutTimeline() {
  const timelineRef = useRef(null)
  useLayoutEffect(() => {
    const timeline = timelineRef.current
    const steps = Array.from(timeline.querySelectorAll('.timeline-step'))
    const mobile = window.matchMedia('(max-width: 900px)')
    let disposed = false

    // Match the desktop section edge while keeping arrivals aligned to each marker.
    const measure = () => {
      if (disposed) return
      const bounds = timeline.getBoundingClientRect()
      const points = steps.map(step => {
        const dot = step.querySelector('.timeline-dot').getBoundingClientRect()
        return { x: dot.x + dot.width / 2 - bounds.x - timeline.clientLeft, y: dot.y + dot.height / 2 - bounds.y - timeline.clientTop }
      })
      const axis = mobile.matches ? 'y' : 'x'
      const end = mobile.matches ? points.at(-1).y : steps.at(-1).getBoundingClientRect().right - bounds.x - timeline.clientLeft
      const length = end - points[0][axis]
      timeline.style.setProperty('--timeline-x', `${points[0].x}px`)
      timeline.style.setProperty('--timeline-y', `${points[0].y}px`)
      timeline.style.setProperty('--timeline-length', `${length}px`)
      points.forEach((point, index) => {
        const fraction = length > 0 ? (point[axis] - points[0][axis]) / length : 0
        timeline.style.setProperty(`--timeline-stop-${index + 1}`, fraction)
      })
    }
    measure()
    const resize = new ResizeObserver(measure)
    resize.observe(timeline)
    steps.forEach(step => resize.observe(step))
    document.fonts.ready.then(measure)
    mobile.addEventListener('change', measure)

    let visibility
    if ('IntersectionObserver' in window) {
      visibility = new IntersectionObserver(([entry]) => {
        const visible = entry.isIntersecting && entry.intersectionRatio >= .15
        if (visible) timeline.classList.add('has-started')
        timeline.classList.toggle('is-visible', visible)
      }, { threshold: .15 })
      visibility.observe(timeline)
    } else timeline.classList.add('has-started', 'is-visible')

    return () => {
      disposed = true
      resize.disconnect()
      visibility?.disconnect()
      mobile.removeEventListener('change', measure)
      timeline.classList.remove('has-started', 'is-visible')
    }
  }, [])

  return <section className="container section" id="approach">
    <div className="section-head">
      <h2>From greenfield to ready-to-build</h2>
    </div>
    <div className="timeline about-timeline" id="about-timeline" ref={timelineRef} style={{ '--timeline-cycle': `${cycleMs}ms` }}>
      <span className="timeline-progress" aria-hidden="true"><i /></span>
      {stages.map(([name, text], index) => <div className="timeline-step" key={name} style={{ '--timeline-step-delay': `${index * cycleMs / stages.length}ms` }}>
        <span className="timeline-dot" aria-hidden="true" />
        <span className="step-number">0{index + 1}</span>
        <h3>{name}</h3><p>{text}</p>
      </div>)}
    </div>
  </section>
}
