import { useRef, useState, type FocusEvent, type FormEvent } from 'react'
import { ArrowRight, Check, Mail } from 'lucide-react'
import { api, ApiError, API_BASE_URL } from '../../services/api'
import { OFFICIAL_CHANNELS } from '../../config/site'
import { OfficialSocialLinks, SocialMark } from '../../components/social/SocialMark'
import { MarketingPageHero, Page } from '../../components/ui/PageElements'
import { serviceList } from './ServicesPage'
import { toSafePrimitiveList, toSafeString } from '../../shared/utils/value'
import enUS from '../../locales'

type ContactField = 'name' | 'email' | 'phone' | 'project_type' | 'timeline'
type ContactFieldErrors = Partial<Record<ContactField, string>>

function validateContactForm(form: HTMLFormElement): ContactFieldErrors {
  const formData = new FormData(form)
  const name = toSafeString(formData.get('name')).replace(/\s+/g, ' ').trim()
  const email = toSafeString(formData.get('email')).trim()
  const phone = toSafeString(formData.get('phone')).trim()
  const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)
  const validPhone = /^\d{10}$/.test(phone)
  const errors: ContactFieldErrors = {}

  if (name.length < 2) errors.name = enUS.contact.nameMin
  else if (name.length > 100) errors.name = enUS.contact.nameMax
  if (!email) errors.email = enUS.contact.emailRequired
  else if (!validEmail) errors.email = enUS.contact.invalidEmail
  if (!phone) errors.phone = enUS.contact.phoneRequired
  else if (!validPhone) errors.phone = enUS.contact.invalidPhone
  if (!toSafeString(formData.get('project_type')).trim()) errors.project_type = enUS.contact.chooseProjectType
  if (!toSafeString(formData.get('timeline')).trim()) errors.timeline = enUS.contact.chooseTimeline
  return errors
}

function FormLabel({ htmlFor, children, required = false }: { htmlFor: string; children: string; required?: boolean }) {
  return (
    <label htmlFor={htmlFor} className="mb-1.5 block text-xs font-bold">
      {children}
      {required
        ? <><span className="required-marker" aria-hidden="true"> *</span><span className="sr-only"> {enUS.contact.requiredLabel}</span></>
        : <span className="field-optional"> {enUS.contact.optionalLabel}</span>}
    </label>
  )
}

