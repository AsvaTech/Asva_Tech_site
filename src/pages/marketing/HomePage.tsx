import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Bot,
  ChevronRight,
  Code2,
  MonitorCog,
  Palette,
  ShieldCheck,
  Smartphone,
  Sparkles,
  TestTube2,
  X,
  Zap,
} from 'lucide-react';
import Page from '../../components/layout/Page';
import SectionTitle from '../../components/ui/SectionTitle';

const studies = [
  {
    title: 'Nagpur Pulse',
    tag: 'AI · Civic Technology',
    summary:
      'AI-based traffic risk heatmap and police deployment decision-support system.',
    detail:
      'Built for the Viksit Nagpur Hackathon 2026, where it won 2nd Prize.',
    tech: ['XGBoost', 'TreeSHAP', 'FastAPI'],
    color: 'from-blue-700 to-cyan-500',
    icon: Zap,
  },
  {
    title: 'IAM Guard AI Auditor v2.0',
    tag: 'AWS · Security',
    summary: 'Event-driven serverless AWS IAM policy security auditor.',
    detail:
      'Automates IAM policy security findings and uses Bedrock for contextual explanations.',
    tech: ['AWS Lambda', 'Amazon Bedrock', 'Boto3'],
    color: 'from-slate-800 to-blue-700',
    icon: ShieldCheck,
  },
];

export default function HomePage() {
  const [selected, setSelected] = useState<(typeof studies)[number] | null>(
    null,
  );

  return (
    <Page>
      <section className='relative overflow-hidden bg-[#0A192F] text-white'>
        <div className='brand-grid absolute inset-0 opacity-40' />
        <div className='relative mx-auto grid max-w-7xl items-center gap-12 px-5 py-20 md:grid-cols-[1.15fr_.85fr] md:py-28'>
          <div>
            <div className='mb-5 inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-400/10 px-3 py-1.5 text-xs font-bold text-cyan-300'>
              <Sparkles size={14} /> Cloud · AI · Full-Stack Engineering
            </div>
            <h1 className='max-w-4xl text-4xl font-black leading-[1.08] md:text-6xl'>
              Cloud, AI &amp; Full-Stack Engineering Studio
            </h1>
            <p className='mt-6 max-w-2xl text-lg leading-8 text-slate-300'>
              We build scalable cloud-native systems, intelligent AI workflows,
              and full-stack software — from concept to production.
            </p>
            <div className='mt-8 flex flex-wrap gap-3'>
              <Link
                to='/contact'
                className='btn-primary !bg-cyan-500 !text-slate-950'
              >
                Request a Proposal <ArrowRight size={17} />
              </Link>
              <Link
                to='/solutions'
                className='btn-outline !border-white/20 !bg-white/5 !text-white'
              >
                Explore Solutions
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className='mx-auto max-w-7xl px-5 py-16'>
        <SectionTitle
          eyebrow='Core capabilities'
          title='One team, from launch to scale.'
        />
        <div className='grid gap-4 md:grid-cols-3'>
          {[
            [MonitorCog, 'Website Development'],
            [Code2, 'Custom Software'],
            [TestTube2, 'IT & QA Testing'],
            [Bot, 'AI & Automation'],
            [Smartphone, 'Mobile Apps'],
            [Palette, 'UI/UX & Branding'],
          ].map(([Icon, title]) => {
            const I = Icon as typeof MonitorCog;
            return (
              <div className='card p-6' key={title as string}>
                <I className='text-blue-600' />
                <h3 className='mt-5 text-lg font-black'>{title as string}</h3>
              </div>
            );
          })}
        </div>
      </section>

      <section className='bg-slate-50 py-16'>
        <div className='mx-auto max-w-7xl px-5'>
          <SectionTitle
            eyebrow='How we deliver'
            title='A transparent, seven-step pipeline.'
          />
          <div className='grid gap-3 md:grid-cols-7'>
            {[
              'Requirement',
              'Architecture',
              'Development',
              'QA Testing',
              'Delivery',
              'Payment',
              'Support',
            ].map((step, i) => (
              <div
                key={step}
                className='relative rounded-xl border border-slate-200 bg-white p-4'
              >
                <span className='grid h-8 w-8 place-items-center rounded-full bg-blue-600 text-xs font-black text-white'>
                  {i + 1}
                </span>
                <p className='mt-5 text-sm font-black'>{step}</p>
                {i < 6 && (
                  <ChevronRight className='absolute -right-3 top-8 hidden text-slate-300 md:block' />
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className='mx-auto max-w-7xl px-5 py-16'>
        <SectionTitle
          eyebrow='Selected work'
          title='Ideas engineered into working systems.'
        />
        <div className='grid gap-5 md:grid-cols-2'>
          {studies.map((study) => (
            <button
              key={study.title}
              onClick={() => setSelected(study)}
              className='card group text-left transition hover:-translate-y-1'
            >
              <div
                className={`h-40 rounded-t-2xl bg-gradient-to-br ${study.color}`}
              >
                <div className='grid h-full place-items-center'>
                  <study.icon size={54} className='text-white/90' />
                </div>
              </div>
              <div className='p-6'>
                <p className='text-xs font-bold uppercase tracking-wider text-blue-600'>
                  {study.tag}
                </p>
                <h3 className='mt-2 text-xl font-black'>{study.title}</h3>
                <p className='mt-2 text-sm text-slate-600'>{study.summary}</p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {selected && (
        <div
          className='fixed inset-0 z-50 flex justify-end bg-slate-950/60'
          onMouseDown={() => setSelected(null)}
        >
          <aside
            onMouseDown={(event) => event.stopPropagation()}
            className='h-full w-full max-w-md overflow-y-auto bg-white p-7'
          >
            <button
              onClick={() => setSelected(null)}
              className='ml-auto block rounded-full border p-2'
              aria-label='Close'
            >
              <X size={18} />
            </button>
            <selected.icon />
            <h2 className='mt-5 text-3xl font-black'>{selected.title}</h2>
            <p className='mt-4 leading-7 text-slate-600'>{selected.detail}</p>
            <div className='mt-6 flex flex-wrap gap-2'>
              {selected.tech.map((item) => (
                <span
                  key={item}
                  className='rounded-full bg-slate-100 px-3 py-1.5 text-xs font-bold'
                >
                  {item}
                </span>
              ))}
            </div>
            <Link to='/contact' className='btn-primary mt-8 w-full'>
              Build a similar solution
            </Link>
          </aside>
        </div>
      )}
    </Page>
  );
}
