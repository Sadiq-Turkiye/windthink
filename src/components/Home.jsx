import { useRef, useState } from 'react'
import { ArrowDown, ArrowRight, ArrowUpRight } from 'lucide-react'
import { HOME_CATEGORIES, HOME_PROJECTS, HOME_SERVICE_COUNT, homeMetadata } from '../data/home.js'
import { CORPORATE_STATS } from '../data/corporate.js'
import { OVERVIEW_STEPS } from '../data/services.js'
import usePageMetadata from '../hooks/usePageMetadata.js'
import useHomepageMotion from '../hooks/useHomepageMotion.js'
import ServiceObject from './ServiceObject.jsx'
import WhoVisual from './WhoVisual.jsx'
import '../styles/home.css'
import '../styles/home-motion.css'

const metadata = homeMetadata(import.meta.env.VITE_SITE_URL || 'https://wind-think.com')

function HomeLink({ href, children, primary = false, className = '' }) {
  return <a className={`home-link ${primary ? 'home-link--solid' : ''} ${className}`} href={href}>
    <span>{children}</span><ArrowUpRight size={19} strokeWidth={1.5} aria-hidden="true" />
  </a>
}

export default function Home() {
  usePageMetadata(metadata, 'home-schema')
  const root = useRef(null)
  const tabs = useRef([])
  const [selected, setSelected] = useState(0)
  const motion = useHomepageMotion(root)

  function changeTab(event, index) {
    let next
    if (event.key === 'ArrowDown' || event.key === 'ArrowRight') next = (index + 1) % HOME_CATEGORIES.length
    if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') next = (index + HOME_CATEGORIES.length - 1) % HOME_CATEGORIES.length
    if (event.key === 'Home') next = 0
    if (event.key === 'End') next = HOME_CATEGORIES.length - 1
    if (next !== undefined) {
      event.preventDefault()
      setSelected(next)
      tabs.current[next]?.focus()
    }
  }

  return <article id="windthink-homepage" className="home-page" ref={root} data-motion={motion.running ? 'running' : 'paused'} data-reduced-motion={motion.reduced}>
    <section className="home-hero container" aria-labelledby="home-heading" data-home-parallax-region>
      <div className="home-hero-copy">
        <p className="home-eyebrow">Engineering a better energy future</p>
        <h1 id="home-heading">Think<br /><span>forward.</span></h1>
        <p className="home-hero-intro">Clear thinking. Confident projects.</p>
        <p className="home-hero-description">Multidisciplinary engineering and consultancy for renewable energy. From the potential of a site to the detail that makes it work.</p>
        <div className="home-actions">
          <HomeLink href="#home-services" primary>Explore our expertise</HomeLink>
          <HomeLink href="/contact#contact">Let's talk</HomeLink>
        </div>
      </div>
      <figure className="home-hero-figure">
        <div className="home-hero-model home-parallax"><ServiceObject type="campus" label="Wind turbines, solar arrays and a transformer connected on a single engineering model" /></div>
        <figcaption><span>Connected expertise.</span><span>From resource to delivery.</span></figcaption>
      </figure>
      <a className="home-scroll" href="#home-services"><ArrowDown size={17} aria-hidden="true" /> Discover WINDTHINK</a>
    </section>

    <section className="home-track-record" aria-label="Our project experience">
      <dl className="container home-metrics">
        {CORPORATE_STATS.map(stat => <div key={stat.label}><dt>{stat.label}</dt><dd>{stat.value}</dd></div>)}
      </dl>
    </section>

    <section className="home-services container home-section" id="home-services" aria-labelledby="home-services-heading" tabIndex={-1} data-home-reveal="initial">
      <div className="home-section-heading">
        <div><p className="home-eyebrow">Our expertise</p><h2 id="home-services-heading">Different disciplines.<br />One clear direction.</h2></div>
        <p>{HOME_SERVICE_COUNT} services, brought together around your project. Explore the expertise behind every stage.</p>
      </div>
      <div className="home-service-explorer">
        <div className="home-service-navigation">
          <div className="home-category-list" role="tablist" aria-label="Service categories" aria-orientation="vertical">
            {HOME_CATEGORIES.map((category, index) => <button key={category.id} ref={node => { tabs.current[index] = node }} type="button" role="tab" id={`wt-home-tab-${index}`} aria-selected={selected === index} aria-controls={`wt-home-panel-${index}`} tabIndex={selected === index ? 0 : -1} onFocus={() => setSelected(index)} onClick={() => setSelected(index)} onKeyDown={event => changeTab(event, index)}>
              <span className="home-category-number" aria-hidden="true">0{index + 1}</span><span>{category.name}</span><ArrowUpRight size={21} strokeWidth={1.4} aria-hidden="true" />
            </button>)}
          </div>
          <HomeLink href="/services" className="home-all-services">View all services</HomeLink>
        </div>
        <div className="home-service-scenes">
          {HOME_CATEGORIES.map((category, index) => <div key={category.id} id={`wt-home-panel-${index}`} role="tabpanel" aria-labelledby={`wt-home-tab-${index}`} hidden={selected !== index} tabIndex={0} className="home-service-panel" data-scene={category.id}>
            <div className="home-service-model"><ServiceObject type={category.model} label={category.modelLabel} /></div>
            <div className="home-service-detail">
              <h3>{category.title}</h3><p>{category.description}</p>
              <ul>{category.services.map(service => <li key={service.id}><a href={service.href}>{service.name}<ArrowRight size={16} aria-hidden="true" /></a></li>)}</ul>
            </div>
          </div>)}
        </div>
      </div>
    </section>

    <section className="home-project-section home-section" aria-labelledby="home-projects-heading" data-home-reveal="initial">
      <div className="container">
        <div className="home-section-heading">
          <div><p className="home-eyebrow">Selected experience</p><h2 id="home-projects-heading">Thinking put<br />into practice.</h2></div>
          <HomeLink href="/references">Explore all projects</HomeLink>
        </div>
        <div className="home-project-grid">
          {HOME_PROJECTS.map(project => <a className="home-project" href={project.href} key={project.slug}>
            <div className="home-project-image">
              <img src={project.image.src} srcSet={project.image.srcSet} sizes="(max-width: 700px) 100vw, 50vw" width="1280" height="800" alt={project.image.alt} loading="lazy" decoding="async" style={{ objectPosition: project.image.position }} />
              <span className="home-project-capacity">{project.capacity}</span>
              <span className="home-project-open" aria-hidden="true"><ArrowUpRight size={24} strokeWidth={1.4} /></span>
            </div>
            <div className="home-project-copy"><p className="home-project-country">{project.country}</p><h3>{project.name}</h3><p>{project.scope}</p></div>
          </a>)}
        </div>
        <p className="home-image-note">Project imagery is illustrative.</p>
      </div>
    </section>

    <section className="home-approach home-section" aria-labelledby="home-approach-heading" data-home-reveal="initial">
      <div className="container">
        <div className="home-section-heading">
          <div><p className="home-eyebrow">How we work</p><h2 id="home-approach-heading">Support from concept to completion.</h2></div>
          <p>Understand the challenge. Connect the disciplines. Keep the project moving.</p>
        </div>
        <ol className="home-approach-steps">{OVERVIEW_STEPS.map((step, index) => <li key={step.title}><span className="home-step-number">0{index + 1}</span><div><h3>{step.title}</h3><p>{step.text}</p></div><ArrowUpRight size={25} strokeWidth={1} aria-hidden="true" /></li>)}</ol>
      </div>
    </section>

    <section className="container home-team home-section" aria-labelledby="home-team-heading" data-home-reveal="initial">
      <div className="home-team-copy"><p className="home-eyebrow">The people behind the project</p><h2 id="home-team-heading">One team.<br />A complete perspective.</h2><p>Wind resource, electrical, civil, structural, geotechnical and financial expertise. We connect the disciplines to turn complex requirements into practical solutions.</p><HomeLink href="/about">Get to know WINDTHINK</HomeLink></div>
      <WhoVisual />
    </section>

    <section className="home-contact" aria-labelledby="home-contact-heading">
      <div className="container home-contact-inner"><div><p className="home-eyebrow">Let's think forward, together</p><h2 id="home-contact-heading">What are you<br />working on?</h2></div><div className="home-contact-copy"><p>Tell us about your project. We'll help you find the right expertise and the next step.</p><HomeLink href="/contact#contact" primary>Start a conversation</HomeLink></div></div>
    </section>
  </article>
}
