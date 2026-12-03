import { useEffect, useRef, useState } from 'react'
import { ArrowRight, Check, Code2, Cpu, Globe, Palette, Smartphone, TestTube2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import { AsvaTiltCard } from '../../components/ui/AsvaTiltCard'
import { Page, PageHero, ProjectVisual } from '../../components/ui/PageElements'

export const serviceList = [
  { title: 'Website Development', icon: Globe, visual: '/visuals/mds-commerce.svg', phase: 'Immediate Launch', deliverables: 'Business websites, e-commerce, landing pages, and storefronts', tech: 'React, TypeScript, WordPress', timeline: 'Agreed during scoping', details: ['Responsive frontend', 'Content and page structure', 'Deployment support'] },
  { title: 'Custom Software Development', icon: Code2, visual: '/visuals/civic-pulse.svg', phase: 'Immediate Launch', deliverables: 'Business dashboards, workflows, and custom APIs', tech: 'FastAPI, Python, Node.js, PostgreSQL, MongoDB', timeline: 'Agreed during scoping', details: ['Database and API design', 'Role-based workflows', 'Application development'] },
  { title: 'IT & QA Testing Services', icon: TestTube2, visual: '/visuals/iam-guard.svg', phase: 'Immediate Launch', deliverables: 'Test cases, automation, bug fixes, and maintenance', tech: 'Pytest, Playwright, Selenium, GitHub Actions', timeline: 'Agreed during scoping', details: ['Regression checks', 'Workflow verification', 'Release support'] },
  { title: 'AI & Cloud Automation', icon: Cpu, visual: '/visuals/cloud-automation.svg', phase: 'Advanced & AI Scale', deliverables: 'Applied ML, LLM integrations, and cloud workflows', tech: 'Python, FastAPI, AWS Lambda, Bedrock, Terraform', timeline: 'Agreed during scoping', details: ['Model and API integration', 'Cloud workflow implementation', 'Monitoring requirements'] },
  { title: 'Mobile App Development', icon: Smartphone, visual: '/visuals/crowd-mobile.svg', phase: 'Advanced & AI Scale', deliverables: 'Android and cross-platform mobile applications', tech: 'React Native, TypeScript, Zustand, Context API', timeline: 'Agreed during scoping', details: ['Mobile user flows', 'API integration', 'Device testing'] },
  { title: 'UI/UX & Branding', icon: Palette, visual: '/visuals/design-system.svg', phase: 'Advanced & AI Scale', deliverables: 'Visual identity, interface design, and design systems', tech: 'Figma, React, Tailwind CSS', timeline: 'Agreed during scoping', details: ['Visual direction', 'Responsive prototypes', 'Developer handoff'] },
]

export function Services() {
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
