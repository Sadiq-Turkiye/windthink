import { useId } from 'react'
import { ArrowRight } from 'lucide-react'
import CtaEnergyArtwork from './CtaEnergyArtwork.jsx'

export default function CtaBand({ eyebrow, title, description, actionLabel = 'Discuss your project', href = '/contact#contact', onClick, className = '', actionClassName = '', headingId, ...sectionProps }) {
  const id = useId()
  const titleId = headingId || `cta-heading-${id.replace(/:/g, '')}`
  return (
    <section {...sectionProps} className={`cta animated-cta ${className}`.trim()} aria-labelledby={titleId}>
      <div className="container cta-inner">
        <div className="cta-copy">
          {eyebrow && <p className="eyebrow">{eyebrow}</p>}
          <h2 id={titleId}>{title}</h2>
          {description && <p>{description}</p>}
        </div>
        <CtaEnergyArtwork />
        <a href={href} onClick={onClick} className={`btn btn-solid ${actionClassName}`.trim()}>
          {actionLabel}<ArrowRight size={19} aria-hidden="true" />
        </a>
      </div>
    </section>
  )
}
