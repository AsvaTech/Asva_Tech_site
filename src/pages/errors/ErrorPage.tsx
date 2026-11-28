import {
  ArrowLeft,
  ArrowRight,
  LockKeyhole,
  TriangleAlert,
} from 'lucide-react';
import { Link } from 'react-router-dom';

export type ErrorStatus = 401 | 403 | 404 | 500;

const errorContent: Record<
  ErrorStatus,
  { title: string; description: string }
> = {
  401: {
    title: 'Unauthorized',
    description: 'Please sign in to access this page or workspace.',
  },
  403: {
    title: 'Access Forbidden',
    description: 'You do not have permission to view this resource.',
  },
  404: {
    title: 'Page Not Found',
    description:
      'The page you are looking for does not exist or may have moved.',
  },
  500: {
    title: 'Something Went Wrong',
    description: 'An unexpected error occurred. Please try again in a moment.',
  },
};

export default function ErrorPage({ status = 404 }: { status?: ErrorStatus }) {
  const content = errorContent[status];
  const Icon =
    status === 404
      ? TriangleAlert
      : status === 500
        ? TriangleAlert
        : LockKeyhole;

  return (
    <main className='grid min-h-[calc(100vh-64px)] place-items-center bg-slate-50 px-5 py-16'>
      <section className='w-full max-w-xl text-center'>
        <div className='mx-auto grid h-20 w-20 place-items-center rounded-3xl bg-blue-50 text-blue-600'>
          <Icon size={38} />
        </div>
        <p className='mt-7 text-sm font-black uppercase tracking-[0.18em] text-blue-600'>
          Error {status}
        </p>
        <h1 className='mt-3 text-4xl font-black text-slate-900 md:text-5xl'>
          {content.title}
        </h1>
        <p className='mx-auto mt-5 max-w-md leading-7 text-slate-600'>
          {content.description}
        </p>
        <div className='mt-8 flex flex-wrap justify-center gap-3'>
          <button onClick={() => window.history.back()} className='btn-outline'>
            <ArrowLeft size={16} /> Go back
          </button>
          <Link to='/' className='btn-primary'>
            Back to homepage <ArrowRight size={16} />
          </Link>
        </div>
      </section>
    </main>
  );
}
