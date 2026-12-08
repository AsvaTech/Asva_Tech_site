import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowDown,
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
import { OFFICIAL_CHANNELS } from '../../config/site';
import { OfficialSocialLinks } from '../../components/social/SocialMark';
import { MarketingPageCta, MarketingPageHero, Page } from '../../components/ui/PageElements';
import { FounderPortrait, team } from './TeamPage';
import enUS from '../../locales';

const serviceIcons = [Globe, Workflow, Cpu, ShieldCheck] as const;
const homeServices = enUS.home.serviceAreas.map((service, index) => ({
  ...service,
  icon: serviceIcons[index],
}));

function HomeServicesExplorer() {
  const [activeIndex, setActiveIndex] = useState(0);
  const activeService = homeServices[activeIndex];
  const ActiveIcon = activeService.icon;

  return (
    <section className='home-services-section asva-section-reveal mx-auto max-w-7xl px-5 py-14 sm:py-20'>
      <div className='home-section-heading'>
        <p className='section-label'>{enUS.home.servicesEyebrow}</p>
        <h2 className='home-section-title mt-3'>
          {enUS.home.servicesTitle}
        </h2>
        <p className='home-section-copy mt-3'>
          {enUS.home.servicesDescription}
        </p>
      </div>

      <div className='home-service-explorer mt-9'>
        <div
          className='home-service-options'
          role='group'
          aria-label={enUS.home.chooseAreaLabel}
        >
          <p className='home-service-options-label'>{enUS.home.chooseArea}</p>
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
            <ul
              className='home-service-tags'
              aria-label={enUS.home.exampleServices}
            >
              {activeService.details.map((detail) => (
                <li key={detail}>
                  <CheckCircle2 size={15} aria-hidden='true' />
                  {detail}
                </li>
              ))}
            </ul>
            <Link to='/services' className='home-action home-action-secondary'>
              {enUS.home.allServices}{' '}
              <ArrowRight size={17} className='cta-arrow' />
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
              <span>{enUS.home.thoughtfulDesign}</span>
            </div>
            <div className='home-service-art-note' aria-hidden='true'>
              <Activity size={16} />
              <span>{enUS.home.workflow}</span>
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
              {enUS.home.heroTitle}{' '}
              <span>{enUS.home.heroHighlight}</span>
            </h1>
            <p className='home-hero-lede'>
              {enUS.home.heroDescription}
            </p>
            <div className='home-hero-actions'>
              <Link to='/contact' className='home-action home-action-primary'>
                {enUS.home.talkProject}{' '}
                <ArrowRight size={18} className='cta-arrow' />
              </Link>
              <Link
                to='/services'
                className='home-action home-action-secondary'
              >
                {enUS.home.exploreServices}
              </Link>
            </div>
            <ul
              className='home-hero-promises'
              aria-label={enUS.home.howWeWork}
            >
              <li>
                <CheckCircle2 size={17} aria-hidden='true' />
                {enUS.home.promises[0]}
              </li>
              <li>
                <Users size={17} aria-hidden='true' />
                {enUS.home.promises[1]}
              </li>
              <li>
                <ShieldCheck size={17} aria-hidden='true' />
                {enUS.home.promises[2]}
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
                <span>{enUS.home.artboardBrand}</span>
                <span>{enUS.home.artboardProcess}</span>
              </div>
              <img
                className='home-hero-illustration'
                src='/visuals/engineering-services.svg'
                alt={enUS.home.heroImageAlt}
                fetchPriority='high'
              />
              <div className='home-hero-float-card home-hero-float-card-top'>
                <span className='home-float-icon'>
                  <CheckCircle2 size={17} />
                </span>
                <span>
                  <b>{enUS.home.milestones}</b>
                  <small>{enUS.home.progress}</small>
                </span>
              </div>
              <div className='home-hero-float-card home-hero-float-card-bottom'>
                <span className='home-status-dot' />
                <span>
                  <b>{enUS.home.builtWithTeam}</b>
                  <small>{enUS.home.practicalSteps}</small>
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <HomeServicesExplorer />

      <section className='home-approach-section asva-section-reveal mx-auto max-w-7xl px-5 pb-16 sm:pb-24'>
        <div className='home-section-heading'>
          <p className='section-label'>{enUS.home.approachEyebrow}</p>
          <h2 className='home-section-title mt-3'>
            {enUS.home.approachTitle}
          </h2>
          <p className='home-section-copy mt-3'>
            {enUS.home.approachDescription}
          </p>
        </div>
        <div className='mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3'>
          {enUS.home.approach.map((item, index) => {
            const Icon = [Code2, Workflow, ShieldCheck][index];
            return (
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
                <Icon size={21} aria-hidden='true' />
              </span>
              <div>
                <h3 className='font-black text-slate-900'>{item.title}</h3>
                <p className='mt-2 leading-6 text-slate-600'>{item.copy}</p>
              </div>
            </article>
            );
          })}
        </div>
        <div className='home-approach-actions'>
          <Link to='/pipeline' className='home-action home-action-secondary'>
            {enUS.home.deliveryLink}{' '}
            <ArrowRight size={17} className='cta-arrow' />
          </Link>
          <Link to='/cases' className='home-action home-action-secondary'>
            {enUS.home.workLink}{' '}
            <ArrowRight size={17} className='cta-arrow' />
          </Link>
        </div>
      </section>

      <section className='home-contact-section asva-section-reveal mx-auto max-w-7xl px-5 pb-16 sm:pb-24'>
        <div className='home-contact-panel'>
          <div className='home-contact-copy'>
            <p className='section-label'>{enUS.home.contactEyebrow}</p>
            <h2 className='home-contact-title'>{enUS.home.contactTitle}</h2>
            <p>{enUS.home.contactDescription}</p>
          </div>
          <div className='home-contact-actions'>
            <Link to='/contact' className='home-action home-action-primary'>
              {enUS.home.talkProject}
              <ArrowRight size={18} className='cta-arrow' />
            </Link>
          </div>
        </div>
      </section>
    </Page>
  );
}

