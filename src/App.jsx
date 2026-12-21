import { useEffect, useRef, useState } from 'react'
import { ArrowRight, Plus, Settings, ChartNoAxesColumnIncreasing, Globe, Users, Search, ClipboardList, X } from 'lucide-react'
import { ArrowUpRight, Logo } from './components/Icons.jsx'
import Header from './components/Header.jsx'
import Footer from './components/Footer.jsx'
import QuickContact from './components/QuickContact.jsx'
import WorldMap from './components/WorldMap.jsx'
import ContactHero from './components/Hero.jsx'
import ContactSection from './components/ContactSection.jsx'
import MapSection from './components/MapSection.jsx'
import Corporate from './components/Corporate.jsx'
import Home from './components/Home.jsx'
import Services from './components/Services.jsx'
import ServiceDetail from './components/ServiceDetail.jsx'
import { getServicePage } from './data/servicePages.js'
import useServiceMetadata from './hooks/useServiceMetadata.js'
import References from './components/References.jsx'
import HeroActions from './components/HeroActions.jsx'
import GigawattCounter from './components/GigawattCounter.jsx'
import WhoVisual from './components/WhoVisual.jsx'
import AboutTimeline from './components/AboutTimeline.jsx'
import useStaggeredReveal from './hooks/useStaggeredReveal.js'
import { PARTNERS } from './data/partners.js'

