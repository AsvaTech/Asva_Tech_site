import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { ArrowDown, ArrowRight, ExternalLink, X } from 'lucide-react'
import { Link } from 'react-router-dom'
import { AsvaTiltCard } from '../../components/ui/AsvaTiltCard'
import { MarketingPageCta, MarketingPageHero, Page } from '../../components/ui/PageElements'
import enUS from '../../locales'

const founderProfiles = [
  {
    photo: '/team/abhay.jpg',
    linkedin: 'https://www.linkedin.com/in/abhay-patle-9622162aa',
    github: 'https://github.com/abhaypatle',
    color: 'from-blue-700 to-[#BE185D]',
  },
  {
    photo: '/team/aniket.png',
    linkedin: 'https://www.linkedin.com/in/aniket-patil-110303218/',
    github: 'https://github.com/aniket-patil',
    color: 'from-indigo-700 to-blue-600',
  },
  {
    photo: '/team/shubham.png',
    linkedin: 'https://www.linkedin.com/in/shubham-sharnagate-a04532307/',
    github: 'https://github.com/shubhamsharnagate',
    color: 'from-purple-700 to-pink-600',
  },
  {
    photo: '/team/vedant.jpg',
    linkedin: 'https://www.linkedin.com/in/vedant-kharabe-006254357/',
    github: 'https://github.com/vedantkharabe5-dot',
    color: 'from-blue-800 to-indigo-600',
  },
]
export const team = enUS.team.founders.map((founder, index) => ({
  ...founder,
  ...founderProfiles[index],
}))

export function TeamFounderCard({ founder, onSelect }: { founder: (typeof team)[number]; onSelect: () => void }) {
  return (
    <AsvaTiltCard className="team-founder-card rounded-2xl">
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
        <div className="founder-portrait-backdrop team-card-portrait-panel">
          <FounderPortrait founder={founder} className="team-card-avatar" />
        </div>
        <div className="team-card-content">
          <h2 className="text-lg font-black text-slate-900">{founder.name}</h2>
          <p className="mt-1 text-xs font-bold text-[#be185d]">{founder.role}</p>
          <p className="team-founder-summary">{founder.summary}</p>
          <span className="mt-4 inline-block text-xs font-black text-blue-700">{enUS.team.viewProfile} <ArrowRight size={14} className="ml-1 inline" /></span>
        </div>
      </article>
    </AsvaTiltCard>
  )
}

export function FounderPortrait({ founder, className }: { founder: (typeof team)[number]; className: string }) {
  const [imgBroken, setImgBroken] = useState(false)
  return (
    <div className={`founder-portrait relative mx-auto overflow-hidden rounded-full bg-white ${className}`}>
      {imgBroken
        ? <span className="grid h-full w-full place-items-center bg-white text-3xl font-black text-blue-700">{founder.short[0]}</span>
        : <img src={founder.photo} alt={founder.name} onError={() => setImgBroken(true)} className="h-full w-full bg-white object-cover object-top" />}
    </div>
  )
}

export function TeamProfileModal({ founder, close }: { founder: (typeof team)[number]; close: () => void }) {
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
          <button type="button" data-modal-close onClick={close} className="absolute right-4 top-4 grid h-12 w-12 place-items-center rounded-full border border-blue-100 bg-white text-slate-600 hover:bg-blue-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-600" aria-label={enUS.team.closeProfile}>
            <X size={18} />
          </button>
          <FounderPortrait founder={founder} className="h-24 w-24 border-4 border-white shadow-sm" />
          <h2 id="team-profile-name" className="mt-4 text-2xl font-black">{founder.name}</h2>
          <p className="mt-1 text-sm font-bold text-[#BE185D]">{founder.role}</p>
        </div>
        <div className="p-6">
          <h3 className="text-xs font-black uppercase tracking-wide text-[#9D174D]">{enUS.team.coreFocus}</h3>
          <p className="mt-2 text-sm leading-6 text-slate-700">{founder.focus}</p>
          <h3 className="mt-6 text-xs font-black uppercase tracking-wide text-[#9D174D]">{enUS.team.techStackLabel}</h3>
          <ul className="team-tech-stack mt-3 flex flex-wrap gap-2">
            {founder.techStack.map((technology) => (
              <li key={technology}>{technology}</li>
            ))}
          </ul>
          <div className="mt-6 grid grid-cols-2 gap-3">
            <a href={founder.linkedin} target="_blank" rel="noreferrer" className="btn-primary flex min-w-0 items-center justify-center gap-2 !py-2 text-sm">
              {enUS.team.linkedin} <ExternalLink size={14} />
            </a>
            <a href={founder.github} target="_blank" rel="noreferrer" className="btn-outline flex min-w-0 items-center justify-center gap-2 !py-2 text-sm">
              {enUS.team.github} <ExternalLink size={14} />
            </a>
          </div>
        </div>
      </section>
    </div>,
    document.body,
  )
}

export function Team() {
  const [selectedFounder, setSelectedFounder] = useState<(typeof team)[number] | null>(null)
  return (
    <Page className="page-team">
      <MarketingPageHero
        eyebrow={enUS.team.eyebrow}
        titleLead={enUS.team.heroTitleLead}
        titleHighlight={enUS.team.heroTitleHighlight}
        copy={enUS.team.description}
        pointsLabel={enUS.team.heroPointsLabel}
        points={enUS.team.heroPoints}
        actions={(
          <>
            <Link to="/contact" className="home-action home-action-primary">
              {enUS.team.closingAction}<ArrowRight size={17} className="cta-arrow" />
            </Link>
            <a href="#team-founders" className="home-action home-action-secondary">
              {enUS.team.meetTeam}<ArrowDown size={16} aria-hidden="true" />
            </a>
          </>
        )}
        panelLabel={enUS.team.heroPanelLabel}
      >
        <ol className="team-delivery-model">
          {enUS.team.deliveryModel.map((area) => (
            <li key={area.number} className="team-delivery-row">
              <span className="team-delivery-number">{area.number}</span>
              <span className="team-delivery-copy">
                <b>{area.title}</b>
                <span>{area.copy}</span>
              </span>
            </li>
          ))}
        </ol>
        <p className="team-delivery-note">{enUS.team.deliveryModelNote}</p>
      </MarketingPageHero>
      <section id="team-founders" aria-labelledby="team-founders-title" className="asva-section-reveal mx-auto max-w-7xl px-5 py-14 sm:py-18">
        <div className="home-section-heading mb-8">
          <p className="section-label">{enUS.team.rosterEyebrow}</p>
          <h2 id="team-founders-title" className="home-section-title mt-3">{enUS.team.rosterTitle}</h2>
          <p className="home-section-copy mt-3">{enUS.team.rosterDescription}</p>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {team.map((founder) => (
            <TeamFounderCard key={founder.name} founder={founder} onSelect={() => setSelectedFounder(founder)} />
          ))}
        </div>
      </section>
      <MarketingPageCta
        eyebrow={enUS.team.closingEyebrow}
        title={enUS.team.closingTitle}
        copy={enUS.team.closingDescription}
        actions={(
          <Link to="/contact" className="home-action home-action-primary">
            {enUS.team.closingAction}<ArrowRight size={17} className="cta-arrow" />
          </Link>
        )}
      />
      {selectedFounder && <TeamProfileModal founder={selectedFounder} close={() => setSelectedFounder(null)} />}
    </Page>
  )
}
