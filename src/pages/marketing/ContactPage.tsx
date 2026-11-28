import { useState, type FormEvent } from 'react';
import {
  ArrowRight,
  Building2,
  Check,
  ExternalLink,
  MessageCircle,
  Smartphone,
} from 'lucide-react';
import Page from '../../components/layout/Page';
import PageHero from '../../components/layout/PageHero';
import { serviceList } from './ServicesPage';

export default function ContactPage() {
  const [sent, setSent] = useState(false);

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSent(true);
    event.currentTarget.reset();
  };

  return (
    <Page>
      <PageHero
        eyebrow='Get a quote'
        title='Tell us what you want to build.'
        copy='Share a few details and we’ll respond with the right scope and next step.'
      />
      <section className='mx-auto max-w-7xl px-5 py-16'>
        <div className='grid gap-8 lg:grid-cols-[1fr_340px]'>
          <div className='card p-6 md:p-8'>
            {sent ? (
              <div className='grid min-h-[430px] place-items-center text-center'>
                <div>
                  <div className='mx-auto grid h-16 w-16 place-items-center rounded-full bg-cyan-100 text-cyan-600'>
                    <Check size={32} />
                  </div>
                  <h2 className='mt-5 text-2xl font-black'>
                    Proposal request received
                  </h2>
                  <p className='mt-3 text-slate-600'>
                    The AsvaTech team will follow up within one business day.
                  </p>
                  <button
                    onClick={() => setSent(false)}
                    className='btn-outline mt-6'
                  >
                    Send another request
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={submit} className='grid gap-5 md:grid-cols-2'>
                <div>
                  <label className='mb-2 block text-sm font-bold'>
                    Full Name
                  </label>
                  <input
                    required
                    className='input'
                    name='name'
                    placeholder='Your name'
                  />
                </div>
                <div>
                  <label className='mb-2 block text-sm font-bold'>
                    Work Email
                  </label>
                  <input
                    required
                    type='email'
                    className='input'
                    name='email'
                    placeholder='you@company.com'
                  />
                </div>
                <div>
                  <label className='mb-2 block text-sm font-bold'>
                    Phone / WhatsApp
                  </label>
                  <input
                    required
                    className='input'
                    name='phone'
                    placeholder='+91 00000 00000'
                  />
                </div>
                <div>
                  <label className='mb-2 block text-sm font-bold'>
                    Service Category
                  </label>
                  <select required className='input' defaultValue=''>
                    <option value='' disabled>
                      Select a service
                    </option>
                    {serviceList.map((service) => (
                      <option key={service.title}>{service.title}</option>
                    ))}
                  </select>
                </div>
                <div className='md:col-span-2'>
                  <label className='mb-2 block text-sm font-bold'>
                    Budget Range
                  </label>
                  <select required className='input' defaultValue=''>
                    <option value='' disabled>
                      Select a budget
                    </option>
                    {['<₹10k', '₹10k–₹25k', '₹25k–₹50k', '₹50k+'].map(
                      (budget) => (
                        <option key={budget}>{budget}</option>
                      ),
                    )}
                  </select>
                </div>
                <div className='md:col-span-2'>
                  <label className='mb-2 block text-sm font-bold'>
                    Project Brief
                  </label>
                  <textarea
                    required
                    minLength={20}
                    className='input min-h-32'
                    name='brief'
                    placeholder='Goals, features, timeline and links…'
                  />
                </div>
                <button className='btn-primary md:col-span-2' type='submit'>
                  Submit proposal request <ArrowRight size={17} />
                </button>
              </form>
            )}
          </div>
          <aside className='space-y-4'>
            <div className='card p-6'>
              <h3 className='font-black'>Direct channels</h3>
              <a
                href='mailto:info@asvatech.in'
                className='mt-4 flex items-center gap-3 text-sm text-slate-600'
              >
                <MessageCircle size={18} className='text-cyan-600' />
                info@asvatech.in
              </a>
              <a
                href='https://wa.me/'
                target='_blank'
                className='mt-4 flex items-center gap-3 text-sm font-bold text-green-700'
              >
                <Smartphone size={18} />
                Chat on WhatsApp
              </a>
            </div>
            <div className='card p-6'>
              <h3 className='font-black'>Book a discovery call</h3>
              <p className='mt-2 text-sm leading-6 text-slate-600'>
                A focused 15-minute call to define goals and scope.
              </p>
              <a
                href='https://calendar.google.com/'
                target='_blank'
                className='btn-outline mt-4 w-full'
              >
                Open calendar <ExternalLink size={15} />
              </a>
            </div>
            <div className='rounded-2xl bg-[#0A192F] p-6 text-white'>
              <Building2 className='text-cyan-400' />
              <h3 className='mt-4 font-black'>Operating presence</h3>
              <p className='mt-2 text-sm leading-6 text-slate-300'>
                Virtual-first operations across Pune &amp; Nagpur. Serving
                globally.
              </p>
            </div>
          </aside>
        </div>
      </section>
    </Page>
  );
}
