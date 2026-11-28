import { ExternalLink } from 'lucide-react';
import Page from '../../components/layout/Page';
import PageHero from '../../components/layout/PageHero';

const team = [
  {
    name: 'Abhay Rajesh Patle',
    role: 'Co-Founder & Technical Head',
    skills: 'Cloud Architecture, AWS, AI/ML, FastAPI, System Design',
    color: 'from-blue-600 to-cyan-400',
  },
  {
    name: 'Aniket',
    role: 'Co-Founder & Design & Product Head',
    skills: 'UI/UX, Figma, Branding, Frontend Experience',
    color: 'from-orange-400 to-pink-600',
  },
  {
    name: 'Shubham',
    role: 'Co-Founder & Business Head',
    skills: 'Client Partnerships, Sales and Project Scoping',
    color: 'from-violet-600 to-blue-500',
  },
  {
    name: 'Vedant',
    role: 'Co-Founder & QA & Operations Head',
    skills: 'Software Testing, Documentation and Delivery',
    color: 'from-emerald-500 to-cyan-600',
  },
];

export default function TeamPage() {
  return (
    <Page>
      <PageHero
        eyebrow='Meet our team'
        title='Four builders. One accountable team.'
        copy='A small, direct engineering collective from Pune and Nagpur.'
      />
      <section className='mx-auto max-w-7xl px-5 py-16'>
        <div className='grid gap-5 sm:grid-cols-2 lg:grid-cols-4'>
          {team.map((person) => (
            <article key={person.name} className='card overflow-hidden'>
              <div
                className={`grid h-52 place-items-center bg-gradient-to-br ${person.color}`}
              >
                <div className='grid h-28 w-28 place-items-center rounded-full border-4 border-white/60 bg-white/15 text-4xl font-black text-white'>
                  {person.name[0]}
                </div>
              </div>
              <div className='p-5'>
                <h2 className='text-lg font-black'>{person.name}</h2>
                <p className='mt-1 text-xs font-bold text-blue-600'>
                  {person.role}
                </p>
                <p className='mt-4 min-h-16 text-sm leading-6 text-slate-600'>
                  {person.skills}
                </p>
                <a
                  href='#'
                  className='mt-5 grid h-9 w-9 place-items-center rounded-full border'
                  aria-label={`${person.name} GitHub`}
                >
                  <ExternalLink size={16} />
                </a>
              </div>
            </article>
          ))}
        </div>
      </section>
    </Page>
  );
}
