import { useLayoutEffect, useRef } from 'react'

export default function useStaggeredReveal() {
  const ref = useRef(null)
  useLayoutEffect(() => {
    const container = ref.current
    const targets = Array.from(container.children)
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    let observer
    const reveal = (node, delay = 0) => {
      node.style.setProperty('--reveal-delay', `${delay}ms`)
      node.dataset.reveal = 'visible'
      observer?.unobserve(node)
    }
    const revealAll = () => targets.forEach(node => reveal(node))
    const focusItem = event => {
      const item = targets.find(node => node.contains(event.target))
      if (item) reveal(item)
    }
    const motionChanged = () => { if (motion.matches) revealAll() }

    if (motion.matches || !('IntersectionObserver' in window)) revealAll()
    else {
      observer = new IntersectionObserver(entries => {
        // Stagger items entering together; stacked items wait for their own viewport entry.
        entries.filter(entry => entry.isIntersecting && entry.target.dataset.reveal !== 'visible')
          .sort((a, b) => targets.indexOf(a.target) - targets.indexOf(b.target))
          .forEach((entry, index) => reveal(entry.target, index * 160))
      }, { threshold: 0.12, rootMargin: '0px 0px -32px 0px' })
      targets.forEach(node => {
        node.dataset.reveal = 'pending'
        observer.observe(node)
      })
    }
    container.addEventListener('focusin', focusItem)
    motion.addEventListener('change', motionChanged)
    return () => {
      observer?.disconnect()
      container.removeEventListener('focusin', focusItem)
      motion.removeEventListener('change', motionChanged)
      targets.forEach(node => {
        delete node.dataset.reveal
        node.style.removeProperty('--reveal-delay')
      })
    }
  }, [])
  return ref
}
