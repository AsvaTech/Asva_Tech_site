import { Component, type ErrorInfo, type ReactNode } from 'react';
import { Link } from 'react-router-dom';

interface Props {
  children: ReactNode;
}

interface State {
  error: string | null;
}

export default class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error: error.message };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Application error:', error, info);
  }

  render() {
    if (this.state.error) {
      return (
        <main className='grid min-h-screen place-items-center bg-slate-50 px-5 py-16 text-center'>
          <section className='max-w-xl'>
            <p className='text-sm font-black uppercase tracking-[0.18em] text-red-600'>
              Error 500
            </p>
            <h1 className='mt-3 text-4xl font-black text-slate-900'>
              Something went wrong
            </h1>
            <p className='mt-5 text-slate-600'>
              The application encountered an unexpected error.
            </p>
            <div className='mt-8 flex justify-center gap-3'>
              <button
                onClick={() => window.location.reload()}
                className='btn-outline'
              >
                Try again
              </button>
              <Link to='/' className='btn-primary'>
                Back to homepage
              </Link>
            </div>
            <p className='mt-6 hidden font-mono text-xs text-red-700 md:block'>
              {this.state.error}
            </p>
          </section>
        </main>
      );
    }

    return this.props.children;
  }
}
