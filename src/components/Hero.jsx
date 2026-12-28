import HeroActions from './HeroActions.jsx'
import ContactHeroArt from './ContactHeroArt.jsx'
import { CONTACT } from '../data/site.js'

export default function Hero() {
  return (
    <section className="container hero contact-hero hero-aligned">
      <div className="hero-grid">
        <div className="hero-copy">
          <h1>
            Let&rsquo;s engineer what&rsquo;s next
          </h1>

          <p className="intro">
            Tell us about your project, challenge or opportunity.
            Our multidisciplinary team is ready to help you move
            from idea to ready to build.
          </p>

          <HeroActions className="contact-hero-actions"
            primary={{ label: 'Start a conversation', href: '#contact', onClick: event => {
              event.preventDefault()
              window.history.replaceState(null, '', '#contact')
              const box = document.querySelector('#contact .contact-grid')
              if (box) box.scrollIntoView({ behavior: 'smooth', block: box.offsetHeight < window.innerHeight ? 'center' : 'start' })
              document.getElementById('name')?.focus({ preventScroll: true })
            } }}
            secondary={{ label: 'Find our office', href: '#office', onClick: event => {
              // Phones hide the map section, so the button opens the directions in Google Maps instead.
              const office = document.getElementById('office')
              if (office && office.offsetParent) return
              event.preventDefault()
              window.open(CONTACT.directions, '_blank', 'noopener,noreferrer')
            } }}
          />
        </div>

        <div className="contact-hero-visual" ><ContactHeroArt /></div>
      </div>
    </section>
  )
}
