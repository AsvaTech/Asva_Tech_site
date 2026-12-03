import { Component, useEffect, useRef, useState, type FocusEventHandler, type FormEvent, type MouseEventHandler, type PointerEvent as ReactPointerEvent, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { Link, Navigate, NavLink, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import {
  Activity,
  ArrowRight,
  BriefcaseBusiness,
  Check,
  CheckCircle2,
  Clock,
  Code2,
  Cpu,
  ExternalLink,
  Eye,
  EyeOff,
  FileCode2,
  Globe,
  HeartHandshake,
  Layers,
  LogOut,
  Mail,
  Menu,
  Moon,
  Palette,
  Rocket,
  RefreshCw,
  ShieldCheck,
  ShoppingBag,
  Smartphone,
  Sun,
  TestTube2,
  Users,
  Workflow,
  X,
} from 'lucide-react'
import { api, ApiError, API_BASE_URL, clearAuthToken, getAuthToken } from './lib/api'
import { LiveOtpModal, useBackendAuth } from './components/AuthLive'
import { useWorkspaceLive } from './components/BackendIntegration'
import { AdminDashboard } from './components/AdminDashboard'

const WHATSAPP_ONLY = '7030257682'
const COMPANY_EMAIL = 'asvatech4@gmail.com'
const COMPANY_GITHUB = 'https://github.com/asvatech4'
const COMPANY_INSTAGRAM = 'https://www.instagram.com/asva.tech?bqrl=MXIweHZyNnRrdWZicw=='
const COMPANY_SLACK = 'https://join.slack.com/t/asvatech/shared_invite/zt-4ibs76tzl-v0l_lhBdT7SxTnG5MklzwA'
const OFFICIAL_CHANNELS = {
  email: `mailto:${COMPANY_EMAIL}`,
  whatsapp: 'https://wa.me/917030257682',
  whatsappLabel: '7030257682',
  instagram: COMPANY_INSTAGRAM,
  linkedin: '/404',
  github: COMPANY_GITHUB,
  facebook: 'https://www.facebook.com/asvatech4',
  slack: COMPANY_SLACK,
} as const
type SocialChannel = 'instagram' | 'linkedin' | 'github' | 'whatsapp' | 'facebook' | 'slack'

function SocialMark({ channel }: { channel: SocialChannel }) {
  const common = { width: 20, height: 20, viewBox: '0 0 24 24', fill: 'none', 'aria-hidden': true as const }
  if (channel === 'instagram') return <svg {...common}><rect x="3.25" y="3.25" width="17.5" height="17.5" rx="5" stroke="currentColor" strokeWidth="1.8" /><circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="1.8" /><circle cx="17.6" cy="6.7" r="1.1" fill="currentColor" /></svg>
  if (channel === 'linkedin') return <svg {...common}><rect x="3" y="3" width="18" height="18" rx="3" fill="currentColor" /><path d="M7.2 10v7M7.2 7.4v.1M11 17v-7h3.1v1.1c.5-.8 1.3-1.3 2.4-1.3 2 0 3.3 1.3 3.3 3.7V17h-3v-3.1c0-1.2-.4-1.8-1.4-1.8s-1.5.7-1.5 1.8V17z" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
  if (channel === 'facebook') return <svg {...common}><circle cx="12" cy="12" r="10" fill="currentColor" /><path d="M13.5 20v-7h2.4l.4-2.8h-2.8V8.4c0-.8.3-1.4 1.5-1.4h1.5V4.5c-.7-.1-1.5-.2-2.3-.2-2.3 0-3.8 1.4-3.8 3.9v2H8v2.8h2.4v7z" fill="white" /></svg>
  if (channel === 'github') return <svg {...common}><path fill="currentColor" d="M12 2.5a9.7 9.7 0 0 0-3.07 18.9c.49.09.66-.21.66-.47v-1.67c-2.7.59-3.27-1.15-3.27-1.15-.44-1.12-1.08-1.42-1.08-1.42-.88-.6.07-.59.07-.59.97.07 1.48 1 1.48 1 .86 1.47 2.25 1.05 2.8.8.09-.62.34-1.05.61-1.29-2.16-.24-4.43-1.08-4.43-4.81 0-1.06.38-1.93 1-2.61-.1-.24-.43-1.24.1-2.58 0 0 .82-.26 2.67.99a9.27 9.27 0 0 1 4.86 0c1.85-1.25 2.67-.99 2.67-.99.53 1.34.2 2.34.1 2.58.62.68 1 1.55 1 2.61 0 3.74-2.27 4.57-4.44 4.81.35.31.66.9.66 1.82v2.7c0 .26.18.56.67.47A9.7 9.7 0 0 0 12 2.5Z" /></svg>
  if (channel === 'whatsapp') return <svg {...common}><path d="M20.2 11.7a8.1 8.1 0 0 1-11.9 7.1L4 20l1.2-4.1a8.1 8.1 0 1 1 15-4.2Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" /><path d="M9 8.3c.2-.4.4-.4.7-.4h.5c.2 0 .4.1.5.4l.7 1.7c.1.2 0 .4-.1.6l-.5.6c-.2.2-.2.4-.1.6.4.8 1 1.4 1.8 1.8.2.1.4.1.6-.1l.7-.8c.2-.2.4-.2.6-.1l1.6.8c.3.1.4.3.3.6-.1.6-.4 1.2-.9 1.5-.5.4-1.2.5-1.9.3-1.2-.3-2.7-1.2-3.8-2.3-1-1.1-1.8-2.5-2-3.5-.2-.7.1-1.4.5-1.7z" fill="currentColor" /></svg>
  return <svg {...common}><path d="M6 4.5a2 2 0 1 0 0 4h3.4v-2A2 2 0 0 0 7.4 4.5zM18 4.5a2 2 0 1 0 0 4h-3.4v-2A2 2 0 0 1 16.6 4.5zM4 12a2 2 0 1 0 4 0V8.5H6A2 2 0 0 0 4 10.5zM20 12a2 2 0 1 0-4 0V8.5h2a2 2 0 0 1 2 2zM12 20a2 2 0 1 0 0-4H8.5v2A2 2 0 0 0 10.5 20zM12 4a2 2 0 1 0 0 4h4V6a2 2 0 0 0-2-2z" fill="currentColor" /></svg>
}

function OfficialSocialLinks({ className = '' }: { className?: string }) {
  const channels: Array<{ key: SocialChannel; label: string; href: string }> = [
    { key: 'instagram', label: 'Instagram', href: OFFICIAL_CHANNELS.instagram },
    { key: 'linkedin', label: 'LinkedIn', href: OFFICIAL_CHANNELS.linkedin },
    { key: 'github', label: 'GitHub', href: OFFICIAL_CHANNELS.github },
    { key: 'whatsapp', label: 'WhatsApp', href: OFFICIAL_CHANNELS.whatsapp },
    { key: 'facebook', label: 'Facebook', href: OFFICIAL_CHANNELS.facebook },
    { key: 'slack', label: 'Slack', href: OFFICIAL_CHANNELS.slack },
  ]
  return (
    <div className={`flex flex-wrap items-center gap-2 ${className}`} aria-label="Official AsvaTech channels">
      {channels.map(({ key, label, href }) => {
        const content = <><SocialMark channel={key} /><span className="sr-only">{label}</span></>
        const className = 'social-link'
        return key === 'linkedin'
          ? <Link key={key} to={href} aria-label={label} title={label} className={className}>{content}</Link>
          : <a key={key} href={href} aria-label={label} title={label} className={className} target="_blank" rel="noreferrer">{content}</a>
      })}
    </div>
  )
}

function ProjectVisual({ src, alt, fallbackIcon: FallbackIcon }: { src: string; alt: string; fallbackIcon: typeof Activity }) {
  const [failed, setFailed] = useState(false)
  return (
    <div className="project-visual">
      {!failed
        ?         <img src={src} alt={alt} loading="eager" onError={() => setFailed(true)} />
        : <div className="project-visual-fallback" aria-label={alt}><FallbackIcon size={34} /></div>}
    </div>
  )
}

const FOUNDER_EMAILS = [
  'abhayp.asvatech@gmail.com',
  'shubham.asvatech@gmail.com',
  'mraniketpatil64@gmail.com',
  'vedant.asvatech@gmail.com',
]

const toSafeString = (val: unknown): string => typeof val === 'string' ? val : ''

const toSafePrimitiveList = (val: unknown): string[] =>
  Array.isArray(val)
    ? val.filter((item): item is string | number | boolean => (
      typeof item === 'string' || typeof item === 'number' || typeof item === 'boolean'
    )).map(String)
    : []

function isFounderEmail(email: string) {
  return FOUNDER_EMAILS.includes(email.trim().toLowerCase())
}

const nav = [
  { to: '/services', label: 'Services' },
  { to: '/solutions', label: 'Solutions' },
  { to: '/pipeline', label: 'Delivery Pipeline' },
  { to: '/cases', label: 'Case Studies' },
  { to: '/team', label: 'Team' },
  { to: '/about', label: 'About Us' },
]

function BrandLogo({ light = false }: { light?: boolean }) {
  const [logoMissing, setLogoMissing] = useState(false)
  const navigate = useNavigate()

  return (
    <Link
      to="/"
      className="inline-flex select-none"
      aria-label="AsvaTech home; double-click or press Alt+Enter for founder sign-in"
      title="Double-click or press Alt+Enter for founder sign-in"
      onDoubleClick={(event) => {
        event.preventDefault()
        navigate('/admin/login')
      }}
      onKeyDown={(event) => {
        if (event.altKey && event.key === 'Enter') {
          event.preventDefault()
          navigate('/admin/login')
        }
      }}
    >
      <span className={light ? 'brand-logo-surface inline-flex rounded-xl bg-white px-2.5 py-1.5 shadow-sm' : 'inline-flex'}>
        {logoMissing ? (
          <span className="text-lg font-black tracking-tight text-blue-700">AsvaTech</span>
        ) : (
          <img
            src="/asvatech-logo.png"
            alt="AsvaTech"
            className="h-9 w-auto max-w-[170px] object-contain sm:h-10"
            onError={() => setLogoMissing(true)}
          />
        )}
      </span>
    </Link>
  )
}

function ThemeToggleButton({ theme, onToggle, className = '' }: { theme: 'light' | 'dark'; onToggle: () => void; className?: string }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      className={`icon-button grid place-items-center rounded-lg border border-blue-200/80 bg-white/75 text-slate-700 shadow-sm backdrop-blur transition hover:border-[#BE185D] hover:text-[#BE185D] ${className}`}
      aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
      title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
    >
      {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
    </button>
  )
}

function Header({ theme, onToggleTheme }: { theme: 'light' | 'dark'; onToggleTheme: () => void }) {
  const [open, setOpen] = useState(false)
  return (
    <header className="site-header sticky top-0 z-40 border-b border-blue-100/80 backdrop-blur-xl">
      <div className="mx-auto flex h-[4.5rem] w-full max-w-7xl items-center justify-between gap-4 overflow-x-clip px-4 sm:px-5">
        <div className="shrink-0"><BrandLogo /></div>
        <nav aria-label="Primary navigation" className="hidden min-w-0 flex-1 items-center justify-center gap-3 xl:flex 2xl:gap-5">
          {nav.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `site-nav-link shrink-0 whitespace-nowrap text-xs font-bold transition 2xl:text-sm ${isActive ? 'active' : ''}`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="hidden shrink-0 items-center gap-2 xl:flex">
          <ThemeToggleButton theme={theme} onToggle={onToggleTheme} />
          <Link to="/contact" className="btn-primary shrink-0 whitespace-nowrap !rounded-full !px-4 !py-2 text-sm">
            Get Started
          </Link>
        </div>
        <button
          type="button"
          onClick={() => setOpen(!open)}
          className="menu-toggle icon-button grid shrink-0 place-items-center rounded-lg border xl:hidden"
          aria-label="Toggle menu"
          aria-expanded={open}
        >
          {open ? <X size={18} /> : <Menu size={18} />}
        </button>
      </div>
      {open && (
        <nav aria-label="Mobile navigation" className="mobile-nav-drawer max-w-full overflow-x-clip border-t px-5 py-4 backdrop-blur xl:hidden">
          <div className="flex flex-col gap-3">
            {nav.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  `site-nav-link block min-h-11 rounded-lg px-3 py-2 text-sm font-bold ${isActive ? 'active' : ''}`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </div>
          <div className="mobile-nav-actions mt-4 flex gap-2">
            <ThemeToggleButton theme={theme} onToggle={onToggleTheme} />
            <Link onClick={() => setOpen(false)} to="/contact" className="btn-primary flex-1">
              Get Started
            </Link>
          </div>
        </nav>
      )}
    </header>
  )
}

function Footer() {
  return (
    <footer className="site-footer border-t border-blue-100 bg-white/85 text-slate-700 backdrop-blur">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-12 md:grid-cols-5">
        <div>
          <BrandLogo />
          <p className="mt-4 text-sm leading-6 text-slate-600">
            Software design and development for teams building useful products and tools.
          </p>
        </div>
        <div>
          <h3 className="text-xs font-black uppercase tracking-wider text-slate-900">Company</h3>
          <ul className="mt-4 space-y-2 text-sm">
            <li><Link to="/about" className="hover:text-[#be185d]">About Us</Link></li>
            <li><Link to="/team" className="hover:text-[#be185d]">Team</Link></li>
            <li><Link to="/contact" className="hover:text-[#be185d]">Request a Project Quote</Link></li>
          </ul>
        </div>
        <div>
          <h3 className="text-xs font-black uppercase tracking-wider text-slate-900">Engineering</h3>
          <ul className="mt-4 space-y-2 text-sm">
            <li><Link to="/services" className="hover:text-[#be185d]">Services</Link></li>
            <li><Link to="/solutions" className="hover:text-[#be185d]">Solutions</Link></li>
            <li><Link to="/pipeline" className="hover:text-[#be185d]">Delivery Pipeline</Link></li>
            <li><Link to="/cases" className="hover:text-[#be185d]">Case Studies</Link></li>
          </ul>
        </div>
        <div>
          <h3 className="text-xs font-black uppercase tracking-wider text-slate-900">Contact &amp; Legal</h3>
          <ul className="mt-4 space-y-2 text-sm">
            <li><Link to="/privacy-policy" className="hover:text-[#be185d]">Privacy Policy</Link></li>
            <li><Link to="/terms" className="hover:text-[#be185d]">Terms &amp; Conditions</Link></li>
          </ul>
        </div>
        <div>
          <h3 className="text-xs font-black uppercase tracking-wider text-slate-900">Official Channels</h3>
          <ul className="mt-4 space-y-2 text-sm">
            <li><a href={OFFICIAL_CHANNELS.email} className="hover:text-[#be185d]">{COMPANY_EMAIL}</a></li>
            <li><a href={OFFICIAL_CHANNELS.whatsapp} className="hover:text-[#be185d]">WhatsApp only: {WHATSAPP_ONLY}</a></li>
          </ul>
          <OfficialSocialLinks className="mt-4" />
        </div>
      </div>
      <div className="border-t border-slate-200 px-5 py-4 text-center text-xs text-slate-500">
        AsvaTech@ 2026
      </div>
    </footer>
  )
}

function Page({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <main className={`page-canvas min-h-[70vh] ${className}`}>{children}</main>
}

function AsvaSectionReveal({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <section className={`asva-section-reveal ${className}`}>{children}</section>
}

function SectionTitle({ eyebrow, title, copy }: { eyebrow: string; title: string; copy?: string }) {
  return (
    <div className="max-w-2xl">
      <p className="section-label">{eyebrow}</p>
      <h2 className="mt-2 font-black tracking-tight text-slate-900">{title}</h2>
      {copy && <p className="mt-3 text-base leading-7 text-slate-600">{copy}</p>}
    </div>
  )
}

function PageHero({ eyebrow, title, copy }: { eyebrow: string; title: string; copy: string }) {
  return (
    <AsvaSectionReveal className="page-hero border-b border-slate-200 bg-gradient-to-r from-[#EFF5FC] via-white to-[#ECFEFF] py-14 sm:py-16">
      <div className="mx-auto max-w-7xl px-5 sm:px-6">
        <p className="section-label">{eyebrow}</p>
        <h1 className="mt-3 max-w-3xl font-black tracking-tight text-slate-900">{title}</h1>
        <p className="mt-4 max-w-2xl text-base leading-7 text-slate-600">{copy}</p>
      </div>
    </AsvaSectionReveal>
  )
}

const studies = [
  {
    title: 'Civic Pulse',
    tag: 'AI · Risk Analysis',
    client: 'Decision-support prototype',
    summary: 'A risk assessment concept using machine learning and structured data to support operational review.',
    detail: 'A prototype exploring interpretable risk scores, model explanations, and an API for presenting findings for review.',
    metrics: ['Risk assessment', 'Model explanations', 'API design'],
    stack: ['Python', 'XGBoost', 'SHAP', 'FastAPI'],
    tech: ['Python', 'XGBoost', 'SHAP', 'FastAPI'],
    visual: '/visuals/civic-pulse.svg',
    icon: Activity,
    color: 'from-blue-700 via-blue-600 to-[#BE185D]',
  },
  {
    title: 'IAM Guard AI Auditor v2.0',
    tag: 'AWS · Cloud Security',
    client: 'Cloud security prototype',
    summary: 'A serverless tool to review AWS IAM policies and highlight permissions that may need attention.',
    detail: 'The prototype processes IAM policy documents, provides review notes, and suggests least-privilege changes for an engineer to assess.',
    metrics: ['Policy review', 'Risk notes', 'Remediation suggestions'],
    stack: ['Python', 'AWS Lambda', 'Amazon Bedrock', 'Boto3'],
    tech: ['Python', 'AWS Lambda', 'Amazon Bedrock', 'Boto3', 'IAM'],
    visual: '/visuals/iam-guard.svg',
    icon: ShieldCheck,
    color: 'from-indigo-700 via-blue-600 to-[#BE185D]',
  },
  {
    title: 'SAHARA',
    tag: 'AI · Mental Healthcare',
    client: 'Wellness platform concept',
    summary: 'A wellness platform concept combining mood tracking, screening questionnaires, and clear escalation pathways.',
    detail: 'The project explores a full-stack wellness experience with screening tools, private user accounts, and a separate service for review and escalation workflows.',
    metrics: ['Mood tracking', 'Screening tools', 'Escalation workflow'],
    stack: ['React', 'Node.js', 'MongoDB', 'FastAPI'],
    tech: ['React', 'Node.js', 'Express.js', 'MongoDB', 'FastAPI', 'Pytest'],
    visual: '/visuals/sahara.svg',
    icon: HeartHandshake,
    color: 'from-purple-700 via-indigo-600 to-pink-600',
  },
  {
    title: 'MDS E-Commerce Website',
    tag: 'E-Commerce · WordPress & PHP',
    client: 'E-commerce implementation',
    summary: 'A WordPress storefront update with custom PHP integrations, customer chat, and catalog workflows.',
    detail: 'Work included storefront page updates, third-party chat integration, catalog and pricing workflows, scheduled tasks, transactional email, and performance-focused configuration.',
    metrics: ['Storefront updates', 'Catalog workflows', 'Integrations'],
    stack: ['WordPress', 'Elementor', 'PHP', 'HubSpot'],
    tech: ['WordPress', 'Elementor', 'PHP', 'HubSpot', 'WP Rocket', 'Smush', 'Cron Jobs'],
    visual: '/visuals/mds-commerce.svg',
    icon: ShoppingBag,
    color: 'from-blue-700 via-violet-600 to-pink-600',
  },
  {
    title: 'E-Commerce Marketplace Platform',
    tag: 'Frontend · React & TypeScript',
    client: 'E-commerce product prototype',
    summary: 'A responsive storefront prototype with product filtering, cart management, and inventory views.',
    detail: 'Built around reusable React and TypeScript components, with product discovery, cart flows, inventory updates, and responsive layouts.',
    metrics: ['Product filtering', 'Cart flow', 'Inventory views'],
    stack: ['React.js', 'TypeScript', 'Axios', 'Tailwind CSS'],
    tech: ['React.js', 'TypeScript', 'Axios', 'Tailwind CSS'],
    visual: '/visuals/marketplace.svg',
    icon: Layers,
    color: 'from-blue-700 to-indigo-600',
  },
  {
    title: 'Crowdsourced Mobile App (React Native)',
    tag: 'Mobile · React Native',
    client: 'Mobile application prototype',
    summary: 'A React Native feed concept with interest-based discovery and role-based content.',
    detail: 'The prototype combines a dynamic feed, notifications, and shared client-side state.',
    metrics: ['Dynamic feed', 'Content discovery', 'Role-based content'],
    stack: ['React Native', 'Axios', 'Zustand', 'Context API'],
    tech: ['React Native', 'Axios', 'Context API', 'Zustand'],
    visual: '/visuals/crowd-mobile.svg',
    icon: Smartphone,
    color: 'from-indigo-600 to-pink-600',
  },
  {
    title: 'Catalog Finder',
    tag: 'Web · Real Estate',
    client: 'Real-estate discovery concept',
    summary: 'A catalogue discovery concept with saved criteria and practical result filters.',
    detail: 'The concept focuses on product discovery, saved search preferences, and ways to compare listings.',
    metrics: ['Saved Criteria', 'Search Filters', 'Product Discovery'],
    stack: ['HTML', 'CSS', 'JavaScript'],
    tech: ['HTML', 'CSS', 'JavaScript'],
    visual: '/visuals/catalog-finder.svg',
    icon: Layers,
    color: 'from-slate-800 to-blue-700',
  },
]

const pipelineSteps = [
  {
    step: 'Discovery & Scope',
    desc: 'Agree on goals, users, requirements, and a practical delivery plan.',
    checks: ['Project goals and constraints documented', 'Features prioritized and scoped', 'Review and acceptance points agreed'],
    icon: FileCode2,
  },
  {
    step: 'Architecture & UI',
    desc: 'Plan the system and review key screens and technical choices.',
    checks: ['Application structure and data flow outlined', 'Core interface flows reviewed', 'Dependencies and integrations confirmed'],
    icon: Workflow,
  },
  {
    step: 'Build & QA',
    desc: 'Implement in agreed increments and test the important workflows.',
    checks: ['Features reviewed in working increments', 'Key workflows and edge cases tested', 'Issues tracked and addressed'],
    icon: Code2,
  },
  {
    step: 'Launch & Support',
    desc: 'Deploy, hand over the work, and agree on any ongoing support.',
    checks: ['Release and access requirements confirmed', 'Documentation and source handover prepared', 'Support expectations agreed'],
    icon: Rocket,
  },
]

function CaseDrawer({ study, close }: { study: (typeof studies)[number]; close: () => void }) {
  const IconComp = study.icon
  const drawerRef = useRef<HTMLElement | null>(null)

  useEffect(() => {
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    drawerRef.current?.querySelector<HTMLElement>('[data-drawer-close]')?.focus()
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        close()
        return
      }
      if (event.key !== 'Tab' || !drawerRef.current) return
      const controls = Array.from(drawerRef.current.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
      ))
      if (!controls.length) {
        event.preventDefault()
        return
      }
      const first = controls[0]
      const last = controls[controls.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = previousOverflow
      if (previousFocus?.isConnected) previousFocus.focus()
    }
  }, [close])

  return createPortal(
    <div className="asva-modal-backdrop fixed inset-0 z-50 bg-slate-950/60" onMouseDown={(event) => {
      if (event.target === event.currentTarget) close()
    }}>
      <aside ref={drawerRef} role="dialog" aria-modal="true" aria-labelledby="case-drawer-title" onMouseDown={(e) => e.stopPropagation()} className="asva-modal-container asva-modal-pop card p-7 shadow-2xl">
        <button type="button" data-drawer-close onClick={close} className="icon-button ml-auto grid place-items-center rounded-full border text-slate-600 hover:bg-slate-50" aria-label="Close case study">
          <X size={18} />
        </button>
        <ProjectVisual src={study.visual} alt={`${study.title} application preview`} fallbackIcon={IconComp} />
        <p className="mt-7 section-label">{study.tag}</p>
        <h2 id="case-drawer-title" className="mt-2 text-3xl font-black">{study.title}</h2>
        <p className="mt-1 text-xs font-bold text-slate-500">{study.client}</p>
        <p className="mt-4 leading-7 text-slate-600">{study.detail}</p>
        <div className="mt-6 flex flex-wrap gap-2">
          {study.tech.map((t) => (
            <span key={t} className="rounded-full bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-700">
              {t}
            </span>
          ))}
        </div>
        <Link onClick={close} to="/contact" className="btn-primary mt-8 w-full">
          Request a Proposal
        </Link>
      </aside>
    </div>,
    document.body,
  )
}

function HomeDepthBand() {
  return (
    <section className="home-depth-band mx-auto my-2 max-w-7xl px-5">
      <div className="home-depth-surface relative overflow-hidden rounded-2xl border border-blue-100 bg-gradient-to-r from-blue-50 via-white to-pink-50 px-6 py-5 sm:px-8">
        <div>
          <p className="text-sm font-bold text-slate-800">From a clear scope to a useful release.</p>
          <p className="mt-1 text-sm text-slate-600">Explore our services, delivery steps, or selected project work.</p>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <Link to="/services" className="btn-outline !py-2 text-sm">Services</Link>
          <Link to="/pipeline" className="btn-outline !py-2 text-sm">Delivery pipeline</Link>
          <Link to="/cases" className="btn-outline !py-2 text-sm">Case studies</Link>
        </div>
      </div>
    </section>
  )
}

function Home() {
  return (
    <Page className="page-home">
      <section className="asva-section-reveal mx-auto max-w-7xl px-5 pb-8 pt-10">
        <div className="card grid gap-8 p-7 sm:p-9 lg:grid-cols-[1.25fr_0.75fr] lg:items-center">
          <div className="home-hero-copy">
            <h1 className="text-4xl font-black tracking-tight text-slate-900 sm:text-5xl">
              Software built with a team that stays close to the work.
            </h1>
            <p className="mt-4 text-base leading-7 text-slate-600">
              AsvaTech helps businesses plan, build, and maintain websites, applications, and internal tools.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link to="/contact" className="home-cta home-cta-primary btn-primary">
                Request a Proposal <ArrowRight size={17} />
              </Link>
              <Link to="/cases" className="home-cta home-cta-secondary btn-outline">
                Explore Case Studies
              </Link>
            </div>
          </div>
          <div className="home-hero-panel rounded-2xl border border-sky-100 bg-gradient-to-br from-[#EFF6FF] via-white to-[#ECFEFF] p-6 text-slate-800 shadow-sm">
            <p className="text-xs font-bold uppercase tracking-wider text-blue-700">AsvaTech</p>
            <h2 className="mt-2 text-xl font-black">A small team, working directly with you.</h2>
            <p className="mt-2 text-sm text-slate-600">
              We keep project conversations practical, share progress regularly, and agree on scope before work begins.
            </p>
            <p className="mt-4 text-xs font-bold text-[#BE185D]">{COMPANY_EMAIL}</p>
          </div>
        </div>
      </section>

      <HomeDepthBand />

      <section className="asva-section-reveal mx-auto max-w-7xl px-5 py-8">
        <SectionTitle
          eyebrow="What we do"
          title="Engineering for everyday business needs"
          copy="We work across web development, custom software, testing, cloud, and mobile product work."
        />
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[
            { title: 'Websites & applications', copy: 'Customer-facing websites and web apps, from interface to backend.' },
            { title: 'Internal business tools', copy: 'Dashboards, APIs, and workflows shaped around how a team works.' },
            { title: 'Testing & cloud support', copy: 'Release checks, cloud setup, and help maintaining existing systems.' },
          ].map((item, index) => (
            <div key={item.title}>
              <article style={{ '--pillar-delay': `${80 + index * 60}ms` } as React.CSSProperties} className="home-pillar asva-home-enter card h-full p-5">
                <h3 className="font-black text-slate-900">{item.title}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-600">{item.copy}</p>
              </article>
            </div>
          ))}
        </div>
        <div className="mt-7 flex flex-wrap gap-3">
          <Link to="/services" className="btn-outline">View services</Link>
          <Link to="/pipeline" className="btn-outline">How we deliver</Link>
        </div>
      </section>
    </Page>
  )
}

function About() {
  return (
    <Page className="page-about">
      <PageHero
        eyebrow="About AsvaTech"
        title="An engineering team focused on practical software"
        copy="AsvaTech works with businesses on websites, software, product interfaces, testing, and cloud projects."
      />
      <section className="asva-section-reveal mx-auto max-w-7xl space-y-8 px-5 py-14">
        <div className="grid gap-6 md:grid-cols-2">
          <div className="card p-6">
            <h2 className="text-xl font-black text-slate-900">How We Work</h2>
            <p className="mt-3 text-sm leading-6 text-slate-600">
              We start by understanding the intended users and requirements, then agree on scope, build in reviewable steps, and test the agreed workflows before handover.
            </p>
          </div>
          <div className="card p-6">
            <h2 className="text-xl font-black text-slate-900">Direct Communication</h2>
            <p className="mt-3 text-sm leading-6 text-slate-600">
              Email: <a href={`mailto:${COMPANY_EMAIL}`} className="font-bold text-blue-700">{COMPANY_EMAIL}</a>
              <br />WhatsApp only: <a href={OFFICIAL_CHANNELS.whatsapp} className="font-bold text-slate-900">{WHATSAPP_ONLY}</a>
            </p>
            <OfficialSocialLinks className="mt-4" />
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <div className="card p-6">
            <h2 className="text-xl font-black text-slate-900">The Meaning Behind Asva</h2>
            <p className="mt-3 text-sm leading-6 text-slate-600">
              AsvaTech takes its name from the Sanskrit word for horse, a symbol reflected in the brand mark.
            </p>
          </div>
          <div className="card p-6">
            <h2 className="text-xl font-black text-slate-900">Mission &amp; Vision</h2>
            <p className="mt-3 text-sm leading-6 text-slate-600">
              We focus on clear communication, practical technical decisions, and software that fits the needs of the people using it.
            </p>
          </div>
        </div>

        <div className="responsive-card-grid grid gap-5">
          {[
            { title: 'Direct communication', copy: 'Discuss requirements and progress with the people doing the work.', icon: Users },
            { title: 'Defined scope', copy: 'Agree on deliverables and review points before implementation.', icon: CheckCircle2 },
            { title: 'Testing', copy: 'Check the agreed workflows before a release or handover.', icon: ShieldCheck },
            { title: 'Ongoing support', copy: 'Support and maintenance can be discussed for each project.', icon: Clock },
          ].map((w) => {
            const Ic = w.icon
            return (
              <div key={w.title} className="card p-5">
                <Ic size={20} className="text-[#be185d]" />
                <h3 className="mt-3 text-base font-black">{w.title}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-600">{w.copy}</p>
              </div>
            )
          })}
        </div>
      </section>
    </Page>
  )
}

const serviceList = [
  { title: 'Website Development', icon: Globe, visual: '/visuals/mds-commerce.svg', phase: 'Immediate Launch', deliverables: 'Business websites, e-commerce, landing pages, and storefronts', tech: 'React, TypeScript, WordPress', timeline: 'Agreed during scoping', details: ['Responsive frontend', 'Content and page structure', 'Deployment support'] },
  { title: 'Custom Software Development', icon: Code2, visual: '/visuals/civic-pulse.svg', phase: 'Immediate Launch', deliverables: 'Business dashboards, workflows, and custom APIs', tech: 'FastAPI, Python, Node.js, PostgreSQL, MongoDB', timeline: 'Agreed during scoping', details: ['Database and API design', 'Role-based workflows', 'Application development'] },
  { title: 'IT & QA Testing Services', icon: TestTube2, visual: '/visuals/iam-guard.svg', phase: 'Immediate Launch', deliverables: 'Test cases, automation, bug fixes, and maintenance', tech: 'Pytest, Playwright, Selenium, GitHub Actions', timeline: 'Agreed during scoping', details: ['Regression checks', 'Workflow verification', 'Release support'] },
  { title: 'AI & Cloud Automation', icon: Cpu, visual: '/visuals/cloud-automation.svg', phase: 'Advanced & AI Scale', deliverables: 'Applied ML, LLM integrations, and cloud workflows', tech: 'Python, FastAPI, AWS Lambda, Bedrock, Terraform', timeline: 'Agreed during scoping', details: ['Model and API integration', 'Cloud workflow implementation', 'Monitoring requirements'] },
  { title: 'Mobile App Development', icon: Smartphone, visual: '/visuals/crowd-mobile.svg', phase: 'Advanced & AI Scale', deliverables: 'Android and cross-platform mobile applications', tech: 'React Native, TypeScript, Zustand, Context API', timeline: 'Agreed during scoping', details: ['Mobile user flows', 'API integration', 'Device testing'] },
  { title: 'UI/UX & Branding', icon: Palette, visual: '/visuals/design-system.svg', phase: 'Advanced & AI Scale', deliverables: 'Visual identity, interface design, and design systems', tech: 'Figma, React, Tailwind CSS', timeline: 'Agreed during scoping', details: ['Visual direction', 'Responsive prototypes', 'Developer handoff'] },
]

function Services() {
  const [filter, setFilter] = useState('All')
  const filtersRef = useRef<HTMLDivElement>(null)
  const [filterIndicator, setFilterIndicator] = useState({ left: 0, width: 0 })
  const visible = filter === 'All' ? serviceList : serviceList.filter((s) => s.phase === filter)

  useEffect(() => {
    const updateIndicator = () => {
      const active = filtersRef.current?.querySelector<HTMLButtonElement>('[aria-pressed="true"]')
      if (active) setFilterIndicator({ left: active.offsetLeft, width: active.offsetWidth })
    }
    updateIndicator()
    window.addEventListener('resize', updateIndicator)
    return () => window.removeEventListener('resize', updateIndicator)
  }, [filter])

  return (
    <Page className="page-services">
      <PageHero
        eyebrow="Our Services"
        title="Software and product services"
        copy="Choose the kind of help you need. We will discuss scope, dependencies, and a suitable delivery plan with you."
      />
      <section className="asva-section-reveal mx-auto max-w-7xl px-5 py-14">
        <div ref={filtersRef} className="service-filter-rail relative mb-8 inline-flex max-w-full flex-nowrap gap-1 overflow-x-auto rounded-full border border-slate-200 bg-white/80 p-1">
          <span
            aria-hidden="true"
            className="service-filter-indicator"
            style={{ width: `${filterIndicator.width}px`, transform: `translateX(${filterIndicator.left}px)` }}
          />
          {['All', 'Immediate Launch', 'Advanced & AI Scale'].map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              aria-pressed={filter === tab}
              className={`relative z-10 min-h-11 shrink-0 whitespace-nowrap rounded-full px-4 py-2 text-xs font-black transition-colors duration-180 ${
                filter === tab ? 'text-white' : 'text-slate-700 hover:text-blue-800'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
        <div key={filter} className="asva-filter-settle grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {visible.map((s, index) => {
            const I = s.icon
            return (
              <div
                key={s.title}
                style={{ '--service-delay': `${Math.min(index * 55, 180)}ms` } as React.CSSProperties}
                className="asva-service-enter"
              >
                <AsvaTiltCard className="service-tilt h-full">
                  <article className="service-card card flex h-full flex-col p-6">
                        <ProjectVisual src={s.visual} alt={`${s.title} application preview`} fallbackIcon={I} />
                        <div className="flex items-start justify-between">
                      <div className="grid h-11 w-11 place-items-center rounded-xl bg-blue-50 text-blue-700">
                        <I size={22} />
                      </div>
                      <span className="rounded-full bg-pink-50 px-2.5 py-1 text-[10px] font-black uppercase text-[#be185d]">
                        {s.phase}
                      </span>
                    </div>
                    <h2 className="mt-5 text-xl font-black">{s.title}</h2>
                    <div className="mt-5 space-y-3 border-t pt-4 text-sm">
                      <p><b>Deliverables:</b> <span className="text-slate-600">{s.deliverables}</span></p>
                      <p><b>Tech Stack:</b> <span className="text-slate-600">{s.tech}</span></p>
                      <p><b>Timeline:</b> <span className="text-slate-600">{s.timeline}</span></p>
                    </div>
                    <ul className="mt-4 space-y-1.5 text-sm text-slate-600">
                      {s.details.map((d) => (
                        <li key={d} className="flex gap-2">
                          <Check size={16} className="mt-0.5 shrink-0 text-[#be185d]" />
                          {d}
                        </li>
                      ))}
                    </ul>
                    <Link to="/contact" className="btn-primary card-action w-full">
                      Get a Quote <ArrowRight size={16} />
                    </Link>
                  </article>
                </AsvaTiltCard>
        </div>
            )
          })}
        </div>
      </section>
    </Page>
  )
}

function AsvaTiltCard({
  children,
  className = '',
  onFocusCapture,
  onBlurCapture,
  onClickCapture,
}: {
  children: ReactNode
  className?: string
  onFocusCapture?: FocusEventHandler<HTMLDivElement>
  onBlurCapture?: FocusEventHandler<HTMLDivElement>
  onClickCapture?: MouseEventHandler<HTMLDivElement>
}) {
  const frame = useRef<number | null>(null)
  const pending = useRef<{
    element: HTMLDivElement
    rotateX: number
    rotateY: number
    lightOffsetX: number
    lightOffsetY: number
  } | null>(null)

  useEffect(() => () => {
    if (frame.current !== null) cancelAnimationFrame(frame.current)
  }, [])

  const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (
      event.pointerType !== 'mouse' ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
      !window.matchMedia('(min-width: 769px) and (hover: hover) and (pointer: fine)').matches
    ) return
    const bounds = event.currentTarget.getBoundingClientRect()
    if (!bounds.width || !bounds.height) return
    const x = (event.clientX - bounds.left) / bounds.width
    const y = (event.clientY - bounds.top) / bounds.height
    pending.current = {
      element: event.currentTarget,
      rotateX: (0.5 - y) * 9,
      rotateY: (x - 0.5) * 9,
      lightOffsetX: (x - 0.5) * 80,
      lightOffsetY: (y - 0.5) * 80,
    }
    if (frame.current !== null) return
    frame.current = requestAnimationFrame(() => {
      const current = pending.current
      frame.current = null
      if (!current) return
      current.element.style.setProperty('--asva-tilt-x', `${current.rotateX}deg`)
      current.element.style.setProperty('--asva-tilt-y', `${current.rotateY}deg`)
      current.element.style.setProperty('--asva-light-x', `${current.lightOffsetX}px`)
      current.element.style.setProperty('--asva-light-y', `${current.lightOffsetY}px`)
    })
  }
  const resetTilt = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (frame.current !== null) {
      cancelAnimationFrame(frame.current)
      frame.current = null
    }
    pending.current = null
    event.currentTarget.style.setProperty('--asva-tilt-x', '0deg')
    event.currentTarget.style.setProperty('--asva-tilt-y', '0deg')
    event.currentTarget.style.setProperty('--asva-light-x', '0px')
    event.currentTarget.style.setProperty('--asva-light-y', '0px')
  }
  return (
    <div
      className={`asva-tilt-card ${className}`}
      onPointerMove={handlePointerMove}
      onPointerLeave={resetTilt}
      onPointerCancel={resetTilt}
      onFocusCapture={onFocusCapture}
      onBlurCapture={onBlurCapture}
      onClickCapture={onClickCapture}
    >
      {children}
    </div>
  )
}

const solutionSegments = [
  {
    badge: 'Commerce',
    title: 'Purchase and exchange workflows',
    problem: 'Purchase, exchange, and inventory tasks can involve several manual hand-offs.',
    solution: 'A workflow can bring item details, review steps, pricing, and stock records together.',
    execution: ['Map each hand-off and data owner', 'Design item review and approval states', 'Connect pricing and inventory records'],
    tech: 'React, FastAPI, PostgreSQL',
    cta: 'Discuss a commerce workflow',
    visual: '/visuals/marketplace.svg',
    hdr: 'from-blue-700 to-[#BE185D]',
    icon: ShoppingBag,
  },
  {
    badge: 'Product development',
    title: 'Web product development',
    problem: 'A product idea needs a clear first version and a manageable feature scope.',
    solution: 'We can shape core user flows and implement a web application around them.',
    execution: ['Identify the first user journey', 'Prioritize essential features', 'Build and validate a working release'],
    tech: 'React, FastAPI, AWS',
    cta: 'Discuss a product',
    visual: '/visuals/service-web.svg',
    hdr: 'from-indigo-700 to-blue-600',
    icon: Rocket,
  },
  {
    badge: 'Education',
    title: 'Campus and library systems',
    problem: 'Catalogues and student or staff processes may be spread across tools.',
    solution: 'Portals and dashboards can make routine records and workflows easier to manage.',
    execution: ['Review the existing records and tasks', 'Define roles and access needs', 'Build portal views and reporting'],
    tech: 'Web Portals, Catalog, Automation',
    cta: 'Discuss an education system',
    visual: '/visuals/catalog-finder.svg',
    hdr: 'from-purple-700 to-indigo-600',
    icon: Layers,
  },
  {
    badge: 'Cloud and quality',
    title: 'Cloud reviews and QA',
    problem: 'Cloud configuration and release workflows benefit from regular review.',
    solution: 'We can review AWS permissions, architecture, and test coverage against agreed needs.',
    execution: ['Review permissions and deployment paths', 'Check key workflows and test coverage', 'Share findings and prioritized actions'],
    tech: 'AWS IAM, Cloud Audits, QA',
    cta: 'Discuss a cloud review',
    visual: '/visuals/iam-guard.svg',
    hdr: 'from-blue-800 to-pink-600',
    icon: ShieldCheck,
  },
]

function SolutionCard({
  segment,
  active,
  onActivate,
  onDeactivate,
}: {
  segment: (typeof solutionSegments)[number]
  active: boolean
  onActivate: () => void
  onDeactivate: () => void
}) {
  const [focus, setFocus] = useState<'problem' | 'workflow'>('problem')
  const Icon = segment.icon
  return (
    <AsvaTiltCard
      className={`solution-tilt card flex flex-col overflow-hidden ${active ? 'focus-card-active' : ''}`}
      onFocusCapture={onActivate}
      onBlurCapture={onDeactivate}
      onClickCapture={onActivate}
    >
      <div className="solution-card-header border-b border-sky-100 bg-gradient-to-r from-[#EFF6FF] via-[#F0F9FF] to-[#FDF2F8] p-4 text-slate-800">
        <ProjectVisual src={segment.visual} alt={`${segment.title} application preview`} fallbackIcon={Icon} />
        <p className="text-[11px] font-black uppercase tracking-wider text-blue-800">{segment.badge}</p>
        <Icon size={26} className="mt-3 text-[#BE185D]" />
      </div>
      <div className="flex flex-1 flex-col p-5">
        <h2 className="text-lg font-black text-slate-900">{segment.title}</h2>
        <div className="mt-4 inline-flex w-fit rounded-lg border border-slate-200 bg-slate-50 p-1">
          {(['problem', 'workflow'] as const).map((view) => (
            <button
              key={view}
              type="button"
              aria-pressed={focus === view}
              onClick={() => {
                setFocus(view)
                onActivate()
              }}
              className={`min-h-11 rounded-md px-3 py-1.5 text-xs font-bold transition-colors ${
                focus === view ? 'bg-gradient-to-r from-blue-700 to-[#BE185D] text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {view === 'problem' ? 'Problem' : 'Workflow'}
            </button>
          ))}
        </div>
        <div key={focus} className="asva-focus-panel mt-3 min-h-32 rounded-xl border border-blue-100 bg-gradient-to-br from-blue-50/80 to-pink-50/80 p-4">
          {focus === 'problem' ? (
            <>
              <p className="focus-panel-label text-xs font-black uppercase tracking-wide text-[#9D174D]">Problem &amp; approach</p>
              <p className="mt-2 text-xs leading-5 text-slate-700">{segment.problem}</p>
              <p className="mt-2 text-xs leading-5 text-slate-600">{segment.solution}</p>
            </>
          ) : (
            <>
              <p className="focus-panel-label text-xs font-black uppercase tracking-wide text-[#9D174D]">Execution flow</p>
              <ol className="execution-steps mt-2 space-y-1.5 text-xs leading-5 text-slate-700">
                {segment.execution.map((step) => <li key={step}>{step}</li>)}
              </ol>
            </>
          )}
        </div>
        <p className="mt-3 text-xs font-bold text-blue-700">Key tech: {segment.tech}</p>
        <Link to="/contact" className="btn-primary card-action w-full text-xs">{segment.cta} <ArrowRight className="cta-arrow" size={15} /></Link>
      </div>
    </AsvaTiltCard>
  )
}

function Solutions() {
  const [activeCard, setActiveCard] = useState<number | null>(null)
  const gridRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const clearActive = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setActiveCard(null)
    }
    window.addEventListener('keydown', clearActive)
    return () => window.removeEventListener('keydown', clearActive)
  }, [])

  return (
    <Page className="page-solutions">
      <PageHero
        eyebrow="Solutions"
        title="Examples of problems we can work on"
        copy="These are starting points for a conversation. We shape the solution around your process, users, and technical constraints."
      />
      <section className="asva-section-reveal mx-auto max-w-7xl px-5 py-14">
        <div ref={gridRef} className={`focus-card-group responsive-card-grid grid gap-5 ${activeCard !== null ? 'has-focused-card' : ''}`}>
          {solutionSegments.map((segment, index) => (
            <SolutionCard
              key={segment.title}
              segment={segment}
              active={activeCard === index}
              onActivate={() => setActiveCard(index)}
              onDeactivate={() => {
                window.requestAnimationFrame(() => {
                  if (!gridRef.current?.contains(document.activeElement)) setActiveCard(null)
                })
              }}
            />
          ))}
        </div>
      </section>
    </Page>
  )
}

