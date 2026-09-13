import { ArrowDown, ArrowRight, UsersRound, ClipboardCheck, Globe } from 'lucide-react'
import { CORPORATE_MEDIA, CORPORATE_DESTINATIONS, CORPORATE_APPROACH, CORPORATE_STATS, corporateMetadata } from '../data/corporate.js'
import usePageMetadata from '../hooks/usePageMetadata.js'
import '../styles/corporate.css'

const metadata = corporateMetadata(import.meta.env.VITE_SITE_URL || 'https://wind-think.com')

function CorporateImage({ image, className = '', priority = false, sizes }) {
  const media = CORPORATE_MEDIA[image]
  return <div className={'corporate-image ' + className}>
    <img src={media.path + '-1280.webp'} srcSet={media.path + '-640.webp 640w, ' + media.path + '-1280.webp 1280w'} sizes={sizes || '(max-width: 850px) calc(100vw - 40px), (max-width: 1568px) 55vw, 805px'} width="1280" height="720" alt={media.alt} loading={priority ? 'eager' : 'lazy'} decoding="async" fetchpriority={priority ? 'high' : undefined} />
  </div>
}

export default function Corporate() {
  usePageMetadata(metadata, 'corporate-schema')
  const icons = [UsersRound, ClipboardCheck, Globe]

  return <article className="corporate-page">
    <section className="container corporate-hero">
      <div className="corporate-hero-copy">
        <nav className="service-breadcrumb" aria-label="Breadcrumb"><ol><li><a href="/">Home</a></li><li aria-current="page">Corporate</li></ol></nav>
        <p className="eyebrow">Get to know WINDTHINK</p>
        <h1>Corporate</h1>
        <p className="corporate-subtitle">The expertise behind your project.</p>
        <p className="corporate-intro">Discover our company, explore our project experience and meet the partners we work with.</p>
        <div className="service-detail-actions">
          <a className="btn btn-solid" href="#explore-windthink">Explore WINDTHINK <ArrowDown size={17} aria-hidden="true" /></a>
          <a className="service-scope-link" href="/contact#contact">Discuss your project <ArrowRight size={17} aria-hidden="true" /></a>
        </div>
      </div>
      <CorporateImage image="hero" className="corporate-hero-image" priority />
    </section>

    <section className="corporate-directory" id="explore-windthink" aria-labelledby="corporate-directory-heading">
      <div className="container">
        <p className="eyebrow">Explore WINDTHINK</p>
        <h2 id="corporate-directory-heading" tabIndex={-1}>Our company. Our experience. Our partners.</h2>
        <div className="corporate-link-grid">
          {CORPORATE_DESTINATIONS.map((item, index) => <a className="corporate-link-card" key={item.id} href={item.href} aria-labelledby={'corporate-' + item.id + '-title'}>
            <CorporateImage image={item.id} sizes="(max-width: 700px) calc(100vw - 40px), (max-width: 1568px) 33vw, 470px" />
            <div className="corporate-link-body">
              <span className="corporate-index">0{index + 1}</span>
              <h3 id={'corporate-' + item.id + '-title'}>{item.title}</h3>
              <p>{item.text}</p>
              <span className="corporate-card-action">{item.action} <ArrowRight size={18} aria-hidden="true" /></span>
            </div>
          </a>)}
        </div>
      </div>
    </section>

    <section className="service-approach corporate-approach" aria-labelledby="corporate-approach-heading">
      <div className="container">
        <p className="eyebrow">How we work</p>
        <h2 id="corporate-approach-heading">One team. Connected expertise.</h2>
        <ol className="service-approach-steps">{CORPORATE_APPROACH.map((step, index) => {
          const Icon = icons[index]
          return <li key={step.title}><span className="service-approach-icon"><Icon size={30} strokeWidth={1.2} aria-hidden="true" /></span><div><h3>{step.title}</h3><p>{step.text}</p></div></li>
        })}</ol>
      </div>
    </section>

    <section className="container corporate-company" aria-labelledby="corporate-company-heading">
      <CorporateImage image="company" />
      <div className="corporate-company-copy">
        <p className="eyebrow corporate-company-label">Our company <span aria-hidden="true" /></p>
        <h2 id="corporate-company-heading">Engineering support at every stage.</h2>
        <p><strong>WINDTHINK</strong> is a multidisciplinary engineering consultancy specialising in energy projects. Our work combines project development, engineering design and technical consultancy to support informed decisions.</p>
        <p>Explore our services to see how we can support your project.</p>
        <a className="corporate-text-link" href="/services">Explore our services <ArrowRight size={18} aria-hidden="true" /></a>
      </div>
    </section>

    <section className="corporate-stats" aria-labelledby="corporate-stats-heading">
      <div className="container">
        <h2 id="corporate-stats-heading">Published project experience</h2>
        <dl>{CORPORATE_STATS.map(stat => <div key={stat.label}><dt>{stat.label}</dt><dd>{stat.value}</dd></div>)}</dl>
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
