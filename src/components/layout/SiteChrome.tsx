import { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { Menu, Moon, Sun, X } from 'lucide-react'
import { OFFICIAL_CHANNELS } from '../../config/site'
import { OfficialSocialLinks } from '../social/SocialMark'
import enUS from '../../locales'

const navigation = [
  { to: '/services', label: enUS.navigation.services },
  { to: '/solutions', label: enUS.navigation.solutions },
  { to: '/pipeline', label: enUS.navigation.pipeline },
  { to: '/cases', label: enUS.navigation.cases },
  { to: '/team', label: enUS.navigation.team },
  { to: '/about', label: enUS.navigation.about },
]

export function BrandLogo({ light = false, size = 'default' }: { light?: boolean; size?: 'default' | 'large' }) {
  const [logoMissing, setLogoMissing] = useState(false)
  const navigate = useNavigate()

  return (
    <Link
      to="/"
      className="brand-logo-link inline-flex select-none"
      aria-label={enUS.brand.homeLabel}
      title={enUS.brand.founderSignInHint}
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
          <span className="brand-logo-fallback">{enUS.brand.name}</span>
        ) : (
          <img
            src="/asvatech-logo.png"
            alt={enUS.brand.name}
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
      aria-label={theme === 'light' ? enUS.navigation.switchToDark : enUS.navigation.switchToLight}
      title={theme === 'light' ? enUS.navigation.switchToDark : enUS.navigation.switchToLight}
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
        <nav aria-label={enUS.navigation.primaryLabel} className="site-primary-nav hidden min-w-0 items-center justify-center xl:flex">
          {navigation.map((item) => (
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
            {enUS.navigation.getStarted}
          </Link>
        </div>
        <button
          type="button"
          onClick={() => setOpen(!open)}
          className="menu-toggle icon-button col-start-3 grid shrink-0 place-items-center justify-self-end rounded-lg border xl:hidden"
          aria-label={enUS.navigation.toggleMenu}
          aria-expanded={open}
        >
          {open ? <X size={18} /> : <Menu size={18} />}
        </button>
      </div>
      {open && (
        <nav aria-label={enUS.navigation.mobileLabel} className="mobile-nav-drawer max-w-full overflow-x-clip border-t px-5 py-4 backdrop-blur xl:hidden">
          <div className="flex flex-col gap-3">
            {navigation.map((item) => (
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
              {enUS.navigation.getStarted}
            </Link>
          </div>
        </nav>
      )}
    </header>
  )
}

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="site-footer-main mx-auto max-w-7xl px-5 py-10 sm:px-7 sm:py-12">
        <div className="site-footer-brand">
          <BrandLogo />
          <p className="site-footer-description mt-4 max-w-sm text-sm leading-6">
            {enUS.footer.description}
          </p>
          <Link to="/contact" className="site-footer-cta mt-5">
            {enUS.footer.quote}
            <span aria-hidden="true">→</span>
          </Link>
        </div>
        <nav className="site-footer-nav" aria-label={enUS.footer.navigationLabel}>
          <div>
            <h3 className="site-footer-heading">{enUS.footer.companyHeading}</h3>
            <ul className="site-footer-links mt-4">
              <li><Link to="/about" className="site-footer-link">{enUS.footer.about}</Link></li>
              <li><Link to="/team" className="site-footer-link">{enUS.footer.team}</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="site-footer-heading">{enUS.footer.engineeringHeading}</h3>
            <ul className="site-footer-links mt-4">
              <li><Link to="/services" className="site-footer-link">{enUS.footer.services}</Link></li>
              <li><Link to="/solutions" className="site-footer-link">{enUS.footer.solutions}</Link></li>
              <li><Link to="/pipeline" className="site-footer-link">{enUS.footer.pipeline}</Link></li>
              <li><Link to="/cases" className="site-footer-link">{enUS.footer.cases}</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="site-footer-heading">{enUS.footer.channelsHeading}</h3>
            <ul className="site-footer-links mt-4">
              <li><a href={OFFICIAL_CHANNELS.email} className="site-footer-link">{enUS.company.email}</a></li>
              <li><a href={OFFICIAL_CHANNELS.whatsapp} className="site-footer-link">{enUS.company.whatsappPrefix}{enUS.company.whatsapp}</a></li>
            </ul>
            <OfficialSocialLinks className="mt-4" />
          </div>
        </nav>
      </div>
      <div className="site-footer-bottom px-5 py-4 sm:px-7">
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-3 text-xs sm:flex-row sm:items-center sm:justify-between">
          <p>{enUS.footer.copyright.replace('{year}', String(new Date().getFullYear()))}</p>
          <nav className="flex flex-wrap gap-x-5 gap-y-2" aria-label={enUS.footer.legalNavigationLabel}>
            <Link to="/privacy-policy" className="site-footer-link">{enUS.footer.privacy}</Link>
            <Link to="/terms" className="site-footer-link">{enUS.footer.terms}</Link>
          </nav>
        </div>
      </div>
    </footer>
  )
}
