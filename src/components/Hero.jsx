import HeroActions from './HeroActions.jsx'

export default function Hero() {
  return (
    <section className="container hero contact-hero hero-aligned">
      <div className="hero-grid">
        <div className="hero-copy">
          <h1>
            Let&rsquo;s engineer
            <br />
            what&rsquo;s next.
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
              document.getElementById('name')?.focus()
            } }}
            secondary={{ label: 'Find our office', href: '#office' }}
          />
        </div>

        <figure className="hero-media photo">
          <img src="/assets/wind-farm.jpg" alt="Wind farm across a mountain landscape" />
          <span className="photo-rings" />
        </figure>
      </div>
    </section>
  )
}
