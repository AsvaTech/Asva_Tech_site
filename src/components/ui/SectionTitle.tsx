export default function SectionTitle({
  eyebrow,
  title,
  copy,
}: {
  eyebrow: string;
  title: string;
  copy?: string;
}) {
  return (
    <div className='mb-9 max-w-3xl'>
      <p className='section-label'>{eyebrow}</p>
      <h2 className='mt-3 text-3xl font-black tracking-tight text-slate-900 md:text-4xl'>
        {title}
      </h2>
      {copy && (
        <p className='mt-4 text-base leading-7 text-slate-600'>{copy}</p>
      )}
    </div>
  );
}
