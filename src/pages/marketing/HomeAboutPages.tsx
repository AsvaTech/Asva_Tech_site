import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  CheckCircle2,
  Clock,
  Code2,
  Cpu,
  Globe,
  ShieldCheck,
  Users,
  Workflow,
} from 'lucide-react';
import {
  COMPANY_EMAIL,
  OFFICIAL_CHANNELS,
  WHATSAPP_ONLY,
} from '../../config/site';
import { OfficialSocialLinks } from '../../components/social/SocialMark';
import { Page, PageHero } from '../../components/ui/PageElements';
import { FounderPortrait, team } from './TeamPage';

const homeServices = [
  {
    label: 'Web & product development',
    category: 'Web · Mobile · Product',
    title: 'Digital products made for the people who use them.',
    description:
      'Plan and build responsive websites and applications around your users, goals, and real-world workflows.',
    details: [
      'Websites & web apps',
      'Mobile experiences',
      'Product interfaces',
    ],
    image: '/visuals/service-web.svg',
    imageAlt: 'Illustration representing web and product development',
    icon: Globe,
  },
  {
    label: 'Internal tools & integrations',
    category: 'Dashboards · APIs · Workflows',
    title: 'Bring important business workflows together.',
    description:
      'Connect your systems and make everyday processes easier to understand, manage, and improve.',
    details: ['Business dashboards', 'Custom APIs', 'Workflow integrations'],
    image: '/visuals/solution-blueprint.svg',
    imageAlt: 'Illustration representing connected software systems',
    icon: Workflow,
  },
  {
    label: 'AI, cloud & automation',
    category: 'Cloud · Applied AI · Automation',
    title: 'Use technology where it solves a real problem.',
    description:
      'Explore practical cloud and AI integrations with clear scope, useful safeguards, and a maintainable delivery plan.',
    details: ['Cloud implementation', 'AI integrations', 'Process automation'],
    image: '/visuals/cloud-automation.svg',
    imageAlt:
      'Illustration representing cloud automation and connected services',
    icon: Cpu,
  },
  {
    label: 'Quality & ongoing support',
    category: 'Testing · Reliability · Support',
    title: 'Ship with confidence and keep improving.',
    description:
      'Validate key user journeys, address technical issues, and plan ongoing maintenance around your release needs.',
    details: ['Quality assurance', 'Release checks', 'Maintenance support'],
    image: '/visuals/iam-guard.svg',
    imageAlt: 'Illustration representing software quality and review',
    icon: ShieldCheck,
  },
];

