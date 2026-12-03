import { useState, type ReactNode } from 'react'
import { Activity } from 'lucide-react'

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
