import { Suspense, useEffect } from 'react';
import { useLocation, useRoutes } from 'react-router-dom';
import Header from '../../components/layout/Header';
import Footer from '../../components/layout/Footer';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorBoundary from '../../components/common/ErrorBoundary';
import { marketingRoutes } from './marketing.routes';
import { authRoutes } from './auth.routes';
import { workspaceRoutes } from './workspace.routes';
import { errorRoutes } from './error.routes';

function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}

export default function AppRoutes() {
  const location = useLocation();
  const routes = useRoutes([
    ...marketingRoutes,
    ...authRoutes,
    ...workspaceRoutes,
    ...errorRoutes,
  ]);
  const standalonePage = [
    '/login',
    '/register',
    '/forgot-password',
    '/workspace',
  ].includes(location.pathname);
  const errorPage = ['/401', '/403', '/404', '/500'].includes(
    location.pathname,
  );
  const knownPage = [
    '/',
    '/about',
    '/services',
    '/solutions',
    '/team',
    '/contact',
    '/privacy',
    '/terms',
    '/login',
    '/register',
    '/forgot-password',
    '/workspace',
  ].includes(location.pathname);
  const hideChrome = standalonePage || errorPage || !knownPage;

  return (
    <ErrorBoundary>
      <ScrollToTop />
      {!hideChrome && <Header />}
      <Suspense fallback={<LoadingSpinner />}>{routes}</Suspense>
      {!hideChrome && <Footer />}
    </ErrorBoundary>
  );
}
