import { useEffect, useRef, useState } from 'react'
import { Caret, Logo } from './Icons.jsx'
import { CORPORATE_LINKS } from '../data/site.js'
import PageScanners from './PageScanners.jsx'
import { SERVICE_PAGES, servicePath } from '../data/servicePages.js'

const MENUS = [
  { id: 'corporate', label: 'CORPORATE', href: '/corporate', links: CORPORATE_LINKS.filter(link => ['/about', '/partners', '/references'].includes(link.href)), match: /^\/(corporate|about|partners|references)(?:\/|$)/ }
]

export default function Header() {
  const [openMenu, setOpenMenu] = useState(null)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const headerRef = useRef(null)
  const servicesToggleRef = useRef(null)
  const corporateToggleRef = useRef(null)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    const onClick = (e) => {
      if (headerRef.current && !headerRef.current.contains(e.target)) setOpenMenu(null)
    }
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setOpenMenu(null)
        setMobileOpen(false)
      }
    }
    document.addEventListener('click', onClick)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('click', onClick)
      document.removeEventListener('keydown', onKey)
    }
  }, [])

  const toggle = (id) => setOpenMenu((cur) => (cur === id ? null : id))

  return (
    <>{/^\/about\/?$/.test(window.location.pathname) && <PageScanners />}<header className={scrolled ? 'site-header is-scrolled' : 'site-header'} id="top" ref={headerRef}>
      <div className="container header-inner">
        <a href="/" className="logo" aria-label="WindThink home">
          <span aria-hidden="true"><Logo /></span>
        </a>

        <nav className={mobileOpen ? 'nav is-open' : 'nav'} aria-label="Main">
          <ul className="nav-list">
            <li><a href="/" aria-current={window.location.pathname === '/' ? 'page' : undefined} onClick={() => setMobileOpen(false)}>HOME</a></li>
            <li className={openMenu === 'services' ? 'has-menu is-open' : 'has-menu'}>
              <div className="services-menu-head">
                <a href="/services" aria-current={/^\/services(?:\/|$)/.test(window.location.pathname) ? 'page' : undefined} onClick={() => setMobileOpen(false)}>Services</a>
                <button ref={servicesToggleRef} type="button" className="services-menu-toggle" aria-label="Services menu" aria-expanded={openMenu === 'services'} aria-controls="services-submenu" onClick={() => toggle('services')}><Caret /></button>
              </div>
              <ul className="submenu services-submenu" id="services-submenu" onKeyDown={event => { if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); setOpenMenu(null); servicesToggleRef.current?.focus() } }}>
                {[...SERVICE_PAGES].sort((a, b) => a.name.length - b.name.length).map(service => <li key={service.id}><a href={servicePath(service)} aria-current={window.location.pathname.replace(/\/$/, '') === servicePath(service) ? 'page' : undefined}>{service.name}</a></li>)}
              </ul>
            </li>

            {MENUS.map((menu) => (
              <li key={menu.id} className={openMenu === menu.id ? 'has-menu is-open' : 'has-menu'}>
                <div className="corporate-menu-head">
                  <a href={menu.href} aria-current={menu.match.test(window.location.pathname.replace(/\/$/, '')) ? 'page' : undefined} onClick={() => setMobileOpen(false)}>{menu.label}</a>
                  <button ref={corporateToggleRef} type="button" className="corporate-menu-toggle" aria-label="Corporate menu" aria-expanded={openMenu === menu.id} aria-controls="corporate-submenu" onClick={() => toggle(menu.id)}><Caret /></button>
                </div>
                <ul className="submenu" id="corporate-submenu" onKeyDown={event => { if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); setOpenMenu(null); corporateToggleRef.current?.focus() } }}>
                  {menu.links.map((link) => (
                    <li key={link.label}><a href={link.href}>{link.label}</a></li>
                  ))}
                </ul>
              </li>
            ))}

            <li><a href="/contact" className={window.location.pathname.endsWith('/contact') ? 'is-active' : ''} aria-current={window.location.pathname.endsWith('/contact') ? 'page' : undefined} onClick={() => setMobileOpen(false)}>Contact Us</a></li>
          </ul>
        </nav>

        <button
          type="button"
          className={mobileOpen ? 'burger is-open' : 'burger'}
          aria-label="Toggle menu"
          aria-expanded={mobileOpen}
          onClick={() => setMobileOpen((v) => !v)}
        >
          <span /><span /><span />
        </button>
      </div>
    </header></>
  )
}
