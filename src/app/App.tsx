import { Component, useEffect, useRef, useState, type ErrorInfo, type ReactNode } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { Footer, Header, ThemeToggleButton } from '../components/layout/SiteChrome'
import { About, Home } from '../pages/marketing/HomeAboutPages'
import { Services } from '../pages/marketing/ServicesPage'
import { Solutions } from '../pages/marketing/SolutionsPage'
import { DeliveryPipeline } from '../pages/marketing/DeliveryPipelinePage'
import { CaseStudies } from '../pages/marketing/CaseStudiesPage'
import { Team } from '../pages/marketing/TeamPage'
import { Contact } from '../pages/marketing/ContactPage'
import { Legal } from '../pages/marketing/LegalPage'
import { Auth } from '../pages/auth/AuthPage'
import { AdminPage, ClientPortal, NotFound, Workspace } from '../pages/portal/PortalPages'
import enUS from '../locales'

export function ScrollTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return null
}

export function AsvaRouteFrame({ children }: { children: ReactNode }) {
  const frameRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const root = frameRef.current
    if (!root) return
    const sections = Array.from(root.querySelectorAll<HTMLElement>('.asva-section-reveal'))
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) {
      sections.forEach((section) => section.setAttribute('data-visible', 'true'))
      return
    }

    sections.forEach((section) => section.setAttribute('data-visible', 'false'))
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const section = entry.target as HTMLElement
          section.setAttribute('data-visible', 'true')
          observer.unobserve(section)
        }
      })
    }, { threshold: 0.08, rootMargin: '0px 0px 80px 0px' })
    sections.forEach((section, index) => {
      section.style.transitionDelay = `${Math.min(index * 35, 180)}ms`
      observer.observe(section)
    })
    const revealFallback = window.setTimeout(() => {
      sections.forEach((section) => section.setAttribute('data-visible', 'true'))
      observer.disconnect()
    }, 1200)
    return () => {
      window.clearTimeout(revealFallback)
      observer.disconnect()
    }
  }, [])

  return <div ref={frameRef} className="asva-route-frame">{children}</div>
}

export class ErrorBoundary extends Component<{ children: ReactNode }, { hasError: boolean }> {
  constructor(props: { children: ReactNode }) {
    super(props)
    this.state = { hasError: false }
  }
  static getDerivedStateFromError() {
    return { hasError: true }
  }
  override componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Unhandled application rendering error', error, errorInfo.componentStack)
  }
  override render() {
    if (this.state.hasError) {
      return (
        <div className="grid min-h-screen place-items-center p-6 text-center">
          <div>
            <h1 className="text-2xl font-black">{enUS.appError.title}</h1>
            <button type="button" onClick={() => window.location.reload()} className="btn-primary mt-4">
              {enUS.appError.reload}
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

export function AppInner() {
  const loc = useLocation()
  const [theme, setTheme] = useState<'light' | 'dark'>(() => (
    localStorage.getItem('asvatech-theme') === 'dark' ? 'dark' : 'light'
  ))
  const standalone = ['/admin', '/admin/login', '/login', '/register', '/forgot-password', '/workspace', '/client-portal'].includes(loc.pathname)
  useEffect(() => {
    document.documentElement.dataset.theme = theme
    localStorage.setItem('asvatech-theme', theme)
    document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')?.setAttribute(
      'content',
      theme === 'dark' ? '#0B1530' : '#F8FAFC',
    )
  }, [theme])
  useEffect(() => {
    const motionPreference = window.matchMedia('(min-width: 769px) and (hover: hover) and (prefers-reduced-motion: no-preference)')
    if (!motionPreference.matches) return
    let frame = 0
    let x = 0
    let y = 0
    const root = document.documentElement
    const updatePointer = (event: PointerEvent) => {
      if (!motionPreference.matches) return
      x = ((event.clientX / window.innerWidth) - .5) * 18
      y = ((event.clientY / window.innerHeight) - .5) * 18
      if (frame) return
      frame = window.requestAnimationFrame(() => {
        root.style.setProperty('--ambient-x', `${x}px`)
        root.style.setProperty('--ambient-y', `${y}px`)
        frame = 0
      })
    }
    window.addEventListener('pointermove', updatePointer, { passive: true })
    return () => {
      window.removeEventListener('pointermove', updatePointer)
      if (frame) window.cancelAnimationFrame(frame)
      root.style.removeProperty('--ambient-x')
      root.style.removeProperty('--ambient-y')
    }
  }, [])
  const toggleTheme = () => setTheme((current) => current === 'light' ? 'dark' : 'light')
  return (
    <>
      <ScrollTop />
      {!standalone && <Header theme={theme} onToggleTheme={toggleTheme} />}
      {standalone && <ThemeToggleButton theme={theme} onToggle={toggleTheme} className="fixed bottom-4 right-4 z-50 shadow-lg" />}
      <AsvaRouteFrame key={loc.pathname}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/services" element={<Services />} />
          <Route path="/solutions" element={<Solutions />} />
          <Route path="/pipeline" element={<DeliveryPipeline />} />
          <Route path="/cases" element={<CaseStudies />} />
          <Route path="/case-studies" element={<Navigate to="/cases" replace />} />
          <Route path="/team" element={<Team />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/privacy-policy" element={<Legal kind="privacy" />} />
          <Route path="/terms" element={<Legal kind="terms" />} />
          <Route path="/404" element={<NotFound />} />
          <Route path="/admin/login" element={<Auth founderOnly />} />
          <Route path="/admin" element={<AdminPage />} />
          <Route path="/login" element={<Navigate to="/admin/login" replace />} />
          <Route path="/register" element={<Navigate to="/" replace />} />
          <Route path="/forgot-password" element={<Navigate to="/admin/login" replace />} />
          <Route path="/workspace" element={<Workspace />} />
          <Route path="/client-portal" element={<ClientPortal />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </AsvaRouteFrame>
      {!standalone && <Footer />}
    </>
  )
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppInner />
    </ErrorBoundary>
  )
}
