import { useRef, useState, type FocusEvent, type FormEvent } from 'react'
import { ArrowRight, Check, Mail } from 'lucide-react'
import { api, ApiError, API_BASE_URL } from '../../services/api'
import { COMPANY_EMAIL, OFFICIAL_CHANNELS, WHATSAPP_ONLY } from '../../config/site'
import { OfficialSocialLinks, SocialMark } from '../../components/social/SocialMark'
import { Page, PageHero } from '../../components/ui/PageElements'
import { serviceList } from './ServicesPage'
import { toSafePrimitiveList, toSafeString } from '../../shared/utils/value'

type ContactField = 'name' | 'email' | 'phone' | 'project_type' | 'timeline'
type ContactFieldErrors = Partial<Record<ContactField, string>>

function validateContactForm(form: HTMLFormElement): ContactFieldErrors {
  const formData = new FormData(form)
  const name = toSafeString(formData.get('name')).replace(/\s+/g, ' ').trim()
  const email = toSafeString(formData.get('email')).trim()
  const phone = toSafeString(formData.get('phone')).trim()
  const phoneDigits = phone.replace(/\D/g, '')
  const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)
  const validPhone = /^[+\d\s().-]+$/.test(phone)
    && phoneDigits.length >= 7
    && phoneDigits.length <= 15
  const errors: ContactFieldErrors = {}

  if (name.length < 2) errors.name = 'Enter your full name using at least 2 characters.'
  else if (name.length > 100) errors.name = 'Full name must be 100 characters or fewer.'
  if (email && !validEmail) errors.email = 'Enter a valid email address, or remove it and use WhatsApp instead.'
  else if (!validEmail && !validPhone) errors.email = 'Enter a valid email address or provide a WhatsApp number.'
  if (phone && !validPhone) errors.phone = 'Enter a valid number using 7 to 15 digits.'
  else if (!validPhone && !validEmail) errors.phone = 'Provide a WhatsApp number if you are not using email.'
  if (!toSafeString(formData.get('project_type')).trim()) errors.project_type = 'Choose a project type.'
  if (!toSafeString(formData.get('timeline')).trim()) errors.timeline = 'Choose a preferred timeline.'
  return errors
}