function HomeServicesExplorer() {
  const [activeIndex, setActiveIndex] = useState(0);
  const activeService = homeServices[activeIndex];
  const ActiveIcon = activeService.icon;

  return (
    <section className='home-services-section asva-section-reveal mx-auto max-w-7xl px-5 py-14 sm:py-20'>
      <div className='home-section-heading'>
        <p className='section-label'>Explore our services</p>
        <h2 className='home-section-title mt-3'>
          The right engineering help for your next step.
        </h2>
        <p className='home-section-copy mt-3'>
          Start with a clear need. We will help shape the scope, choose a
          practical approach, and build with you.
        </p>
      </div>

      <div className='home-service-explorer mt-9'>
        <div
          className='home-service-options'
          role='group'
          aria-label='Choose a service area'
        >
          <p className='home-service-options-label'>Choose an area</p>
          {homeServices.map((service, index) => {
            const Icon = service.icon;
            const isActive = activeIndex === index;
            return (
              <button
                key={service.label}
                type='button'
                className={`home-service-option ${isActive ? 'is-active' : ''}`}
                aria-pressed={isActive}
                aria-controls='home-service-detail'
                onMouseEnter={() => setActiveIndex(index)}
                onFocus={() => setActiveIndex(index)}
                onClick={() => setActiveIndex(index)}
              >
                <span className='home-service-option-icon'>
                  <Icon size={19} aria-hidden='true' />
                </span>
                <span className='home-service-option-copy'>
                  <span className='home-service-option-title'>
                    {service.label}
                  </span>
                  <span className='home-service-option-caption'>
                    {service.category}
                  </span>
                </span>
                <ArrowRight
                  className='home-service-option-arrow'
                  size={17}
                  aria-hidden='true'
                />
              </button>
            );
          })}
        </div>

        <article
          id='home-service-detail'
          className='home-service-detail'
          aria-live='polite'
        >
          <div
            key={`service-copy-${activeService.label}`}
            className='home-service-detail-copy'
          >
            <p className='home-service-category'>
              <ActiveIcon size={16} aria-hidden='true' />
              {activeService.category}
            </p>
            <h3 className='home-service-title'>{activeService.title}</h3>
            <p className='home-service-description'>
              {activeService.description}
            </p>
            <ul className='home-service-tags' aria-label='Example services'>
              {activeService.details.map((detail) => (
                <li key={detail}>
                  <CheckCircle2 size={15} aria-hidden='true' />
                  {detail}
                </li>
              ))}
            </ul>
            <Link to='/services' className='home-action home-action-secondary'>
              See all services <ArrowRight size={17} className='cta-arrow' />
            </Link>
          </div>

          <div
            key={`service-art-${activeService.label}`}
            className='home-service-art'
          >
            <span className='home-service-orbit' aria-hidden='true'>
              <span />
            </span>
            <img
              src={activeService.image}
              alt={activeService.imageAlt}
              loading='lazy'
            />
            <div className='home-service-status' aria-hidden='true'>
              <span className='home-status-dot' />
              <span>Thoughtful by design</span>
            </div>
            <div className='home-service-art-note' aria-hidden='true'>
              <Activity size={16} />
              <span>Built around your workflow</span>
            </div>
          </div>
        </article>
      </div>
    </section>
  );
}

