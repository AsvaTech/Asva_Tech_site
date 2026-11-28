export default function PageHero({
  eyebrow,
  title,
  copy,
}: {
  eyebrow: string;
  title: string;
  copy: string;
}) {
  return (
    <section className='bg-[#0A192F] text-white'>
      <div className='brand-grid mx-auto max-w-7xl px-5 py-16 md:py-20'>
        <p className='text-xs font-black uppercase tracking-[.18em] text-cyan-400'>
          {eyebrow}
        </p>
        <h1 className='mt-4 max-w-4xl text-4xl font-black md:text-5xl'>
          {title}
        </h1>
        <p className='mt-5 max-w-2xl text-lg leading-8 text-slate-300'>
          {copy}
        </p>
      </div>
    </section>
  );
}
