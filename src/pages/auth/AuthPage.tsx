import { useState, type FormEvent } from 'react'
import { ArrowRight, CheckCircle2, Eye, EyeOff, ShieldCheck, Users } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { BrandLogo } from '../../components/layout/SiteChrome'
import { LiveOtpModal, useBackendAuth } from '../../features/auth/AuthLive'
import { clearAuthToken } from '../../services/api'
import { WHATSAPP_ONLY } from '../../config/site'
import { isFounderEmail } from '../../shared/utils/value'

export function Auth({ mode = 'login', founderOnly = false }: { mode?: 'login' | 'register' | 'forgot'; founderOnly?: boolean }) {
  const [show, setShow] = useState(false)
  const [password, setPassword] = useState('')
  const [workspace, setWorkspace] = useState('')
  const navigate = useNavigate()
  const [founderError, setFounderError] = useState<string | null>(null)
  const navigateForAccount = (email: string) => {
    if (founderOnly && !isFounderEmail(email)) {
      clearAuthToken()
      setFounderError('This sign-in is limited to authorized AsvaTech founders.')
      return
    }
    if (founderOnly) localStorage.setItem('asvatech_admin_email', email.trim().toLowerCase())
    navigate(founderOnly ? '/admin' : isFounderEmail(email) ? '/workspace' : '/client-portal')
  }
  const { loading, connecting, authError, authNotice, pendingEmail, otpPurpose, devOtp, otpOpen, setOtpOpen, handleAuthSubmit } = useBackendAuth(navigateForAccount)
  const submit = (e: FormEvent) => {
    const form = e.currentTarget as HTMLFormElement
    const emailInput = form.querySelector<HTMLInputElement>('input[type="email"]')
    if (emailInput) emailInput.value = emailInput.value.trim().toLowerCase()
    return handleAuthSubmit(e, mode, password, workspace)
  }

  return (
    <section className="auth-page grid min-h-screen lg:grid-cols-2">
      <div className="auth-promo-panel flex flex-col justify-between border-b border-blue-100 bg-gradient-to-br from-[#EFF6FF] via-[#F0F9FF] to-[#FDF2F8] p-8 text-slate-900 lg:border-b-0 lg:border-r lg:p-14">
        <div>
          <BrandLogo light />
          <h1 className="mt-12 max-w-md text-4xl font-black leading-tight sm:text-5xl">
            Your project, with a team that knows the details.
          </h1>
          <p className="mt-4 max-w-md text-sm leading-7 text-slate-600">
            Sign in to check your client project updates or access the AsvaTech founder workspace.
          </p>
          <ul className="mt-8 space-y-3.5 text-sm font-medium text-slate-700">
            <li className="flex items-center gap-3"><Users size={18} className="text-[#BE185D]" /> Project conversations</li>
            <li className="flex items-center gap-3"><CheckCircle2 size={18} className="text-[#BE185D]" /> Submitted proposals</li>
            <li className="flex items-center gap-3"><ShieldCheck size={18} className="text-[#BE185D]" /> Account-specific access</li>
          </ul>
        </div>
        <p className="text-xs font-semibold text-slate-600">
          WhatsApp only: {WHATSAPP_ONLY}
        </p>
      </div>

      <div className="auth-form-panel flex flex-col justify-between bg-gradient-to-br from-white/95 via-[#F8FBFF]/95 to-[#FDF2F8]/90 p-8 lg:p-12">
        <div className="flex justify-end text-xs font-bold text-slate-600">
          <Link to="/" className="text-blue-700 hover:underline">Back to Home</Link>
        </div>

        <div className="founder-access-card mx-auto my-6 w-full max-w-md rounded-2xl border border-blue-100 bg-white/90 p-7 shadow-sm backdrop-blur">
          {mode === 'forgot' ? (
            <>
              <h2 className="text-2xl font-black text-slate-900">Reset your password</h2>
              <p className="mt-1 text-xs text-slate-500">Enter your work email to receive a 6-digit OTP.</p>
              <form onSubmit={submit} className="mt-6 space-y-4" aria-busy={loading}>
                <div>
              <label htmlFor="auth-reset-email" className="mb-1.5 block text-xs font-bold text-slate-700">Work Email</label>
              <input id="auth-reset-email" required type="email" autoComplete="off" className="input" placeholder="Work Email" onChange={(event) => { event.currentTarget.value = event.currentTarget.value.trim().toLowerCase() }} />
                </div>
                {authNotice && <p className="asva-pop-in text-xs font-bold text-blue-700">{authNotice}</p>}
                {authError && <p role="alert" className="asva-pop-in text-xs font-bold text-red-600">{authError}</p>}
                <button disabled={loading} aria-busy={loading} className="btn-primary w-full" type="submit">
                  {loading ? 'Sending OTP…' : <>Send Verification Code <ArrowRight className="action-arrow" size={16} /></>}
                </button>
              </form>
            </>
          ) : (
            <>
              <h2 className="text-2xl font-black text-slate-900">{founderOnly ? 'Founder access' : 'Sign in to AsvaTech'}</h2>
              <p className="mt-1 text-xs text-slate-500">Use your email address and password to continue.</p>
              <form onSubmit={submit} className="mt-5 space-y-3.5" aria-busy={loading}>
                {!founderOnly && mode === 'register' && (
                  <fieldset className="space-y-3 rounded-xl border border-blue-100 bg-blue-50/40 p-4">
                    <legend className="px-2 text-xs font-black text-slate-900">Contact Details</legend>
                    <div>
                <label htmlFor="auth-full-name" className="mb-1 block text-xs font-bold text-slate-700">Full Name</label>
                <input id="auth-full-name" required autoComplete="off" className="input" placeholder="Full Name" />
                    </div>
                    <div>
                <label htmlFor="auth-register-email" className="mb-1 block text-xs font-bold text-slate-700">Work Email</label>
                <input id="auth-register-email" required type="email" autoComplete="off" className="input" placeholder="Work Email" onChange={(event) => { event.currentTarget.value = event.currentTarget.value.trim().toLowerCase() }} />
                    </div>
                    <div>
                <label htmlFor="auth-company" className="mb-1 block text-xs font-bold text-slate-700">Company (optional)</label>
                <input
                  id="auth-company"
                  autoComplete="organization"
                  className="input"
                  value={workspace}
                  onChange={(e) => setWorkspace(e.target.value)}
                  placeholder="Company"
                />
                    </div>
                  </fieldset>
                )}
                {mode === 'login' && (
                  <div>
                    <label htmlFor="auth-login-email" className="mb-1 block text-xs font-bold text-slate-700">Work Email</label>
                    <input id="auth-login-email" required type="email" autoComplete="off" className="input" placeholder="Work Email" onChange={(event) => { event.currentTarget.value = event.currentTarget.value.trim().toLowerCase() }} />
                  </div>
                )}
                <div>
                  <label htmlFor="auth-password" className="mb-1 block text-xs font-bold text-slate-700">Password</label>
                  <div className="relative">
                    <input
                      id="auth-password"
                      required
                      type={show ? 'text' : 'password'}
                      autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="input pr-14"
                      placeholder="Enter password"
                    />
                    <button
                      type="button"
                      onClick={() => setShow(!show)}
                      className="icon-button absolute right-0 top-0 grid place-items-center rounded text-slate-500 transition-opacity hover:opacity-70"
                      aria-label="Toggle password"
                    >
                      {show ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </div>
                {mode === 'login' && !founderOnly ? (
                  <div className="flex items-center justify-between text-xs">
                    <label className="flex items-center gap-2 text-slate-600">
                      <input type="checkbox" /> Remember Me
                    </label>
                    <Link to="/forgot-password" className="font-bold text-blue-700 hover:underline">
                      Forgot Password?
                    </Link>
                  </div>
                ) : (
                  <label className="flex items-start gap-2 text-xs text-slate-600">
                    <input required type="checkbox" className="mt-0.5" />
                    <span>
                      I agree to the <Link to="/terms" className="font-bold text-blue-700">Terms of Service</Link> &amp;{' '}
                      <Link to="/privacy-policy" className="font-bold text-blue-700">Privacy Policy</Link>.
                    </span>
                  </label>
                )}
                {authNotice && <p className="asva-pop-in text-xs font-bold text-blue-700">{authNotice}</p>}
                {authError && <p role="alert" className="asva-pop-in text-xs font-bold text-red-600">{authError}</p>}
                {founderError && <p role="alert" className="asva-pop-in text-xs font-bold text-red-600">{founderError}</p>}
                {connecting && founderOnly && (
                  <p role="status" className="text-sm font-semibold text-blue-700" aria-live="polite">
                    Connecting to server… This can take up to 45 seconds while the service starts.
                  </p>
                )}
                <button disabled={loading} aria-busy={loading} className="btn-primary w-full" type="submit">
                  {loading ? (founderOnly ? 'Connecting to server…' : 'Please wait…') : <>Sign In <ArrowRight className="action-arrow" size={16} /></>}
                </button>
              </form>

            </>
          )}
        </div>

        <div className="text-center text-xs text-slate-500">AsvaTech</div>
      </div>

      {otpOpen && (
        <LiveOtpModal
          email={pendingEmail}
          purpose={otpPurpose}
          initialOtp={devOtp}
          close={() => setOtpOpen(false)}
          verified={(email) => {
            setOtpOpen(false)
            navigateForAccount(email)
          }}
        />
      )}
    </section>
  )
}
