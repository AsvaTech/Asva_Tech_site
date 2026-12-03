import { useRef, useState, type FormEvent } from 'react'
import { ArrowRight, Check, Mail } from 'lucide-react'
import { api, ApiError, API_BASE_URL } from '../../services/api'
import { COMPANY_EMAIL, OFFICIAL_CHANNELS, WHATSAPP_ONLY } from '../../config/site'
import { OfficialSocialLinks, SocialMark } from '../../components/social/SocialMark'
import { Page, PageHero } from '../../components/ui/PageElements'
import { serviceList } from './ServicesPage'
import { toSafePrimitiveList, toSafeString } from '../../shared/utils/value'

export function Contact() {
  const [sent, setSent] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [formErr, setFormErr] = useState<string | null>(null)
  const [showContactFallback, setShowContactFallback] = useState(false)
  const [description, setDescription] = useState('')
  const [referenceCode, setReferenceCode] = useState<string | null>(null)
  const idempotency = useRef<{ key: string; payload: string } | null>(null)
  const [scopeError, setScopeError] = useState<string | null>(null)
  const [scopePreview, setScopePreview] = useState<{
    estimated_timeline: string
    recommended_stack: string[]
    whatsapp_only: string
  } | null>(null)

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = e.currentTarget
    setFormErr(null)
    setShowContactFallback(false)
    setScopeError(null)
    setScopePreview(null)
    setSubmitting(true)
    const fd = new FormData(e.currentTarget)
    const name = toSafeString(fd.get('name')).trim()
    const email = toSafeString(fd.get('email')).trim()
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
    const payload = { name, email, phone, project_type, timeline, description: cleanDescription }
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
      setSubmitting(false)
    }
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
                  <p aria-label={`Inquiry reference ${referenceCode}`} className="mt-3 inline-flex rounded-lg border border-blue-100 bg-blue-50 px-4 py-2 font-mono text-lg font-black tracking-wider text-blue-800">{referenceCode}</p>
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
              <form onSubmit={submit} className="space-y-4" aria-busy={submitting}>
                <fieldset className="space-y-4 rounded-xl border border-blue-100 bg-blue-50/40 p-4">
                  <legend className="px-2 text-sm font-black text-slate-900">Contact Details</legend>
                  <div>
                    <label htmlFor="proposal-name" className="mb-1.5 block text-xs font-bold text-slate-700">Full Name</label>
                    <input id="proposal-name" required className="input" name="name" placeholder="Full Name" />
                  </div>
                  <div>
                    <label htmlFor="proposal-email" className="mb-1.5 block text-xs font-bold text-slate-700">Work Email</label>
                    <input id="proposal-email" required type="email" className="input" name="email" placeholder="Work Email" />
                  </div>
                  <div>
                    <label htmlFor="proposal-phone" className="mb-1.5 block text-xs font-bold text-slate-700">WhatsApp number</label>
                    <input id="proposal-phone" required type="tel" className="input" name="phone" placeholder="WhatsApp number" />
                  </div>
                </fieldset>
                <fieldset className="space-y-4 rounded-xl border border-pink-100 bg-pink-50/30 p-4">
                  <legend className="px-2 text-sm font-black text-slate-900">Project Details &amp; Timeline</legend>
                  <div>
                    <label htmlFor="proposal-service" className="mb-1.5 block text-xs font-bold text-slate-700">Project Type</label>
                    <select id="proposal-service" name="project_type" required className="input" defaultValue="">
                      <option value="" disabled>Project Type</option>
                      {serviceList.map((s) => (
                        <option key={s.title}>{s.title}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="proposal-timeline" className="mb-1.5 block text-xs font-bold text-slate-700">Preferred Timeline</label>
                    <select id="proposal-timeline" name="timeline" required className="input" defaultValue="">
                      <option value="" disabled>Select a timeline</option>
                      <option>As soon as practical</option>
                      <option>Within 1 month</option>
                      <option>Within 1–3 months</option>
                      <option>Flexible</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="proposal-brief" className="mb-1.5 block text-xs font-bold text-slate-700">Project Description (Optional)</label>
                    <textarea
                      id="proposal-brief"
                      className="input min-h-28"
                      name="description"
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
