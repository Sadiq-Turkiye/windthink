import { useRef, useState } from 'react'
import { ArrowRight, Pause, Play } from 'lucide-react'
import { HOME_CATEGORIES, HOME_PORTFOLIO, HOME_PROJECTS, HOME_SERVICE_COUNT, homeMetadata } from '../data/home.js'
import usePageMetadata from '../hooks/usePageMetadata.js'
import useHomepageMotion from '../hooks/useHomepageMotion.js'
import { HomeTurbine, ServiceScene, WindTrails } from './HomeArtwork.jsx'
import '../styles/home.css'
import '../styles/home-motion.css'

const metadata = homeMetadata(import.meta.env.VITE_SITE_URL || 'https://wind-think.com')

function HomeImage({ name, alt, priority = false, className }) {
  return <picture className={className}>
    <img src={`/assets/home/${name}-1600.webp`} srcSet={`/assets/home/${name}-800.webp 800w, /assets/home/${name}-1600.webp 1600w`} sizes="100vw" width="1600" height="900" alt={alt} loading={priority ? 'eager' : 'lazy'} fetchpriority={priority ? 'high' : undefined} decoding="async" />
  </picture>
}

export default function Home() {
  usePageMetadata(metadata, 'home-schema')
  const root = useRef(null)
  const tabs = useRef([])
  const [selected, setSelected] = useState(0)
  const motion = useHomepageMotion(root)
  const motionLabel = motion.reduced ? 'Motion disabled by reduced-motion preference' : motion.paused ? 'Play animations' : 'Pause animations'
  const changeTab = (event, index) => {
    let next
    if (event.key === 'ArrowDown' || event.key === 'ArrowRight') next = (index + 1) % HOME_CATEGORIES.length
    if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') next = (index + HOME_CATEGORIES.length - 1) % HOME_CATEGORIES.length
    if (event.key === 'Home') next = 0
    if (event.key === 'End') next = HOME_CATEGORIES.length - 1
    if (next !== undefined) {
      event.preventDefault()
      tabs.current[next]?.focus()
    }
  }

  return <article id="windthink-homepage" className="home-page" ref={root} data-motion={motion.running ? 'running' : 'paused'} data-reduced-motion={motion.reduced}>
    <section className="home-hero" aria-labelledby="home-heading" data-home-parallax-region>
      <div className="home-hero-art" role="img" aria-label="Wind turbine with rotating blades above a quiet mountain landscape">
        <HomeImage name="motion-landscape" alt="" priority className="home-hero-image" />
        <div className="home-hero-parallax home-parallax"><HomeTurbine className="home-turbine--hero" priority /><WindTrails className="home-hero-trails" /></div>
      </div>
      <div className="container home-hero-inner">
        <h1 id="home-heading" aria-label="WINDTHINK. Think forward."><span>Think</span><span>forward.</span></h1>
        <p>Renewable energy. Engineered with clarity.</p>
        <div className="home-hero-actions">
          <a className="btn btn-solid" href="#home-services">Explore services <ArrowRight size={21} aria-hidden="true" /></a>
          <a className="home-text-link" href="/contact#contact">Let's talk <ArrowRight size={23} aria-hidden="true" /></a>
        </div>
      </div>
      <button className="home-motion-toggle" type="button" aria-label={motionLabel} title={motionLabel} aria-pressed={motion.paused} disabled={motion.reduced} onClick={motion.toggle}>
        {motion.paused || motion.reduced ? <Play size={17} aria-hidden="true" /> : <Pause size={17} aria-hidden="true" />}
      </button>
    </section>

    <section className="home-services" id="home-services" aria-labelledby="home-services-heading" tabIndex={-1} data-home-parallax-region data-home-reveal="initial">
      <div className="container home-services-inner">
        <div className="home-services-copy">
          <h2 id="home-services-heading">{HOME_SERVICE_COUNT} services. One team.</h2>
          <div className="home-category-list" role="tablist" aria-label="Service categories" aria-orientation="vertical">
            {HOME_CATEGORIES.map((category, index) => <button key={category.name} ref={node => { tabs.current[index] = node }} type="button" role="tab" id={`wt-home-tab-${index}`} aria-selected={selected === index} aria-controls={`wt-home-panel-${index}`} tabIndex={selected === index ? 0 : -1} onPointerEnter={event => { if (event.pointerType !== 'touch') setSelected(index) }} onFocus={() => setSelected(index)} onClick={() => setSelected(index)} onKeyDown={event => changeTab(event, index)}>
              <span>{category.name}</span><span className="home-category-arrow"><ArrowRight size={23} aria-hidden="true" /></span>
            </button>)}
          </div>
          <a className="home-text-link" href="/services">View all services <ArrowRight size={22} aria-hidden="true" /></a>
        </div>
      </div>
      <div className="home-service-scenes">
        {HOME_CATEGORIES.map((category, index) => <div key={category.name} id={`wt-home-panel-${index}`} role="tabpanel" aria-labelledby={`wt-home-tab-${index}`} hidden={selected !== index} className="home-service-panel" data-scene={category.name.toLowerCase()}>
          <div role="img" aria-label={['Wind turbine and blue solar panels', 'Electrical engineering drawings and a hard hat', 'Technical review documents and a project analysis chart'][index]}><ServiceScene category={category.name.toLowerCase()} /></div>
        </div>)}
      </div>
    </section>

    <section className="home-proof" aria-labelledby="home-proof-heading" data-home-reveal="initial">
      <div className="container home-proof-inner">
        <div className="home-proof-summary">
          <h2 id="home-proof-heading">Proven in practice.</h2>
          <p className="home-portfolio"><strong>{HOME_PORTFOLIO.value}</strong><span>{HOME_PORTFOLIO.label}</span></p>
        </div>
        <div className="home-projects">
          <ul>{HOME_PROJECTS.map(project => <li key={project.slug}>
            <a href={project.href}><h3>{project.name}</h3><p>{project.capacity}<span aria-hidden="true"> &middot; </span>{project.country}</p><ArrowRight className="home-project-arrow" size={22} aria-hidden="true" /></a>
          </li>)}</ul>
          <a className="home-text-link" href="/references">Explore projects <ArrowRight size={22} aria-hidden="true" /></a>
        </div>
      </div>
    </section>

    <section className="home-next" aria-labelledby="home-next-heading" data-home-reveal="initial">
      <div className="container home-next-inner">
        <h2 id="home-next-heading">What's next?</h2>
        <a className="home-next-link" href="/contact#contact"><span className="home-next-arrow"><ArrowRight size={62} strokeWidth={1.2} aria-hidden="true" /></span><span>Let's talk</span></a>
      </div>
    </section>
  </article>
}