export function Home() {
  return (
    <Page className='page-home'>
      <section className='home-hero-section asva-section-reveal'>
        <div className='home-hero-layout mx-auto grid max-w-7xl items-center gap-10 px-5 py-14 sm:py-20 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14 lg:py-24'>
          <div className='home-hero-copy'>
            <h1 className='home-hero-title'>
              Software that <span>moves your business forward.</span>
            </h1>
            <p className='home-hero-lede'>
              We design, build, and support websites, applications, and internal
              tools—with clear scope and a team that stays close to the work.
            </p>
            <div className='home-hero-actions'>
              <Link to='/contact' className='home-action home-action-primary'>
                Talk about your project{' '}
                <ArrowRight size={18} className='cta-arrow' />
              </Link>
              <Link
                to='/services'
                className='home-action home-action-secondary'
              >
                Explore our services
              </Link>
            </div>
            <ul className='home-hero-promises' aria-label='How we work'>
              <li>
                <CheckCircle2 size={17} aria-hidden='true' />
                Clear scope
              </li>
              <li>
                <Users size={17} aria-hidden='true' />
                Direct collaboration
              </li>
              <li>
                <ShieldCheck size={17} aria-hidden='true' />
                Tested releases
              </li>
            </ul>
          </div>

          <div className='home-hero-visual'>
            <div className='home-hero-artboard'>
              <span
                className='home-hero-orbit home-hero-orbit-one'
                aria-hidden='true'
              >
                <span />
              </span>
              <span
                className='home-hero-orbit home-hero-orbit-two'
                aria-hidden='true'
              >
                <span />
              </span>
              <div className='home-artboard-label'>
                <span>ASVATECH</span>
                <span>PLAN · BUILD · SUPPORT</span>
              </div>
              <img
                className='home-hero-illustration'
                src='/visuals/engineering-services.svg'
                alt='Connected software services surrounding a completed product workflow'
                fetchPriority='high'
              />
              <div className='home-hero-float-card home-hero-float-card-top'>
                <span className='home-float-icon'>
                  <CheckCircle2 size={17} />
                </span>
                <span>
                  <b>Clear milestones</b>
                  <small>Progress you can follow</small>
                </span>
              </div>
              <div className='home-hero-float-card home-hero-float-card-bottom'>
                <span className='home-status-dot' />
                <span>
                  <b>Built with our team</b>
                  <small>Practical, step by step</small>
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <HomeServicesExplorer />

      <section className='home-approach-section asva-section-reveal mx-auto max-w-7xl px-5 pb-16 sm:pb-24'>
        <div className='home-section-heading'>
          <p className='section-label'>A practical way to build</p>
          <h2 className='home-section-title mt-3'>
            A small team, close to the details.
          </h2>
          <p className='home-section-copy mt-3'>
            From the first conversation through release, you work directly with
            the people designing and building your solution.
          </p>
        </div>
        <div className='mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3'>
          {[
            {
              title: 'Start with clarity',
              copy: 'Agree on the goals, requirements, priorities, and a realistic scope before work begins.',
              icon: Code2,
            },
            {
              title: 'Build together',
              copy: 'Review progress in useful increments and keep decisions close to the people doing the work.',
              icon: Workflow,
            },
            {
              title: 'Validate the details',
              copy: 'Test the important workflows and prepare a clear handover for launch and support.',
              icon: ShieldCheck,
            },
          ].map((item, index) => (
            <article
              key={item.title}
              style={
                {
                  '--pillar-delay': `${80 + index * 70}ms`,
                } as React.CSSProperties
              }
              className='home-pillar asva-home-enter card h-full p-6'
            >
              <span className='home-approach-icon'>
                <item.icon size={21} aria-hidden='true' />
              </span>
              <div>
                <h3 className='font-black text-slate-900'>{item.title}</h3>
                <p className='mt-2 leading-6 text-slate-600'>{item.copy}</p>
              </div>
            </article>
          ))}
        </div>
        <div className='home-approach-actions'>
          <Link to='/pipeline' className='home-action home-action-secondary'>
            How we deliver <ArrowRight size={17} className='cta-arrow' />
          </Link>
          <Link to='/cases' className='home-action home-action-secondary'>
            Explore our work <ArrowRight size={17} className='cta-arrow' />
          </Link>
        </div>
      </section>

      <section className='home-contact-section asva-section-reveal mx-auto max-w-7xl px-5 pb-16 sm:pb-24'>
        <div className='home-contact-panel'>
          <div className='home-contact-copy'>
            <p className='section-label'>Start a conversation</p>
            <h2 className='home-contact-title'>Have a project in mind?</h2>
            <p>
              Tell us what you want to improve. We’ll help you find a clear,
              practical next step.
            </p>
          </div>
          <div className='home-contact-actions'>
            <Link to='/contact' className='home-action home-action-primary'>
              Talk about your project
              <ArrowRight size={18} className='cta-arrow' />
            </Link>
          </div>
        </div>
      </section>
    </Page>
  );
}

