import { ArrowRight } from 'lucide-react'
import '../styles/hero-actions.css'

export default function HeroActions({ primary, secondary, className = '' }) {
  return <div className={`page-hero-actions ${className}`.trim()}>
    {[primary, secondary].filter(Boolean).map((action, index) => <a
      key={action.label}
      className={`btn hero-action ${index === 0 ? 'btn-solid' : 'btn-ghost'}`}
      href={action.href}
      onClick={action.onClick}
    >
      <span>{action.label}</span><ArrowRight size={19} aria-hidden="true" />
    </a>)}
  </div>
}
