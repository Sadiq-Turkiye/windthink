import { useState } from 'react'
import { UserRound, Mail as EmailIcon, Building2, PencilLine, BriefcaseBusiness } from 'lucide-react'
import { ArrowRight, Caret, Instagram, LinkedIn, Mail, Phone, Pin } from './Icons.jsx'
import { CONTACT, SOCIALS } from '../data/site.js'
import { COUNTRIES } from '../data/countries.js'
import { ENQUIRY_SERVICES } from '../data/enquiryServices.js'
import CountrySelect from './CountrySelect.jsx'
import AnimatedTurbine from './AnimatedTurbine.jsx'
import { getProject, projectPath } from '../data/projects.js'
import { getServicePage } from '../data/servicePages.js'

// Web3Forms receives the enquiry and emails it to the address its access key was created for.
// The key is public by design; set VITE_WEB3FORMS_KEY in .env before building.
const FORM_ENDPOINT = 'https://api.web3forms.com/submit'
const FORM_ACCESS_KEY = import.meta.env.VITE_WEB3FORMS_KEY || ''

const EMPTY ={ name: '', email: '', company: '', country: '', service: '', message: '', consent: false }

function validate(values) {
  const errors = {}
  if (!values.name.trim()) errors.name = 'Please enter your name.'
  if (!values.email.trim()) errors.email = 'Please enter your email address.'
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(values.email.trim())) errors.email = 'Please enter a valid email address.'
  if (!values.company.trim()) errors.company = 'Please enter your company name.'
  if (!ENQUIRY_SERVICES.includes(values.service)) errors.service = 'Please select a service.'
  if (!values.consent) errors.consent = 'Please agree to the use of your details to respond to your enquiry.'
  return errors
}

