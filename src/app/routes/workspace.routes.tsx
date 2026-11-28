import { lazy } from 'react';
import type { RouteObject } from 'react-router-dom';

const WorkspacePage = lazy(() => import('../../pages/workspace/WorkspacePage'));

export const workspaceRoutes: RouteObject[] = [
  { path: '/workspace', element: <WorkspacePage /> },
];
