import { lazy } from 'react';
import type { RouteObject } from 'react-router-dom';

const AuthPage = lazy(() => import('../../pages/auth/AuthPage'));

export const authRoutes: RouteObject[] = [
  { path: '/login', element: <AuthPage mode='login' /> },
  { path: '/register', element: <AuthPage mode='register' /> },
  { path: '/forgot-password', element: <AuthPage mode='forgot' /> },
];