function DeliveryPipeline() {
  const [activeStep, setActiveStep] = useState(0)
  const activeStage = pipelineSteps[activeStep]
  return (
    <Page className="page-pipeline">
      <PageHero
        eyebrow="Delivery pipeline"
        title="A clear path from scope to handover"
        copy="The sequence can vary by project, but these are the checkpoints we use to keep work understandable and reviewable."
      />
      <section className="asva-section-reveal mx-auto max-w-6xl px-5 py-14">
        <div className="relative grid gap-3 md:grid-cols-4">
          <div className="step-track hidden md:block" aria-hidden="true">
            <div className="step-track-fill" style={{ '--step-progress': activeStep / (pipelineSteps.length - 1) } as React.CSSProperties} />
          </div>
          {pipelineSteps.map((step, index) => {
            const Icon = step.icon
            return (
              <button
                type="button"
                key={step.step}
                className="pipeline-stage card relative z-10 p-4 text-left"
                aria-current={activeStep === index ? 'step' : undefined}
                onClick={() => setActiveStep(index)}
              >
                <span className={`grid h-12 w-12 place-items-center rounded-xl ${activeStep === index ? 'bg-gradient-to-br from-blue-700 to-[#BE185D] text-white' : 'bg-blue-50 text-blue-700'}`}>
                    <Icon size={21} />
                </span>
                <span className="mt-4 block">
                    <span className="block text-xs font-bold uppercase tracking-wide text-[#BE185D]">Stage {index + 1}</span>
                    <span role="heading" aria-level={2} className="mt-1 block text-lg font-black text-slate-900">{step.step}</span>
                    <span className="mt-2 block text-sm leading-6 text-slate-600">{step.desc}</span>
                </span>
              </button>
            )
          })}
        </div>
        <div key={activeStage.step} className="asva-pop-in card mt-6 border-l-4 border-l-[#BE185D] p-6">
          <p className="text-xs font-black uppercase tracking-wide text-blue-700">Stage {activeStep + 1} deliverables &amp; checks</p>
          <h2 className="mt-1 text-xl font-black text-slate-900">{activeStage.step}</h2>
          <ul key={activeStage.step} className="pipeline-deliverables mt-4 grid gap-2 sm:grid-cols-3">
            {activeStage.checks.map((check) => (
              <li key={check} className="pipeline-deliverable rounded-lg border border-blue-100 bg-gradient-to-br from-white to-pink-50 px-3 py-2 text-sm text-slate-700">
                <Check size={15} className="mr-2 inline text-[#BE185D]" />{check}
              </li>
            ))}
          </ul>
        </div>
        <div className="mt-7 flex flex-wrap gap-3">
          <Link to="/contact" className="btn-primary">Talk about a project</Link>
          <Link to="/services" className="btn-outline">View services</Link>
        </div>
      </section>
    </Page>
  )
}

