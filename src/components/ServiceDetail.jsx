import { ArrowRight, FileSearch, Settings, ClipboardCheck, Wind, ChartLine, BadgeCheck } from 'lucide-react'
import { SERVICE_MEDIA, serviceEnquiryPath, getRelatedServices, servicePath } from '../data/servicePages.js'
import HeroActions from './HeroActions.jsx'
import ServiceIllustration from './ServiceIllustration.jsx'

// Services pages show line-drawn technical illustrations instead of photographs.
export function ServiceImage({ image, className = '' }) {
  return <div className={'service-detail-image is-illustration ' + className}>
    <ServiceIllustration image={image} label={SERVICE_MEDIA[image]} />
  </div>
}

export default function ServiceDetail({ service }) {
  if (!service) return <section className="container service-missing"><h1>Service not found</h1><a className="btn btn-solid" href="/services">All services <ArrowRight size={18} /></a></section>
  const enquiry = serviceEnquiryPath(service)
  const icons = [FileSearch, Settings, ClipboardCheck]
  const namedIcons = { wind: Wind, chart: ChartLine, check: BadgeCheck }
  const related = getRelatedServices(service)

  return <article className="service-detail">
    <section className="container service-detail-hero">
      <div className="service-detail-copy">
        <nav className="service-breadcrumb" aria-label="Breadcrumb">
          <ol><li><a href="/">Home</a></li><li><a href="/services">Services</a></li><li aria-current="page">{service.name}</li></ol>
        </nav>
        <h1 className={service.name.length > 28 ? 'is-long-title' : undefined}>{service.headingLines ? service.headingLines.map(line => <span className="service-title-line" key={line}>{line}{' '}</span>) : service.name}</h1>
        <p className="service-detail-subtitle">{service.subtitle}</p>
        <p className="service-detail-description">{service.description}</p>
        <HeroActions className="service-detail-actions"
          primary={{ label: 'Discuss your project', href: enquiry }}
          secondary={{ label: 'Explore our scope', href: '#scope' }}
        />
      </div>
      <ServiceImage image={service.hero} className="service-detail-hero-image" priority />
    </section>

    <section className="service-detail-scope" id="scope" aria-labelledby="scope-heading">
      <div className="container">
        <h2 id="scope-heading" tabIndex={-1}>{service.scopeTitle || 'Three connected areas of expertise.'}</h2>
        <div className="service-scope-grid">
          {service.scope.map((scope, index) => <article className="service-scope-card" key={scope.title}>
            <ServiceImage image={scope.image} sizes="(max-width: 700px) calc(100vw - 40px), (max-width: 1440px) 33vw, 470px" />
            <div className="service-scope-body">
              <span className="service-detail-index">0{index + 1}</span>
              <h3>{scope.title}</h3>
              <ul>{scope.points.map(point => <li key={point}>{point}</li>)}</ul>
            </div>
          </article>)}
        </div>
      </div>
    </section>

    <section className="service-approach" aria-labelledby="approach-heading">
      <div className="container">
        <h2 id="approach-heading">{service.approachTitle || 'Expertise through every project stage.'}</h2>
        <ol className="service-approach-steps">
          {service.steps.map((step, index) => {
            const Icon = namedIcons[step.icon] || icons[index]
            return <li key={step.title}><span className="service-approach-icon"><Icon size={29} strokeWidth={1.2} aria-hidden="true" /></span><div><h3>{step.title}</h3><p>{step.text}</p></div></li>
          })}
        </ol>
      </div>
    </section>

    <section className="container service-feature">
      <ServiceImage image={service.feature.image} />
      <div>
        <h2>{service.feature.title}</h2>
        {[].concat(service.feature.text).map(text => <p key={text}>{text}</p>)}
        {service.feature.deliverables && <div className="service-deliverables">
          <h3>Key deliverables</h3>
          <ul>{service.feature.deliverables.map(item => <li key={item}>{item}</li>)}</ul>
          <a className="btn btn-solid service-feature-cta" href={enquiry}>Discuss your project <ArrowRight size={18} aria-hidden="true" /></a>
        </div>}
      </div>
    </section>

    {related.length > 0 && <section className="service-related" aria-labelledby="related-heading">
      <div className="container">
        <h2 id="related-heading" className="eyebrow">Related services</h2>
        <div className="service-related-grid">
          {related.map(item => <a className="service-related-link" href={servicePath(item)} key={item.id}>
            <ServiceImage image={item.hero} />
            <span>{item.name}</span>
            <ArrowRight size={18} aria-hidden="true" />
          </a>)}
        </div>
      </div>
    </section>}

  </article>
}
