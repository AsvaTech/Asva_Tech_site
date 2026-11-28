import Page from '../../components/layout/Page';
import PageHero from '../../components/layout/PageHero';
import SectionTitle from '../../components/ui/SectionTitle';

export default function AboutPage() {
  return (
    <Page>
      <PageHero
        eyebrow='Our story'
        title='Built for speed. Designed for trust.'
        copy='AsvaTech combines startup agility with enterprise engineering discipline.'
      />
      <section className='mx-auto max-w-7xl px-5 py-16'>
        <div className='grid gap-8 md:grid-cols-2'>
          <div className='card p-8'>
            <p className='section-label'>The name</p>
            <h2 className='mt-3 text-3xl font-black'>
              Asva means speed and agility.
            </h2>
            <p className='mt-4 leading-7 text-slate-600'>
              The name combines that Sanskrit meaning with the founders'
              initials: Abhay, Shubham, Vedant, and Aniket.
            </p>
          </div>
          <div className='rounded-2xl bg-[#0A192F] p-8 text-white'>
            <p className='section-label !text-cyan-400'>Mission & vision</p>
            <p className='mt-4 text-xl font-bold leading-8'>
              To deliver enterprise-grade Cloud, AI, and web solutions
              affordably without sacrificing quality or communication.
            </p>
          </div>
        </div>
      </section>
      <section className='bg-slate-50 py-16'>
        <div className='mx-auto max-w-7xl px-5'>
          <SectionTitle
            eyebrow='Why choose us'
            title='Clarity in every engagement.'
          />
          <div className='grid gap-5 md:grid-cols-2 lg:grid-cols-4'>
            {[
              [
                '01',
                'Direct communication',
                'No middleman delays or lost requirements',
              ],
              [
                '02',
                'Transparent billing',
                '40% / 30% / 30% milestone payments',
              ],
              [
                '03',
                'Security & QA',
                'Quality and secure practices from the start',
              ],
              ['04', 'Post-launch support', 'Maintenance and cloud monitoring'],
            ].map(([n, t, c]) => (
              <div key={n} className='card p-6'>
                <span className='text-xs font-black text-cyan-600'>{n}</span>
                <h3 className='mt-4 font-black'>{t}</h3>
                <p className='mt-2 text-sm text-slate-600'>{c}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </Page>
  );
}