function CaseStudies() {
  const [selected, setSelected] = useState<(typeof studies)[number] | null>(null)
  const [activeStudy, setActiveStudy] = useState<(typeof studies)[number] | null>(null)
  const gridRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const clearActive = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setSelected(null)
        setActiveStudy(null)
      }
    }
    window.addEventListener('keydown', clearActive)
    return () => window.removeEventListener('keydown', clearActive)
  }, [])

  return (
    <Page className="page-cases">
      <PageHero
        eyebrow="Selected work"
        title="Projects and prototypes"
        copy="A selection of engineering work and prototypes across web, cloud, mobile, and applied data systems."
      />
      <section className="asva-section-reveal mx-auto max-w-7xl px-5 py-14">
        <div ref={gridRef} className={`focus-card-group responsive-card-grid grid gap-5 ${selected || activeStudy ? 'has-focused-card' : ''}`}>
          {studies.map((study) => {
            const Icon = study.icon
            return (
              <AsvaTiltCard
                key={study.title}
                className={`case-study-tilt h-full ${(selected?.title === study.title || activeStudy?.title === study.title) ? 'focus-card-active' : ''}`}
                onFocusCapture={() => setActiveStudy(study)}
                onBlurCapture={() => window.requestAnimationFrame(() => {
                  if (!gridRef.current?.contains(document.activeElement)) setActiveStudy(null)
                })}
              >
                <article
                  role="button"
                  tabIndex={0}
                  aria-haspopup="dialog"
                  onClick={() => {
                    setActiveStudy(study)
                    setSelected(study)
                  }}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' || event.key === ' ') {
                      event.preventDefault()
                      setActiveStudy(study)
                      setSelected(study)
                    }
                  }}
                  className="case-study-card card flex h-full flex-col overflow-hidden text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-600"
                >
                  <ProjectVisual src={study.visual} alt={`${study.title} application preview`} fallbackIcon={Icon} />
                    <div className="flex flex-1 flex-col p-5">
                    <h2 className="mt-2 text-lg font-black text-slate-900">{study.title}</h2>
                    <p className="mt-2 text-sm leading-6 text-slate-600">{study.summary}</p>
                    <div className="case-study-detail mt-3">
                      <p className="text-xs font-bold uppercase text-[#9D174D]">{study.tag}</p>
                      <p className="mt-1 text-xs leading-5 text-slate-600">{study.detail}</p>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {study.metrics.map((metric) => <span key={metric} className="rounded-full border border-blue-100 bg-blue-50 px-2 py-1 text-[10px] font-bold text-blue-800">{metric}</span>)}
                      </div>
                    </div>
                    <span className="mt-auto inline-flex items-center gap-1 pt-4 text-sm font-bold text-blue-700">Read overview <ArrowRight size={15} /></span>
                  </div>
                </article>
              </AsvaTiltCard>
            )
          })}
        </div>
      </section>
      {selected && <CaseDrawer study={selected} close={() => setSelected(null)} />}
    </Page>
  )
}

