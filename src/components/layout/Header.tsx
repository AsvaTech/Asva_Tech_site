import { ArrowRight, Menu, X } from 'lucide-react';
import { Link, NavLink } from 'react-router-dom';
import { useUIStore } from '../../stores/ui.store';
import Logo from './Logo';

const navigation = [
  ['/', 'Home'],
  ['/about', 'About Us'],
  ['/services', 'Services'],
  ['/solutions', 'Solutions'],
  ['/team', 'Meet Our Team'],
  ['/contact', 'Contact'],
];

export default function Header() {
  const { mobileMenuOpen, toggleMobileMenu, setMobileMenuOpen } = useUIStore();

  return (
    <header className='sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur'>
      <div className='mx-auto flex h-16 max-w-7xl items-center justify-between px-5'>
        <Logo />
        <nav className='hidden items-center gap-6 lg:flex'>
          {navigation.map(([to, label]) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                `nav-link ${isActive ? 'active' : ''}`
              }
            >
              {label}
            </NavLink>
          ))}
        </nav>
        <div className='hidden items-center gap-2 lg:flex'>
          <Link
            to='/contact'
            className='px-3 py-2 text-sm font-bold text-slate-700'
          >
            Contact Us
          </Link>
          <Link to='/contact' className='btn-primary !py-2.5'>
            Get a Quote <ArrowRight size={16} />
          </Link>
        </div>
        <button
          className='rounded-lg border p-2 lg:hidden'
          onClick={toggleMobileMenu}
          aria-label='Toggle menu'
        >
          {mobileMenuOpen ? <X /> : <Menu />}
        </button>
      </div>
      {mobileMenuOpen && (
        <nav className='border-t border-slate-100 bg-white px-5 py-4 lg:hidden'>
          <div className='grid gap-3'>
            {navigation.map(([to, label]) => (
              <NavLink
                key={to}
                to={to}
                onClick={() => setMobileMenuOpen(false)}
                className='nav-link'
              >
                {label}
              </NavLink>
            ))}
          </div>
          <div className='mt-4 flex gap-2'>
            <Link
              onClick={() => setMobileMenuOpen(false)}
              to='/contact'
              className='btn-outline flex-1'
            >
              Contact Us
            </Link>
            <Link
              onClick={() => setMobileMenuOpen(false)}
              to='/contact'
              className='btn-primary flex-1'
            >
              Get a Quote
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
}
