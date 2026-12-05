import { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Activity, ArrowRight, HeartHandshake, Layers, ShieldCheck, ShoppingBag, Smartphone, X } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Page, PageHero, ProjectVisual } from '../../components/ui/PageElements'

export const studies = [
  {
    title: 'Civic Pulse',
    category: 'AI & Data',
    tag: 'AI · Risk Analysis',
    client: 'Decision-support prototype',
    summary: 'A risk assessment concept using machine learning and structured data to support operational review.',
    detail: 'A prototype exploring interpretable risk scores, model explanations, and an API for presenting findings for review.',
    outcome: 'Risk assessment, model explanations, and an API define three review capabilities.',
    metrics: ['Risk assessment', 'Model explanations', 'API design'],
    stack: ['Python', 'XGBoost', 'SHAP', 'FastAPI'],
    tech: ['Python', 'XGBoost', 'SHAP', 'FastAPI'],
    visual: '/visuals/civic-pulse.svg',
    icon: Activity,
    color: 'from-blue-700 via-blue-600 to-[#BE185D]',
  },
  {
    title: 'IAM Guard AI Auditor v2.0',
    category: 'Cloud & Security',
    tag: 'AWS · Cloud Security',
    client: 'Cloud security prototype',
    summary: 'A serverless tool to review AWS IAM policies and highlight permissions that may need attention.',
    detail: 'The prototype processes IAM policy documents, provides review notes, and suggests least-privilege changes for an engineer to assess.',
    outcome: 'Policy review, risk notes, and remediation suggestions form a three-part review workflow.',
    metrics: ['Policy review', 'Risk notes', 'Remediation suggestions'],
    stack: ['Python', 'AWS Lambda', 'Amazon Bedrock', 'Boto3'],
    tech: ['Python', 'AWS Lambda', 'Amazon Bedrock', 'Boto3', 'IAM'],
    visual: '/visuals/iam-guard.svg',
    icon: ShieldCheck,
    color: 'from-indigo-700 via-blue-600 to-[#BE185D]',
  },
  {
    title: 'SAHARA',
    category: 'AI & Health',
    tag: 'AI · Mental Healthcare',
    client: 'Wellness platform concept',
    summary: 'A wellness platform concept combining mood tracking, screening questionnaires, and clear escalation pathways.',
    detail: 'The project explores a full-stack wellness experience with screening tools, private user accounts, and a separate service for review and escalation workflows.',
    outcome: 'Mood tracking, screening tools, and escalation pathways are represented in the concept.',
    metrics: ['Mood tracking', 'Screening tools', 'Escalation workflow'],
    stack: ['React', 'Node.js', 'MongoDB', 'FastAPI'],
    tech: ['React', 'Node.js', 'Express.js', 'MongoDB', 'FastAPI', 'Pytest'],
    visual: '/visuals/sahara.svg',
    icon: HeartHandshake,
    color: 'from-purple-700 via-indigo-600 to-pink-600',
  },
  {
    title: 'MDS E-Commerce Website',
    category: 'Commerce',
    tag: 'E-Commerce · WordPress & PHP',
    client: 'E-commerce implementation',
    summary: 'A WordPress storefront update with custom PHP integrations, customer chat, and catalog workflows.',
    detail: 'Work included storefront page updates, third-party chat integration, catalog and pricing workflows, scheduled tasks, transactional email, and performance-focused configuration.',
    outcome: 'Storefront updates, catalog workflows, and integrations are documented as three delivery areas.',
    metrics: ['Storefront updates', 'Catalog workflows', 'Integrations'],
    stack: ['WordPress', 'Elementor', 'PHP', 'HubSpot'],
    tech: ['WordPress', 'Elementor', 'PHP', 'HubSpot', 'WP Rocket', 'Smush', 'Cron Jobs'],
    visual: '/visuals/mds-commerce.svg',
    icon: ShoppingBag,
    color: 'from-blue-700 via-violet-600 to-pink-600',
  },
  {
    title: 'E-Commerce Marketplace Platform',
    category: 'Commerce',
    tag: 'Frontend · React & TypeScript',
    client: 'E-commerce product prototype',
    summary: 'A responsive storefront prototype with product filtering, cart management, and inventory views.',
    detail: 'Built around reusable React and TypeScript components, with product discovery, cart flows, inventory updates, and responsive layouts.',
    outcome: 'Product filtering, cart management, and inventory views are included in the prototype.',
    metrics: ['Product filtering', 'Cart flow', 'Inventory views'],
    stack: ['React.js', 'TypeScript', 'Axios', 'Tailwind CSS'],
    tech: ['React.js', 'TypeScript', 'Axios', 'Tailwind CSS'],
    visual: '/visuals/marketplace.svg',
    icon: Layers,
    color: 'from-blue-700 to-indigo-600',
  },
  {
    title: 'Crowdsourced Mobile App (React Native)',
    category: 'Mobile',
    tag: 'Mobile · React Native',
    client: 'Mobile application prototype',
    summary: 'A React Native feed concept with interest-based discovery and role-based content.',
    detail: 'The prototype combines a dynamic feed, notifications, and shared client-side state.',
    outcome: 'Feed discovery, notifications, and role-based content shape the prototype experience.',
    metrics: ['Dynamic feed', 'Content discovery', 'Role-based content'],
    stack: ['React Native', 'Axios', 'Zustand', 'Context API'],
    tech: ['React Native', 'Axios', 'Context API', 'Zustand'],
    visual: '/visuals/crowd-mobile.svg',
    icon: Smartphone,
    color: 'from-indigo-600 to-pink-600',
  },
  {
    title: 'Catalog Finder',
    category: 'Web Product',
    tag: 'Web · Real Estate',
    client: 'Real-estate discovery concept',
    summary: 'A catalogue discovery concept with saved criteria and practical result filters.',
    detail: 'The concept focuses on product discovery, saved search preferences, and ways to compare listings.',
    outcome: 'Saved criteria, search filters, and product discovery are the three documented capabilities.',
    metrics: ['Saved Criteria', 'Search Filters', 'Product Discovery'],
    stack: ['HTML', 'CSS', 'JavaScript'],
    tech: ['HTML', 'CSS', 'JavaScript'],
    visual: '/visuals/catalog-finder.svg',
    icon: Layers,
    color: 'from-slate-800 to-blue-700',
  },
]