export default function ContactSection() {
  const [referenceProject] = useState(() => getProject(new URLSearchParams(window.location.search).get('project')))
  const [requestedService] = useState(() => getServicePage(new URLSearchParams(window.location.search).get('service')))
  const [values, setValues] = useState(() => ({
    ...EMPTY,
    service: requestedService?.enquiryService || referenceProject?.enquiryService || '',
    message: referenceProject ? 'I would like to discuss a project similar to ' + referenceProject.name + '.' : '',
  }))
  const [errors, setErrors] = useState({})
  // idle | sending | sent | failed
  const [status, setStatus] = useState('idle')
  const [sentTo, setSentTo] = useState('')
  const [botcheck, setBotcheck] = useState(false)

  const update = (field) => (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value
    setValues((v) => ({ ...v, [field]: value }))
    setErrors((err) => (err[field] ? { ...err, [field]: undefined } : err))
    if (status !== 'sending') setStatus('idle')
  }

  const onSubmit = async (e) => {
    e.preventDefault()
    if (status === 'sending') return
    const found = validate(values)
    setErrors(found)
    if (Object.keys(found).length > 0) {
      const first = document.getElementById(Object.keys(found)[0])
      if (first) first.focus()
      return
    }
    const subject = referenceProject ? 'Enquiry related to ' + referenceProject.name : values.company.trim() ? `Project enquiry: ${values.company.trim()}` : 'Project enquiry'
    const country = COUNTRIES.find(c => c.code === values.country)?.name || ''
    setStatus('sending')
    try {
      const res = await fetch(FORM_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          access_key: FORM_ACCESS_KEY,
          subject: `${subject} (website form)`,
          from_name: 'WINDTHINK website',
          botcheck,
          'Full name': values.name.trim(),
          email: values.email.trim(),
          Company: values.company.trim(),
          Country: country || 'Not given',
          Services: values.service,
          'Project description': values.message.trim() || 'Not given',
          ...(referenceProject ? { 'Related reference': referenceProject.name } : {}),
        }),
      })
      const result = await res.json().catch(() => ({}))
      if (!res.ok || !result.success) throw new Error(result.message || `HTTP ${res.status}`)
      setSentTo(values.email.trim())
      setValues({ ...EMPTY })
      setStatus('sent')
    } catch (err) {
      console.error('Enquiry could not be sent:', err)
      setStatus('failed')
    }
  }

  const fieldClass = (name) => (errors[name] ? 'field has-error' : 'field')

  return (
    <section className="section contact" id="contact">
      <div className="container">
        <div className="section-head">
          <h2>Start a conversation</h2>
        </div>

        <div className="contact-grid">
          <aside className="info-card">
            <AnimatedTurbine />

            <div className="info-inner">
              <p className="info-label">CONTACT INFORMATION</p>

              <div className="info-row">
                <span className="ico"><Pin /></span>
                <div>
                  <h3>{CONTACT.office}</h3>
                  <p>
                    {CONTACT.address.map((line) => (
                      <span key={line}>{line}<br /></span>
                    ))}
                  </p>
                </div>
              </div>

              <span className="info-divider" />

              <div className="info-row info-row-tight">
                <span className="ico"><Phone /></span>
                <a href={CONTACT.phoneHref}>{CONTACT.phone}</a>
              </div>

              <div className="info-row info-row-tight">
                <span className="ico"><Mail /></span>
                <a href={CONTACT.emailHref}>{CONTACT.email}</a>
              </div>

              <span className="info-divider is-short" />

              <p className="info-label">FOLLOW US</p>
              <div className="socials">
                {SOCIALS.map(({ label, href }) => {
                  const Icon = label === 'LinkedIn' ? LinkedIn : Instagram
                  return href
                    ? <a key={label} href={href} target="_blank" rel="noopener noreferrer" aria-label={`WINDTHINK on ${label}`}><Icon /></a>
                    : <span key={label} className="is-inert" aria-label={label} role="img"><Icon /></span>
                })}
              </div>

            </div>
          </aside>

          <div className="form-card enquiry-form">
            {referenceProject && <p className="enquiry-reference">Related reference: <a href={projectPath(referenceProject)}>{referenceProject.name}</a></p>}
            <form onSubmit={onSubmit} noValidate>
              <div className="field-row">
              <div className={fieldClass('name')}>
                <label htmlFor="name">Full name <span className="required-mark">*</span></label>
                <div className="input-wrap"><UserRound aria-hidden="true" />
                <input id="name" name="name" type="text" placeholder="Name, Surname" autoComplete="name" required aria-invalid={Boolean(errors.name)}
                  value={values.name} onChange={update('name')} />
                </div>
                {errors.name && <small className="err">{errors.name}</small>}
              </div>

              <div className={fieldClass('email')}>
                <label htmlFor="email">Email <span className="required-mark">*</span></label>
                <div className="input-wrap"><EmailIcon aria-hidden="true" />
                <input id="email" name="email" type="email" placeholder="name@company.com" autoComplete="email" required aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? 'email-error' : undefined}
                  value={values.email} onChange={update('email')} />
                </div>
                {errors.email && <small className="err" id="email-error">{errors.email}</small>}
              </div>
              </div>

              <div className="field-row">
                <div className={fieldClass('company')}>
                  <label htmlFor="company">Company <span className="required-mark">*</span></label>
                  <div className="input-wrap"><Building2 aria-hidden="true" />
                  <input id="company" name="company" type="text" placeholder="Company name" autoComplete="organization" required aria-invalid={Boolean(errors.company)} aria-describedby={errors.company ? 'company-error' : undefined}
                    value={values.company} onChange={update('company')} />
                  </div>
                  {errors.company && <small className="err" id="company-error">{errors.company}</small>}
                </div>

                <div className="field">
                  <label htmlFor="country">Country</label>
                  <CountrySelect id="country" name="country" value={values.country} onChange={code => update('country')({ target: { type: 'text', value: code } })} />
                </div>
              </div>

              <div className={fieldClass('service')}>
                <label htmlFor="service">Services <span className="required-mark">*</span></label>
                <div className="select-wrap input-wrap">
                  <BriefcaseBusiness aria-hidden="true" />
                  <select id="service" name="service" required aria-invalid={Boolean(errors.service)} aria-describedby={errors.service ? 'service-error' : undefined} value={values.service} onChange={update('service')}>
                    <option value="">Select a service</option>
                    {ENQUIRY_SERVICES.map(service => <option key={service} value={service}>{service}</option>)}
                  </select>
                  <Caret />
                </div>
                {errors.service && <small className="err" id="service-error">{errors.service}</small>}
              </div>

              <div className="field">
                <label htmlFor="message">Project description</label>
                <div className="input-wrap textarea-wrap"><PencilLine aria-hidden="true" />
                <textarea id="message" name="message" rows="5" placeholder="Describe your project."
                  value={values.message} onChange={update('message')} />
                </div>
              </div>

              <label className={errors.consent ? 'check has-error' : 'check'}>
                <input id="consent" name="consent" type="checkbox" checked={values.consent} onChange={update('consent')} />
                <span className="box" aria-hidden="true" />
                <span>I agree that WINDTHINK may use my details solely to respond to my enquiry. These details will be sent to <a href={CONTACT.emailHref}><strong>{CONTACT.email}</strong></a> through our form provider and will not be used for any other purpose. See our <a href="/privacy-policy">Privacy Policy</a>.</span>
              </label>
              {errors.consent && <small className="err err-block">{errors.consent}</small>}

              {/* Spam trap: hidden from people, filled in by bots; Web3Forms rejects the message when it is ticked. */}
              <input type="checkbox" name="botcheck" className="form-botcheck" tabIndex={-1} autoComplete="off" aria-hidden="true"
                checked={botcheck} onChange={(e) => setBotcheck(e.target.checked)} />

              <div className="form-foot">
                <button type="submit" className="btn btn-solid btn-send" disabled={status === 'sending'} aria-busy={status === 'sending'}>
                  {status === 'sending' ? 'SENDING…' : 'SEND MESSAGE'}
                  <ArrowRight />
                </button>
              </div>

              <div role="status" aria-live="polite">
                {status === 'sent' && (
                  <p className="form-success">
                    Thank you, your message has been sent. We&rsquo;ll reply to {sentTo} as soon as we can.
                  </p>
                )}
                {status === 'failed' && (
                  <p className="form-failure">
                    Sorry, your message could not be sent. Please try again, or email us at <a href={CONTACT.emailHref}>{CONTACT.email}</a>.
                  </p>
                )}
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  )
}
