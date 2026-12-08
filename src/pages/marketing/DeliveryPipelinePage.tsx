import { useState } from 'react'
import { Check, Code2, FileCode2, Rocket, Workflow } from 'lucide-react'
import { Link } from 'react-router-dom'
import { MarketingPageCta, MarketingPageHero, Page } from '../../components/ui/PageElements'
import enUS from '../../locales'

const pipelineIcons = [FileCode2, Workflow, Code2, Rocket] as const
export const pipelineSteps = enUS.pipeline.steps.map((step, index) => ({
  ...step,
  icon: pipelineIcons[index],
}))

export function DeliveryPipeline() {
  const [activeStep, setActiveStep] = useState(0)
  const activeStage = pipelineSteps[activeStep]
  return (
    <Page className="page-pipeline">
      <MarketingPageHero
        eyebrow={enUS.pipeline.eyebrow}
        titleLead={enUS.pipeline.heroTitleLead}
        titleHighlight={enUS.pipeline.heroTitleHighlight}
        copy={enUS.pipeline.description}
        pointsLabel={enUS.pipeline.heroPointsLabel}
        points={enUS.pipeline.heroPoints}
        actions={(
          <>
            <Link to="/contact" className="home-action home-action-primary">{enUS.pipeline.talkProject}</Link>
            <a href="#delivery-stages" className="home-action home-action-secondary">{enUS.pipeline.stagesTitle}</a>
          </>
        )}
        panelLabel={enUS.pipeline.heroPanelLabel}
        panelMeta={enUS.pipeline.heroPanelCount.replace('{count}', String(pipelineSteps.length))}
      >
        <div className="pipeline-hero-stages">
          {pipelineSteps.map((step, index) => {
            const Icon = step.icon
            return (
              <article key={step.title} className="pipeline-hero-stage">
                <Icon size={18} aria-hidden="true" />
                <span>{enUS.pipeline.stageLabel.replace('{number}', String(index + 1))}</span>
                <h2>{step.title}</h2>
              </article>
            )
          })}
        </div>
      </MarketingPageHero>
      <section id="delivery-stages" aria-labelledby="delivery-stages-title" className="asva-section-reveal mx-auto max-w-7xl px-5 py-14 sm:py-18">
        <div className="home-section-heading mb-8">
          <p className="section-label">{enUS.pipeline.stagesEyebrow}</p>
          <h2 id="delivery-stages-title" className="home-section-title mt-3">{enUS.pipeline.stagesTitle}</h2>
          <p className="home-section-copy mt-3">{enUS.pipeline.stagesDescription}</p>
        </div>
        <div className="relative grid gap-3 md:grid-cols-4">
          <div className="step-track hidden md:block" aria-hidden="true">
            <div className="step-track-fill" style={{ '--step-progress': activeStep / (pipelineSteps.length - 1) } as React.CSSProperties} />
          </div>
          {pipelineSteps.map((step, index) => {
            const Icon = step.icon
            return (
              <button
                type="button"
                key={step.title}
                className="pipeline-stage card relative z-10 p-4 text-left"
                aria-current={activeStep === index ? 'step' : undefined}
                onClick={() => setActiveStep(index)}
              >
                <span className={`grid h-12 w-12 place-items-center rounded-xl ${activeStep === index ? 'bg-gradient-to-br from-blue-700 to-[#BE185D] text-white' : 'bg-blue-50 text-blue-700'}`}>
                    <Icon size={21} />
                </span>
                <span className="mt-4 block">
                    <span className="block text-xs font-bold uppercase tracking-wide text-[#BE185D]">{enUS.pipeline.stageLabel.replace('{number}', String(index + 1))}</span>
                    <span role="heading" aria-level={2} className="mt-1 block text-lg font-black text-slate-900">{step.title}</span>
                    <span className="mt-2 block text-sm leading-6 text-slate-600">{step.description}</span>
                </span>
              </button>
            )
          })}
        </div>
        <div key={activeStage.title} className="asva-pop-in card mt-6 border-l-4 border-l-[#BE185D] p-6">
          <p className="text-xs font-black uppercase tracking-wide text-blue-700">{enUS.pipeline.deliverablesLabel.replace('{number}', String(activeStep + 1))}</p>
          <h2 className="mt-1 text-xl font-black text-slate-900">{activeStage.title}</h2>
          <ul key={activeStage.title} className="pipeline-deliverables mt-4 grid gap-2 sm:grid-cols-3">
            {activeStage.checks.map((check) => (
              <li key={check} className="pipeline-deliverable rounded-lg border border-blue-100 bg-gradient-to-br from-white to-pink-50 px-3 py-2 text-sm text-slate-700">
                <Check size={15} className="mr-2 inline text-[#BE185D]" />{check}
              </li>
            ))}
          </ul>
        </div>
      </section>
      <section aria-labelledby="pipeline-principles-title" className="pipeline-principles-section asva-section-reveal">
        <div className="mx-auto max-w-7xl px-5 py-14 sm:py-18">
          <div className="home-section-heading mb-8">
            <p className="section-label">{enUS.pipeline.principlesEyebrow}</p>
            <h2 id="pipeline-principles-title" className="home-section-title mt-3">{enUS.pipeline.principlesTitle}</h2>
          </div>
          <div className="pipeline-principles-grid grid gap-4 md:grid-cols-3">
            {enUS.pipeline.principles.map((principle, index) => (
              <article key={principle.title} className="pipeline-principle-card">
                <span>{String(index + 1).padStart(2, '0')}</span>
                <h3>{principle.title}</h3>
                <p>{principle.copy}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
      <MarketingPageCta
        eyebrow={enUS.pipeline.closingEyebrow}
        title={enUS.pipeline.closingTitle}
        copy={enUS.pipeline.closingDescription}
        actions={(
          <>
            <Link to="/contact" className="home-action home-action-primary">{enUS.pipeline.talkProject}</Link>
            <Link to="/services" className="home-action home-action-secondary">{enUS.pipeline.viewServices}</Link>
          </>
        )}
      />
    </Page>
  )
}
