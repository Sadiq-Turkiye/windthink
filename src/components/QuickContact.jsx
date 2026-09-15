import { useEffect, useState } from 'react'
import { Mail, Phone } from 'lucide-react'
import { LinkedIn, WhatsApp } from './Icons.jsx'
import { CONTACT, SOCIALS } from '../data/site.js'

const links = [
  { id: 'phone', label: 'Call WINDTHINK', hint: CONTACT.phone, href: CONTACT.phoneHref, Icon: Phone },
  { id: 'whatsapp', label: 'WhatsApp', hint: CONTACT.whatsapp || 'WhatsApp', href: CONTACT.whatsappHref, Icon: WhatsApp, external: true },
  { id: 'email', label: 'Email WINDTHINK', hint: CONTACT.email, href: CONTACT.emailHref, Icon: Mail },
  { id: 'linkedin', label: 'WINDTHINK LinkedIn profile', hint: 'WINDTHINK on LinkedIn', href: SOCIALS.find(profile => profile.label === 'LinkedIn')?.href, Icon: LinkedIn, external: true }
]

export default function QuickContact() {
  const [dismissed, setDismissed] = useState(false)
  useEffect(() => {
    const dismiss = event => { if (event.key === 'Escape') setDismissed(true) }
    document.addEventListener('keydown', dismiss)
    return () => document.removeEventListener('keydown', dismiss)
  }, [])
  return (
    <nav className="quick-contact" aria-label="Quick contact" data-tooltip-dismissed={dismissed}>
      {links.map(({ id, label, hint, href, Icon, external }) => {
        const tooltipId = `quick-contact-${id}-tooltip`
        const props = {
          className: 'quick-contact-action',
          'aria-label': href ? label : `${label} unavailable`,
          'aria-describedby': tooltipId,
          onFocus: () => setDismissed(false),
          onPointerEnter: () => setDismissed(false),
        }
        const content = <><Icon aria-hidden="true" /><span className="quick-contact-tooltip" id={tooltipId} role="tooltip">{href ? hint : `${label} unavailable`}</span></>
        return href
          ? <a {...props} key={id} href={href} target={external ? '_blank' : undefined} rel={external ? 'noopener noreferrer' : undefined}>{content}</a>
          : <button {...props} key={id} type="button" aria-disabled="true">{content}</button>
      })}
    </nav>
  )
}
