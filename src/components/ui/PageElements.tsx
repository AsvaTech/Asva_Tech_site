import { useState, type ReactNode } from 'react'
import { Activity, Check } from 'lucide-react'

export function ProjectVisual({ src, alt, fallbackIcon: FallbackIcon }: { src: string; alt: string; fallbackIcon: typeof Activity }) {
  const [failed, setFailed] = useState(false)
  return (
    <div className="project-visual">
      {!failed
        ?         <img src={src} alt={alt} loading="eager" onError={() => setFailed(true)} />
        : <div className="project-visual-fallback" aria-label={alt}><FallbackIcon size={34} /></div>}
    </div>
  )
}

export function Page({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <main className={`page-canvas min-h-[70vh] ${className}`}>{children}</main>
}

export function AsvaSectionReveal({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <section className={`asva-section-reveal ${className}`}>{children}</section>
}

export function SectionTitle({ eyebrow, title, copy }: { eyebrow: string; title: string; copy?: string }) {
  return (
    <div className="max-w-2xl">
      <p className="section-label">{eyebrow}</p>
      <h2 className="mt-2 font-black tracking-tight text-slate-900">{title}</h2>
      {copy && <p className="mt-3 text-base leading-7 text-slate-600">{copy}</p>}
    </div>
  )
}

export function PageHero({ eyebrow, title, copy }: { eyebrow: string; title: string; copy: string }) {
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

export function MarketingPageHero({
  eyebrow,
  titleLead,
  titleHighlight,
  copy,
  pointsLabel,
  points,
  actions,
  panelLabel,
  panelMeta,
  children,
}: {
  eyebrow: string
  titleLead: string
  titleHighlight: string
  copy: string
  pointsLabel: string
  points: string[]
  actions: ReactNode
  panelLabel: string
  panelMeta?: string
  children: ReactNode
}) {
  return (
    <section className="marketing-hero asva-section-reveal">
      <div className="marketing-hero-layout mx-auto grid max-w-7xl items-center gap-10 px-5 py-14 sm:py-16 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14 lg:py-20">
        <div className="marketing-hero-copy">
          <p className="marketing-hero-eyebrow"><span aria-hidden="true" />{eyebrow}</p>
          <h1 className="marketing-hero-title">{titleLead} <span>{titleHighlight}</span></h1>
          <p className="marketing-hero-lede">{copy}</p>
          <div className="marketing-hero-actions">{actions}</div>
          <ul className="marketing-hero-points" aria-label={pointsLabel}>
            {points.map((point) => (
              <li key={point}><Check size={16} aria-hidden="true" />{point}</li>
            ))}
          </ul>
        </div>
        <aside className="marketing-hero-panel" aria-label={panelLabel}>
          <div className="marketing-hero-panel-heading">
            <span className="marketing-hero-panel-label"><span aria-hidden="true" />{panelLabel}</span>
            {panelMeta && <span className="marketing-hero-count">{panelMeta}</span>}
          </div>
          {children}
        </aside>
      </div>
    </section>
  )
}

export function MarketingPageCta({
  eyebrow,
  title,
  copy,
  actions,
}: {
  eyebrow: string
  title: string
  copy: string
  actions: ReactNode
}) {
  return (
    <section className="marketing-page-cta asva-section-reveal">
      <div className="marketing-page-cta-panel mx-auto max-w-7xl">
        <div className="marketing-page-cta-copy">
          <p className="section-label">{eyebrow}</p>
          <h2 className="home-section-title mt-3">{title}</h2>
          <p className="home-section-copy mt-3">{copy}</p>
        </div>
        <div className="marketing-page-cta-actions">{actions}</div>
      </div>
    </section>
  )
}
