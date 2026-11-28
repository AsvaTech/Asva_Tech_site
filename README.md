# AsvaTech Website

A React, TypeScript, and Tailwind CSS website for AsvaTech engineering services.

## Technology

- React 19
- React Router 7
- TypeScript
- Vite
- Tailwind CSS 4
- Zustand for application state
- Zod for validation
- Lucide React icons

## Development

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
npm run preview
```

## Folder Structure

```text
src/
├── app/
│   ├── providers/       # Application providers
│   └── routes/          # Functionality grouped routes and Suspense composition
├── pages/               # Route-level page components
│   ├── marketing/
│   ├── auth/
│   └── workspace/
├── components/
│   ├── layout/          # Header, footer, page and section layouts
│   ├── common/          # Shared loading and error components
│   └── ui/              # Reusable presentational UI
├── features/            # Feature-specific components, hooks and validation
├── services/            # API and external service integrations
├── stores/              # Zustand state stores
├── validation/          # Shared Zod schemas
├── hooks/               # Reusable React hooks
├── utils/               # Constants and pure helpers
├── types/               # Shared TypeScript types
├── assets/              # Static source assets
├── index.css
└── main.tsx
```

## Architecture Rules

- Pages compose route-level UI and should remain lightweight.
- Reusable layout and UI elements belong in `components`.
- Feature behavior belongs in `features`.
- API communication belongs in `services`.
- Zustand stores belong in `stores`.
- Validation schemas belong in `features/*/validation` or `validation`.
- Routes are grouped by functionality and loaded lazily.
- Shared types belong in `types`.

## Available Routes

- `/` — Home
- `/about` — Company profile
- `/services` — Service catalogue
- `/solutions` — Industry solutions
- `/team` — Team
- `/contact` — Proposal form
- `/privacy` — Privacy policy
- `/terms` — Terms and conditions
- `/login` — Sign in
- `/register` — Workspace registration
- `/forgot-password` — Password recovery
- `/workspace` — Workspace preview