import { BriefcaseBusiness } from 'lucide-react';

export default function WorkspacePage() {
  return (
    <main className='bg-slate-50'>
      <div className='mx-auto max-w-7xl px-5 py-12'>
        <div className='flex flex-wrap items-center justify-between gap-4'>
          <div>
            <p className='section-label'>Workspace preview</p>
            <h1 className='mt-2 text-3xl font-black'>Good afternoon, Team</h1>
          </div>
          <button className='btn-primary'>
            <BriefcaseBusiness size={17} /> New project
          </button>
        </div>
        <div className='mt-8 grid gap-4 md:grid-cols-3'>
          <div className='card p-5'>
            <p className='text-sm text-slate-500'>Active projects</p>
            <p className='mt-2 text-3xl font-black'>8</p>
          </div>
          <div className='card p-5'>
            <p className='text-sm text-slate-500'>Tasks completed</p>
            <p className='mt-2 text-3xl font-black'>64%</p>
          </div>
          <div className='card p-5'>
            <p className='text-sm text-slate-500'>Team members</p>
            <p className='mt-2 text-3xl font-black'>12</p>
          </div>
        </div>
        <div className='mt-5 grid gap-5 lg:grid-cols-[2fr_1fr]'>
          <div className='card p-6'>
            <h2 className='font-black'>Active projects</h2>
            {['Cloud migration', 'AI lead assistant', 'Portfolio redesign'].map(
              (project, index) => (
                <div key={project} className='mt-5 border-t pt-5'>
                  <div className='flex justify-between text-sm'>
                    <b>{project}</b>
                    <span>{[72, 48, 86][index]}%</span>
                  </div>
                  <div className='mt-3 h-2 rounded bg-slate-100'>
                    <div
                      className='h-full rounded bg-cyan-500'
                      style={{ width: `${[72, 48, 86][index]}%` }}
                    />
                  </div>
                </div>
              ),
            )}
          </div>
          <div className='card p-6'>
            <h2 className='font-black'>Team activity</h2>
            {[
              'Abhay deployed API',
              'Aniket shared UI review',
              'Vedant completed QA',
            ].map((activity) => (
              <div
                key={activity}
                className='mt-5 flex gap-3 text-sm text-slate-600'
              >
                <div className='h-8 w-8 rounded-full bg-blue-100' />
                <p>{activity}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}