const team = [
  {
    name: 'Abhay Rajesh Patle',
    short: 'Abhay',
    photo: '/team/abhay.jpg',
    role: 'Founder · Technical Head',
    focus: 'System architecture, full-stack application development, AI and cloud integrations, and deployment. Core tools include Python, FastAPI, AWS, React, TypeScript, PyTorch, and XGBoost.',
    skills: 'Architecture, Full-Stack, AI/Cloud, Deployment · Python, FastAPI, AWS, React, TypeScript, PyTorch, XGBoost',
    linkedin: 'https://www.linkedin.com/in/abhay-patle-9622162aa',
    github: 'https://github.com/abhaypatle',
    color: 'from-blue-700 to-[#BE185D]',
  },
  {
    name: 'Aniket Patil',
    short: 'Aniket',
    photo: '/team/aniket.png',
    role: 'Founder · Design & Product Head',
    focus: 'Product interface design, branding, requirements, and frontend delivery. Core tools include React, TypeScript, Next.js, React Native, Zustand, WordPress, and PHP.',
    skills: 'UI/UX, Branding, Requirements, Delivery · React.js, TypeScript, Next.js, React Native, Zustand, WordPress, PHP · Java Full Stack Course with AI',
    linkedin: 'https://www.linkedin.com/in/aniket-patil-110303218/',
    github: 'https://github.com/aniket-patil',
    color: 'from-indigo-700 to-blue-600',
  },
  {
    name: 'Shubham Sharnagate',
    short: 'Shubham',
    photo: '/team/shubham.png',
    role: 'Founder · Business Head',
    focus: 'Client conversations, project planning, proposals, and business development, with a technical background in React, Node.js, Express, MongoDB, and SQL.',
    skills: 'Clients, Sales, Pricing, Proposals · React.js, Node.js, Express.js, MongoDB, SQL, Google Gemini API',
    linkedin: 'https://www.linkedin.com/in/shubham-sharnagate-a04532307/',
    github: 'https://github.com/shubhamsharnagate',
    color: 'from-purple-700 to-pink-600',
  },
  {
    name: 'Vedant S. Kharabe',
    short: 'Vedant',
    photo: '/team/vedant.jpg',
    role: 'Founder · QA & Operations Head',
    focus: 'Quality checks, project documentation, finance, and operations. Technical foundations include Python, Java, C++, SQL, HTML, and CSS.',
    skills: 'Testing, Documentation, Finance, Support · Python, Java, C++, C, SQL, HTML, CSS',
    linkedin: 'https://www.linkedin.com/in/vedant-kharabe-006254357/',
    github: 'https://github.com/vedantkharabe5-dot',
    color: 'from-blue-800 to-indigo-600',
  },
]

