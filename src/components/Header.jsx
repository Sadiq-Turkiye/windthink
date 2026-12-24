import { useEffect, useRef, useState } from 'react'
import { Activity, Check, ChevronRight, ClipboardCheck, Ruler, Wind } from 'lucide-react'
import { Caret, Logo } from './Icons.jsx'
import { SERVICE_CATEGORIES, SERVICE_CATALOGUE } from '../data/services.js'

const SERVICE_GROUP_ICONS = { 'renewable-energy': Wind, 'engineering-design': Ruler, 'project-advisory': ClipboardCheck, reliability: Activity }
const SERVICE_MENU_GROUPS = SERVICE_CATEGORIES.filter(category => category.id !== 'expertise').map(category => ({
  ...category,
  Icon: SERVICE_GROUP_ICONS[category.id],
  services: SERVICE_CATALOGUE.filter(service => service.category === category.id),
})).filter(group => group.services.length) // a category without services yet stays out of the menu

const PAGE_LINKS = [
  { label: 'About Us', href: '/about' },
  { label: 'References', href: '/references' },
  { label: 'Contact Us', href: '/contact' },
]

export default function Header() {
  const [openMenu, setOpenMenu] = useState(null)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const headerRef = useRef(null)
  const servicesToggleRef = useRef(null)
  const currentPath = window.location.pathname.replace(/\/$/, '') || '/'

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
    <header className={scrolled ? 'site-header is-scrolled' : 'site-header'} id="top" ref={headerRef}>
      <div className="container header-inner">
        <a href="/" className="logo" aria-label="WindThink home">
          <span aria-hidden="true"><Logo /></span>
        </a>

        <nav className={mobileOpen ? 'nav is-open' : 'nav'} aria-label="Main">
          <ul className="nav-list">
            <li><a href="/" aria-current={currentPath === '/' ? 'page' : undefined} onClick={() => setMobileOpen(false)}>Home</a></li>
            <li className={openMenu === 'services' ? 'has-menu services-nav-item is-open' : 'has-menu services-nav-item'}>
              <div className="services-menu-head">
                <a href="/services" aria-current={/^\/services(?:\/|$)/.test(window.location.pathname) ? 'page' : undefined} onClick={() => setMobileOpen(false)}>Services</a>
                <button ref={servicesToggleRef} type="button" className="services-menu-toggle" aria-label="Services menu" aria-expanded={openMenu === 'services'} aria-controls="services-submenu" onClick={() => toggle('services')}><Caret /></button>
              </div>
              <div className="submenu services-submenu" id="services-submenu" onKeyDown={event => { if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); setOpenMenu(null); servicesToggleRef.current?.focus() } }}>
                {SERVICE_MENU_GROUPS.map(({ id, label, Icon, services }) => <div className="services-menu-group" key={id}>
                  <p className="services-menu-group-title" id={`services-menu-${id}`}><Icon size={18} strokeWidth={1.5} aria-hidden="true" />{label}</p>
                  <ul aria-labelledby={`services-menu-${id}`}>
                    {services.map(service => {
                      const isCurrent = window.location.pathname.replace(/\/$/, '') === service.href
                      const Indicator = isCurrent ? Check : ChevronRight
                      return <li key={service.id}><a href={service.href} aria-current={isCurrent ? 'page' : undefined}><span>{service.name}</span><Indicator className="services-menu-indicator" size={16} strokeWidth={1.6} aria-hidden="true" /></a></li>
                    })}
                  </ul>
                </div>)}
              </div>
            </li>

            {PAGE_LINKS.map(link => <li key={link.href}>
              <a href={link.href} aria-current={currentPath === link.href || currentPath.startsWith(link.href + '/') ? 'page' : undefined} onClick={() => setMobileOpen(false)}>{link.label}</a>
            </li>)}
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
    </header>
  )
}
