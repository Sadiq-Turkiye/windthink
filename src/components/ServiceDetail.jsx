import { ArrowRight, FileSearch, Settings, ClipboardCheck } from 'lucide-react'
import { SERVICE_MEDIA, relatedService, serviceEnquiryPath, serviceImagePath } from '../data/servicePages.js'

export function ServiceImage({ image, className = '', priority = false, sizes }) {
  return <div className={'service-detail-image ' + className}>
    <img src={serviceImagePath(image)} srcSet={`${serviceImagePath(image, 640)} 640w, ${serviceImagePath(image)} 1280w`} sizes={sizes || '(max-width: 850px) calc(100vw - 40px), (max-width: 1568px) 55vw, 805px'} alt={SERVICE_MEDIA[image]} width="1280" height="720" loading={priority ? 'eager' : 'lazy'} decoding="async" fetchpriority={priority ? 'high' : undefined} />
  </div>
}

export default function ServiceDetail({ service }) {
  if (!service) return <section className="container service-missing"><h1>Service not found</h1><a className="btn btn-solid" href="/services">All services <ArrowRight size={18} /></a></section>
  const enquiry = serviceEnquiryPath(service)
  const icons = [FileSearch, Settings, ClipboardCheck]

  return <article className="service-detail">
    <section className="container service-detail-hero">
      <div className="service-detail-copy">
        <nav className="service-breadcrumb" aria-label="Breadcrumb">
          <ol><li><a href="/">Home</a></li><li><a href="/services">Services</a></li><li aria-current="page">{service.name}</li></ol>
        </nav>
        <h1 className={service.name.length > 28 ? 'is-long-title' : undefined}>{service.headingLines ? service.headingLines.map(line => <span className="service-title-line" key={line}>{line}{' '}</span>) : service.name}</h1>
        <p className="service-detail-subtitle">{service.subtitle}</p>
        <p className="service-detail-description">{service.description}</p>
        <div className="service-detail-actions">
          <a className="btn btn-solid" href={enquiry}>Discuss your project <ArrowRight size={17} /></a>
          <a className="service-scope-link" href="#scope">Explore our scope <ArrowRight size={17} /></a>
        </div>
      </div>
      <ServiceImage image={service.hero} className="service-detail-hero-image" priority />
    </section>

    <section className="service-detail-scope" id="scope" aria-labelledby="scope-heading">
      <div className="container">
        <h2 id="scope-heading" tabIndex={-1}>Three connected areas of expertise.</h2>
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
        <p className="eyebrow">Our engineering approach</p>
        <h2 id="approach-heading">{service.approachTitle || 'Expertise through every project stage.'}</h2>
        <ol className="service-approach-steps">
          {service.steps.map((step, index) => {
            const Icon = icons[index]
            return <li key={step.title}><span className="service-approach-icon"><Icon size={29} strokeWidth={1.2} aria-hidden="true" /></span><div><h3>{step.title}</h3><p>{step.text}</p></div></li>
          })}
        </ol>
      </div>
    </section>

    <section className="container service-feature">
      <ServiceImage image={service.feature.image} />
      <div><span className="service-feature-rule" aria-hidden="true" /><h2>{service.feature.title}</h2><p>{service.feature.text}</p></div>
    </section>

    <section className="service-related" aria-labelledby="related-heading">
      <div className="container">
        <h2 id="related-heading" className="eyebrow">Related services</h2>
        <div className="service-related-grid">
          {service.related.map(id => {
            const related = relatedService(id)
            return <a className="service-related-link" href={related.href} aria-label={related.name} key={id}>
              <ServiceImage image={related.image} sizes="(max-width: 700px) 100px, 160px" />
              <span>{related.name}</span><ArrowRight size={18} aria-hidden="true" />
            </a>
          })}
        </div>
      </div>
    </section>

    <section className="service-detail-cta">
      <div className="container">
        <div><p className="eyebrow">Let's move your project forward</p><h2>{service.ctaTitle || "Let's discuss your next project."}</h2></div>
        <a className="btn btn-solid" href={enquiry}>Discuss your project <ArrowRight size={18} /></a>
      </div>
    </section>
  </article>
}
