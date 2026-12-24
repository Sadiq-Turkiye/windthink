import { useEffect } from 'react'

// One delegated pointer listener for the gallery; transforms never trigger React renders.
export default function useServiceObjects(rootRef, paused, category) {
  useEffect(() => {
    const root = rootRef.current
    const stages = [...root.querySelectorAll('[data-object-stage]')]
    const pointer = window.matchMedia('(hover: hover) and (pointer: fine)')
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    let active = null
    let frame = 0

    const reset = () => {
      cancelAnimationFrame(frame)
      if (active) {
        active.style.removeProperty('--object-rotate-x')
        active.style.removeProperty('--object-rotate-y')
      }
      active = null
    }
    const updateMotion = () => {
      root.dataset.objectMotion = paused || reduced.matches || document.hidden ? 'paused' : 'running'
      if (root.dataset.objectMotion === 'paused' || !pointer.matches) reset()
    }
    const move = event => {
      if (event.pointerType !== 'mouse' || !pointer.matches || root.dataset.objectMotion === 'paused') return
      const stage = event.target.closest('[data-object-stage]')
      if (stage !== active) reset()
      if (!stage) return
      active = stage
      const box = stage.getBoundingClientRect()
      const x = Math.max(-1, Math.min(1, (event.clientX - box.left) / box.width * 2 - 1))
      const y = Math.max(-1, Math.min(1, (event.clientY - box.top) / box.height * 2 - 1))
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        stage.style.setProperty('--object-rotate-x', `${-y * 3}deg`)
        stage.style.setProperty('--object-rotate-y', `${x * 4}deg`)
      })
    }
    updateMotion()
    const observer = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
      entries.forEach(entry => { entry.target.dataset.objectVisible = String(entry.isIntersecting) })
    }, { rootMargin: '60px' }) : null
    stages.forEach(stage => {
      stage.dataset.objectVisible = observer ? 'false' : 'true'
      observer?.observe(stage)
    })
    root.addEventListener('pointermove', move)
    root.addEventListener('pointerleave', reset)
    reduced.addEventListener('change', updateMotion)
    pointer.addEventListener('change', updateMotion)
    document.addEventListener('visibilitychange', updateMotion)
    return () => {
      reset()
      observer?.disconnect()
      root.removeEventListener('pointermove', move)
      root.removeEventListener('pointerleave', reset)
      reduced.removeEventListener('change', updateMotion)
      pointer.removeEventListener('change', updateMotion)
      document.removeEventListener('visibilitychange', updateMotion)
    }
  }, [rootRef, paused, category])
}
