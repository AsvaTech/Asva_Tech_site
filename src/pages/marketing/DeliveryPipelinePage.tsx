import { useState } from 'react'
import { Check, Code2, FileCode2, Rocket, Workflow } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Page, PageHero } from '../../components/ui/PageElements'

export const pipelineSteps = [
  {
    step: 'Discovery & Scope',
    desc: 'Agree on goals, users, requirements, and a practical delivery plan.',
    checks: ['Project goals and constraints documented', 'Features prioritized and scoped', 'Review and acceptance points agreed'],
    icon: FileCode2,
  },
  {
    step: 'Architecture & UI',
    desc: 'Plan the system and review key screens and technical choices.',
    checks: ['Application structure and data flow outlined', 'Core interface flows reviewed', 'Dependencies and integrations confirmed'],
    icon: Workflow,
  },
  {
    step: 'Build & QA',
    desc: 'Implement in agreed increments and test the important workflows.',
    checks: ['Features reviewed in working increments', 'Key workflows and edge cases tested', 'Issues tracked and addressed'],
    icon: Code2,
  },
  {
    step: 'Launch & Support',
    desc: 'Deploy, hand over the work, and agree on any ongoing support.',
    checks: ['Release and access requirements confirmed', 'Documentation and source handover prepared', 'Support expectations agreed'],
    icon: Rocket,
  },
]

export function DeliveryPipeline() {
  const [activeStep, setActiveStep] = useState(0)
  const activeStage = pipelineSteps[activeStep]
  return (
    <Page className="page-pipeline">
      <PageHero
        eyebrow="Delivery pipeline"
        title="A clear path from scope to handover"
        copy="The sequence can vary by project, but these are the checkpoints we use to keep work understandable and reviewable."
      />
      <section className="asva-section-reveal mx-auto max-w-6xl px-5 py-14">
        <div className="relative grid gap-3 md:grid-cols-4">
          <div className="step-track hidden md:block" aria-hidden="true">
            <div className="step-track-fill" style={{ '--step-progress': activeStep / (pipelineSteps.length - 1) } as React.CSSProperties} />
          </div>
          {pipelineSteps.map((step, index) => {
            const Icon = step.icon
            return (
              <button
                type="button"
                key={step.step}
                className="pipeline-stage card relative z-10 p-4 text-left"
                aria-current={activeStep === index ? 'step' : undefined}
                onClick={() => setActiveStep(index)}
              >
                <span className={`grid h-12 w-12 place-items-center rounded-xl ${activeStep === index ? 'bg-gradient-to-br from-blue-700 to-[#BE185D] text-white' : 'bg-blue-50 text-blue-700'}`}>
                    <Icon size={21} />
                </span>
                <span className="mt-4 block">
                    <span className="block text-xs font-bold uppercase tracking-wide text-[#BE185D]">Stage {index + 1}</span>
                    <span role="heading" aria-level={2} className="mt-1 block text-lg font-black text-slate-900">{step.step}</span>
                    <span className="mt-2 block text-sm leading-6 text-slate-600">{step.desc}</span>
                </span>
              </button>
            )
          })}
        </div>
        <div key={activeStage.step} className="asva-pop-in card mt-6 border-l-4 border-l-[#BE185D] p-6">
          <p className="text-xs font-black uppercase tracking-wide text-blue-700">Stage {activeStep + 1} deliverables &amp; checks</p>
          <h2 className="mt-1 text-xl font-black text-slate-900">{activeStage.step}</h2>
          <ul key={activeStage.step} className="pipeline-deliverables mt-4 grid gap-2 sm:grid-cols-3">
            {activeStage.checks.map((check) => (
              <li key={check} className="pipeline-deliverable rounded-lg border border-blue-100 bg-gradient-to-br from-white to-pink-50 px-3 py-2 text-sm text-slate-700">
                <Check size={15} className="mr-2 inline text-[#BE185D]" />{check}
              </li>
            ))}
          </ul>
        </div>
        <div className="mt-7 flex flex-wrap gap-3">
          <Link to="/contact" className="btn-primary">Talk about a project</Link>
          <Link to="/services" className="btn-outline">View services</Link>
        </div>
      </section>
    </Page>
  )
}
