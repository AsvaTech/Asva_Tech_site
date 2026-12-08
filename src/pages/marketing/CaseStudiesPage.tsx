import { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Activity, ArrowRight, HeartHandshake, Layers, ShieldCheck, ShoppingBag, Smartphone, X } from 'lucide-react'
import { Link } from 'react-router-dom'
import { MarketingPageCta, MarketingPageHero, Page, ProjectVisual } from '../../components/ui/PageElements'
import enUS from '../../locales'

const studyIcons = [Activity, ShieldCheck, HeartHandshake, ShoppingBag, Layers, Smartphone, Layers] as const
const studyTech = [
  ['Python', 'XGBoost', 'SHAP', 'FastAPI'],
  ['Python', 'AWS Lambda', 'Amazon Bedrock', 'Boto3', 'IAM'],
  ['React', 'Node.js', 'Express.js', 'MongoDB', 'FastAPI', 'Pytest'],
  ['WordPress', 'Elementor', 'PHP', 'HubSpot', 'WP Rocket', 'Smush', 'Cron Jobs'],
  ['React.js', 'TypeScript', 'Axios', 'Tailwind CSS'],
  ['React Native', 'Axios', 'Context API', 'Zustand'],
  ['HTML', 'CSS', 'JavaScript'],
]
export const studies = enUS.caseStudies.items.map((study, index) => ({
  ...study,
  tech: studyTech[index],
  visual: study.visual,
  icon: studyIcons[index],
}))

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
        <button type="button" data-drawer-close onClick={close} className="icon-button ml-auto grid place-items-center rounded-full border text-slate-600 hover:bg-slate-50" aria-label={enUS.caseStudies.close}>
          <X size={18} />
        </button>
        <ProjectVisual src={study.visual} alt={`${study.title} application preview`} fallbackIcon={IconComp} />
        <p className="mt-7 section-label">{study.tag}</p>
        <h2 id="case-drawer-title" className="mt-2 text-3xl font-black">{study.title}</h2>
        <p className="mt-1 text-xs font-bold text-slate-500">{study.client}</p>
        <div className="case-study-detail-block mt-5">
          <p className="case-study-field-label">{enUS.caseStudies.problem}</p>
          <p className="mt-1 leading-7 text-slate-600">{study.summary}</p>
        </div>
        <div className="case-study-detail-block mt-4">
          <p className="case-study-field-label">{enUS.caseStudies.architecture}</p>
          <p className="mt-1 leading-7 text-slate-600">{study.detail}</p>
        </div>
        <div className="mt-6 flex flex-wrap gap-2">
          {study.tech.map((t) => (
            <span key={t} className="rounded-full bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-700">
              {t}
            </span>
          ))}
        </div>
        <div className="case-study-detail-block mt-5">
          <p className="case-study-field-label">{enUS.caseStudies.outcome}</p>
          <p className="mt-1 text-sm leading-6 text-slate-700">{study.outcome}</p>
        </div>
        <Link onClick={close} to="/contact" className="btn-primary mt-8 w-full">
          {enUS.caseStudies.requestProposal}
        </Link>
      </aside>
    </div>,
    document.body,
  )
}

export function CaseStudies() {
  const [selected, setSelected] = useState<(typeof studies)[number] | null>(null)
  const [category, setCategory] = useState(enUS.caseStudies.allCategories)
  const categories = [enUS.caseStudies.allCategories, ...new Set(studies.map((study) => study.category))]
  const visibleStudies = category === enUS.caseStudies.allCategories ? studies : studies.filter((study) => study.category === category)
  const closeSelected = useCallback(() => setSelected(null), [])
  const featuredStudy = studies[0]

  return (
    <Page className="page-cases">
      <MarketingPageHero
        eyebrow={enUS.caseStudies.eyebrow}
        titleLead={enUS.caseStudies.heroTitleLead}
        titleHighlight={enUS.caseStudies.heroTitleHighlight}
        copy={enUS.caseStudies.description}
        pointsLabel={enUS.caseStudies.heroPointsLabel}
        points={enUS.caseStudies.heroPoints}
        actions={(
          <>
            <Link to="/contact" className="home-action home-action-primary">
              {enUS.home.talkProject}<ArrowRight size={17} className="cta-arrow" />
            </Link>
            <a href="#case-study-list" className="home-action home-action-secondary">{enUS.caseStudies.catalogEyebrow}</a>
          </>
        )}
        panelLabel={enUS.caseStudies.heroPanelLabel}
        panelMeta={enUS.caseStudies.heroPanelCount.replace('{count}', String(studies.length))}
      >
        <div className="marketing-hero-showcase">
          <div className="marketing-hero-art">
            <img src={featuredStudy.visual} alt={`${featuredStudy.title} project preview`} />
          </div>
          <div className="marketing-hero-feature">
            <p className="section-label">{enUS.caseStudies.heroFeatureLabel}</p>
            <p className="marketing-hero-feature-title">{featuredStudy.title}</p>
            <p className="marketing-hero-feature-copy">{featuredStudy.summary}</p>
          </div>
        </div>
        <ol className="marketing-hero-steps">
          {featuredStudy.metrics.slice(0, 3).map((metric, index) => (
            <li key={metric}><span>{String(index + 1).padStart(2, '0')}</span><b>{metric}</b></li>
          ))}
        </ol>
      </MarketingPageHero>
      <section id="case-study-list" aria-labelledby="case-study-list-title" className="asva-section-reveal mx-auto max-w-7xl px-5 py-14 sm:py-18">
        <div className="home-section-heading mb-8">
          <p className="section-label">{enUS.caseStudies.catalogEyebrow}</p>
          <h2 id="case-study-list-title" className="home-section-title mt-3">{enUS.caseStudies.catalogTitle}</h2>
          <p className="home-section-copy mt-3">{enUS.caseStudies.catalogDescription}</p>
        </div>
        <div className="case-study-filters mb-7 flex flex-wrap gap-2" role="group" aria-label={enUS.caseStudies.filterLabel}>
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
                      <h3>{enUS.caseStudies.problem}</h3>
                      <p>{study.summary}</p>
                    </section>
                    <section>
                      <h3>{enUS.caseStudies.architecture}</h3>
                      <p>{study.detail}</p>
                      <div className="case-study-tech-list">{study.stack.map((item) => <span key={item}>{item}</span>)}</div>
                    </section>
                    <section className="case-study-evidence">
                      <h3>{enUS.caseStudies.outcome}</h3>
                      <p>{study.outcome}</p>
                      <div className="case-study-metrics">
                        <strong>{enUS.caseStudies.documentedOutputs.replace('{count}', String(study.metrics.length))}</strong>
                        {study.metrics.map((metric) => <span key={metric}>{metric}</span>)}
                      </div>
                    </section>
                  </div>
                  <button type="button" aria-haspopup="dialog" onClick={() => setSelected(study)} className="case-study-open mt-5">
                    {enUS.caseStudies.readCase} <ArrowRight size={16} />
                  </button>
                </div>
              </article>
            )
          })}
        </div>
      </section>
      <MarketingPageCta
        eyebrow={enUS.caseStudies.closingEyebrow}
        title={enUS.caseStudies.closingTitle}
        copy={enUS.caseStudies.closingDescription}
        actions={(
          <>
            <Link to="/contact" className="home-action home-action-primary">
              {enUS.caseStudies.closingAction}<ArrowRight size={17} className="cta-arrow" />
            </Link>
            <Link to="/services" className="home-action home-action-secondary">{enUS.home.exploreServices}</Link>
          </>
        )}
      />
      {selected && <CaseDrawer study={selected} close={closeSelected} />}
    </Page>
  )
}