export function Contact() {
  const [sent, setSent] = useState(false)
  const [submitting, setSubmitting] = useState(false)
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
    const phoneInput = toSafeString(fd.get('phone')).trim()
    const phoneDigits = phoneInput.replace(/\D/g, '')
    const phone = phoneInput.startsWith('+')
      ? `+${phoneDigits}`
      : phoneInput.startsWith('00')
        ? `+${phoneDigits.slice(2)}`
        : phoneDigits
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
          ? 'Scope suggestions are unavailable right now.'
          : err instanceof Error ? err.message : 'Scope suggestions are unavailable right now.')
      }
      setSent(true)
      idempotency.current = null
      form.reset()
      setDescription('')
    } catch (err) {
      const message = err instanceof Error ? err.message : ''
      const networkUnavailable = !API_BASE_URL
        || (err instanceof ApiError && (err.status === 0 || err.status >= 500))
      const safeMessage = /failed to fetch/i.test(message)
        ? 'We could not submit your inquiry. Please try again.'
        : message || 'We could not submit your inquiry. Please try again.'
      setShowContactFallback(networkUnavailable)
      setFormErr(networkUnavailable
        ? 'The service is waking up or temporarily unavailable. We retried automatically—please try again in a moment. If it continues, contact us directly:'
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

  const clearFieldError = (field: ContactField) => {
    setFieldErrors((current) => field === 'email' || field === 'phone'
      ? { ...current, email: undefined, phone: undefined }
      : current[field] ? { ...current, [field]: undefined } : current)
  }

  return (
    <Page className="page-contact">
      <PageHero
        eyebrow="Get a Quote"
        title="Client Project Inquiry"
        copy="Tell us about your project, priorities, and preferred timing. We will review your inquiry and follow up."
      />
      <section className="asva-section-reveal mx-auto max-w-7xl px-5 py-14">
        <div className="grid gap-8 lg:grid-cols-[1.15fr_0.85fr]">
          <div className="card p-6 md:p-8">
            {sent ? (
              <div className="asva-pop-in grid min-h-[380px] place-items-center text-center">
                <div>
                  <div className="asva-success-badge mx-auto grid h-14 w-14 place-items-center rounded-full bg-pink-100 text-[#be185d]">
                    <Check size={28} />
                  </div>
                  <h2 className="mt-4 text-2xl font-black">Inquiry received</h2>
                  <p className="mt-2 text-sm text-slate-600">
                    Thank you. Keep this inquiry reference ID for follow-up:
                  </p>
                  <p role="status" aria-label={`Inquiry reference ${referenceCode}`} className="inquiry-reference mt-3 inline-flex rounded-lg border border-blue-100 bg-blue-50 px-4 py-2 font-mono text-lg font-black tracking-wider text-blue-800">{referenceCode}</p>
                  <p className="mt-4 text-sm text-slate-600">We will follow up using the contact details you provided. You can also contact us with your reference:</p>
                  <div className="mt-3 flex flex-wrap justify-center gap-2"><a className="btn-outline" href={`mailto:${COMPANY_EMAIL}?subject=${encodeURIComponent(`Inquiry ${referenceCode}`)}&body=${encodeURIComponent(`Hello AsvaTech, I am following up on inquiry ${referenceCode}.`)}`}><Mail size={16} /> Email follow-up</a><a className="btn-outline" href={`${OFFICIAL_CHANNELS.whatsapp}?text=${encodeURIComponent(`Hello AsvaTech, I am following up on inquiry ${referenceCode}.`)}`} target="_blank" rel="noreferrer">WhatsApp follow-up</a></div>
                  {scopePreview && (
                    <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4 text-left text-xs text-slate-700">
                      {scopePreview.estimated_timeline && <p><b>Estimated Timeline:</b> {scopePreview.estimated_timeline}</p>}
                      {scopePreview.recommended_stack.length > 0 && <p className="mt-1"><b>Recommended Stack:</b> {scopePreview.recommended_stack.join(', ')}</p>}
                      {scopePreview.whatsapp_only && <p className="mt-1"><b>WhatsApp only:</b> {scopePreview.whatsapp_only}</p>}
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
                    Submit another quote
                  </button>
                </div>
              </div>
            ) : (
              <form noValidate onSubmit={submit} onBlur={validateOnBlur} className="space-y-4" aria-busy={submitting}>
                <fieldset className="space-y-4 rounded-xl border border-blue-100 bg-blue-50/40 p-4">
                  <legend className="px-2 text-sm font-black text-slate-900">Contact Details</legend>
                  <div>
                    <label htmlFor="proposal-name" className="mb-1.5 block text-xs font-bold text-slate-700">Full Name</label>
                    <input id="proposal-name" required maxLength={120} className={`input ${fieldErrors.name ? 'input-invalid' : ''}`} name="name" placeholder="Full Name" aria-invalid={Boolean(fieldErrors.name)} aria-describedby={fieldErrors.name ? 'proposal-name-error' : undefined} onChange={() => clearFieldError('name')} />
                    {fieldErrors.name && <p id="proposal-name-error" className="field-error" role="alert">{fieldErrors.name}</p>}
                  </div>
                  <div>
                    <label htmlFor="proposal-email" className="mb-1.5 block text-xs font-bold text-slate-700">Work Email</label>
                    <input id="proposal-email" type="email" maxLength={254} className={`input ${fieldErrors.email ? 'input-invalid' : ''}`} name="email" placeholder="Work Email (or provide WhatsApp below)" aria-invalid={Boolean(fieldErrors.email)} aria-describedby={fieldErrors.email ? 'proposal-email-error' : undefined} onChange={() => clearFieldError('email')} />
                    {fieldErrors.email && <p id="proposal-email-error" className="field-error" role="alert">{fieldErrors.email}</p>}
                  </div>
                  <div>
                    <label htmlFor="proposal-phone" className="mb-1.5 block text-xs font-bold text-slate-700">WhatsApp number</label>
                    <input id="proposal-phone" type="tel" maxLength={24} className={`input ${fieldErrors.phone ? 'input-invalid' : ''}`} name="phone" placeholder="WhatsApp number (or provide email above)" aria-invalid={Boolean(fieldErrors.phone)} aria-describedby={fieldErrors.phone ? 'proposal-phone-error' : undefined} onChange={() => clearFieldError('phone')} />
                    {fieldErrors.phone && <p id="proposal-phone-error" className="field-error" role="alert">{fieldErrors.phone}</p>}
                  </div>
                </fieldset>
                <fieldset className="space-y-4 rounded-xl border border-pink-100 bg-pink-50/30 p-4">
                  <legend className="px-2 text-sm font-black text-slate-900">Project Details &amp; Timeline</legend>
                  <div>
                    <label htmlFor="proposal-service" className="mb-1.5 block text-xs font-bold text-slate-700">Project Type</label>
                    <select id="proposal-service" name="project_type" required className={`input ${fieldErrors.project_type ? 'input-invalid' : ''}`} aria-invalid={Boolean(fieldErrors.project_type)} aria-describedby={fieldErrors.project_type ? 'proposal-service-error' : undefined} defaultValue="" onChange={() => clearFieldError('project_type')}>
                      <option value="" disabled>Project Type</option>
                      {serviceList.map((s) => (
                        <option key={s.title}>{s.title}</option>
                      ))}
                    </select>
                    {fieldErrors.project_type && <p id="proposal-service-error" className="field-error" role="alert">{fieldErrors.project_type}</p>}
                  </div>
                  <div>
                    <label htmlFor="proposal-timeline" className="mb-1.5 block text-xs font-bold text-slate-700">Preferred Timeline</label>
                    <select id="proposal-timeline" name="timeline" required className={`input ${fieldErrors.timeline ? 'input-invalid' : ''}`} aria-invalid={Boolean(fieldErrors.timeline)} aria-describedby={fieldErrors.timeline ? 'proposal-timeline-error' : undefined} defaultValue="" onChange={() => clearFieldError('timeline')}>
                      <option value="" disabled>Select a timeline</option>
                      <option>As soon as practical</option>
                      <option>Within 1 month</option>
                      <option>Within 1–3 months</option>
                      <option>Flexible</option>
                    </select>
                    {fieldErrors.timeline && <p id="proposal-timeline-error" className="field-error" role="alert">{fieldErrors.timeline}</p>}
                  </div>
                  <div>
                    <label htmlFor="proposal-brief" className="mb-1.5 block text-xs font-bold text-slate-700">Project Description (Optional)</label>
                    <textarea
                      id="proposal-brief"
                      className="input min-h-28"
                      name="description"
                      maxLength={3000}
                      placeholder="Optional: describe the goals, key requirements, and anything else we should know."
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
                        <a className="underline" href={OFFICIAL_CHANNELS.whatsapp} target="_blank" rel="noreferrer">WhatsApp: {WHATSAPP_ONLY}</a>
                        <a className="underline" href={OFFICIAL_CHANNELS.email}>Email: {COMPANY_EMAIL}</a>
                      </p>
                    )}
                  </div>
                )}
                {submitting && (
                  <p role="status" className="text-center text-sm font-semibold text-blue-700" aria-live="polite">
                    Connecting to server… It may take up to 45 seconds while the service starts.
                  </p>
                )}
                <button disabled={submitting} className="btn-primary w-full" type="submit">
                  {submitting ? 'Connecting to server…' : <>Submit Proposal <ArrowRight className="action-arrow" size={16} /></>}
                </button>
              </form>
            )}
          </div>

          <aside className="space-y-5">
            <div className="card p-6">
              <h3 className="text-base font-black text-slate-900">Direct Contact</h3>
              <a
                href={OFFICIAL_CHANNELS.whatsapp}
                target="_blank"
                rel="noreferrer"
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-[#128C7E] px-4 py-2.5 text-sm font-bold text-white"
              >
                <SocialMark channel="whatsapp" /> WhatsApp only: {WHATSAPP_ONLY}
              </a>
              <a
                href={OFFICIAL_CHANNELS.email}
                className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-800 px-4 py-2.5 text-sm font-bold text-white"
              >
                <Mail size={17} /> <span>Email {COMPANY_EMAIL}</span>
              </a>
              <OfficialSocialLinks className="mt-4" />
            </div>
          </aside>
        </div>
      </section>
    </Page>
  )
}
