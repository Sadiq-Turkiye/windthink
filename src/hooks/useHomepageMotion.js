import { useEffect, useState } from 'react'

export default function useHomepageMotion(rootRef) {
  const [paused, setPaused] = useState(false)
  const [reduced, setReduced] = useState(() => typeof window === 'undefined' || window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [hidden, setHidden] = useState(() => typeof document === 'undefined' || document.hidden)
  const running = !paused && !reduced && !hidden

  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)')
    const onPreference = () => setReduced(preference.matches)
    const onVisibility = () => setHidden(document.hidden)
    onPreference()
    onVisibility()
    preference.addEventListener('change', onPreference)
    document.addEventListener('visibilitychange', onVisibility)
    window.addEventListener('pageshow', onVisibility)
    return () => {
      preference.removeEventListener('change', onPreference)
      document.removeEventListener('visibilitychange', onVisibility)
      window.removeEventListener('pageshow', onVisibility)
    }
  }, [])

  useEffect(() => {
    const root = rootRef.current
    const wideMouse = window.matchMedia('(min-width: 1024px) and (hover: hover) and (pointer: fine)')
    let frame = 0
    const reset = () => {
      cancelAnimationFrame(frame)
      frame = 0
      root.style.setProperty('--home-parallax-x', '0px')
      root.style.setProperty('--home-parallax-y', '0px')
    }
    reset()
    if (!running) return reset
    const onPointer = event => {
      const region = event.target.closest('[data-home-parallax-region]')
      if (event.pointerType !== 'mouse' || !wideMouse.matches || !region) return reset()
      const box = region.getBoundingClientRect()
      const x = Math.max(-1, Math.min(1, (event.clientX - box.left) / box.width * 2 - 1)) * 3.5
      const y = Math.max(-1, Math.min(1, (event.clientY - box.top) / box.height * 2 - 1)) * 2.5
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        root.style.setProperty('--home-parallax-x', `${x}px`)
        root.style.setProperty('--home-parallax-y', `${y}px`)
      })
    }
    root.addEventListener('pointermove', onPointer)
    root.addEventListener('pointerleave', reset)
    wideMouse.addEventListener('change', reset)
    return () => {
      reset()
      root.removeEventListener('pointermove', onPointer)
      root.removeEventListener('pointerleave', reset)
      wideMouse.removeEventListener('change', reset)
    }
  }, [running, rootRef])

  useEffect(() => {
    const root = rootRef.current
    const sections = [...root.querySelectorAll('[data-home-reveal]')]
    const reveal = node => { node.dataset.homeReveal = 'visible' }
    if (!running || !('IntersectionObserver' in window)) {
      sections.forEach(reveal)
      return
    }
    const observer = new IntersectionObserver(entries => {
      entries.filter(entry => entry.isIntersecting).forEach(entry => {
        reveal(entry.target)
        observer.unobserve(entry.target)
      })
    }, { threshold: .1 })
    sections.forEach(node => {
      if (node.dataset.homeReveal === 'visible' || node.getBoundingClientRect().top < innerHeight) reveal(node)
      else node.dataset.homeReveal = 'pending'
      observer.observe(node)
    })
    const onFocus = event => {
      const section = event.target.closest('[data-home-reveal]')
      if (section) reveal(section)
    }
    root.addEventListener('focusin', onFocus)
    return () => {
      observer.disconnect()
      root.removeEventListener('focusin', onFocus)
    }
  }, [running, rootRef])

  return { running, paused, reduced, toggle: () => setPaused(value => !value) }
}
