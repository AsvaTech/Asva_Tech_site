# Repository Agent Instructions

## Project Context

This repository is an AsvaTech marketing and workspace frontend built with React, TypeScript, Vite, Tailwind CSS, React Router, Zustand and Zod.

## Required Conventions

- Keep route pages in `src/pages` and compose their UI from components and features.
- Keep reusable layout components in `src/components/layout`.
- Keep generic UI components in `src/components/ui`.
- Keep loading, error and other cross-cutting components in `src/components/common`.
- Put API communication in `src/services`.
- Put application state in Zustand stores under `src/stores`.
- Put Zod schemas in `src/validation` or feature-specific `validation` folders.
- Put shared constants and pure helpers in `src/utils`.
- Put shared application types in `src/types`.
- Group route objects by functionality under `src/app/routes`.
- Use `lazy()` and route-level `Suspense` for page loading.
- Prefer small, focused components over adding logic to `App.tsx` or `main.tsx`.

## Change Workflow

1. Inspect the relevant existing page, feature or route file before editing.
2. Reuse existing layout, UI and validation conventions.
3. Keep routes, pages, state and API integrations separated.
4. Run `npm run build` after implementation changes.
5. Do not remove Tailwind classes or alter the visible design without a request.

## Verification

Use:

```bash
npm run build
npm run dev
```

Verify TypeScript compilation and Vite production output before completing frontend changes.