function TeamFounderCard({ founder, onSelect }: { founder: (typeof team)[number]; onSelect: () => void }) {
  return (
    <AsvaTiltCard className="rounded-2xl">
      <article
        role="button"
        tabIndex={0}
        aria-haspopup="dialog"
        className="card h-full w-full overflow-hidden text-center"
        onClick={onSelect}
        onKeyDown={(event) => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault()
            onSelect()
          }
        }}
      >
        <div className="founder-portrait-backdrop bg-white pt-6 pb-10">
          <FounderPortrait founder={founder} className="h-28 w-28 border-4 border-[#BE185D] shadow-lg sm:h-32 sm:w-32" />
        </div>
        <div className="px-5 pb-6 pt-2">
          <h2 className="text-lg font-black text-slate-900">{founder.name}</h2>
          <p className="mt-1 text-xs font-bold text-[#be185d]">{founder.role}</p>
          <p className="mt-3 min-h-20 text-xs leading-5 text-slate-600">{founder.skills}</p>
          <span className="mt-4 inline-block text-xs font-black text-blue-700">View profile <ArrowRight size={14} className="ml-1 inline" /></span>
        </div>
      </article>
    </AsvaTiltCard>
  )
}

function FounderPortrait({ founder, className }: { founder: (typeof team)[number]; className: string }) {
  const [imgBroken, setImgBroken] = useState(false)
  return (
    <div className={`founder-portrait relative mx-auto overflow-hidden rounded-full bg-white ${className}`}>
      {imgBroken
        ? <span className="grid h-full w-full place-items-center bg-white text-3xl font-black text-blue-700">{founder.short[0]}</span>
        : <img src={founder.photo} alt={founder.name} onError={() => setImgBroken(true)} className="h-full w-full bg-white object-cover object-top" />}
    </div>
  )
}

