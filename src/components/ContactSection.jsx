import { useState } from 'react'
import { UserRound, Mail as EmailIcon, Building2, Globe2, PencilLine, BriefcaseBusiness } from 'lucide-react'
import { ArrowRight, Caret, Instagram, LinkedIn, Mail, Phone, Pin } from './Icons.jsx'
import { CONTACT, SOCIALS } from '../data/site.js'
import { COUNTRIES } from '../data/countries.js'
import { ENQUIRY_SERVICES } from '../data/enquiryServices.js'
import AnimatedTurbine from './AnimatedTurbine.jsx'
import { getProject, projectPath } from '../data/projects.js'
import { getServicePage } from '../data/servicePages.js'

const EMPTY = { name: '', email: '', company: '', country: '', service: '', message: '', consent: false }

function validate(values) {
  const errors = {}
  if (!values.name.trim()) errors.name = 'Please enter your name.'
  if (!values.email.trim()) errors.email = 'Please enter your email address.'
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(values.email.trim())) errors.email = 'Please enter a valid email address.'
  if (!values.message.trim()) errors.message = 'Please tell us briefly about your project.'
  else if (values.message.trim().length < 10) errors.message = 'Please add a little more detail.'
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
  const [sent, setSent] = useState(false)

  const update = (field) => (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value
    setValues((v) => ({ ...v, [field]: value }))
    setErrors((err) => (err[field] ? { ...err, [field]: undefined } : err))
    setSent(false)
  }

  const onSubmit = (e) => {
    e.preventDefault()
    const found = validate(values)
    setErrors(found)
    if (Object.keys(found).length > 0) {
      const first = document.getElementById(Object.keys(found)[0])
      if (first) first.focus()
      return
    }
    const subject = referenceProject ? 'Enquiry related to ' + referenceProject.name : values.company.trim() ? `Project enquiry: ${values.company.trim()}` : 'Project enquiry'
    const country = COUNTRIES.find(c => c.code === values.country)?.name || ''
    const body = `Full name: ${values.name}\nEmail: ${values.email}\nCompany: ${values.company}\nCountry: ${country}\nServices: ${values.service}\n\nProject description:\n${values.message}`
    window.location.href = `${CONTACT.emailHref}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
    setSent(true)
  }

  const fieldClass = (name) => (errors[name] ? 'field has-error' : 'field')

  return (
    <section className="section contact" id="contact">
      <div className="container">
        <div className="section-head">
          <h2>Start a conversation</h2>
          <p className="kicker">
            SAME EXPERTISE. A BRIGHTER TOMORROW.
            <span className="dash" />
          </p>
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

              <p className="info-foot">
                PEOPLE
                <br />
                TECHNOLOGY
                <br />
                A CLEANER TOMORROW
              </p>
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
                <div className="field">
                  <label htmlFor="company">Company</label>
                  <div className="input-wrap"><Building2 aria-hidden="true" />
                  <input id="company" name="company" type="text" placeholder="Company name" autoComplete="organization"
                    value={values.company} onChange={update('company')} />
                  </div>
                </div>

                <div className="field">
                  <label htmlFor="country">Country</label>
                  <div className="select-wrap input-wrap"><Globe2 className="field-icon" aria-hidden="true" />
                    <select id="country" name="country" autoComplete="country" value={values.country} onChange={update('country')}>
                      <option value="">Select your country</option>
                      {COUNTRIES.map((country) => (
                        <option key={country.code} value={country.code}>{country.name}</option>
                      ))}
                    </select>
                    <Caret />
                  </div>
                </div>
              </div>

              <div className="field">
                <label htmlFor="service">Services</label>
                <div className="select-wrap input-wrap">
                  <BriefcaseBusiness aria-hidden="true" />
                  <select id="service" name="service" value={values.service} onChange={update('service')}>
                    <option value="">Select a service</option>
                    {ENQUIRY_SERVICES.map(service => <option key={service} value={service}>{service}</option>)}
                  </select>
                  <Caret />
                </div>
              </div>

              <div className={fieldClass('message')}>
                <label htmlFor="message">Project description <span className="required-mark">*</span></label>
                <div className="input-wrap textarea-wrap"><PencilLine aria-hidden="true" />
                <textarea id="message" name="message" rows="5" placeholder="Describe your project." required aria-invalid={Boolean(errors.message)}
                  value={values.message} onChange={update('message')} />
                </div>
                {errors.message && <small className="err">{errors.message}</small>}
              </div>

              <label className={errors.consent ? 'check has-error' : 'check'}>
                <input id="consent" name="consent" type="checkbox" checked={values.consent} onChange={update('consent')} />
                <span className="box" aria-hidden="true" />
                <span>I agree that WINDTHINK may use my details solely to respond to my enquiry. These details will be emailed to <a href={CONTACT.emailHref}><strong>{CONTACT.email}</strong></a> and will not be used for any other purpose.</span>
              </label>
              {errors.consent && <small className="err err-block">{errors.consent}</small>}

              <div className="form-foot">
                <button type="submit" className="btn btn-solid btn-send" aria-describedby="send-note">
                  SEND MESSAGE
                  <ArrowRight />
                </button>
                <p className="form-note" id="send-note">Opens a pre-filled draft in your email app.</p>
              </div>

              {sent && (
                <p className="form-success" role="status">
                  We&rsquo;ve opened a pre-filled draft in your email app &mdash; send it from there and we&rsquo;ll come back to you. Nothing is sent from this page, and your answers stay here if you need them.
                </p>
              )}
            </form>
          </div>
        </div>
      </div>
    </section>
  )
}
