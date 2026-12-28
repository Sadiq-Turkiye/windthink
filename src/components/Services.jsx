import { useEffect, useState } from 'react'
import { ArrowRight, MessagesSquare } from 'lucide-react'
import { SERVICE_CATALOGUE, SERVICE_CATEGORIES } from '../data/services.js'
import ServiceObject, { ServiceObjectHero } from './ServiceObject.jsx'
import HeroActions from './HeroActions.jsx'
import '../styles/service-objects.css'

function ServiceCard({ service }) {
  return <a id={service.id} href={service.href} className="service-card" aria-labelledby={service.id + '-title'}>
    <div className="service-catalogue-image service-object-frame">
      <ServiceObject type={service.id} label={`${service.name} — engineering concept model`} />
    </div>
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

  return <article className="services-overview">
    <section className="container services-overview-hero">
      <div className="services-overview-copy">
        <h1>Our services</h1>
        <p className="services-overview-description">Renewable energy, engineering design and project consultancy from one multidisciplinary team.</p>
        <HeroActions className="service-detail-actions"
          primary={{ label: 'Explore our services', href: '#expertise' }}
          secondary={{ label: 'Discuss your project', href: '/contact#contact' }}
        />
      </div>
      <ServiceObjectHero />
    </section>

    <section className="services-catalogue" aria-labelledby="expertise-heading">
      <div className="container" id="expertise">
        <h2 id="expertise-heading" tabIndex={-1}>{SERVICE_CATALOGUE.length} services. One engineering partner.</h2>
        <p className="services-catalogue-intro">Explore the expertise your project needs.</p>
        <div className="service-filters" role="group" aria-label="Filter services">
          {SERVICE_CATEGORIES.map(item => <button key={item.id} id={item.id === 'expertise' ? 'all-services-filter' : item.id} type="button" aria-pressed={category === item.id} aria-controls="service-grid" onClick={() => selectCategory(item.id)}>{item.label}</button>)}
        </div>
        <p className="sr-only" role="status" aria-live="polite" aria-atomic="true">{visible.length} services shown. {SERVICE_CATEGORIES.find(item => item.id === category).label}.</p>
        <div className="service-catalogue-grid" id="service-grid">
          {visible.map(service => <ServiceCard key={service.id} service={service} />)}
          <aside className="service-help" aria-labelledby="service-help-heading">
            <span className="service-help-rings" aria-hidden="true" />
            <MessagesSquare size={44} strokeWidth={1.2} aria-hidden="true" />
            <span className="service-help-eyebrow">Project support</span>
            <h3 id="service-help-heading">Not sure where to start?</h3>
            <p>Tell us about your project. We'll help you find the right expertise.</p>
            <a className="service-help-button" href="/contact#contact">Let's talk <ArrowRight size={16} aria-hidden="true" /></a>
          </aside>
        </div>
      </div>
    </section>

  </article>
}