function TeamProfileModal({ founder, close }: { founder: (typeof team)[number]; close: () => void }) {
  const dialogRef = useRef<HTMLElement | null>(null)

  useEffect(() => {
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    dialogRef.current?.querySelector<HTMLElement>('[data-modal-close]')?.focus()

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        close()
        return
      }
      if (event.key !== 'Tab' || !dialogRef.current) return
      const controls = Array.from(dialogRef.current.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])',
      ))
      if (controls.length === 0) {
        event.preventDefault()
        return
      }
      const first = controls[0]
      const last = controls[controls.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = previousOverflow
      if (previousFocus?.isConnected) previousFocus.focus()
    }
  }, [close])

  return createPortal(
    <div
      className="asva-modal-backdrop fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-slate-950/65 p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) close()
      }}
    >
      <section ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby="team-profile-name" className="asva-modal-container asva-modal-container--compact asva-modal-pop card relative min-w-0">
        <div className="founder-profile-header relative border-b border-sky-100 bg-gradient-to-r from-[#EFF6FF] via-[#F0F9FF] to-[#FDF2F8] px-6 pb-8 pt-7 text-slate-900">
          <button type="button" data-modal-close onClick={close} className="absolute right-4 top-4 grid h-12 w-12 place-items-center rounded-full border border-blue-100 bg-white text-slate-600 hover:bg-blue-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-600" aria-label="Close profile">
            <X size={18} />
          </button>
          <FounderPortrait founder={founder} className="h-24 w-24 border-4 border-white shadow-sm" />
          <h2 id="team-profile-name" className="mt-4 text-2xl font-black">{founder.name}</h2>
          <p className="mt-1 text-sm font-bold text-[#BE185D]">{founder.role}</p>
        </div>
        <div className="p-6">
          <h3 className="text-xs font-black uppercase tracking-wide text-[#9D174D]">Core engineering focus</h3>
          <p className="mt-2 text-sm leading-6 text-slate-700">{founder.focus}</p>
          <div className="mt-6 grid grid-cols-2 gap-3">
            <a href={founder.linkedin} target="_blank" rel="noreferrer" className="btn-primary flex min-w-0 items-center justify-center gap-2 !py-2 text-sm">
              LinkedIn <ExternalLink size={14} />
            </a>
            <a href={founder.github} target="_blank" rel="noreferrer" className="btn-outline flex min-w-0 items-center justify-center gap-2 !py-2 text-sm">
              GitHub <ExternalLink size={14} />
            </a>
          </div>
        </div>
      </section>
    </div>,
    document.body,
  )
}

function Team() {
  const [selectedFounder, setSelectedFounder] = useState<(typeof team)[number] | null>(null)
  return (
    <Page className="page-team">
      <PageHero
        eyebrow="Leadership"
        title="Meet Our Team"
        copy="The people who plan, design, build, and support AsvaTech projects."
      />
      <section className="asva-section-reveal mx-auto max-w-7xl px-5 py-14">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {team.map((founder) => (
            <TeamFounderCard key={founder.name} founder={founder} onSelect={() => setSelectedFounder(founder)} />
          ))}
        </div>
      </section>
      {selectedFounder && <TeamProfileModal founder={selectedFounder} close={() => setSelectedFounder(null)} />}
    </Page>
  )
}

