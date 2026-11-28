import { useState } from 'react';
import {
  ArrowRight,
  Bot,
  Code2,
  MonitorCog,
  Palette,
  Smartphone,
  TestTube2,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import Page from '../../components/layout/Page';
import PageHero from '../../components/layout/PageHero';

export const serviceList = [
  {
    title: 'Website Development',
    icon: MonitorCog,
    phase: 'Immediate Launch',
    price: '₹2,500–₹50,000+',
    deliverables: 'Business, portfolio, e-commerce and landing websites',
    tech: 'React, TypeScript, Tailwind',
  },
  {
    title: 'Custom Software Development',
    icon: Code2,
    phase: 'Immediate Launch',
    price: '₹15,000–₹35,000+',
    deliverables: 'ERP, CRM, billing, inventory and custom applications',
    tech: 'React, FastAPI, PostgreSQL',
  },
  {
    title: 'IT & QA Testing',
    icon: TestTube2,
    phase: 'Immediate Launch',
    price: '₹2,000+',
    deliverables: 'Manual, automation, bug fixing and maintenance',
    tech: 'Selenium, Playwright, Postman',
  },
  {
    title: 'AI & Cloud Automation',
    icon: Bot,
    phase: 'Advanced & AI Scale',
    price: 'Project scoped',
    deliverables: 'AI chatbots, RAG and analytics pipelines',
    tech: 'Python, FastAPI, AWS',
  },
  {
    title: 'Mobile App Development',
    icon: Smartphone,
    phase: 'Advanced & AI Scale',
    price: 'Project scoped',
    deliverables: 'Android and cross-platform business apps',
    tech: 'React Native, CapacitorJS',
  },
  {
    title: 'Digital & Creative',
    icon: Palette,
    phase: 'Advanced & AI Scale',
    price: 'Project scoped',
    deliverables: 'Brand identity, UI/UX and social creatives',
    tech: 'Figma, Adobe Creative Cloud',
  },
];

export default function ServicesPage() {
  const [filter, setFilter] = useState('All');
  const visible =
    filter === 'All'
      ? serviceList
      : serviceList.filter((service) => service.phase === filter);

  return (
    <Page>
      <PageHero
        eyebrow='Services'
        title='Engineering services for every stage.'
        copy='Clear deliverables, practical timelines, and transparent starting prices.'
      />
      <section className='mx-auto max-w-7xl px-5 py-16'>
        <div className='mb-8 flex flex-wrap gap-2'>
          {['All', 'Immediate Launch', 'Advanced & AI Scale'].map((item) => (
            <button
              key={item}
              onClick={() => setFilter(item)}
              className={`rounded-full px-4 py-2 text-sm font-bold ${filter === item ? 'bg-blue-600 text-white' : 'border bg-white text-slate-600'}`}
            >
              {item}
            </button>
          ))}
        </div>
        <div className='grid gap-5 md:grid-cols-2 lg:grid-cols-3'>
          {visible.map((service) => {
            const Icon = service.icon;
            return (
              <article key={service.title} className='card flex flex-col p-6'>
                <div className='grid h-11 w-11 place-items-center rounded-xl bg-cyan-50 text-cyan-600'>
                  <Icon size={23} />
                </div>
                <h2 className='mt-5 text-xl font-black'>{service.title}</h2>
                <p className='mt-2 text-sm font-bold text-slate-500'>
                  Starting:{' '}
                  <span className='text-blue-600'>{service.price}</span>
                </p>
                <p className='mt-5 border-t pt-5 text-sm text-slate-600'>
                  <b className='text-slate-900'>Deliverables</b>
                  <br />
                  {service.deliverables}
                </p>
                <p className='mt-3 text-sm text-slate-600'>
                  <b className='text-slate-900'>Tech Stack</b>
                  <br />
                  {service.tech}
                </p>
                <Link to='/contact' className='btn-outline mt-auto w-full'>
                  Request proposal <ArrowRight size={16} />
                </Link>
              </article>
            );
          })}
        </div>
      </section>
    </Page>
  );
}
