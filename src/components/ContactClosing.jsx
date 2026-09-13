import { ArrowRight } from 'lucide-react'
import CtaEnergyArtwork from './CtaEnergyArtwork.jsx'

export default function ContactClosing() {
  return <section className="cta contact-closing animated-cta">
    <div className="container cta-inner">
      <div className="cta-copy">
        <p className="eyebrow">LET&rsquo;S BUILD A CLEANER TOMORROW TOGETHER</p>
        <h2>Ready to grow?</h2>
        <p>Talk to our engineering team about your project.</p>
      </div>
      <CtaEnergyArtwork />
      <a className="btn btn-solid" href="#contact" onClick={event => {
        event.preventDefault()
        window.history.replaceState(null, '', '#contact')
        document.getElementById('name')?.focus()
      }}>Start a conversation <ArrowRight size={19} /></a>
    </div>
  </section>
}