const photo = '/assets/wind-farm.jpg'
function Note({ children }) { return <span className="note"><i />{children}</span> }
function Photo({ className = '', label, src = photo, srcSet, sizes, alt = 'Wind turbines producing renewable energy across a mountain landscape', position, decorative = true }) { return <div className={'photo ' + className}><img src={src} srcSet={srcSet} sizes={sizes} alt={alt} style={{ objectPosition: position }} />{label && <span className="photo-label">{label}</span>}{decorative && <span className="photo-rings" />}</div> }
function Hero({ page }) {
  const data = {
    about: ['About Us', <>Energy expertise<br />One connected team</>, 'Multidisciplinary expertise, international standards and local presence working together from greenfield to ready to build.', '', ''],
    services: ['Services', 'Engineering every stage of energy', 'From early development to ready-to-build, our multidisciplinary team brings technical clarity to complex renewable-energy projects.', '', 'One team · complete project support'],
    references: ['References', 'Proven work, measurable impact', 'Selected wind energy, engineering and due diligence assignments delivered across markets and project stages.', '', ''],
  }[page]
  const explore = { label: 'Explore projects', href: '#projects' }
  return <section className={'container hero hero-' + page + (page !== 'services' ? ' hero-aligned' : '')}>
    <div className={page !== 'services' ? 'hero-copy' : undefined}>
      {page === 'services' && <p className="eyebrow">Services / WINDTHINK</p>}
      <h1>{data[1]}</h1>
      {data[2] && <p className="intro">{data[2]}</p>}
      {data[3] && <div className="hero-note"><Note>{data[3]}</Note></div>}
      {page === 'references' && <HeroActions primary={explore} />}
    </div>
    {page === 'references' ? <GigawattCounter /> : page === 'about' ? <div className="about-hero-logo" role="img" aria-label="WINDTHINK"><span className="about-hero-rings" aria-hidden="true" /><Logo /></div> : <Photo label={data[4]} decorative={page !== 'about'} srcSet={page === 'references' ? '/assets/reference-hero-640.webp 640w, /assets/reference-hero-1280.webp 1280w' : undefined} sizes={page === 'references' ? '(max-width: 580px) calc(100vw - 40px), (max-width: 1150px) 50vw, 700px' : undefined} src={page === 'references' ? '/assets/reference-hero-1280.webp' : photo} alt={page === 'references' ? 'Illustrative wind turbines across a rocky mountain landscape' : undefined} position={page === 'references' ? '50% 40%' : undefined} />}
  </section>
}
function About() { return <>
  <section className="container who" id="who"><WhoVisual /><div><h1 className="who-title">Who we are</h1><p>WIND THINK is an engineering service provider specialised in energy projects. Our goal is to be the one-stop shop for engineering services across the complete project lifecycle.</p><p>We combine wind assessment, electrical, civil, structural, geotechnical and financial expertise to turn complex requirements into realistic, buildable solutions.</p></div></section>
  <AboutTimeline />
  <section className="container experience about-experience" aria-labelledby="about-experience-heading">
    <div className="section-head"><h2 id="about-experience-heading">Experience that moves projects forward</h2></div>
    <dl className="stats experience-metrics">
      {[
        ['2+', 'GW', 'Project portfolio'],
        ['600+', 'MW', 'Development support'],
        ['1,000', 'MW', 'Solar EBOP design'],
        ['72', 'KM', 'Wind-farm access roads'],
        ['80+', '', 'Hardstands'],
        ['592', 'MW', 'Technical due diligence'],
      ].map(([value, unit, label]) => <div className="experience-metric" key={label}>
        <dt>{label}</dt>
        <dd><span className="experience-value">{value}</span>{unit && <span className="experience-unit"> {unit}</span>}</dd>
      </div>)}
    </dl>
  </section>
  <WorldMap />
  <LifecycleBand />
  <PartnerGrid />
</> }
function PartnerGrid() {
  const partnerCards = useStaggeredReveal()
  return <>
  <section className="container section partner-section" id="partners" tabIndex={-1}>
    <div className="group-head">
      <h2>Partners</h2>
    </div>
    <div className="partner-grid original-partners" ref={partnerCards}>{PARTNERS.map(partner =>
      <a className="partner-card original-partner" key={partner.name} href={partner.href} target="_blank" rel="noopener noreferrer">
        <span className="eyebrow">{partner.category}</span>
        <span className={(partner.lightSource ? 'partner-logo is-light-source' : 'partner-logo') + ' partner-logo--' + partner.name.toLowerCase().replace(/[^a-z]+/g, '-')}><img src={partner.logo} alt={`${partner.name} official logo`} /></span>
        <span className="partner-body">
          <span className="partner-name">{partner.name}</span>
          <span className="partner-summary">{partner.summary}</span>
        </span>
        <span className="partner-foot">
          <span className="partner-region">{partner.region}</span>
          <span className="partner-visit">Visit website <ArrowUpRight /></span>
        </span>
      </a>
    )}
      <a className="partner-card original-partner partner-join" href="/contact#contact">
        <span className="eyebrow">Partnership</span>
        <span className="partner-join-icon" aria-hidden="true"><Plus size={26} strokeWidth={1.4} /></span>
        <span className="partner-body">
          <span className="partner-name">Become our partner</span>
          <span className="partner-summary">Bring your specialist expertise to renewable-energy projects with a coordinated delivery team.</span>
        </span>
        <span className="partner-foot">
          <span className="partner-region">Your company</span>
          <span className="partner-visit">Get in touch <ArrowRight size={14} /></span>
        </span>
      </a>
    </div>
  </section>
  </>
}
function LifecycleBand() {
  const lifecycleSteps = useStaggeredReveal()
  return <>
  <section className="lifecycle partner-lifecycle">
    <div className="container">
      <div className="section-head">
        <h2>Connected expertise<br />across the project lifecycle.</h2>
      </div>
      <div className="lifecycle-steps" ref={lifecycleSteps}>{[[Search, 'Resource assessment'], [ClipboardList, 'Project development'], [Settings, 'Engineering & design'], [ChartNoAxesColumnIncreasing, 'Technical advisory']].map(([Icon, title]) =>
        <div key={title}><span><Icon size={29} strokeWidth={1.2} /></span><h3>{title}</h3><i /></div>
      )}</div>
    </div>
  </section>
  </>
}
function NotFound() {
  return <section className="container not-found">
    <p className="eyebrow">404</p>
    <h1>Page not found</h1>
    <p className="intro">The page you are looking for does not exist or has been removed.</p>
    <HeroActions primary={{ label: 'Back to home', href: '/' }} secondary={{ label: 'About us', href: '/about' }} />
  </section>
}
function Modal({ data, close }) {
  const ref = useRef(null)
  useEffect(() => { ref.current.showModal(); const previous = document.body.style.overflow; document.body.style.overflow = 'hidden'; return () => { document.body.style.overflow = previous } }, [])
  return <dialog ref={ref} className="detail-modal" onCancel={close} onClick={e => { if(e.target === e.currentTarget) close() }}><button className="close-button" onClick={close} aria-label="Close dialog"><X /></button>{data.service ? <><p className="eyebrow">{data.group}</p><h2>{data.service.name}</h2><p>{data.service.summary}</p><h3>What we deliver</h3><p>{data.service.detail}</p><a className="btn btn-solid" href={'mailto:info@wind-think.com?subject=' + encodeURIComponent('Service enquiry: ' + data.service.name)}>Discuss this service <ArrowRight size={18} /></a></> : data.partner ? <><p className="eyebrow">{data.category} partner</p><h2>{data.partner}</h2><p>Specialist expertise supporting coordinated renewable-energy project delivery.</p><a className="btn btn-solid" href={'mailto:info@wind-think.com?subject=' + encodeURIComponent('Partnership enquiry: ' + data.partner)}>Enquire about collaboration <ArrowRight size={18} /></a></> : <><h2>Start a conversation</h2><p>Talk to our team about your renewable energy project.</p><a className="contact-link" href="mailto:info@wind-think.com">info@wind-think.com <ArrowRight size={20} /></a><a className="contact-link" href="tel:+902124970982">+90 212 497 09 82</a><p>Anadolu Mah. Yıldırım Beyazıt Cad.<br />Karaduman Sk. No:1 D:3, Arnavutköy<br />Istanbul, Türkiye</p></>}</dialog>
}
export default function App() {
  const path = window.location.pathname.replace(/\/$/, '')
  const page = path === '' ? 'home' : path.startsWith('/services/') ? 'service-detail' : path.endsWith('corporate') ? 'corporate' : path.endsWith('contact') ? 'contact' : path.endsWith('services') ? 'services' : /^\/references(?:\/|$)/.test(path) ? 'references' : /^\/about(?:\.html)?$/.test(path) ? 'about' : 'not-found'
  const service = page === 'service-detail' ? getServicePage(path.slice('/services/'.length)) : undefined
  const [modal, setModal] = useState(null)
  useEffect(() => { if (!['references', 'home'].includes(page)) document.title = `${page === 'service-detail' ? service?.name || 'Service not found' : page === 'corporate' ? 'Corporate' : page === 'contact' ? 'Contact Us' : page === 'about' ? 'About Us' : page === 'services' ? 'Services' : page === 'not-found' ? 'Page not found' : 'References'} | WINDTHINK`; if(window.location.hash.length > 1) { const target = document.getElementById(decodeURIComponent(window.location.hash.slice(1))); if(target) requestAnimationFrame(() => target.scrollIntoView()) } const click = e => { const a = e.target.closest('a[href="#contact"]'); if(a && page !== 'contact') { e.preventDefault(); window.location.assign('/contact#contact') } }; document.addEventListener('click', click); return () => document.removeEventListener('click', click) }, [page, service])
  useServiceMetadata(service, page === 'services')
  return <>
    <Header />
    <main className={page === 'contact' ? 'contact-page' : page === 'about' ? 'about-page' : ''}>
      {page === 'home' ? <Home /> : page === 'services' ? <Services /> : page === 'service-detail' ? <ServiceDetail service={service} /> : page === 'corporate' ? <Corporate /> : page === 'not-found' ? <NotFound /> : page === 'contact' ? <><ContactHero /><ContactSection /><MapSection /></> : <>
        {page !== 'about' && <Hero page={page} />}
        {page === 'about' ? <About /> : <References />}
      </>}
    </main>
    <Footer /><QuickContact />
    {modal && <Modal data={modal} close={() => setModal(null)} />}
  </>
}
