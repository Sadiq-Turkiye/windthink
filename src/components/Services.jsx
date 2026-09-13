import { useEffect, useState } from 'react'
import { ArrowDown, ArrowRight, FileSearch, Settings, ShieldCheck, MessagesSquare } from 'lucide-react'
import { SERVICE_CATALOGUE, SERVICE_CATEGORIES, OVERVIEW_STEPS } from '../data/services.js'
import { ServiceImage } from './ServiceDetail.jsx'

function ServiceCard({ service }) {
  return <a id={service.id} href={service.href} className="service-card" aria-labelledby={service.id + '-title'}>
    <ServiceImage image={service.image} className="service-catalogue-image" sizes="(max-width: 580px) calc(100vw - 40px), (max-width: 1000px) 50vw, (max-width: 1568px) 33vw, 470px" />
    <div className="service-body">
      <span className="service-num">{service.number}</span>
      <h3 className="service-name" id={service.id + '-title'}>{service.name}</h3>
      <p className="service-summary">{service.summary}</p>
      <span className="explore">Explore service <ArrowRight size={17} aria-hidden="true" /></span>
    </div>
  </a>
}

export default function Services() {
  const [category, setCategory] = useState('expertise')
  const [anchor, setAnchor] = useState('')

  useEffect(() => {
    const syncLocation = () => {
      const hash = window.location.hash.slice(1)
      const category = SERVICE_CATEGORIES.find(item => item.id === hash)
      setCategory(category?.id || 'expertise')
      setAnchor(hash)
    }
    syncLocation()
    window.addEventListener('hashchange', syncLocation)
    window.addEventListener('popstate', syncLocation)
    return () => {
      window.removeEventListener('hashchange', syncLocation)
      window.removeEventListener('popstate', syncLocation)
    }
  }, [])

  useEffect(() => {
    if (!anchor) return
    const frame = requestAnimationFrame(() => document.getElementById(anchor)?.scrollIntoView({ block: 'start' }))
    return () => cancelAnimationFrame(frame)
  }, [anchor, category])

  const selectCategory = id => {
    if (category === id) return
    setCategory(id)
    setAnchor('')
    window.history.pushState(null, '', '#' + id)
  }
  const visible = category === 'expertise' ? SERVICE_CATALOGUE : SERVICE_CATALOGUE.filter(service => service.category === category)
  const icons = [FileSearch, Settings, ShieldCheck]

  return <article className="services-overview">
    <section className="container services-overview-hero">
      <div className="services-overview-copy">
        <nav className="service-breadcrumb" aria-label="Breadcrumb"><ol><li><a href="/">Home</a></li><li aria-current="page">Services</li></ol></nav>
        <p className="eyebrow">Engineering &amp; consultancy</p>
        <h1>Our services</h1>
        <p className="services-overview-subtitle">Expertise for every stage of your project.</p>
        <p className="services-overview-description">Renewable energy, engineering design and project consultancy from one multidisciplinary team.</p>
        <div className="service-detail-actions">
          <a className="btn btn-solid" href="#expertise">Explore our services <ArrowDown size={17} aria-hidden="true" /></a>
          <a className="service-scope-link" href="/contact#contact">Discuss your project <ArrowRight size={17} aria-hidden="true" /></a>
        </div>
      </div>
      <ServiceImage image="services-overview" className="services-overview-hero-image" priority />
    </section>

    <section className="services-catalogue" aria-labelledby="expertise-heading">
      <div className="container" id="expertise">
        <p className="eyebrow">Our expertise</p>
        <h2 id="expertise-heading" tabIndex={-1}>{SERVICE_CATALOGUE.length} services. One engineering partner.</h2>
        <p className="services-catalogue-intro">Explore the expertise your project needs.</p>
        <div className="service-filters" role="group" aria-label="Filter services">
          {SERVICE_CATEGORIES.map(item => <button key={item.id} id={item.id === 'expertise' ? 'all-services-filter' : item.id} type="button" aria-pressed={category === item.id} aria-controls="service-grid" onClick={() => selectCategory(item.id)}>{item.label}</button>)}
        </div>
        <p className="sr-only" role="status" aria-live="polite" aria-atomic="true">{visible.length} services shown. {SERVICE_CATEGORIES.find(item => item.id === category).label}.</p>
        <div className="service-catalogue-grid" id="service-grid">
          {visible.map(service => <ServiceCard key={service.id} service={service} />)}
          <aside className="service-help" aria-labelledby="service-help-heading">
            <MessagesSquare size={59} strokeWidth={1.15} aria-hidden="true" />
            <h3 id="service-help-heading">Not sure where to start?</h3>
            <p>Tell us about your project. We'll help you find the right expertise.</p>
            <a className="btn btn-solid" href="/contact#contact">Let's talk <ArrowRight size={18} aria-hidden="true" /></a>
          </aside>
        </div>
      </div>
    </section>

    <section className="service-approach" aria-labelledby="services-approach-heading">
      <div className="container">
        <p className="eyebrow">Our engineering approach</p>
        <h2 id="services-approach-heading">Support from concept to completion.</h2>
        <ol className="service-approach-steps">{OVERVIEW_STEPS.map((step, index) => {
          const Icon = icons[index]
          return <li key={step.title}><span className="service-approach-icon"><Icon size={29} strokeWidth={1.2} aria-hidden="true" /></span><div><h3>{step.title}</h3><p>{step.text}</p></div></li>
        })}</ol>
      </div>
    </section>

    <section className="service-detail-cta">
      <div className="container">
        <div><p className="eyebrow">Let's move your project forward</p><h2>Let's discuss your next project.</h2></div>
        <a className="btn btn-solid" href="/contact#contact">Discuss your project <ArrowRight size={18} aria-hidden="true" /></a>
      </div>
    </section>
  </article>
}
