import { lazy } from 'react';
import type { RouteObject } from 'react-router-dom';

const ErrorPage = lazy(() => import('../../pages/errors/ErrorPage'));

export const errorRoutes: RouteObject[] = [
  { path: '/401', element: <ErrorPage status={401} /> },
  { path: '/403', element: <ErrorPage status={403} /> },
  { path: '/500', element: <ErrorPage status={500} /> },
  { path: '/404', element: <ErrorPage status={404} /> },
  { path: '*', element: <ErrorPage status={404} /> },
];