function Contact() {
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

function Legal({ kind }: { kind: 'privacy' | 'terms' }) {
  if (kind === 'privacy') {
    return (
      <Page>
        <PageHero
          eyebrow="Privacy"
          title="Privacy Policy"
          copy="How information submitted through this site is used."
        />
        <section className="asva-section-reveal mx-auto max-w-4xl space-y-6 px-5 py-14">
          <div className="card p-6 space-y-3 text-sm leading-6 text-slate-700">
            <h2 className="text-lg font-black text-slate-900">Information Collected</h2>
            <p>• Contact Form Data: Full name, work email, phone/WhatsApp number, and project brief.</p>
            <p>• Account Data: Information entered when registering or signing in.</p>
            <p>• Project Information: Details or files you choose to share while discussing work.</p>
          </div>
          <div className="card p-6 space-y-3 text-sm leading-6 text-slate-700">
            <h2 className="text-lg font-black text-slate-900">How Information Is Used</h2>
            <p>• To respond to enquiries, manage accounts, and discuss or deliver requested work.</p>
            <p>• Please do not submit passwords, payment details, or other sensitive information through the contact form.</p>
          </div>
          <div className="card p-6 space-y-2 text-sm leading-6 text-slate-700">
            <h2 className="text-lg font-black text-slate-900">Questions</h2>
            <p>
              For questions about information you have submitted, contact{' '}
              <a href={`mailto:${COMPANY_EMAIL}`} className="font-bold text-blue-700">{COMPANY_EMAIL}</a> or WhatsApp only:{' '}
              <span className="font-bold">{WHATSAPP_ONLY}</span>.
            </p>
          </div>
        </section>
      </Page>
    )
  }

  return (
    <Page>
      <PageHero
        eyebrow="Terms"
        title="Terms & Conditions"
        copy="Project-specific scope and commercial terms will be agreed with you before work begins."
      />
      <section className="asva-section-reveal mx-auto max-w-4xl space-y-6 px-5 py-14">
        <div className="card p-6 space-y-2 text-sm leading-6 text-slate-700">
          <h2 className="text-lg font-black text-slate-900">Scope and delivery</h2>
          <p>• Deliverables, review points, timing, and fees are agreed for each engagement.</p>
          <p>• Changes to scope may affect timing and cost and should be agreed before proceeding.</p>
        </div>
        <div className="card p-6 space-y-2 text-sm leading-6 text-slate-700">
          <h2 className="text-lg font-black text-slate-900">Third-party services and handover</h2>
          <p>• Any required hosting, domains, paid APIs, or other third-party costs will be discussed as part of the project scope.</p>
          <p>• Source code, assets, and handover arrangements will be described in the project agreement.</p>
        </div>
      </section>
    </Page>
  )
}

function Auth({ mode = 'login', founderOnly = false }: { mode?: 'login' | 'register' | 'forgot'; founderOnly?: boolean }) {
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
  const { loading, authError, authNotice, pendingEmail, otpPurpose, devOtp, otpOpen, setOtpOpen, handleAuthSubmit } = useBackendAuth(navigateForAccount)
  const submit = (e: FormEvent) => handleAuthSubmit(e, mode, password, workspace)

  return (
    <section className="grid min-h-screen lg:grid-cols-2">
      <div className="flex flex-col justify-between border-b border-blue-100 bg-gradient-to-br from-[#EFF6FF] via-[#F0F9FF] to-[#FDF2F8] p-8 text-slate-900 lg:border-b-0 lg:border-r lg:p-14">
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

      <div className="flex flex-col justify-between bg-gradient-to-br from-white/95 via-[#F8FBFF]/95 to-[#FDF2F8]/90 p-8 lg:p-12">
        <div className="flex justify-end text-xs font-bold text-slate-600">
          <Link to="/" className="text-blue-700 hover:underline">Back to Home</Link>
        </div>

        <div className="mx-auto my-6 w-full max-w-md rounded-2xl border border-blue-100 bg-white/90 p-7 shadow-sm backdrop-blur">
          {mode === 'forgot' ? (
            <>
              <h2 className="text-2xl font-black text-slate-900">Reset your password</h2>
              <p className="mt-1 text-xs text-slate-500">Enter your work email to receive a 6-digit OTP.</p>
              <form onSubmit={submit} className="mt-6 space-y-4" aria-busy={loading}>
                <div>
              <label htmlFor="auth-reset-email" className="mb-1.5 block text-xs font-bold text-slate-700">Work Email</label>
              <input id="auth-reset-email" required type="email" autoComplete="off" className="input" placeholder="Work Email" />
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
                <input id="auth-register-email" required type="email" autoComplete="off" className="input" placeholder="Work Email" />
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
                    <input id="auth-login-email" required type="email" autoComplete="off" className="input" placeholder="Work Email" />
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
                {loading && founderOnly && (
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

type PortalIdentity = {
  email: string
  name: string
  workspace?: string
}

function usePortalIdentity() {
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
      setError(new ApiError('No active account session.', 401))
      setLoading(false)
      return () => {
        active = false
      }
    }

    api.me()
      .then(({ user }) => {
        if (typeof user.email !== 'string' || !user.email.trim()) {
          throw new Error('Your account profile did not include an email address.')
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
          setError(err instanceof Error ? err : new Error('Unable to verify your account.'))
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

function PortalLoading({ message }: { message: string }) {
  return (
    <main className="page-canvas grid min-h-screen place-items-center p-6">
      <p className="text-sm font-bold text-slate-600">{message}</p>
    </main>
  )
}

function PortalError({ message, retry }: { message: string | Error; retry: () => void }) {
  const navigate = useNavigate()
  return (
    <main className="page-canvas grid min-h-screen place-items-center p-6">
      <div className="card max-w-md p-8 text-center">
        <p className="font-bold text-slate-700">{message instanceof Error ? message.message : message}</p>
        <div className="mt-5 flex flex-wrap justify-center gap-3">
          <button type="button" onClick={retry} className="btn-outline">
            <RefreshCw size={16} /> Retry
          </button>
          <button type="button" onClick={() => navigate('/')} className="btn-primary">Back to Home</button>
        </div>
      </div>
    </main>
  )
}

function SignOutButton() {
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
      <LogOut size={16} /> Sign out
    </button>
  )
}

function Workspace() {
  const { identity, loading, error, retry } = usePortalIdentity()
  if (loading) return <PortalLoading message="Verifying your account…" />
  if (error || !identity) return <PortalError message={error || 'Unable to verify your account.'} retry={retry} />
  if (!isFounderEmail(identity.email)) return <Navigate to="/client-portal" replace />

  return <FounderWorkspace identity={identity} />
}

function AdminPage() {
  const { identity, loading, error, retry } = usePortalIdentity()
  const navigate = useNavigate()
  if (loading) return <PortalLoading message="Verifying founder access…" />
  if (error || !identity) {
    const status = error instanceof ApiError ? error.status : null
    if (status === 401 || status === 403 || !getAuthToken()) {
      return <AccessMessage title="401 / 403 · Founder access required" message="Sign in with an authorized AsvaTech founder account to continue." />
    }
    return <PortalError message={error || "Unable to verify founder access."} retry={retry} />
  }
  if (!isFounderEmail(identity.email)) {
    return <AccessMessage title="403 · Founder access required" message="This dashboard is available only to authorized AsvaTech founders." />
  }
  return <AdminDashboard founderName={identity.name} onSignOut={() => { clearAuthToken(); localStorage.removeItem("asvatech_admin_email"); navigate("/"); }} />
}

function AccessMessage({ title, message }: { title: string; message: string }) {
  const navigate = useNavigate()
  return <main className="page-canvas grid min-h-screen place-items-center p-6">
    <section className="card max-w-lg p-8 text-center">
      <h1 className="text-2xl font-black">{title}</h1>
      <p className="mt-3 text-sm text-slate-600">{message}</p>
      <button type="button" className="btn-primary mt-6" onClick={() => navigate("/")}>Back to Home</button>
    </section>
  </main>
}

function NotFound() {
  const navigate = useNavigate()
  return <main className="page-canvas grid min-h-[70vh] place-items-center p-6">
    <section className="card max-w-lg p-8 text-center">
      <p className="section-label">404</p>
      <h1 className="mt-2 text-3xl font-black">Page not found</h1>
      <p className="mt-3 text-sm text-slate-600">The page you requested could not be found.</p>
      <button type="button" className="btn-primary mt-6" onClick={() => navigate("/")}>Back to Home</button>
    </section>
  </main>
}

function FounderWorkspace({ identity }: { identity: PortalIdentity }) {
  const live = useWorkspaceLive()
  const data = live.data
  const projects = data?.projects ?? []
  const activity = data?.activity ?? []
  const [adminOverview, setAdminOverview] = useState<Awaited<ReturnType<typeof api.adminOverview>> | null>(null)
  const [adminOverviewError, setAdminOverviewError] = useState<string | null>(null)

  useEffect(() => {
    api.adminOverview()
      .then(setAdminOverview)
      .catch((error: unknown) => setAdminOverviewError(error instanceof Error ? error.message : 'Dashboard summary is unavailable.'))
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
            <p className="section-label">Dashboard Overview</p>
            <h1 className="mt-2 text-3xl font-black">Welcome, {identity.name}</h1>
              <p className="mt-1 text-xs font-bold text-slate-500">
                <a href={OFFICIAL_CHANNELS.whatsapp} className="hover:text-[#9D174D]">WhatsApp only: {WHATSAPP_ONLY}</a>
                {' · '}<a href={`mailto:${COMPANY_EMAIL}`} className="hover:text-[#9D174D]">{COMPANY_EMAIL}</a>
              </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link to="/admin" className="btn-outline">
              <ShieldCheck size={17} /> Open Admin Dashboard
            </Link>
            <button type="button" onClick={live.refresh} disabled={live.loading} className="btn-outline">
              <RefreshCw size={16} /> {live.loading ? 'Refreshing…' : 'Refresh'}
            </button>
            <Link to="/contact" className="btn-primary">
              <BriefcaseBusiness size={17} /> New Proposal
            </Link>
          </div>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          <div className="card p-5">
            <p className="text-sm text-slate-500">Beginning</p>
            <p className="mt-2 text-3xl font-black">{adminOverview?.counts.beginning ?? '—'}</p>
          </div>
          <div className="card p-5">
            <p className="text-sm text-slate-500">In Progress</p>
            <p className="mt-2 text-3xl font-black">{adminOverview?.counts.in_progress ?? '—'}</p>
          </div>
          <div className="card p-5">
            <p className="text-sm text-slate-500">Completed</p>
            <p className="mt-2 text-3xl font-black">{adminOverview?.counts.completed ?? '—'}</p>
          </div>
        </div>

        <section className="card mt-4 flex flex-wrap items-center justify-between gap-5 p-5" aria-label="Financial overview">
          <div>
            <p className="text-sm font-bold text-slate-600">Financial overview</p>
            {adminOverviewError && <p role="status" className="mt-1 text-xs text-amber-700">{adminOverviewError}</p>}
          </div>
          <dl className="grid min-w-[min(100%,26rem)] flex-1 grid-cols-3 gap-3 text-sm">
            <div><dt className="text-slate-500">Agreed</dt><dd className="font-black">{adminOverview ? `₹${adminOverview.financials.agreed.toLocaleString('en-IN')}` : '—'}</dd></div>
            <div><dt className="text-slate-500">Received</dt><dd className="font-black text-emerald-700">{adminOverview ? `₹${adminOverview.financials.received.toLocaleString('en-IN')}` : '—'}</dd></div>
            <div><dt className="text-slate-500">Pending</dt><dd className="font-black text-[#BE185D]">{adminOverview ? `₹${adminOverview.financials.pending.toLocaleString('en-IN')}` : '—'}</dd></div>
          </dl>
        </section>

        <div className="mt-5 grid gap-5 lg:grid-cols-[2fr_1fr]">
          <div className="card p-6">
            <h2 className="font-black">Active projects</h2>
            {live.loading && <p className="mt-4 text-sm text-slate-600">Loading project data…</p>}
            {live.error && (
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3" role="alert">
                <p className="text-sm font-bold text-red-700">{live.error}</p>
                <button type="button" onClick={live.refresh} disabled={live.loading} className="btn-outline">
                  <RefreshCw size={16} /> Retry
                </button>
              </div>
            )}
            {!live.loading && !live.error && projects.length === 0 && (
              <p className="mt-4 text-sm text-slate-600">No project data is available yet.</p>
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
            <h2 className="font-black">Team activity</h2>
            {!live.loading && !live.error && activity.length === 0 && (
              <p className="mt-4 text-sm text-slate-600">No team activity is available yet.</p>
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

function ClientPortal() {
  const { identity, loading, error, retry } = usePortalIdentity()
  if (loading) return <PortalLoading message="Verifying your account…" />
  if (error || !identity) return <PortalError message={error || 'Unable to verify your account.'} retry={retry} />
  if (isFounderEmail(identity.email)) return <Navigate to="/workspace" replace />

  return <ClientPortalPage identity={identity} />
}

function ClientPortalPage({ identity }: { identity: PortalIdentity }) {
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
          setError(err instanceof Error ? err.message : 'Unable to load your client portal.')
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
              <RefreshCw size={16} /> {loading ? 'Refreshing…' : 'Refresh'}
            </button>
            <SignOutButton />
          </div>
        </div>
        <div className="py-10">
          <p className="section-label">Client portal</p>
          <h1 className="mt-2 text-3xl font-black">Welcome, {identity.name}</h1>
          <p className="mt-2 text-sm text-slate-600">{identity.email}</p>

          {loading ? (
            <div className="card mt-7 p-6 text-sm font-bold text-slate-600">Loading your projects and proposals…</div>
          ) : error ? (
            <div role="alert" className="card mt-7 flex flex-wrap items-center justify-between gap-4 p-6 text-sm font-bold text-red-700">
              <p>{error}</p>
              <button type="button" onClick={refresh} className="btn-outline shrink-0 text-slate-900">
                <RefreshCw size={16} /> Retry
              </button>
            </div>
          ) : (
            <>
              {portal && !portal.has_selected_project && (
                <div className="asva-pop-in card mt-7 border-l-4 border-l-[#BE185D] bg-gradient-to-r from-pink-50 to-white p-6">
                  <p className="font-black text-slate-900">Project not selected</p>
                  <p className="mt-1 text-sm text-slate-600">
                    Your submitted projects or proposals will appear here when available.
                  </p>
                </div>
              )}
              {projects.length > 0 && (
                <section className="card mt-7 p-6">
                  <h2 className="text-lg font-black">Your projects</h2>
                  <div className="mt-4 grid gap-3 md:grid-cols-2">
                    {projects.map((project, index) => (
                      <article key={project.id ?? `${project.name ?? project.title ?? 'project'}-${index}`} className="rounded-xl border border-slate-200 p-4">
                        <h3 className="font-bold text-slate-900">{project.name || project.title || 'Project'}</h3>
                        {project.status && <p className="mt-1 text-xs font-bold text-blue-700">{project.status}</p>}
                        {project.description && <p className="mt-2 text-sm text-slate-600">{project.description}</p>}
                      </article>
                    ))}
                  </div>
                </section>
              )}
              {proposals.length > 0 && (
                <section className="asva-pop-in card mt-5 border-t-2 border-t-[#BE185D] p-6">
                  <h2 className="text-lg font-black">Submitted proposals</h2>
                  <div className="mt-4 grid gap-3 md:grid-cols-2">
                    {proposals.map((proposal, index) => (
                      <article key={proposal.id ?? `${proposal.name ?? proposal.title ?? 'proposal'}-${index}`} className="rounded-xl border border-pink-100 bg-gradient-to-br from-white to-pink-50 p-4">
                        <h3 className="font-bold text-slate-900">{proposal.name || proposal.title || proposal.service_category || 'Proposal'}</h3>
                        {proposal.status && <p className="mt-1 text-xs font-bold text-blue-700">{proposal.status}</p>}
                        {proposal.description && <p className="mt-2 text-sm text-slate-600">{proposal.description}</p>}
                      </article>
                    ))}
                  </div>
                </section>
              )}
              {portal?.has_selected_project && projects.length === 0 && proposals.length === 0 && (
                <div className="card mt-7 p-6">
                  <p className="font-black text-slate-900">Your project is being prepared</p>
                  <p className="mt-1 text-sm text-slate-600">Your project and proposal details will appear here.</p>
                </div>
              )}
            </>
          )}

          <section className="mt-7 grid gap-4 sm:grid-cols-3">
            <Link to="/contact" className="btn-primary">Request a Project Quote <ArrowRight className="cta-arrow" size={16} /></Link>
            <Link to="/services" className="btn-outline">Services</Link>
            <Link to="/solutions" className="btn-outline">Solutions</Link>
          </section>
          <div className="mt-7 card p-6 text-sm text-slate-600">
            <h2 className="font-black text-slate-900">Contact AsvaTech</h2>
            <p className="mt-2"><a className="font-bold text-blue-700 hover:underline" href={`mailto:${COMPANY_EMAIL}`}>{COMPANY_EMAIL}</a></p>
            <p className="mt-1 font-bold">
              <a href={OFFICIAL_CHANNELS.whatsapp} className="hover:text-[#9D174D]">WhatsApp only: {WHATSAPP_ONLY}</a>
            </p>
          </div>
        </div>
      </div>
    </main>
  )
}

function ScrollTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return null
}

function AsvaRouteFrame({ children }: { children: ReactNode }) {
  const frameRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const root = frameRef.current
    if (!root) return
    const sections = Array.from(root.querySelectorAll<HTMLElement>('.asva-section-reveal'))
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) {
      sections.forEach((section) => section.setAttribute('data-visible', 'true'))
      return
    }

    sections.forEach((section) => section.setAttribute('data-visible', 'false'))
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const section = entry.target as HTMLElement
          section.setAttribute('data-visible', 'true')
          observer.unobserve(section)
        }
      })
    }, { threshold: 0.08, rootMargin: '0px 0px 80px 0px' })
    sections.forEach((section, index) => {
      section.style.transitionDelay = `${Math.min(index * 35, 180)}ms`
      observer.observe(section)
    })
    const revealFallback = window.setTimeout(() => {
      sections.forEach((section) => section.setAttribute('data-visible', 'true'))
      observer.disconnect()
    }, 1200)
    return () => {
      window.clearTimeout(revealFallback)
      observer.disconnect()
    }
  }, [])

  return <div ref={frameRef} className="asva-route-frame">{children}</div>
}

class ErrorBoundary extends Component<{ children: ReactNode }, { hasError: boolean }> {
  constructor(props: { children: ReactNode }) {
    super(props)
    this.state = { hasError: false }
  }
  static getDerivedStateFromError() {
    return { hasError: true }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="grid min-h-screen place-items-center p-6 text-center">
          <div>
            <h1 className="text-2xl font-black">Something went wrong</h1>
            <button type="button" onClick={() => window.location.reload()} className="btn-primary mt-4">
              Reload page
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

function AppInner() {
  const loc = useLocation()
  const [theme, setTheme] = useState<'light' | 'dark'>(() => (
    localStorage.getItem('asvatech-theme') === 'dark' ? 'dark' : 'light'
  ))
  const standalone = ['/admin', '/admin/login', '/login', '/register', '/forgot-password', '/workspace', '/client-portal'].includes(loc.pathname)
  useEffect(() => {
    document.documentElement.dataset.theme = theme
    localStorage.setItem('asvatech-theme', theme)
    document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')?.setAttribute(
      'content',
      theme === 'dark' ? '#0B1530' : '#F8FAFC',
    )
  }, [theme])
  useEffect(() => {
    const motionPreference = window.matchMedia('(min-width: 769px) and (hover: hover) and (prefers-reduced-motion: no-preference)')
    if (!motionPreference.matches) return
    let frame = 0
    let x = 0
    let y = 0
    const root = document.documentElement
    const updatePointer = (event: PointerEvent) => {
      if (!motionPreference.matches) return
      x = ((event.clientX / window.innerWidth) - .5) * 18
      y = ((event.clientY / window.innerHeight) - .5) * 18
      if (frame) return
      frame = window.requestAnimationFrame(() => {
        root.style.setProperty('--ambient-x', `${x}px`)
        root.style.setProperty('--ambient-y', `${y}px`)
        frame = 0
      })
    }
    window.addEventListener('pointermove', updatePointer, { passive: true })
    return () => {
      window.removeEventListener('pointermove', updatePointer)
      if (frame) window.cancelAnimationFrame(frame)
      root.style.removeProperty('--ambient-x')
      root.style.removeProperty('--ambient-y')
    }
  }, [])
  const toggleTheme = () => setTheme((current) => current === 'light' ? 'dark' : 'light')
  return (
    <>
      <ScrollTop />
      {!standalone && <Header theme={theme} onToggleTheme={toggleTheme} />}
      {standalone && <ThemeToggleButton theme={theme} onToggle={toggleTheme} className="fixed bottom-4 right-4 z-50 shadow-lg" />}
      <AsvaRouteFrame key={loc.pathname}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/services" element={<Services />} />
          <Route path="/solutions" element={<Solutions />} />
          <Route path="/pipeline" element={<DeliveryPipeline />} />
          <Route path="/cases" element={<CaseStudies />} />
          <Route path="/case-studies" element={<Navigate to="/cases" replace />} />
          <Route path="/team" element={<Team />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/privacy-policy" element={<Legal kind="privacy" />} />
          <Route path="/terms" element={<Legal kind="terms" />} />
          <Route path="/404" element={<NotFound />} />
          <Route path="/admin/login" element={<Auth founderOnly />} />
          <Route path="/admin" element={<AdminPage />} />
          <Route path="/login" element={<Navigate to="/admin/login" replace />} />
          <Route path="/register" element={<Navigate to="/" replace />} />
          <Route path="/forgot-password" element={<Navigate to="/admin/login" replace />} />
          <Route path="/workspace" element={<Workspace />} />
          <Route path="/client-portal" element={<ClientPortal />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </AsvaRouteFrame>
      {!standalone && <Footer />}
    </>
  )
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppInner />
    </ErrorBoundary>
  )
}
