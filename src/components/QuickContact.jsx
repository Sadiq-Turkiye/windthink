import { Mail, Phone } from 'lucide-react'
import { LinkedIn, WhatsApp } from './Icons.jsx'
import { CONTACT, SOCIALS } from '../data/site.js'

const links = [
  { label: 'Call WINDTHINK', hint: 'Call us', href: CONTACT.phoneHref, Icon: Phone },
  { label: 'WhatsApp', hint: 'WhatsApp', href: CONTACT.whatsappHref, Icon: WhatsApp, external: true },
  { label: 'Email WINDTHINK', hint: 'Email us', href: CONTACT.emailHref, Icon: Mail },
  { label: 'WINDTHINK LinkedIn profile', hint: 'LinkedIn', href: SOCIALS.find(profile => profile.label === 'LinkedIn')?.href, Icon: LinkedIn, external: true }
]

export default function QuickContact() {
  return (
    <nav className="quick-contact" aria-label="Quick contact">
      {links.map(({ label, hint, href, Icon, external }) => {
        const content = <><Icon aria-hidden="true" /><span className="quick-contact-tooltip" aria-hidden="true">{href ? hint : `${hint} unavailable`}</span></>
        return href
          ? <a className="quick-contact-action" key={label} href={href} aria-label={label} target={external ? '_blank' : undefined} rel={external ? 'noopener noreferrer' : undefined}>{content}</a>
          : <button className="quick-contact-action" key={label} type="button" aria-label={`${label} unavailable`} aria-disabled="true">{content}</button>
      })}
    </nav>
  )
}
