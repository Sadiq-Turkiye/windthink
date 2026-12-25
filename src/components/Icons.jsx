import { useId } from 'react'
export const Caret = (props) => (
  <svg className="caret" viewBox="0 0 12 8" aria-hidden="true" {...props}>
    <path d="M1 1.5 6 6.5 11 1.5" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

export const ArrowRight = () => (
  <svg className="arrow" viewBox="0 0 20 12" aria-hidden="true">
    <path d="M0 6h17.5M13 1.2 18.2 6 13 10.8" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

export const ArrowUpRight = () => (
  <svg className="arrow-ne" viewBox="0 0 12 12" aria-hidden="true">
    <path d="M2.5 9.5 9.5 2.5M4 2.5h5.5V8" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

export const Pin = () => (
  <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M12 21s7-5.4 7-11a7 7 0 1 0-14 0c0 5.6 7 11 7 11Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
    <circle cx="12" cy="10" r="2.6" stroke="currentColor" strokeWidth="1.5" />
  </svg>
)

export const Phone = () => (
  <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M6.6 3.8h3.1l1.5 3.9-2 1.4a12.4 12.4 0 0 0 5.7 5.7l1.4-2 3.9 1.5v3.1a1.8 1.8 0 0 1-2 1.8A16.6 16.6 0 0 1 4.8 5.8a1.8 1.8 0 0 1 1.8-2Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
  </svg>
)

export const Mail = () => (
  <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <rect x="3.2" y="5.4" width="17.6" height="13.2" rx="1.6" stroke="currentColor" strokeWidth="1.5" />
    <path d="m3.8 6.6 8.2 6 8.2-6" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
  </svg>
)

export const LinkedIn = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9.5h4v11H3v-11Zm7 0h3.8v1.5h.06c.53-.95 1.83-1.95 3.77-1.95 4.03 0 4.77 2.5 4.77 5.75v5.7h-4v-5.05c0-1.2-.02-2.75-1.75-2.75-1.76 0-2.03 1.31-2.03 2.66v5.14h-4v-11Z" />
  </svg>
)

export const Instagram = () => (
  <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <rect x="3.4" y="3.4" width="17.2" height="17.2" rx="5" stroke="currentColor" strokeWidth="1.8" />
    <circle cx="12" cy="12" r="4.1" stroke="currentColor" strokeWidth="1.8" />
    <circle cx="17.1" cy="6.9" r="1.25" fill="currentColor" />
  </svg>
)

// WhatsApp brand path from Simple Icons (CC0).
export const WhatsApp = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
  </svg>
)

export const Logo = ({ light = false }) => {
  const clip = `logo-clip-${useId().replace(/[^a-zA-Z0-9]/g, '')}`
  return (
  <span className={light ? 'logo-mark is-light' : 'logo-mark'} role="img" aria-label="WINDTHINK">
    {/* Traced from the official WINDTHINK artwork (1280 × 170): stroke positions, stroke weight and the
        D/T overlap were measured from the supplied logo file, so proportions match the original. */}
    <svg viewBox="0 0 1280 170" fill="none" strokeWidth="10.4" strokeLinejoin="miter" aria-hidden="true">
      {/* Trim pointed joins and diagonal ends flat to the cap and base lines, as in the artwork. */}
      <clipPath id={clip}><rect x="-10" y="1" width="1300" height="169" /></clipPath>
      <g clipPath={`url(#${clip})`}>
      <g className="logo-a" stroke="currentColor">
        <path d="M2 -10 62.3 173 123.5 -3 185.5 173 245.4 -10" />
        <path d="M263.8 -10V180" />
        <path d="M303 180V-0.6L443 170.6V-10" />
        <path d="M482 6H574.6A50.4 79 0 0 1 574.6 164.5H482Z" />
      </g>
      <g className="logo-b" stroke="currentColor">
        <path d="M561 6H708M635 6V180" />
        <path d="M725 -10V180M867 -10V180M725 80H867" />
        <path d="M906.5 -10V180" />
        <path d="M946 180V0.3L1087.5 168.5V-10" />
        <path d="M1126.5 -10V180M1275.7 -10 1126.5 107.8M1175.6 69 1282.6 180" />
      </g>
      </g>
    </svg>
  </span>
  )
}
