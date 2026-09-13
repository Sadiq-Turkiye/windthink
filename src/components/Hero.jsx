export default function Hero() {
  return (
    <section className="container hero contact-hero">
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
            from idea to ready-to-build.
          </p>

        </div>

        <figure className="hero-media photo">
          <img src="/assets/wind-farm.jpg" alt="Wind farm across a mountain landscape" />
          <span className="photo-rings" />
        </figure>
      </div>
    </section>
  )
}
