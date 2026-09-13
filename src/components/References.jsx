import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { ClipboardList, FileSearch, HardHat, Wind, X } from 'lucide-react'
import { PROJECTS, SERVICE_FILTERS, getProject } from '../data/projects.js'
import ProjectCard from './ProjectCard.jsx'
import ProjectContent from './ProjectContent.jsx'
import ReferenceMetadata from './ReferenceMetadata.jsx'

function locationState() {
  const url = new URL(window.location.href)
  const slug = url.pathname.replace(/\/$/, '').split('/')[2]
  return {
    project: getProject(slug),
    invalid: Boolean(slug && !getProject(slug)),
    filter: SERVICE_FILTERS.some(item => item.id === url.searchParams.get('service')) ? url.searchParams.get('service') : 'all',
  }
}

function ProjectDialog({ project, onClose, opener }) {
  const dialog = useRef(null)
  useEffect(() => {
    const node = dialog.current
    node.showModal()
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      node.close()
      document.body.style.overflow = overflow
      if (opener?.isConnected) opener.focus({ preventScroll: true })
    }
  }, [opener])
  return <dialog ref={dialog} className="detail-modal reference-modal" aria-labelledby="reference-dialog-title"
    onKeyDown={event => {
      if (event.key !== 'Tab') return
      const targets = Array.from(event.currentTarget.querySelectorAll('button, a[href], input, select, textarea, [tabindex="0"]'))
      const first = targets[0]
      const last = targets[targets.length - 1]
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus() }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus() }
    }}
    onCancel={event => { event.preventDefault(); onClose() }}
    onClick={event => {
      const rect = event.currentTarget.getBoundingClientRect()
      if (event.target === event.currentTarget && (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom)) onClose()
    }}>
    <div className="reference-dialog-toolbar">
      <span>Project reference</span>
      <button type="button" onClick={onClose} aria-label="Close project" title="Close project"><X size={22} /></button>
    </div>
    <div className="reference-dialog-content"><ProjectContent project={project} /></div>
  </dialog>
}

export default function References() {
  const [state, setState] = useState(locationState)
  const opener = useRef(null)
  const projectGrid = useRef(null)
  const expertise = useRef(null)
  useLayoutEffect(() => {
    const grid = projectGrid.current
    const targets = [...grid.querySelectorAll('.project-card'), expertise.current]
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    let observer
    const reveal = node => {
      node.dataset.reveal = 'visible'
      observer?.unobserve(node)
    }
    const revealAll = () => targets.forEach(reveal)
    const focusCard = event => {
      const card = event.target.closest('.project-card')
      if (card) reveal(card)
    }
    const motionChanged = () => { if (motion.matches) revealAll() }

    // Only hide content when scroll observation is available; static pages stay readable.
    if (motion.matches || !('IntersectionObserver' in window)) revealAll()
    else {
      observer = new IntersectionObserver(entries => {
        entries.forEach(entry => { if (entry.isIntersecting) reveal(entry.target) })
      }, { threshold: 0.08, rootMargin: '0px 0px -32px 0px' })
      targets.forEach(node => {
        if (node.dataset.reveal === 'visible') return
        node.dataset.reveal = 'pending'
        observer.observe(node)
      })
    }
    grid.addEventListener('focusin', focusCard)
    motion.addEventListener('change', motionChanged)
    return () => {
      observer?.disconnect()
      grid.removeEventListener('focusin', focusCard)
      motion.removeEventListener('change', motionChanged)
      targets.forEach(node => { if (node.dataset.reveal === 'pending') delete node.dataset.reveal })
    }
  }, [state.filter])
  useEffect(() => {
    const sync = () => setState(locationState())
    window.addEventListener('popstate', sync)
    return () => window.removeEventListener('popstate', sync)
  }, [])
  const navigate = (url, historyState = null, replace = false) => {
    window.history[replace ? 'replaceState' : 'pushState'](historyState, '', url)
    setState(locationState())
  }
  const listingUrl = '/references' + (state.filter === 'all' ? '' : '?service=' + state.filter)
  const close = () => {
    if (window.history.state?.referenceModal) window.history.back()
    else navigate(listingUrl, null, true)
  }
  const projects = PROJECTS.filter(project => state.filter === 'all' || project.categories.includes(state.filter))
  return <>
    <ReferenceMetadata project={state.project} invalid={state.invalid} />
    <section className="container references section">
      {state.invalid && <div className="reference-not-found"><h2>Project not found</h2><a href="/references">Browse all references</a></div>}
      <div className="section-head">
        <h2>Selected references</h2>
        <div className="filters" role="group" aria-label="Filter by service">
          {SERVICE_FILTERS.map(filter => <button type="button" key={filter.id} aria-pressed={filter.id === state.filter}
            className={filter.id === state.filter ? 'active' : ''} onClick={() => navigate('/references' + (filter.id === 'all' ? '' : '?service=' + filter.id))}>{filter.label}</button>)}
        </div>
      </div>
      <div className="reference-grid-caption">
        <p>Photography is illustrative and does not depict the named project sites.</p>
        <p role="status" aria-live="polite" aria-atomic="true">{projects.length} {projects.length === 1 ? 'reference' : 'references'}</p>
      </div>
      <div className="project-grid" ref={projectGrid}>{projects.map(project => <ProjectCard key={project.slug} project={project} filter={state.filter}
        onOpen={event => {
          if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
          event.preventDefault()
          opener.current = event.currentTarget
          navigate(event.currentTarget.href, { referenceModal: true })
        }} />)}</div>
    </section>
    <section className="reference-expertise" aria-label="Reference project experience"><div className="container">
      <h2>Behind every project</h2>
      <ul ref={expertise}>{[[Wind, 'Wind measurement & energy yield'], [FileSearch, 'Technical & financial review'], [ClipboardList, 'Design & contract review'], [HardHat, 'Construction monitoring']].map(([Icon, label]) => <li key={label}><Icon size={26} strokeWidth={1.4} aria-hidden="true" /><span>{label}</span></li>)}</ul>
    </div></section>
    {state.project && <ProjectDialog key={state.project.slug} project={state.project} onClose={close} opener={opener.current} />}
  </>
}
