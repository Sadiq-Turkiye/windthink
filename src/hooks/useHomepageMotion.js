import { useEffect, useState } from 'react'

export default function useHomepageMotion(rootRef) {
  const [reduced, setReduced] = useState(() => typeof window === 'undefined' || window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [hidden, setHidden] = useState(() => typeof document === 'undefined' || document.hidden)
  const running = !reduced && !hidden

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

  return { running, reduced }
}
