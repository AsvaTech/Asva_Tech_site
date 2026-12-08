import { useEffect, useRef, useState } from 'react'
import { ArrowRight, Check, Code2, Cpu, Globe, Palette, Smartphone, TestTube2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import { AsvaTiltCard } from '../../components/ui/AsvaTiltCard'
import { MarketingPageHero, Page, ProjectVisual } from '../../components/ui/PageElements'
import enUS from '../../locales'

const serviceIcons = [Globe, Code2, TestTube2, Cpu, Smartphone, Palette] as const
const engagementIcons = [Code2, Globe, TestTube2] as const
const serviceVisuals = [
  '/visuals/mds-commerce.svg',
  '/visuals/civic-pulse.svg',
  '/visuals/iam-guard.svg',
  '/visuals/cloud-automation.svg',
  '/visuals/crowd-mobile.svg',
  '/visuals/design-system.svg',
]
export const serviceList = enUS.services.items.map((service, index) => ({
  ...service,
  icon: serviceIcons[index],
  visual: serviceVisuals[index],
}))

export function Services() {
  const [filter, setFilter] = useState(enUS.services.filters[0])
  const filtersRef = useRef<HTMLDivElement>(null)
  const [filterIndicator, setFilterIndicator] = useState({ left: 0, width: 0 })
  const visible = filter === enUS.services.filters[0] ? serviceList : serviceList.filter((s) => s.phase === filter)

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
      <MarketingPageHero
        eyebrow={enUS.services.eyebrow}
        titleLead={enUS.services.title}
        titleHighlight={enUS.services.titleHighlight}
        copy={enUS.services.description}
        pointsLabel={enUS.services.heroPointsLabel}
        points={enUS.services.heroPoints}
        actions={(
          <>
            <Link to="/contact" className="home-action home-action-primary">
              {enUS.home.talkProject}<ArrowRight size={17} className="cta-arrow" />
            </Link>
            <a href="#service-catalog" className="home-action home-action-secondary">
              {enUS.services.browseServices}
            </a>
          </>
        )}
        panelLabel={enUS.services.heroPanelLabel}
        panelMeta={enUS.services.heroServiceCount.replace('{count}', String(serviceList.length))}
      >
        <div className="marketing-hero-showcase">
          <div className="marketing-hero-art">
            <img src="/visuals/solution-blueprint.svg" alt={enUS.services.heroPanelAlt} loading="eager" />
          </div>
          <div className="marketing-hero-feature">
            <p className="section-label">{enUS.services.heroFeatureLabel}</p>
            <p className="marketing-hero-feature-title">{enUS.services.heroFeatureTitle}</p>
            <p className="marketing-hero-feature-copy">{enUS.services.heroFeatureCopy}</p>
          </div>
        </div>
        <ol className="marketing-hero-steps">
          {enUS.services.heroSteps.map((step, index) => (
            <li key={step}>
              <span>{String(index + 1).padStart(2, '0')}</span>
              <b>{step}</b>
            </li>
          ))}
        </ol>
      </MarketingPageHero>

      <section id="service-catalog" aria-labelledby="service-catalog-title" className="services-catalog asva-section-reveal mx-auto max-w-7xl px-5 py-14 sm:py-20">
        <div className="services-catalog-heading">
          <div className="home-section-heading">
            <p className="section-label">{enUS.services.catalogEyebrow}</p>
            <h2 id="service-catalog-title" className="home-section-title mt-3">{enUS.services.catalogTitle}</h2>
            <p className="home-section-copy mt-3">{enUS.services.catalogDescription}</p>
          </div>
          <p className="services-results-count" aria-live="polite">
            {enUS.services.resultsCount.replace('{count}', String(visible.length))}
          </p>
        </div>

        <div className="services-catalog-controls">
          <p className="services-filter-label">{enUS.services.filtersLabel}</p>
          <div ref={filtersRef} role="group" aria-label={enUS.services.filtersLabel} className="service-filter-rail relative inline-flex max-w-full flex-nowrap gap-1 overflow-x-auto rounded-full border border-slate-200 bg-white/80 p-1">
            <span
              aria-hidden="true"
              className="service-filter-indicator"
              style={{ width: `${filterIndicator.width}px`, transform: `translateX(${filterIndicator.left}px)` }}
            />
            {enUS.services.filters.map((tab) => (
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
        </div>
        <div key={filter} className="services-grid asva-filter-settle grid auto-rows-fr grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {visible.map((s, index) => {
            const I = s.icon
            return (
              <div
                key={s.title}
                style={{ '--service-delay': `${Math.min(index * 55, 180)}ms` } as React.CSSProperties}
                className="asva-service-enter"
              >
                <AsvaTiltCard className="service-tilt h-full">
                  <article className="service-card card flex h-full min-w-0 flex-col p-4 sm:p-5">
                    <ProjectVisual src={s.visual} alt={s.alt} fallbackIcon={I} />
                    <div className="mt-5 flex items-center justify-between gap-3">
                      <div className="service-card-icon grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-blue-50 text-blue-700">
                        <I size={21} aria-hidden="true" />
                      </div>
                      <span className="service-card-phase rounded-full bg-pink-50 px-3 py-1.5 text-[10px] font-black uppercase tracking-wide text-[#be185d]">
                        {s.phase}
                      </span>
                    </div>
                    <h2 className="mt-4 text-xl font-black tracking-tight">{s.title}</h2>
                    <div className="service-card-meta mt-3 grid gap-2 rounded-xl border border-slate-100 bg-slate-50/70 p-3 text-sm">
                      <p><b>{enUS.services.deliverablesLabel}</b> <span className="text-slate-600">{s.deliverables}</span></p>
                      <p><b>{enUS.services.techStackLabel}</b> <span className="text-slate-600">{s.tech}</span></p>
                      <p><b>{enUS.services.timelineLabel}</b> <span className="text-slate-600">{s.timeline}</span></p>
                    </div>
                    <ul className="mt-3 flex-1 space-y-1.5 text-sm text-slate-600">
                      {s.details.map((d) => (
                        <li key={d} className="flex gap-2">
                          <Check size={16} className="mt-0.5 shrink-0 text-[#be185d]" aria-hidden="true" />
                          {d}
                        </li>
                      ))}
                    </ul>
                    <Link to="/contact" className="btn-primary service-card-cta">
                      {enUS.services.quote} <ArrowRight size={16} />
                    </Link>
                  </article>
                </AsvaTiltCard>
              </div>
            )
          })}
        </div>
      </section>

      <section aria-labelledby="services-delivery-title" className="services-process-section asva-section-reveal mx-auto max-w-7xl px-5 py-14 sm:py-18">
        <div className="home-section-heading">
          <p className="section-label">{enUS.services.deliveryEyebrow}</p>
          <h2 id="services-delivery-title" className="home-section-title mt-3">{enUS.services.deliveryTitle}</h2>
          <p className="home-section-copy mt-3">{enUS.services.deliveryDescription}</p>
        </div>
        <ol className="services-process-grid mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {enUS.services.deliverySteps.map((step, index) => (
            <li key={step.title} className="services-process-card">
              <span className="services-process-number">{String(index + 1).padStart(2, '0')}</span>
              <h3>{step.title}</h3>
              <p>{step.copy}</p>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="services-engagement-title" className="services-engagement-section asva-section-reveal">
        <div className="mx-auto max-w-7xl px-5 py-14 sm:py-18">
          <div className="services-engagement-heading">
            <p className="section-label">{enUS.services.engagementEyebrow}</p>
            <h2 id="services-engagement-title" className="home-section-title mt-3">{enUS.services.engagementTitle}</h2>
            <p className="home-section-copy mt-3">{enUS.services.engagementDescription}</p>
          </div>
          <div className="services-engagement-grid mt-8 grid gap-4 md:grid-cols-3">
            {enUS.services.engagements.map((engagement, index) => {
              const Icon = engagementIcons[index]
              return (
                <article key={engagement.title} className="services-engagement-card">
                  <span className="services-engagement-icon"><Icon size={20} aria-hidden="true" /></span>
                  <p className="services-engagement-fit">{engagement.fit}</p>
                  <h3>{engagement.title}</h3>
                  <p className="services-engagement-copy">{engagement.copy}</p>
                </article>
              )
            })}
          </div>
          <div className="services-engagement-action">
            <Link to="/contact" className="home-action home-action-primary">
              {enUS.services.engagementCta}<ArrowRight size={17} className="cta-arrow" />
            </Link>
          </div>
        </div>
      </section>
    </Page>
  )
}
