import { lazy } from 'react';
import type { RouteObject } from 'react-router-dom';

const HomePage = lazy(() => import('../../pages/marketing/HomePage'));
const AboutPage = lazy(() => import('../../pages/marketing/AboutPage'));
const ServicesPage = lazy(() => import('../../pages/marketing/ServicesPage'));
const SolutionsPage = lazy(() => import('../../pages/marketing/SolutionsPage'));
const TeamPage = lazy(() => import('../../pages/marketing/TeamPage'));
const ContactPage = lazy(() => import('../../pages/marketing/ContactPage'));
const LegalPage = lazy(() => import('../../pages/marketing/LegalPage'));

// Add marketing page imports here after extracting pages from App.tsx.
export const marketingRoutes: RouteObject[] = [
  { path: '/', element: <HomePage /> },
  { path: '/about', element: <AboutPage /> },
  { path: '/services', element: <ServicesPage /> },
  { path: '/solutions', element: <SolutionsPage /> },
  { path: '/team', element: <TeamPage /> },
  { path: '/contact', element: <ContactPage /> },
  { path: '/privacy', element: <LegalPage kind='privacy' /> },
  { path: '/terms', element: <LegalPage kind='terms' /> },
];
