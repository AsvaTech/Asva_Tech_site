import {
  BriefcaseBusiness,
  Building2,
  GraduationCap,
  ShieldCheck,
} from 'lucide-react';
import Page from '../../components/layout/Page';
import PageHero from '../../components/layout/PageHero';

const segments = [
  {
    icon: BriefcaseBusiness,
    title: 'For Startups',
    tag: 'MVP in 2–4 weeks',
    problem: 'Founders need to validate an idea quickly.',
    solution:
      'Rapid full-stack MVP with practical hosting and iteration foundations.',
  },
  {
    icon: Building2,
    title: 'For Local Businesses & Clinics',
    tag: 'More leads, less manual work',
    problem: 'Disconnected calls, bookings and billing reduce growth.',
    solution:
      'Conversion websites plus WhatsApp, booking and billing automation.',
  },
  {
    icon: GraduationCap,
    title: 'For Educational Institutes',
    tag: 'Smarter campus operations',
    problem:
      'Institutes need accessible digital resources and reliable workflows.',
    solution:
      'Student portals, digital libraries and attendance or fee automation.',
  },
  {
    icon: ShieldCheck,
    title: 'For Enterprises & Tech Teams',
    tag: 'Security, quality and cloud efficiency',
    problem: 'Infrastructure growth creates cost and quality challenges.',
    solution: 'Cloud optimization, IAM audits and dedicated QA testing.',
  },
];

export default function SolutionsPage() {
  return (
    <Page>
      <PageHero
        eyebrow='Solutions'
        title='We solve the problem behind the project.'
        copy='Industry-focused systems built around measurable business outcomes.'
      />
      <section className='mx-auto max-w-7xl px-5 py-16'>
        <div className='grid gap-5'>
          {segments.map((item) => {
            const Icon = item.icon;
            return (
              <article
                key={item.title}
                className='card grid gap-6 p-6 md:grid-cols-[auto_1fr_1fr_1fr]'
              >
                <div className='grid h-12 w-12 place-items-center rounded-xl bg-blue-50 text-blue-600'>
                  <Icon />
                </div>
                <div>
                  <p className='text-xs font-bold uppercase text-blue-600'>
                    {item.tag}
                  </p>
                  <h2 className='mt-2 text-xl font-black'>{item.title}</h2>
                </div>
                <div>
                  <h3 className='text-sm font-black'>Problem</h3>
                  <p className='mt-2 text-sm leading-6 text-slate-600'>
                    {item.problem}
                  </p>
                </div>
                <div>
                  <h3 className='text-sm font-black'>Solution</h3>
                  <p className='mt-2 text-sm leading-6 text-slate-600'>
                    {item.solution}
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </Page>
  );
}
