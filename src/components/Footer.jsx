import { Instagram, LinkedIn, Logo, Mail, Phone, Pin } from './Icons.jsx'
import { CONTACT, CORPORATE_LINKS, SERVICE_LINKS, SOCIALS } from '../data/site.js'
import { LEGAL_PAGES, legalPath } from '../data/legal.js'
import '../styles/legal.css'

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-brand">
            <a href="/" className="logo" aria-label="WindThink home"><Logo light /></a>
            <p>
              Engineering and consultancy
              <br />
              for renewable energy projects.
            </p>
            <div className="socials">
              {SOCIALS.map(({ label, href }) => {
                const Icon = label === 'LinkedIn' ? LinkedIn : Instagram
                return href
                  ? <a key={label} href={href} target="_blank" rel="noopener noreferrer" aria-label={`WINDTHINK on ${label}`}><Icon /></a>
                  : <span key={label} className="is-inert" aria-label={label} role="img"><Icon /></span>
              })}
            </div>
          </div>

          <div className="footer-col">
            <h4>CORPORATE</h4>
            <ul>
              {CORPORATE_LINKS.map((l) => (
                <li key={l.label}><a href={l.href}>{l.label}</a></li>
              ))}
            </ul>
          </div>

          <div className="footer-col">
            <h4>SERVICES</h4>
            <ul>
              {SERVICE_LINKS.map((l) => (
                <li key={l.label}><a href={l.href}>{l.label}</a></li>
              ))}
            </ul>
          </div>

          <div className="footer-col footer-contact">
            <h4>CONTACT</h4>
            <ul>
              <li>
                <span className="ico"><Phone /></span>
                <a href={CONTACT.phoneHref}>{CONTACT.phone}</a>
              </li>
              <li>
                <span className="ico"><Mail /></span>
                <a href={CONTACT.emailHref}>{CONTACT.email}</a>
              </li>
              <li>
                <span className="ico"><Pin /></span>
                <a href={CONTACT.directions} target="_blank" rel="noopener noreferrer" aria-label="WINDTHINK office in Istanbul, Türkiye: directions in Google Maps">{CONTACT.city}</a>
              </li>
            </ul>
          </div>
        </div>

        <div className="footer-bar">
          <p>© {new Date().getFullYear()} WINDTHINK. All rights reserved.</p>
          <nav aria-label="Legal">
            <ul className="footer-legal">
              {LEGAL_PAGES.map(page => <li key={page.id}><a href={legalPath(page)}>{page.title}</a></li>)}
            </ul>
          </nav>
        </div>
      </div>
    </footer>
  )
}
