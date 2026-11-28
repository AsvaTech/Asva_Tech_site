import { Link } from 'react-router-dom';

export default function Logo({
  compact = false,
  light = false,
}: {
  compact?: boolean;
  light?: boolean;
}) {
  return (
    <Link to='/' className='flex items-center gap-2' aria-label='AsvaTech home'>
      <div className='relative grid h-9 w-9 place-items-center rounded-lg bg-gradient-to-br from-blue-600 via-cyan-500 to-pink-600 text-white shadow-lg'>
        <span className='text-sm font-black tracking-tighter'>AT</span>
      </div>
      {!compact && (
        <span
          className={
            light
              ? 'text-lg font-black tracking-tight text-white'
              : 'text-lg font-black tracking-tight text-slate-900'
          }
        >
          Asva<span className='text-blue-600'>Tech</span>
        </span>
      )}
    </Link>
  );
}