export function CaseDrawer({ study, close }: { study: (typeof studies)[number]; close: () => void }) {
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
      <aside ref={drawerRef} role="dialog" aria-modal="true" aria-labelledby="case-drawer-title" onMouseDown={(e) => e.stopPropagation()} className="asva-modal-container case-study-modal asva-modal-pop card p-7 shadow-2xl">
        <button type="button" data-drawer-close onClick={close} className="icon-button ml-auto grid place-items-center rounded-full border text-slate-600 hover:bg-slate-50" aria-label="Close case study">
          <X size={18} />
        </button>
        <div className="case-study-preview-card"><ProjectVisual src={study.visual} alt={`${study.title} application preview`} fallbackIcon={IconComp} /></div>
        <p className="mt-7 section-label">{study.tag}</p>
        <h2 id="case-drawer-title" className="mt-2 text-3xl font-black">{study.title}</h2>
        <p className="mt-1 text-xs font-bold text-slate-500">{study.client}</p>
        <div className="case-study-detail-block mt-5">
          <p className="case-study-field-label">Problem</p>
          <p className="mt-1 leading-7 text-slate-600">{study.summary}</p>
        </div>
        <div className="case-study-detail-block mt-4">
          <p className="case-study-field-label">Architecture overview</p>
          <p className="mt-1 leading-7 text-slate-600">{study.detail}</p>
        </div>
        <div className="mt-6 flex flex-wrap gap-2">
          {study.tech.map((t) => (
            <span key={t} className="case-study-modal-tech-pill rounded-full bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-700">
              {t}
            </span>
          ))}
        </div>
        <div className="case-study-detail-block case-study-audit-card mt-5">
          <p className="case-study-field-label">Outcome / evidence</p>
          <p className="mt-1 text-sm leading-6 text-slate-700">{study.outcome}</p>
        </div>
        <Link onClick={close} to="/contact" className="btn-primary mt-8 w-full">
          Request a Proposal
        </Link>
      </aside>
    </div>,
    document.body,
  )
}

export function CaseStudies() {
  const [selected, setSelected] = useState<(typeof studies)[number] | null>(null)
  const [category, setCategory] = useState('All')
  const categories = ['All', ...new Set(studies.map((study) => study.category))]
  const visibleStudies = category === 'All' ? studies : studies.filter((study) => study.category === category)
  const closeSelected = useCallback(() => setSelected(null), [])

  return (
    <Page className="page-cases">
      <PageHero
        eyebrow="Selected work"
        title="Projects and prototypes"
        copy="A selection of engineering work and prototypes across web, cloud, mobile, and applied data systems."
      />
      <section className="asva-section-reveal mx-auto max-w-7xl px-5 py-14">
        <div className="case-study-filters mb-7 flex flex-wrap gap-2" role="group" aria-label="Filter case studies by category">
          {categories.map((item) => (
            <button key={item} type="button" aria-pressed={category === item} onClick={() => setCategory(item)} className={`case-study-filter ${category === item ? 'is-active' : ''}`}>
              {item}
            </button>
          ))}
        </div>
        <div key={category} className="case-study-showcase-list">
          {visibleStudies.map((study, index) => {
            const Icon = study.icon
            return (
              <article key={study.title} className="case-study-showcase card" style={{ '--case-delay': `${Math.min(index * 45, 180)}ms` } as React.CSSProperties}>
                <div className="case-study-showcase-visual">
                  <ProjectVisual src={study.visual} alt={`${study.title} application preview`} fallbackIcon={Icon} />
                </div>
                <div className="case-study-showcase-content">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="case-study-category">{study.category}</p>
                    <p className="case-study-client">{study.client}</p>
                  </div>
                  <h2 className="mt-2 text-xl font-black text-slate-900">{study.title}</h2>
                  <div className="case-study-facts mt-4">
                    <section>
                      <h3>Problem</h3>
                      <p>{study.summary}</p>
                    </section>
                    <section>
                      <h3>Architecture &amp; stack</h3>
                      <p>{study.detail}</p>
                      <div className="case-study-tech-list">{study.stack.map((item) => <span key={item}>{item}</span>)}</div>
                    </section>
                    <section className="case-study-evidence">
                      <h3>Outcome / evidence</h3>
                      <p>{study.outcome}</p>
                      <div className="case-study-metrics">
                        <strong>{study.metrics.length} documented outputs</strong>
                        {study.metrics.map((metric) => <span key={metric}>{metric}</span>)}
                      </div>
                    </section>
                  </div>
                  <button type="button" aria-haspopup="dialog" onClick={() => setSelected(study)} className="case-study-open mt-5">
                    Read case study <ArrowRight size={16} />
                  </button>
                </div>
              </article>
            )
          })}
        </div>
      </section>
      {selected && <CaseDrawer study={selected} close={closeSelected} />}
    </Page>
  )
}