export function Contact() {
  const [sent, setSent] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [canSubmit, setCanSubmit] = useState(false)
  const [formErr, setFormErr] = useState<string | null>(null)
  const [showContactFallback, setShowContactFallback] = useState(false)
  const [description, setDescription] = useState('')
  const [referenceCode, setReferenceCode] = useState<string | null>(null)
  const idempotency = useRef<{ key: string; payload: string } | null>(null)
  const submitInFlight = useRef(false)
  const [fieldErrors, setFieldErrors] = useState<ContactFieldErrors>({})
  const [scopeError, setScopeError] = useState<string | null>(null)
  const [scopePreview, setScopePreview] = useState<{
    estimated_timeline: string
    recommended_stack: string[]
    whatsapp_only: string
  } | null>(null)

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (submitInFlight.current) return
    const form = e.currentTarget
    const validationErrors = validateContactForm(form)
    setFieldErrors(validationErrors)
    if (Object.keys(validationErrors).length > 0) {
      setCanSubmit(false)
      const firstInvalidField = Object.keys(validationErrors)[0]
      form.querySelector<HTMLElement>(`[name="${firstInvalidField}"]`)?.focus()
      return
    }
    setFormErr(null)
    setShowContactFallback(false)
    setScopeError(null)
    setScopePreview(null)
    submitInFlight.current = true
    setSubmitting(true)
    const fd = new FormData(e.currentTarget)
    const name = toSafeString(fd.get('name')).replace(/\s+/g, ' ').trim()
    const email = toSafeString(fd.get('email')).trim().toLowerCase()
    const phone = toSafeString(fd.get('phone')).trim()
    const project_type = toSafeString(fd.get('project_type')).trim()
    const timeline = toSafeString(fd.get('timeline')).trim()
    const cleanDescription = toSafeString(description).trim()
    const payload = { name, email: email || undefined, phone, project_type, timeline, description: cleanDescription }
    const serializedPayload = JSON.stringify(payload)
    if (!idempotency.current || idempotency.current.payload !== serializedPayload) {
      const key = typeof crypto !== 'undefined' && 'randomUUID' in crypto
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random().toString(36).slice(2)}`
      idempotency.current = { key, payload: serializedPayload }
    }
    try {
      const result = await api.createInquiry(payload, idempotency.current.key)
      if (typeof result.reference_code !== 'string' || !/^ASVA-[A-Z0-9]{4}$/.test(result.reference_code)) {
        throw new Error('The inquiry was received, but its reference code was missing or invalid. Contact AsvaTech before retrying.')
      }
      setReferenceCode(result.reference_code)
      try {
        const sc = await api.scopeProposal({ service_category: project_type, brief: cleanDescription })
        setScopePreview({
          estimated_timeline: toSafeString(sc.estimated_timeline),
          recommended_stack: toSafePrimitiveList(sc.recommended_stack),
          whatsapp_only: toSafeString(sc.whatsapp_only),
        })
      } catch (err) {
        setScopeError(err instanceof TypeError || (err instanceof ApiError && err.status >= 500)
          ? enUS.contact.scopeUnavailable
          : err instanceof Error ? err.message : enUS.contact.scopeUnavailable)
      }
      setSent(true)
      idempotency.current = null
      form.reset()
      setDescription('')
      setCanSubmit(false)
    } catch (err) {
      const message = err instanceof Error ? err.message : ''
      const networkUnavailable = !API_BASE_URL
        || (err instanceof ApiError && (err.status === 0 || err.status >= 500))
      const safeMessage = /failed to fetch/i.test(message)
        ? enUS.contact.submitFailed
        : message || enUS.contact.submitFailed
      setShowContactFallback(networkUnavailable)
      setFormErr(networkUnavailable
        ? enUS.contact.serviceUnavailable
        : safeMessage)
    } finally {
      submitInFlight.current = false
      setSubmitting(false)
    }
  }

  const validateOnBlur = (event: FocusEvent<HTMLFormElement>) => {
    const field = event.target.name as ContactField
    if (!['name', 'email', 'phone', 'project_type', 'timeline'].includes(field)) return
    const errors = validateContactForm(event.currentTarget)
    if (field === 'email' || field === 'phone') {
      setFieldErrors((current) => ({ ...current, email: errors.email, phone: errors.phone }))
    } else {
      setFieldErrors((current) => ({ ...current, [field]: errors[field] }))
    }
  }

  const updateSubmitAvailability = (event: FormEvent<HTMLFormElement>) => {
    setCanSubmit(Object.keys(validateContactForm(event.currentTarget)).length === 0)
  }

  const clearFieldError = (field: ContactField) => {
    setFieldErrors((current) => field === 'email' || field === 'phone'
      ? { ...current, email: undefined, phone: undefined }
      : current[field] ? { ...current, [field]: undefined } : current)
  }

  return (
    <Page className="page-contact">
      <MarketingPageHero
        eyebrow={enUS.contact.eyebrow}
        titleLead={enUS.contact.titleLead}
        titleHighlight={enUS.contact.titleHighlight}
        copy={enUS.contact.description}
        pointsLabel={enUS.contact.heroPointsLabel}
        points={enUS.contact.heroPoints}
        actions={(
          <>
            <a href="#proposal-form" className="home-action home-action-primary">
              {enUS.contact.startInquiry}<ArrowRight size={17} className="cta-arrow" />
            </a>
            <a href="#direct-contact" className="home-action home-action-secondary">
              {enUS.contact.contactDirectly}
            </a>
          </>
        )}
        panelLabel={enUS.contact.heroPanelLabel}
        panelMeta={enUS.contact.heroPanelMeta}
      >
        <ol className="contact-hero-steps">
          {enUS.contact.heroSteps.map((step) => (
            <li className="contact-hero-step" key={step.number}>
              <span className="contact-hero-step-number">{step.number}</span>
              <div>
                <h2 className="contact-hero-step-title">{step.title}</h2>
                <p className="contact-hero-step-copy">{step.copy}</p>
              </div>
            </li>
          ))}
        </ol>
      </MarketingPageHero>
      <section id="proposal-form" className="asva-section-reveal mx-auto max-w-7xl px-5 py-12 sm:px-6 sm:py-16">
        <div className="grid items-start gap-8 lg:grid-cols-[1.15fr_0.85fr]">
          <div className="card p-5 sm:p-6 md:p-8">
            {sent ? (
              <div className="asva-pop-in grid min-h-[380px] place-items-center text-center">
                <div>
                  <div className="asva-success-badge mx-auto grid h-14 w-14 place-items-center rounded-full bg-pink-100 text-[#be185d]">
                    <Check size={28} />
                  </div>
                  <h2 className="mt-4 text-2xl font-black">{enUS.contact.received}</h2>
                  <p className="mt-2 text-sm text-slate-600">
                    {enUS.contact.receivedDescription}
                  </p>
                  <p role="status" aria-label={enUS.contact.inquiryReference.replace("{reference}", referenceCode ?? "")} className="inquiry-reference mt-3 inline-flex rounded-lg border border-blue-100 bg-blue-50 px-4 py-2 font-mono text-lg font-black tracking-wider text-blue-800">{referenceCode}</p>
                  {scopePreview && (
                    <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4 text-left text-xs text-slate-700">
                      {scopePreview.estimated_timeline && <p><b>{enUS.contact.estimatedTimeline}</b> {scopePreview.estimated_timeline}</p>}
                      {scopePreview.recommended_stack.length > 0 && <p className="mt-1"><b>{enUS.contact.recommendedStack}</b> {scopePreview.recommended_stack.join(', ')}</p>}
                      {scopePreview.whatsapp_only && <p className="mt-1"><b>{enUS.company.whatsappPrefix}</b> {scopePreview.whatsapp_only}</p>}
                    </div>
                  )}
                  {scopeError && <p role="status" className="asva-pop-in mt-4 text-xs text-slate-600">{scopeError}</p>}
                  <button
                    type="button"
                    onClick={() => {
                      setSent(false)
                      setReferenceCode(null)
                      setScopePreview(null)
                      setScopeError(null)
                    }}
                    className="btn-outline mt-6"
                  >
                    {enUS.contact.submitAnother}
                  </button>
                </div>
              </div>
            ) : (
              <form noValidate onSubmit={submit} onBlur={validateOnBlur} onInput={updateSubmitAvailability} className="space-y-5" aria-busy={submitting} aria-labelledby="proposal-form-title">
                <div className="contact-form-heading">
                  <p className="section-label">{enUS.contact.formEyebrow}</p>
                  <h2 id="proposal-form-title">{enUS.contact.formTitle}</h2>
                  <p>{enUS.contact.requiredNote}</p>
                </div>
                <fieldset className="contact-form-group">
                  <legend>{enUS.contact.contactDetails}</legend>
                  <div className="contact-form-field contact-form-field-full">
                    <FormLabel htmlFor="proposal-name" required>{enUS.contact.fullName}</FormLabel>
                    <input id="proposal-name" required maxLength={100} className={`input ${fieldErrors.name ? 'input-invalid' : ''}`} name="name" placeholder={enUS.contact.fullName} aria-invalid={Boolean(fieldErrors.name)} aria-describedby={fieldErrors.name ? 'proposal-name-error' : undefined} onChange={() => clearFieldError('name')} />
                    {fieldErrors.name && <p id="proposal-name-error" className="field-error" role="alert">{fieldErrors.name}</p>}
                  </div>
                  <div>
                    <FormLabel htmlFor="proposal-email" required>{enUS.contact.workEmail}</FormLabel>
                    <input id="proposal-email" type="email" required maxLength={254} className={`input ${fieldErrors.email ? 'input-invalid' : ''}`} name="email" placeholder={enUS.contact.emailPlaceholder} aria-invalid={Boolean(fieldErrors.email)} aria-describedby={fieldErrors.email ? 'proposal-email-error' : undefined} onChange={() => clearFieldError('email')} />
                    {fieldErrors.email && <p id="proposal-email-error" className="field-error" role="alert">{fieldErrors.email}</p>}
                  </div>
                  <div>
                    <FormLabel htmlFor="proposal-phone" required>{enUS.contact.whatsappNumber}</FormLabel>
                    <input
                      id="proposal-phone"
                      type="tel"
                      required
                      minLength={10}
                      maxLength={10}
                      pattern="[0-9]{10}"
                      inputMode="numeric"
                      autoComplete="tel-national"
                      className={`input ${fieldErrors.phone ? 'input-invalid' : ''}`}
                      name="phone"
                      placeholder={enUS.contact.phonePlaceholder}
                      aria-invalid={Boolean(fieldErrors.phone)}
                      aria-describedby={fieldErrors.phone ? 'proposal-phone-error' : undefined}
                      onInput={(event) => {
                        const input = event.currentTarget
                        const cursor = input.value.slice(0, input.selectionStart ?? input.value.length).replace(/\D/g, '').length
                        const digitsOnly = input.value.replace(/\D/g, '').slice(0, 10)
                        if (input.value !== digitsOnly) {
                          input.value = digitsOnly
                          input.setSelectionRange(Math.min(cursor, digitsOnly.length), Math.min(cursor, digitsOnly.length))
                        }
                        clearFieldError('phone')
                      }}
                    />
                    {fieldErrors.phone && <p id="proposal-phone-error" className="field-error" role="alert">{fieldErrors.phone}</p>}
                  </div>
                </fieldset>
                <fieldset className="contact-form-group">
                  <legend>{enUS.contact.projectDetails}</legend>
                  <div>
                    <FormLabel htmlFor="proposal-service" required>{enUS.contact.projectType}</FormLabel>
                    <select id="proposal-service" name="project_type" required className={`input ${fieldErrors.project_type ? 'input-invalid' : ''}`} aria-invalid={Boolean(fieldErrors.project_type)} aria-describedby={fieldErrors.project_type ? 'proposal-service-error' : undefined} defaultValue="" onChange={() => clearFieldError('project_type')}>
                      <option value="" disabled>{enUS.contact.projectType}</option>
                      {serviceList.map((s) => (
                        <option key={s.title}>{s.title}</option>
                      ))}
                    </select>
                    {fieldErrors.project_type && <p id="proposal-service-error" className="field-error" role="alert">{fieldErrors.project_type}</p>}
                  </div>
                  <div>
                    <FormLabel htmlFor="proposal-timeline" required>{enUS.contact.preferredTimeline}</FormLabel>
                    <select id="proposal-timeline" name="timeline" required className={`input ${fieldErrors.timeline ? 'input-invalid' : ''}`} aria-invalid={Boolean(fieldErrors.timeline)} aria-describedby={fieldErrors.timeline ? 'proposal-timeline-error' : undefined} defaultValue="" onChange={() => clearFieldError('timeline')}>
                      <option value="" disabled>{enUS.contact.selectTimeline}</option>
                      {enUS.contact.timelineOptions.map((option) => <option key={option}>{option}</option>)}
                    </select>
                    {fieldErrors.timeline && <p id="proposal-timeline-error" className="field-error" role="alert">{fieldErrors.timeline}</p>}
                  </div>
                  <div className="contact-form-field contact-form-field-full">
                    <FormLabel htmlFor="proposal-brief">{enUS.contact.projectDescription}</FormLabel>
                    <textarea
                      id="proposal-brief"
                      className="input min-h-28"
                      name="description"
                      maxLength={3000}
                      placeholder={enUS.contact.projectDescriptionPlaceholder}
                      value={toSafeString(description)}
                      onChange={(event) => setDescription(event.target.value)}
                    />
                  </div>
                </fieldset>
                {formErr && (
                  <div role="alert" className="asva-pop-in rounded-lg border border-red-200 bg-red-50 p-3 text-xs font-bold text-red-700">
                    <p>{formErr}</p>
                    {showContactFallback && (
                      <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
                        <a className="underline" href={OFFICIAL_CHANNELS.whatsapp} target="_blank" rel="noreferrer">{enUS.contact.whatsapp}{enUS.company.whatsapp}</a>
                        <a className="underline" href={OFFICIAL_CHANNELS.email}>{enUS.contact.contactEmail}{enUS.company.email}</a>
                      </p>
                    )}
                  </div>
                )}
                {submitting && (
                  <p role="status" className="text-center text-sm font-semibold text-blue-700" aria-live="polite">
                    {enUS.contact.connecting}
                  </p>
                )}
                <button disabled={submitting || !canSubmit} className="btn-primary w-full" type="submit">
                  {submitting ? enUS.contact.connectingShort : <>{enUS.contact.submitProposal} <ArrowRight className="action-arrow" size={16} /></>}
                </button>
              </form>
            )}
          </div>

          <aside className="space-y-5" id="direct-contact">
            <div className="card p-6">
              <p className="section-label">{enUS.contact.directContactEyebrow}</p>
              <h2 className="mt-2 text-xl font-black text-slate-900">{enUS.contact.directContact}</h2>
              <p className="mt-2 text-sm leading-6 text-slate-600">{enUS.contact.directContactDescription}</p>
              <a
                href={OFFICIAL_CHANNELS.whatsapp}
                target="_blank"
                rel="noreferrer"
                className="home-action home-action-primary mt-5 w-full"
              >
                <SocialMark channel="whatsapp" /> {enUS.company.whatsappPrefix}{enUS.company.whatsapp}
              </a>
              <a
                href={OFFICIAL_CHANNELS.email}
                className="home-action home-action-secondary mt-3 w-full"
              >
                <Mail size={17} /> <span>{enUS.contact.email} {enUS.company.email}</span>
              </a>
              <OfficialSocialLinks className="mt-4" />
            </div>
          </aside>
        </div>
      </section>
    </Page>
  )
}
