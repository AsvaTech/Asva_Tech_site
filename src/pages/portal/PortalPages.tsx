import { useEffect, useState } from 'react'
import { ArrowRight, BriefcaseBusiness, LogOut, RefreshCw, ShieldCheck } from 'lucide-react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { AdminDashboard } from '../../features/admin/AdminDashboard'
import { useWorkspaceLive } from '../../features/workspace/useWorkspaceLive'
import { BrandLogo } from '../../components/layout/SiteChrome'
import { api, ApiError, clearAuthToken, getAuthToken } from '../../services/api'
import { OFFICIAL_CHANNELS } from '../../config/site'
import { isFounderEmail } from '../../shared/utils/value'
import enUS from '../../locales'

export type PortalIdentity = {
  email: string
  name: string
  workspace?: string
}

export function usePortalIdentity() {
  const [identity, setIdentity] = useState<PortalIdentity | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)
  const [retryVersion, setRetryVersion] = useState(0)

  const retry = () => {
    setLoading(true)
    setError(null)
    setRetryVersion((version) => version + 1)
  }

  useEffect(() => {
    let active = true
    setLoading(true)
    setError(null)
    if (!getAuthToken()) {
      setError(new ApiError(enUS.portal.noSession, 401))
      setLoading(false)
      return () => {
        active = false
      }
    }

    api.me()
      .then(({ user }) => {
        if (typeof user.email !== 'string' || !user.email.trim()) {
          throw new Error(enUS.portal.emailMissing)
        }
        if (active) {
          setIdentity({
            email: user.email,
            name:
              (typeof user.full_name === 'string' && user.full_name) ||
              (typeof user.name === 'string' && user.name) ||
              user.email,
            workspace: typeof user.workspace === 'string' ? user.workspace : undefined,
          })
        }
      })
      .catch((err: unknown) => {
        if (active) {
          setError(err instanceof Error ? err : new Error(enUS.portal.verifyFailed))
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [retryVersion])

  return { identity, loading, error, retry }
}

export function PortalLoading({ message }: { message: string }) {
  return (
    <main className="page-canvas grid min-h-screen place-items-center p-6">
      <p className="text-sm font-bold text-slate-600">{message}</p>
    </main>
  )
}

export function PortalError({ message, retry }: { message: string | Error; retry: () => void }) {
  const navigate = useNavigate()
  return (
    <main className="page-canvas grid min-h-screen place-items-center p-6">
      <div className="card max-w-md p-8 text-center">
        <p className="font-bold text-slate-700">{message instanceof Error ? message.message : message}</p>
        <div className="mt-5 flex flex-wrap justify-center gap-3">
          <button type="button" onClick={retry} className="btn-outline">
            <RefreshCw size={16} /> {enUS.portal.retry}
          </button>
          <button type="button" onClick={() => navigate('/')} className="btn-primary">{enUS.portal.backToHome}</button>
        </div>
      </div>
    </main>
  )
}

export function SignOutButton() {
  const navigate = useNavigate()
  return (
    <button
      type="button"
      onClick={() => {
        clearAuthToken()
        navigate('/')
      }}
      className="btn-outline !py-2 text-sm"
    >
      <LogOut size={16} /> {enUS.portal.signOut}
    </button>
  )
}

export function Workspace() {
  const { identity, loading, error, retry } = usePortalIdentity()
  if (loading) return <PortalLoading message={enUS.portal.verifyAccount} />
  if (error || !identity) return <PortalError message={error || enUS.portal.verifyFailed} retry={retry} />
  if (!isFounderEmail(identity.email)) return <Navigate to="/client-portal" replace />

  return <FounderWorkspace identity={identity} />
}

export function AdminPage() {
  const { identity, loading, error, retry } = usePortalIdentity()
  const navigate = useNavigate()
  if (loading) return <PortalLoading message={enUS.portal.verifyFounder} />
  if (error || !identity) {
    const status = error instanceof ApiError ? error.status : null
    if (status === 401 || status === 403 || !getAuthToken()) {
      return <AccessMessage title={enUS.portal.founderRequiredTitle} message={enUS.portal.founderRequiredMessage} />
    }
    return <PortalError message={error || enUS.portal.founderVerifyFailed} retry={retry} />
  }
  if (!isFounderEmail(identity.email)) {
    return <AccessMessage title={enUS.portal.founderForbiddenTitle} message={enUS.portal.founderForbiddenMessage} />
  }
  return <AdminDashboard founderName={identity.name} onSignOut={() => { clearAuthToken(); localStorage.removeItem("asvatech_admin_email"); navigate("/"); }} />
}

export function AccessMessage({ title, message }: { title: string; message: string }) {
  const navigate = useNavigate()
  return <main className="page-canvas grid min-h-screen place-items-center p-6">
    <section className="card max-w-lg p-8 text-center">
      <h1 className="text-2xl font-black">{title}</h1>
      <p className="mt-3 text-sm text-slate-600">{message}</p>
      <button type="button" className="btn-primary mt-6" onClick={() => navigate("/")}>{enUS.portal.backToHome}</button>
    </section>
  </main>
}

export function NotFound() {
  const navigate = useNavigate()
  return <main className="page-canvas grid min-h-[70vh] place-items-center p-6">
    <section className="card max-w-lg p-8 text-center">
      <p className="section-label">404</p>
      <h1 className="mt-2 text-3xl font-black">{enUS.portal.notFoundTitle}</h1>
      <p className="mt-3 text-sm text-slate-600">{enUS.portal.notFoundDescription}</p>
      <button type="button" className="btn-primary mt-6" onClick={() => navigate("/")}>{enUS.portal.backToHome}</button>
    </section>
  </main>
}

export function FounderWorkspace({ identity }: { identity: PortalIdentity }) {
  const live = useWorkspaceLive()
  const data = live.data
  const projects = data?.projects ?? []
  const activity = data?.activity ?? []
  const [adminOverview, setAdminOverview] = useState<Awaited<ReturnType<typeof api.adminOverview>> | null>(null)
  const [adminOverviewError, setAdminOverviewError] = useState<string | null>(null)

  useEffect(() => {
    api.adminOverview()
      .then(setAdminOverview)
      .catch((error: unknown) => setAdminOverviewError(error instanceof Error ? error.message : enUS.portal.summaryUnavailable))
  }, [])

  return (
    <main className="workspace-page min-h-screen">
      <div className="mx-auto max-w-7xl px-5">
        <div className="flex items-center justify-between border-b border-slate-200 py-4">
          <BrandLogo />
          <SignOutButton />
        </div>
        <div className="py-10">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="section-label">{enUS.portal.dashboardOverview}</p>
            <h1 className="mt-2 text-3xl font-black">{enUS.portal.welcome.replace('{name}', identity.name)}</h1>
              <p className="mt-1 text-xs font-bold text-slate-500">
                <a href={OFFICIAL_CHANNELS.whatsapp} className="hover:text-[#9D174D]">{enUS.company.whatsappPrefix}{enUS.company.whatsapp}</a>
                {' · '}<a href={OFFICIAL_CHANNELS.email} className="hover:text-[#9D174D]">{enUS.company.email}</a>
              </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link to="/admin" className="btn-outline">
              <ShieldCheck size={17} /> {enUS.portal.openAdmin}
            </Link>
            <button type="button" onClick={live.refresh} disabled={live.loading} className="btn-outline">
              <RefreshCw size={16} /> {live.loading ? enUS.portal.refreshing : enUS.portal.refresh}
            </button>
            <Link to="/contact" className="btn-primary">
              <BriefcaseBusiness size={17} /> {enUS.portal.newProposal}
            </Link>
          </div>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          <div className="card p-5">
            <p className="text-sm text-slate-500">{enUS.portal.beginning}</p>
            <p className="mt-2 text-3xl font-black">{adminOverview?.counts.beginning ?? '—'}</p>
          </div>
          <div className="card p-5">
            <p className="text-sm text-slate-500">{enUS.portal.inProgress}</p>
            <p className="mt-2 text-3xl font-black">{adminOverview?.counts.in_progress ?? '—'}</p>
          </div>
          <div className="card p-5">
            <p className="text-sm text-slate-500">{enUS.portal.completed}</p>
            <p className="mt-2 text-3xl font-black">{adminOverview?.counts.completed ?? '—'}</p>
          </div>
        </div>

        <section className="card mt-4 flex flex-wrap items-center justify-between gap-5 p-5" aria-label={enUS.portal.financialOverview}>
          <div>
            <p className="text-sm font-bold text-slate-600">{enUS.portal.financialOverview}</p>
            {adminOverviewError && <p role="status" className="mt-1 text-xs text-amber-700">{adminOverviewError}</p>}
          </div>
          <dl className="grid min-w-[min(100%,26rem)] flex-1 grid-cols-3 gap-3 text-sm">
            <div><dt className="text-slate-500">{enUS.portal.agreed}</dt><dd className="font-black">{adminOverview ? `₹${adminOverview.financials.agreed.toLocaleString('en-IN')}` : '—'}</dd></div>
            <div><dt className="text-slate-500">{enUS.portal.received}</dt><dd className="font-black text-emerald-700">{adminOverview ? `₹${adminOverview.financials.received.toLocaleString('en-IN')}` : '—'}</dd></div>
            <div><dt className="text-slate-500">{enUS.portal.pending}</dt><dd className="font-black text-[#BE185D]">{adminOverview ? `₹${adminOverview.financials.pending.toLocaleString('en-IN')}` : '—'}</dd></div>
          </dl>
        </section>

        <div className="mt-5 grid gap-5 lg:grid-cols-[2fr_1fr]">
          <div className="card p-6">
            <h2 className="font-black">{enUS.portal.activeProjects}</h2>
            {live.loading && <p className="mt-4 text-sm text-slate-600">{enUS.portal.loadingProjects}</p>}
            {live.error && (
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3" role="alert">
                <p className="text-sm font-bold text-red-700">{live.error}</p>
                <button type="button" onClick={live.refresh} disabled={live.loading} className="btn-outline">
                  <RefreshCw size={16} /> {enUS.portal.retry}
                </button>
              </div>
            )}
            {!live.loading && !live.error && projects.length === 0 && (
              <p className="mt-4 text-sm text-slate-600">{enUS.portal.noProjects}</p>
            )}
            {projects.map((p) => (
              <div key={p.name} className="mt-5 border-t pt-5">
                <div className="flex justify-between text-sm">
                  <b>
                    {p.name} <span className="font-normal text-slate-400">· {p.owner}</span>
                  </b>
                  <span>{p.progress}%</span>
                </div>
                <div className="mt-3 h-2 rounded bg-slate-100">
                  <div className="progress-fill h-full rounded bg-gradient-to-r from-blue-700 to-[#BE185D]" style={{ width: `${Math.min(100, Math.max(0, p.progress))}%` }} />
                </div>
              </div>
            ))}
          </div>
          <div className="card p-6">
            <h2 className="font-black">{enUS.portal.teamActivity}</h2>
            {!live.loading && !live.error && activity.length === 0 && (
              <p className="mt-4 text-sm text-slate-600">{enUS.portal.noActivity}</p>
            )}
            {activity.map((x) => (
              <div key={x} className="mt-5 flex gap-3 text-sm text-slate-600">
                <div className="h-8 w-8 shrink-0 rounded-full bg-blue-100" />
                <p>{x}</p>
              </div>
            ))}
          </div>
        </div>
        </div>
      </div>
    </main>
  )
}

export function ClientPortal() {
  const { identity, loading, error, retry } = usePortalIdentity()
  if (loading) return <PortalLoading message={enUS.portal.verifyAccount} />
  if (error || !identity) return <PortalError message={error || enUS.portal.verifyFailed} retry={retry} />
  if (isFounderEmail(identity.email)) return <Navigate to="/workspace" replace />

  return <ClientPortalPage identity={identity} />
}

export function ClientPortalPage({ identity }: { identity: PortalIdentity }) {
  const [portal, setPortal] = useState<Awaited<ReturnType<typeof api.clientPortal>> | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [refreshVersion, setRefreshVersion] = useState(0)

  const refresh = () => {
    setLoading(true)
    setError(null)
    setRefreshVersion((version) => version + 1)
  }

  useEffect(() => {
    let active = true
    setLoading(true)
    setError(null)
    api.clientPortal()
      .then((data) => {
        if (active) setPortal(data)
      })
      .catch((err: unknown) => {
        if (active) {
          setError(err instanceof Error ? err.message : enUS.portal.portalUnavailable)
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [refreshVersion])

  const projects = [
    ...(portal?.selected_project ? [portal.selected_project] : []),
    ...(portal?.selected_projects ?? []),
    ...(portal?.projects ?? []),
    ...(portal?.submitted_projects ?? []),
  ]
  const proposals = [
    ...(portal?.selected_proposals ?? []),
    ...(portal?.proposals ?? []),
    ...(portal?.submitted_proposals ?? []),
  ]

  return (
    <main className="client-portal-page min-h-screen">
      <div className="mx-auto max-w-7xl px-5">
        <div className="flex items-center justify-between border-b border-slate-200 py-4">
          <BrandLogo />
          <div className="flex items-center gap-2">
            <button type="button" onClick={refresh} disabled={loading} className="btn-outline !py-2 text-sm">
              <RefreshCw size={16} /> {loading ? enUS.portal.refreshing : enUS.portal.refresh}
            </button>
            <SignOutButton />
          </div>
        </div>
        <div className="py-10">
          <p className="section-label">{enUS.portal.clientPortal}</p>
          <h1 className="mt-2 text-3xl font-black">{enUS.portal.welcome.replace('{name}', identity.name)}</h1>
          <p className="mt-2 text-sm text-slate-600">{identity.email}</p>

          {loading ? (
            <div className="card mt-7 p-6 text-sm font-bold text-slate-600">{enUS.portal.loadingClientData}</div>
          ) : error ? (
            <div role="alert" className="card mt-7 flex flex-wrap items-center justify-between gap-4 p-6 text-sm font-bold text-red-700">
              <p>{error}</p>
              <button type="button" onClick={refresh} className="btn-outline shrink-0 text-slate-900">
                <RefreshCw size={16} /> {enUS.portal.retry}
              </button>
            </div>
          ) : (
            <>
              {portal && !portal.has_selected_project && (
                <div className="asva-pop-in card mt-7 border-l-4 border-l-[#BE185D] bg-gradient-to-r from-pink-50 to-white p-6">
                  <p className="font-black text-slate-900">{enUS.portal.projectNotSelected}</p>
                  <p className="mt-1 text-sm text-slate-600">
                    {enUS.portal.projectNotSelectedDescription}
                  </p>
                </div>
              )}
              {projects.length > 0 && (
                <section className="card mt-7 p-6">
                  <h2 className="text-lg font-black">{enUS.portal.yourProjects}</h2>
                  <div className="mt-4 grid gap-3 md:grid-cols-2">
                    {projects.map((project, index) => (
                      <article key={project.id ?? `${project.name ?? project.title ?? 'project'}-${index}`} className="rounded-xl border border-slate-200 p-4">
                        <h3 className="font-bold text-slate-900">{project.name || project.title || enUS.portal.projectFallback}</h3>
                        {project.status && <p className="mt-1 text-xs font-bold text-blue-700">{project.status}</p>}
                        {project.description && <p className="mt-2 text-sm text-slate-600">{project.description}</p>}
                      </article>
                    ))}
                  </div>
                </section>
              )}
              {proposals.length > 0 && (
                <section className="asva-pop-in card mt-5 border-t-2 border-t-[#BE185D] p-6">
                  <h2 className="text-lg font-black">{enUS.portal.submittedProposals}</h2>
                  <div className="mt-4 grid gap-3 md:grid-cols-2">
                    {proposals.map((proposal, index) => (
                      <article key={proposal.id ?? `${proposal.name ?? proposal.title ?? 'proposal'}-${index}`} className="rounded-xl border border-pink-100 bg-gradient-to-br from-white to-pink-50 p-4">
                        <h3 className="font-bold text-slate-900">{proposal.name || proposal.title || proposal.service_category || enUS.portal.proposalFallback}</h3>
                        {proposal.status && <p className="mt-1 text-xs font-bold text-blue-700">{proposal.status}</p>}
                        {proposal.description && <p className="mt-2 text-sm text-slate-600">{proposal.description}</p>}
                      </article>
                    ))}
                  </div>
                </section>
              )}
              {portal?.has_selected_project && projects.length === 0 && proposals.length === 0 && (
                <div className="card mt-7 p-6">
                  <p className="font-black text-slate-900">{enUS.portal.projectPreparing}</p>
                  <p className="mt-1 text-sm text-slate-600">{enUS.portal.projectPreparingDescription}</p>
                </div>
              )}
            </>
          )}

          <section className="mt-7 grid gap-4 sm:grid-cols-3">
            <Link to="/contact" className="btn-primary">{enUS.portal.requestQuote} <ArrowRight className="cta-arrow" size={16} /></Link>
            <Link to="/services" className="btn-outline">{enUS.navigation.services}</Link>
            <Link to="/solutions" className="btn-outline">{enUS.navigation.solutions}</Link>
          </section>
          <div className="mt-7 card p-6 text-sm text-slate-600">
            <h2 className="font-black text-slate-900">{enUS.portal.contactAsvaTech}</h2>
            <p className="mt-2"><a className="font-bold text-blue-700 hover:underline" href={OFFICIAL_CHANNELS.email}>{enUS.company.email}</a></p>
            <p className="mt-1 font-bold">
              <a href={OFFICIAL_CHANNELS.whatsapp} className="hover:text-[#9D174D]">{enUS.company.whatsappPrefix}{enUS.company.whatsapp}</a>
            </p>
          </div>
        </div>
      </div>
    </main>
  )
}
