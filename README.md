# AsvaTech frontend

## Local setup

1. Copy `.env.example` to `.env`.
2. Set `VITE_API_URL` to the backend origin (for example `http://localhost:8000`).
3. Install dependencies with `npm install`.
4. Start the app with `npm run dev`; verify production output with `npm run build`.

Only browser-safe configuration belongs in `VITE_*` variables: Vite embeds those values in the client bundle. Keep API keys, passwords, and other secrets on the backend. The frontend reads only `VITE_API_URL`; missing configuration is reported as an API error rather than silently falling back to a production server.

## Source layout

```text
src/
  app/                 App shell, routing, global UI behavior, providers
  components/          Reusable layout, social, and UI components
  config/              Environment and site configuration
  features/
    admin/             Founder admin dashboard
    auth/              Authentication UI and auth hooks
    workspace/         Workspace data hooks
  pages/
    auth/              Sign-in pages
    marketing/         Public pages
    portal/            Founder and client portal pages
  services/            API client and backend transport
  shared/              Shared utilities and domain-agnostic helpers
  App.tsx              Stable app entry re-export
  main.tsx             React root and router setup
```

Keep route composition in `src/app`, route-level screens in `src/pages`, reusable UI in `src/components`, domain behavior in `src/features`, and network calls in `src/services`.

## Interface copy

Keep authored interface text, accessibility labels, validation messages, and user-facing API errors in `src/locales/en-US.json`. Import the catalog with `import enUS from "../locales"` (adjust the relative path as needed) and reference its typed sections rather than adding inline copy. Keep dynamic server content and protocol values in code; use locale strings for their displayed labels when they are user-facing.