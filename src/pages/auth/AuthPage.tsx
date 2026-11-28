import { useEffect, useRef, useState, type FormEvent } from 'react';
import { ArrowRight, Eye, EyeOff, ShieldCheck, X } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import type { AuthMode } from '../../types';
import Logo from '../../components/layout/Logo';

function OtpModal({
  close,
  verified,
}: {
  close: () => void;
  verified: () => void;
}) {
  const [digits, setDigits] = useState(['', '', '', '', '', '']);
  const [seconds, setSeconds] = useState(30);
  const refs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    if (seconds <= 0) return;
    const timer = window.setInterval(
      () => setSeconds((value) => value - 1),
      1000,
    );
    return () => window.clearInterval(timer);
  }, [seconds]);

  return (
    <div className='fixed inset-0 z-50 grid place-items-center bg-slate-950/70 p-5'>
      <div className='w-full max-w-md rounded-2xl bg-white p-7'>
        <button
          onClick={close}
          className='ml-auto block text-slate-400'
          aria-label='Close'
        >
          <X />
        </button>
        <div className='mx-auto grid h-12 w-12 place-items-center rounded-full bg-cyan-100 text-cyan-600'>
          <ShieldCheck />
        </div>
        <h2 className='mt-5 text-center text-2xl font-black'>
          Verify your email
        </h2>
        <p className='mt-2 text-center text-sm text-slate-600'>
          Enter the 6-digit verification code.
        </p>
        <div className='mt-6 flex justify-center gap-2'>
          {digits.map((digit, index) => (
            <input
              key={index}
              ref={(element) => {
                refs.current[index] = element;
              }}
              value={digit}
              onChange={(event) => {
                const value = event.target.value.replace(/\D/g, '').slice(-1);
                const next = [...digits];
                next[index] = value;
                setDigits(next);
                if (value && index < 5) refs.current[index + 1]?.focus();
              }}
              inputMode='numeric'
              maxLength={1}
              className='h-12 w-11 rounded-lg border-2 border-slate-200 text-center text-xl font-black outline-none focus:border-cyan-500'
            />
          ))}
        </div>
        <button
          onClick={verified}
          disabled={digits.some((digit) => !digit)}
          className='btn-primary mt-6 w-full disabled:opacity-50'
        >
          Verify &amp; Activate Workspace
        </button>
        <button
          disabled={seconds > 0}
          onClick={() => setSeconds(30)}
          className='mt-4 w-full text-sm font-bold text-blue-600 disabled:text-slate-400'
        >
          Resend code{' '}
          {seconds > 0 ? `in 0:${String(seconds).padStart(2, '0')}` : ''}
        </button>
      </div>
    </div>
  );
}

