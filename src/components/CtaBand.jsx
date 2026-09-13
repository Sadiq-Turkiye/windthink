import { ArrowRight } from './Icons.jsx'

export default function CtaBand() {
  return (
    <section className="cta">

      <div className="container cta-inner">
        <div>
          <p className="eyebrow">LET&rsquo;S BUILD A CLEANER TOMORROW TOGETHER</p>
          <h2>Ready to grow?</h2>
          <p className="cta-sub">Get a free consultation with our engineering team.</p>
        </div>

        <a href="#contact" className="btn btn-solid btn-lg">
          BOOK A CONSULTATION
          <ArrowRight />
        </a>
      </div>
    </section>
  )
}