export function About() {
  return (
    <Page className='page-about'>
      <MarketingPageHero
        eyebrow={enUS.about.eyebrow}
        titleLead={enUS.about.heroTitleLead}
        titleHighlight={enUS.about.heroTitleHighlight}
        copy={enUS.about.description}
        pointsLabel={enUS.about.heroPointsLabel}
        points={enUS.about.heroPoints}
        actions={(
          <>
            <Link to='/contact' className='home-action home-action-primary'>
              {enUS.home.talkProject}
              <ArrowRight size={17} className='cta-arrow' />
            </Link>
            <a href='#about-story' className='home-action home-action-secondary'>
              {enUS.about.storyLink}
              <ArrowDown size={16} aria-hidden='true' />
            </a>
          </>
        )}
        panelLabel={enUS.about.heroPanelLabel}
      >
        <div className='marketing-hero-showcase'>
          <div className='marketing-hero-art'>
            <img src='/visuals/engineering-services.svg' alt={enUS.about.heroPanelAlt} />
          </div>
          <div className='marketing-hero-feature'>
            <p className='section-label'>{enUS.about.heroFeatureLabel}</p>
            <p className='marketing-hero-feature-title'>{enUS.about.heroFeatureTitle}</p>
            <p className='marketing-hero-feature-copy'>{enUS.about.heroFeatureCopy}</p>
          </div>
        </div>
        <ol className='marketing-hero-steps'>
          {enUS.about.heroSteps.map((step, index) => (
            <li key={step}>
              <span>{String(index + 1).padStart(2, '0')}</span>
              <b>{step}</b>
            </li>
          ))}
        </ol>
      </MarketingPageHero>

      <section id='about-story' aria-labelledby='about-story-title' className='about-story-section asva-section-reveal mx-auto max-w-7xl px-5 py-14 sm:py-18'>
        <div className='home-section-heading'>
          <p className='section-label'>{enUS.about.agency}</p>
          <h2 id='about-story-title' className='home-section-title mt-3'>{enUS.about.agencyTitle}</h2>
          <p className='home-section-copy mt-3'>{enUS.about.agencyDescription}</p>
        </div>
        <div className='about-story-grid mt-8 grid gap-5 md:grid-cols-2'>
          <article className='about-story-card card p-6'>
            <span className='about-story-icon'><Workflow size={21} aria-hidden='true' /></span>
            <p className='section-label mt-5'>{enUS.about.howWeWork}</p>
            <h3 className='mt-2 text-xl font-black text-slate-900'>{enUS.about.howWeWorkTitle}</h3>
            <p className='mt-3 text-sm leading-6 text-slate-600'>{enUS.about.howWeWorkDescription}</p>
          </article>
          <article className='about-story-card about-purpose-card card p-6'>
            <span className='about-story-icon'><Activity size={21} aria-hidden='true' /></span>
            <p className='section-label mt-5'>{enUS.about.purpose}</p>
            <h3 className='mt-2 text-xl font-black text-slate-900'>{enUS.about.purposeTitle}</h3>
            <p className='mt-3 text-sm leading-6 text-slate-600'>{enUS.about.purposeDescription}</p>
            <div className='about-purpose-links mt-5'>
              <a href={OFFICIAL_CHANNELS.email} className='font-bold text-blue-700'>{enUS.company.email}</a>
              <a href={OFFICIAL_CHANNELS.whatsapp} className='font-bold text-slate-900'>{enUS.company.whatsappPrefix}{enUS.company.whatsapp}</a>
              <OfficialSocialLinks className='mt-1' />
            </div>
          </article>
        </div>
      </section>

      <section aria-labelledby='about-identity-title' className='about-identity-section asva-section-reveal'>
        <div className='mx-auto max-w-7xl px-5 py-14 sm:py-18'>
          <div className='home-section-heading mb-8'>
            <p className='section-label'>{enUS.about.identityEyebrow}</p>
            <h2 id='about-identity-title' className='home-section-title mt-3'>{enUS.about.identityTitle}</h2>
          </div>
          <div className='grid gap-5 md:grid-cols-2'>
            <article className='about-identity-card card p-6'>
              <Globe size={21} className='text-[#BE185D]' aria-hidden='true' />
              <h3 className='mt-4 text-xl font-black text-slate-900'>{enUS.about.meaningTitle}</h3>
              <p className='mt-3 text-sm leading-6 text-slate-600'>{enUS.about.meaningDescription}</p>
            </article>
            <article className='about-identity-card card p-6'>
              <ShieldCheck size={21} className='text-[#BE185D]' aria-hidden='true' />
              <h3 className='mt-4 text-xl font-black text-slate-900'>{enUS.about.missionTitle}</h3>
              <p className='mt-3 text-sm leading-6 text-slate-600'>{enUS.about.missionDescription}</p>
            </article>
          </div>
        </div>
      </section>

      <section aria-labelledby='about-principles-title' className='about-principles-section asva-section-reveal mx-auto max-w-7xl px-5 py-14 sm:py-18'>
        <div className='home-section-heading mb-8'>
          <p className='section-label'>{enUS.about.principlesEyebrow}</p>
          <h2 id='about-principles-title' className='home-section-title mt-3'>{enUS.about.principlesTitle}</h2>
          <p className='home-section-copy mt-3'>{enUS.about.principlesDescription}</p>
        </div>
        <div className='about-principles-grid grid gap-4 sm:grid-cols-2 lg:grid-cols-4'>
          {enUS.about.principles.map((principle, index) => {
            const Ic = [Users, CheckCircle2, ShieldCheck, Clock][index];
            return (
              <article key={principle.title} className='about-principle-card card p-5'>
                <span className='about-story-icon'><Ic size={20} aria-hidden='true' /></span>
                <h3 className='mt-4 text-base font-black text-slate-900'>{principle.title}</h3>
                <p className='mt-2 text-sm leading-6 text-slate-600'>{principle.copy}</p>
              </article>
            );
          })}
        </div>
      </section>

      <section aria-labelledby='about-founders-title' className='about-founders-section asva-section-reveal mx-auto max-w-7xl px-5 pb-14 sm:pb-18'>
        <div className='about-founders-heading'>
          <div className='home-section-heading'>
            <p className='section-label'>{enUS.about.foundersEyebrow}</p>
            <h2 id='about-founders-title' className='home-section-title mt-3'>{enUS.about.foundersTitle}</h2>
            <p className='home-section-copy mt-3'>{enUS.about.foundersDescription}</p>
          </div>
          <Link to='/team' className='home-action home-action-secondary'>
            {enUS.team.meetTeam}<ArrowRight size={16} className='cta-arrow' />
          </Link>
        </div>
        <div className='mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4'>
          {team.map((founder) => (
            <article key={founder.name} className='about-founder-card card flex min-w-0 items-center gap-4 p-4'>
              <FounderPortrait founder={founder} className='about-founder-portrait' />
              <div className='min-w-0'>
                <h3 className='text-sm font-black text-slate-900'>{founder.name}</h3>
                <p className='mt-1 text-xs font-bold leading-5 text-cyan-800'>{founder.role}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <MarketingPageCta
        eyebrow={enUS.about.closingEyebrow}
        title={enUS.about.closingTitle}
        copy={enUS.about.closingDescription}
        actions={(
          <>
            <Link to='/contact' className='home-action home-action-primary'>
              {enUS.about.closingAction}<ArrowRight size={17} className='cta-arrow' />
            </Link>
            <Link to='/services' className='home-action home-action-secondary'>{enUS.home.exploreServices}</Link>
          </>
        )}
      />
    </Page>
  );
}
