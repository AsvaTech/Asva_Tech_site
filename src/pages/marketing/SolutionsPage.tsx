import { useEffect, useRef, useState } from 'react'
import { ArrowRight, Layers, Rocket, ShieldCheck, ShoppingBag } from 'lucide-react'
import { Link } from 'react-router-dom'
import { AsvaTiltCard } from '../../components/ui/AsvaTiltCard'
import { MarketingPageCta, MarketingPageHero, Page, ProjectVisual } from '../../components/ui/PageElements'
import enUS from '../../locales'

const solutionIcons = [ShoppingBag, Rocket, Layers, ShieldCheck] as const
const solutionVisuals = [
  '/visuals/marketplace.svg',
  '/visuals/service-web.svg',
  '/visuals/catalog-finder.svg',
  '/visuals/iam-guard.svg',
]
const solutionHeaders = [
  'from-blue-700 to-[#BE185D]',
  'from-indigo-700 to-blue-600',
  'from-purple-700 to-indigo-600',
  'from-blue-800 to-pink-600',
]
export const solutionSegments = enUS.solutions.items.map((segment, index) => ({
  ...segment,
  visual: solutionVisuals[index],
  hdr: solutionHeaders[index],
  icon: solutionIcons[index],
}))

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
              {view === 'problem' ? enUS.solutions.problemTab : enUS.solutions.workflowTab}
            </button>
          ))}
        </div>
        <div key={focus} className="asva-focus-panel mt-3 min-h-32 rounded-xl border border-blue-100 bg-gradient-to-br from-blue-50/80 to-pink-50/80 p-4">
          {focus === 'problem' ? (
            <>
              <p className="focus-panel-label text-xs font-black uppercase tracking-wide text-[#9D174D]">{enUS.solutions.problemHeading}</p>
              <p className="mt-2 text-xs leading-5 text-slate-700">{segment.problem}</p>
              <p className="mt-2 text-xs leading-5 text-slate-600">{segment.solution}</p>
            </>
          ) : (
            <>
              <p className="focus-panel-label text-xs font-black uppercase tracking-wide text-[#9D174D]">{enUS.solutions.workflowHeading}</p>
              <ol className="execution-steps mt-2 space-y-1.5 text-xs leading-5 text-slate-700">
                {segment.execution.map((step) => <li key={step}>{step}</li>)}
              </ol>
            </>
          )}
        </div>
        <p className="mt-3 text-xs font-bold text-blue-700">{enUS.solutions.techLabel} {segment.tech}</p>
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

  const featuredSolution = solutionSegments[0]

  return (
    <Page className="page-solutions">
      <MarketingPageHero
        eyebrow={enUS.solutions.eyebrow}
        titleLead={enUS.solutions.heroTitleLead}
        titleHighlight={enUS.solutions.heroTitleHighlight}
        copy={enUS.solutions.description}
        pointsLabel={enUS.solutions.heroPointsLabel}
        points={enUS.solutions.heroPoints}
        actions={(
          <>
            <Link to="/contact" className="home-action home-action-primary">
              {enUS.home.talkProject}<ArrowRight size={17} className="cta-arrow" />
            </Link>
            <a href="#solution-examples" className="home-action home-action-secondary">{enUS.solutions.catalogEyebrow}</a>
          </>
        )}
        panelLabel={enUS.solutions.heroPanelLabel}
        panelMeta={enUS.solutions.heroPanelCount.replace('{count}', String(solutionSegments.length))}
      >
        <div className="marketing-hero-showcase">
          <div className="marketing-hero-art">
            <img src={featuredSolution.visual} alt={`${featuredSolution.title} application preview`} />
          </div>
          <div className="marketing-hero-feature">
            <p className="section-label">{enUS.solutions.heroFeatureLabel}</p>
            <p className="marketing-hero-feature-title">{featuredSolution.title}</p>
            <p className="marketing-hero-feature-copy">{featuredSolution.problem}</p>
          </div>
        </div>
        <ol className="marketing-hero-steps">
          {featuredSolution.execution.map((step, index) => (
            <li key={step}><span>{String(index + 1).padStart(2, '0')}</span><b>{step}</b></li>
          ))}
        </ol>
      </MarketingPageHero>
      <section id="solution-examples" aria-labelledby="solution-examples-title" className="asva-section-reveal mx-auto max-w-7xl px-5 py-14 sm:py-18">
        <div className="home-section-heading mb-8">
          <p className="section-label">{enUS.solutions.catalogEyebrow}</p>
          <h2 id="solution-examples-title" className="home-section-title mt-3">{enUS.solutions.catalogTitle}</h2>
          <p className="home-section-copy mt-3">{enUS.solutions.catalogDescription}</p>
        </div>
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
      <MarketingPageCta
        eyebrow={enUS.solutions.closingEyebrow}
        title={enUS.solutions.closingTitle}
        copy={enUS.solutions.closingDescription}
        actions={(
          <>
            <Link to="/contact" className="home-action home-action-primary">
              {enUS.solutions.closingAction}<ArrowRight size={17} className="cta-arrow" />
            </Link>
            <Link to="/services" className="home-action home-action-secondary">{enUS.home.exploreServices}</Link>
          </>
        )}
      />
    </Page>
  )
}
