import { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { Menu, Moon, Sun, X } from 'lucide-react'
import { COMPANY_EMAIL, OFFICIAL_CHANNELS, WHATSAPP_ONLY, nav } from '../../config/site'
import { OfficialSocialLinks } from '../social/SocialMark'

export function BrandLogo({ light = false, size = 'default' }: { light?: boolean; size?: 'default' | 'large' }) {
  const [logoMissing, setLogoMissing] = useState(false)
  const navigate = useNavigate()

  return (
    <Link
      to="/"
      className="brand-logo-link inline-flex select-none"
      aria-label="AsvaTech home; double-click or press Alt+Enter for founder sign-in"
      title="Double-click or press Alt+Enter for founder sign-in"
      onDoubleClick={(event) => {
        event.preventDefault()
        navigate('/admin/login')
      }}
      onKeyDown={(event) => {
        if (event.altKey && event.key === 'Enter') {
          event.preventDefault()
          navigate('/admin/login')
        }
      }}
    >
      <span className={`brand-mark ${size === 'large' ? 'brand-mark-large' : ''} ${light ? 'brand-logo-surface' : ''}`}>
        {logoMissing ? (
          <span className="brand-logo-fallback">AsvaTech</span>
        ) : (
          <img
            src="/asvatech-logo.png"
            alt="AsvaTech"
            className="brand-logo-image"
            onError={() => setLogoMissing(true)}
          />
        )}
      </span>
    </Link>
  )
}

export function ThemeToggleButton({ theme, onToggle, className = '' }: { theme: 'light' | 'dark'; onToggle: () => void; className?: string }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      className={`icon-button grid place-items-center rounded-lg border border-blue-200/80 bg-white/75 text-slate-700 shadow-sm backdrop-blur transition hover:border-[#BE185D] hover:text-[#BE185D] ${className}`}
      aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
      title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
    >
      {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
    </button>
  )
}

export function Header({ theme, onToggleTheme }: { theme: 'light' | 'dark'; onToggleTheme: () => void }) {
  const [open, setOpen] = useState(false)
  return (
    <header className="site-header sticky top-0 z-40 border-b border-blue-100/80 backdrop-blur-xl">
      <div className="site-header-inner mx-auto grid h-20 w-full max-w-7xl grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-3 overflow-x-clip px-5">
        <div className="shrink-0 justify-self-start"><BrandLogo size="large" /></div>
        <nav aria-label="Primary navigation" className="site-primary-nav hidden min-w-0 items-center justify-center xl:flex">
          {nav.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `site-nav-link shrink-0 whitespace-nowrap text-xs font-bold transition 2xl:text-sm ${isActive ? 'active' : ''}`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="hidden shrink-0 items-center gap-2 justify-self-end xl:flex">
          <ThemeToggleButton theme={theme} onToggle={onToggleTheme} />
          <Link to="/contact" className="btn-primary shrink-0 whitespace-nowrap text-sm">
            Get Started
          </Link>
        </div>
        <button
          type="button"
          onClick={() => setOpen(!open)}
          className="menu-toggle icon-button col-start-3 grid shrink-0 place-items-center justify-self-end rounded-lg border xl:hidden"
          aria-label="Toggle menu"
          aria-expanded={open}
        >
          {open ? <X size={18} /> : <Menu size={18} />}
        </button>
      </div>
      {open && (
        <nav aria-label="Mobile navigation" className="mobile-nav-drawer max-w-full overflow-x-clip border-t px-5 py-4 backdrop-blur xl:hidden">
          <div className="flex flex-col gap-3">
            {nav.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  `site-nav-link block min-h-11 rounded-lg px-3 py-2 text-sm font-bold ${isActive ? 'active' : ''}`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </div>
          <div className="mobile-nav-actions mt-4 flex gap-2">
            <ThemeToggleButton theme={theme} onToggle={onToggleTheme} />
            <Link onClick={() => setOpen(false)} to="/contact" className="btn-primary flex-1">
              Get Started
            </Link>
          </div>
        </nav>
      )}
    </header>
  )
}

export function Footer() {
  return (
    <footer className="site-footer border-t border-blue-100 bg-white/85 text-slate-700 backdrop-blur">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-12 md:grid-cols-5">
        <div>
          <BrandLogo />
          <p className="mt-4 text-sm leading-6 text-slate-600">
            Software design and development for teams building useful products and tools.
          </p>
        </div>
        <div>
          <h3 className="text-xs font-black uppercase tracking-wider text-slate-900">Company</h3>
          <ul className="mt-4 space-y-2 text-sm">
            <li><Link to="/about" className="hover:text-[#be185d]">About Us</Link></li>
            <li><Link to="/team" className="hover:text-[#be185d]">Team</Link></li>
            <li><Link to="/contact" className="hover:text-[#be185d]">Request a Project Quote</Link></li>
          </ul>
        </div>
        <div>
          <h3 className="text-xs font-black uppercase tracking-wider text-slate-900">Engineering</h3>
          <ul className="mt-4 space-y-2 text-sm">
            <li><Link to="/services" className="hover:text-[#be185d]">Services</Link></li>
            <li><Link to="/solutions" className="hover:text-[#be185d]">Solutions</Link></li>
            <li><Link to="/pipeline" className="hover:text-[#be185d]">Delivery Pipeline</Link></li>
            <li><Link to="/cases" className="hover:text-[#be185d]">Case Studies</Link></li>
          </ul>
        </div>
        <div>
          <h3 className="text-xs font-black uppercase tracking-wider text-slate-900">Contact &amp; Legal</h3>
          <ul className="mt-4 space-y-2 text-sm">
            <li><Link to="/privacy-policy" className="hover:text-[#be185d]">Privacy Policy</Link></li>
            <li><Link to="/terms" className="hover:text-[#be185d]">Terms &amp; Conditions</Link></li>
          </ul>
        </div>
        <div>
          <h3 className="text-xs font-black uppercase tracking-wider text-slate-900">Official Channels</h3>
          <ul className="mt-4 space-y-2 text-sm">
            <li><a href={OFFICIAL_CHANNELS.email} className="hover:text-[#be185d]">{COMPANY_EMAIL}</a></li>
            <li><a href={OFFICIAL_CHANNELS.whatsapp} className="hover:text-[#be185d]">WhatsApp only: {WHATSAPP_ONLY}</a></li>
          </ul>
          <OfficialSocialLinks className="mt-4" />
        </div>
      </div>
      <div className="border-t border-slate-200 px-5 py-4 text-center text-xs text-slate-500">
        AsvaTech@ 2026
      </div>
    </footer>
  )
}
