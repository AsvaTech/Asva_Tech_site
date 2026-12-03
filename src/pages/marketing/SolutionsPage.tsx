import { useEffect, useRef, useState } from 'react'
import { ArrowRight, Layers, Rocket, ShieldCheck, ShoppingBag } from 'lucide-react'
import { Link } from 'react-router-dom'
import { AsvaTiltCard } from '../../components/ui/AsvaTiltCard'
import { Page, PageHero, ProjectVisual } from '../../components/ui/PageElements'

export const solutionSegments = [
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

export function SolutionCard({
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

export function Solutions() {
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