export default function AuthPage({ mode }: { mode: AuthMode }) {
  const [showPassword, setShowPassword] = useState(false);
  const [password, setPassword] = useState('');
  const [otpOpen, setOtpOpen] = useState(false);
  const [workspace, setWorkspace] = useState('');
  const navigate = useNavigate();
  const slug = workspace
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
  const strength =
    password.length > 10
      ? 100
      : password.length > 6
        ? 65
        : password.length > 0
          ? 30
          : 0;

  const submit = (event: FormEvent) => {
    event.preventDefault();
    setOtpOpen(true);
  };

  return (
    <main className='grid min-h-[calc(100vh-64px)] lg:grid-cols-[1fr_520px]'>
      <section className='brand-grid relative hidden overflow-hidden bg-[#0A192F] p-12 text-white lg:flex lg:flex-col lg:justify-between'>
        <Logo light />
        <div>
          <h1 className='max-w-xl text-5xl font-black leading-tight'>
            One workspace.
            <br />
            <span className='gradient-text'>Every collaboration.</span>
          </h1>
          <p className='mt-6 max-w-lg text-lg leading-8 text-slate-300'>
            Manage clients, projects, delivery and team access in a secure
            workspace.
          </p>
        </div>
        <p className='text-sm text-slate-400'>
          Pune &amp; Nagpur · Serving globally
        </p>
      </section>
      <section className='grid place-items-center bg-slate-50 px-5 py-10'>
        <div className='w-full max-w-md'>
          <div className='mb-8 flex justify-center lg:hidden'>
            <Logo />
          </div>
          {mode === 'forgot' ? (
            <>
              <p className='section-label'>Password recovery</p>
              <h1 className='mt-2 text-3xl font-black'>Reset your password</h1>
              <form onSubmit={submit} className='mt-7 space-y-5'>
                <input
                  required
                  type='email'
                  className='input'
                  placeholder='you@company.com'
                />
                <button className='btn-primary w-full'>
                  Send verification code
                </button>
              </form>
              <Link
                to='/login'
                className='mt-5 block text-center text-sm font-bold text-blue-600'
              >
                Back to sign in
              </Link>
            </>
          ) : (
            <>
              <p className='section-label'>
                {mode === 'login' ? 'Welcome back' : 'Create workspace'}
              </p>
              <h1 className='mt-2 text-3xl font-black'>
                {mode === 'login'
                  ? 'Sign in to AsvaTech'
                  : 'Start your workspace'}
              </h1>
              <form onSubmit={submit} className='mt-7 space-y-4'>
                {mode === 'register' && (
                  <>
                    <input required className='input' placeholder='Full name' />
                    <input
                      required
                      type='email'
                      className='input'
                      placeholder='Work email'
                    />
                    <div>
                      <input
                        required
                        className='input'
                        value={workspace}
                        onChange={(event) => setWorkspace(event.target.value)}
                        placeholder='Company / Workspace name'
                      />
                      <p className='mt-1 text-xs font-bold text-cyan-600'>
                        {slug
                          ? `${slug}.asvatech.in`
                          : 'workspace-name.asvatech.in'}
                      </p>
                    </div>
                    <select className='input'>
                      <option>Client</option>
                      <option>Agency Admin</option>
                      <option>Developer</option>
                    </select>
                  </>
                )}
                {mode === 'login' && (
                  <input
                    required
                    type='email'
                    className='input'
                    placeholder='Work email'
                  />
                )}
                <div className='relative'>
                  <input
                    required
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    className='input pr-11'
                    placeholder='Password'
                  />
                  <button
                    type='button'
                    onClick={() => setShowPassword((value) => !value)}
                    className='absolute right-3 top-3 text-slate-400'
                    aria-label='Toggle password'
                  >
                    {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                  </button>
                </div>
                {mode === 'register' && (
                  <div className='h-1.5 overflow-hidden rounded bg-slate-200'>
                    <div
                      className='h-full bg-cyan-500'
                      style={{ width: `${strength}%` }}
                    />
                  </div>
                )}
                {mode === 'login' ? (
                  <div className='flex items-center justify-between text-sm'>
                    <label>
                      <input type='checkbox' /> Remember me
                    </label>
                    <Link
                      className='font-bold text-blue-600'
                      to='/forgot-password'
                    >
                      Forgot password?
                    </Link>
                  </div>
                ) : (
                  <label className='flex items-start gap-2 text-sm text-slate-600'>
                    <input required type='checkbox' className='mt-1' />I agree
                    to the Terms and Privacy Policy.
                  </label>
                )}
                <button className='btn-primary w-full'>
                  {mode === 'login' ? 'Sign in' : 'Create workspace'}{' '}
                  <ArrowRight size={17} />
                </button>
              </form>
              <p className='mt-6 text-center text-sm text-slate-600'>
                {mode === 'login' ? (
                  <>
                    New to AsvaTech?{' '}
                    <Link to='/register' className='font-bold text-blue-600'>
                      Create a workspace
                    </Link>
                  </>
                ) : (
                  <>
                    Already have a workspace?{' '}
                    <Link to='/login' className='font-bold text-blue-600'>
                      Sign in
                    </Link>
                  </>
                )}
              </p>
            </>
          )}
        </div>
      </section>
      {otpOpen && (
        <OtpModal
          close={() => setOtpOpen(false)}
          verified={() => {
            setOtpOpen(false);
            navigate('/workspace');
          }}
        />
      )}
    </main>
  );
}