export function About() {
  const founders = ['Abhay Rajesh Patle', 'Shubham Sharnagate', 'Aniket Patil', 'Vedant S. Kharabe']
    .map((name) => team.find((founder) => founder.name === name))
    .filter((founder) => founder !== undefined)
  const founderRoles: Record<string, string> = {
    'Abhay Rajesh Patle': 'Technical & Engineering',
    'Shubham Sharnagate': 'Business & Client Partnerships',
    'Aniket Patil': 'Product & Design',
    'Vedant S. Kharabe': 'Quality & Operations',
  }
  return (
    <Page className='page-about'>
      <PageHero
        eyebrow='About AsvaTech'
        title='An engineering team focused on practical software'
        copy='AsvaTech is a software design and development agency helping businesses turn practical needs into dependable digital products.'
      />
      <section className='asva-section-reveal mx-auto max-w-7xl space-y-8 px-5 py-14'>
        <div className='grid gap-6 md:grid-cols-2'>
          <div className='card p-6'>
            <p className='section-label'>The agency</p>
            <h2 className='mt-2 text-xl font-black text-slate-900'>A close-to-the-work engineering partner</h2>
            <p className='mt-3 text-sm leading-6 text-slate-600'>
              The team works directly with clients on websites, web and mobile applications, custom software, internal tools, product interfaces, quality assurance, and cloud integrations. Projects are shaped around the people who will use them and the systems they need to work with.
            </p>
          </div>
          <div className='card p-6'>
            <p className='section-label'>How we work</p>
            <h2 className='mt-2 text-xl font-black text-slate-900'>Clear scope, reviewable delivery</h2>
            <p className='mt-3 text-sm leading-6 text-slate-600'>
              AsvaTech starts by understanding the users, goals, constraints, and integrations. The team then agrees on scope and review points, builds in visible increments, tests important workflows, and prepares a practical handover. Ongoing support can be discussed for each engagement.
            </p>
          </div>
        </div>

        <div className='grid gap-6 md:grid-cols-2'>
          <div className='card p-6'>
            <h2 className='text-xl font-black text-slate-900'>
              The Meaning Behind Asva
            </h2>
            <p className='mt-3 text-sm leading-6 text-slate-600'>
              AsvaTech takes its name from the Sanskrit word for horse, a symbol
              reflected in the brand mark.
            </p>
          </div>
          <div className='card p-6'>
            <h2 className='text-xl font-black text-slate-900'>
              Mission &amp; Vision
            </h2>
            <p className='mt-3 text-sm leading-6 text-slate-600'>
              We focus on clear communication, practical technical decisions,
              and software that fits the needs of the people using it.
            </p>
          </div>
        </div>

        <div className='grid gap-6 border-y border-slate-200 py-7 md:grid-cols-[1fr_auto] md:items-center'>
          <div>
            <p className='section-label'>Purpose</p>
            <h2 className='mt-2 text-xl font-black text-slate-900'>Useful software, thoughtfully delivered</h2>
            <p className='mt-2 max-w-3xl text-sm leading-6 text-slate-600'>
              AsvaTech takes its name from the Sanskrit word for horse, reflected in the brand mark. The agency focuses on steady collaboration, sound technical choices, and products that fit real working needs.
            </p>
          </div>
          <div className='flex flex-col gap-2 text-sm'>
            <a href={`mailto:${COMPANY_EMAIL}`} className='font-bold text-blue-700'>{COMPANY_EMAIL}</a>
            <a href={OFFICIAL_CHANNELS.whatsapp} className='font-bold text-slate-900'>WhatsApp only: {WHATSAPP_ONLY}</a>
            <OfficialSocialLinks className='mt-1' />
          </div>
        </div>

        <div>
          <p className='section-label'>Co-founders</p>
          <h2 className='mt-2 text-2xl font-black text-slate-900'>Four founders, one delivery team</h2>
          <div className='mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4'>
            {founders.map((founder) => (
              <article key={founder.name} className='card flex min-w-0 items-center gap-4 p-4'>
                <FounderPortrait founder={founder} className='h-14 w-14 shrink-0 border-2 border-cyan-600' />
                <div className='min-w-0'>
                  <h3 className='text-sm font-black text-slate-900'>{founder.name}</h3>
                  <p className='mt-1 text-xs font-bold leading-5 text-cyan-800'>{founderRoles[founder.name]}</p>
                </div>
              </article>
            ))}
          </div>
        </div>

        <div className='responsive-card-grid grid gap-5'>
          {[
            {
              title: 'Direct communication',
              copy: 'Discuss requirements and progress with the people doing the work.',
              icon: Users,
            },
            {
              title: 'Defined scope',
              copy: 'Agree on deliverables and review points before implementation.',
              icon: CheckCircle2,
            },
            {
              title: 'Testing',
              copy: 'Check the agreed workflows before a release or handover.',
              icon: ShieldCheck,
            },
            {
              title: 'Ongoing support',
              copy: 'Support and maintenance can be discussed for each project.',
              icon: Clock,
            },
          ].map((w) => {
            const Ic = w.icon;
            return (
              <div key={w.title} className='card p-5'>
                <Ic size={20} className='text-[#be185d]' />
                <h3 className='mt-3 text-base font-black'>{w.title}</h3>
                <p className='mt-2 text-sm leading-6 text-slate-600'>
                  {w.copy}
                </p>
              </div>
            );
          })}
        </div>
      </section>
    </Page>
  );
}
