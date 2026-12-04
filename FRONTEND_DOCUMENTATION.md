# AsvaTech Frontend System Documentation

## 1. Overview & Purpose

`Asva_Tech_site` is a React single-page frontend for AsvaTech. It currently provides:

- Public company pages describing the team, services, solution examples, delivery approach, and selected projects/prototypes.
- A client project inquiry form with safe string handling, phone-number normalization, an idempotency header, an `ASVA-XXXX` reference display, and optional AI-generated scoping suggestions.
- A founder login route and founder-oriented workspace/admin views, including inquiry handling, project lifecycle and payment entry, team-member administration, profile/password actions, and audit-log viewing.
- A client portal view that displays project/proposal records returned by the API, or a “Project not selected” state when there is no selected project.
- Persistent light/dark themes, responsive navigation, the AsvaTech logo/favicon, and local project/team imagery.

The public Team page presents the co-founders in this display order:

1. Abhay Rajesh Patle
2. Aniket Patil
3. Shubham Sharnagate
4. Vedant S. Kharabe

The project tiles on the public site are locally authored descriptions and preview artwork. They are not loaded from the project/admin API.

This document describes the current checked-out source. At generation time, the repository had existing worktree changes in application, package, configuration, and asset files; this document does not imply that those changes are committed.

## 2. System Architecture Diagram (Mermaid)

```mermaid
flowchart TD
    Browser[Browser]
    Entry[index.html<br/>favicon, SEO metadata, #app]
    Main[src\main.tsx<br/>React StrictMode + BrowserRouter]
    App[App.tsx<br/>ErrorBoundary + AppInner]
    Routes[React Router route table]
    Frame[ScrollTop + route reveal frame]
    Header[Shared Header<br/>BrandLogo, nav, theme toggle]
    Footer[Shared Footer<br/>official channels, legal links]
    Public[Public views<br/>Home, About, Services, Solutions,<br/>Pipeline, Cases, Team, Contact, Legal]
    Auth[Founder sign-in<br/>/admin/login]
    Workspace[Founder Workspace<br/>/workspace]
    Admin[Founder Admin Dashboard<br/>/admin]
    Client[Client Portal<br/>/client-portal]
    Status[401/403 + 404 views]
    Shared[Shared UI<br/>BrandLogo, social links, cards,<br/>portrait/project visuals, modals]
    Theme[Theme state<br/>React state + localStorage<br/>asvatech-theme + html data-theme]
    Motion[Motion state/behavior<br/>IntersectionObserver, pointer RAF,<br/>CSS animations and reduced-motion]
    Contact[Inquiry state<br/>safe strings, normalized phone,<br/>idempotency key, response reference]
    AuthState[Auth state<br/>localStorage asvatech_token<br/>and asvatech_admin_email]
    AdminState[Admin module state<br/>idle/loading/success/error]
    Api[Typed API client<br/>src\lib\api.ts<br/>JSON fetch + ApiError]
    Base[Configured API base URL<br/>trimmed VITE_API_URL or Render backend fallback]
    Backend[Backend API<br/>not included in this repository]

    Browser --> Entry --> Main --> App --> Routes
    Routes --> Frame
    Frame --> Public
    Frame --> Auth
    Frame --> Workspace
    Frame --> Admin
    Frame --> Client
    Frame --> Status
    Routes --> Header
    Routes --> Footer
    Public --> Shared
    Auth --> Shared
    Workspace --> Shared
    Client --> Shared
    Admin --> Shared
    App --> Theme
    App --> Motion
    Contact --> Api
    Auth --> AuthState
    Auth --> Api
    Workspace --> AuthState
    Workspace --> Api
    Client --> AuthState
    Client --> Api
    Admin --> AuthState
    Admin --> AdminState
    Admin --> Api
    Api --> Base --> Backend
```

The app is mounted into `#app` by `src\main.tsx`. `BrowserRouter` uses clean path URLs; `vercel.json` rewrites requests to `index.html`, and `public\_redirects` contains an equivalent SPA fallback rule for static hosts that support that file.

## 3. User & Admin Flow Diagrams (Mermaid)

### Public visitor, theme toggle, and inquiry submission

```mermaid
sequenceDiagram
    actor Visitor
    participant UI as React pages / Header
    participant Theme as Theme state + localStorage
    participant Form as Contact inquiry form
    participant API as Frontend API client
    participant Server as Configured backend

    Visitor->>UI: Open public route
    UI-->>Visitor: Render page, shared header/footer and navigation
    Visitor->>UI: Toggle light/dark
    UI->>Theme: Update React state
    Theme->>Theme: Save asvatech-theme
    Theme->>UI: Set html[data-theme] and theme-color metadata
    Visitor->>Form: Enter name, email, WhatsApp, type, timeline, description
    Form->>Form: Accept strings only; trim text; normalize phone prefix/digits
    Form->>Form: Reuse idempotency key only for unchanged serialized payload
    Visitor->>Form: Submit
    Form->>API: createInquiry(payload, key)
    API->>Server: POST /api/inquiries<br/>Idempotency-Key + JSON fields
    alt Successful inquiry response with valid reference_code
        Server-->>API: id, reference_code, status
        API-->>Form: Typed inquiry result
        Form->>API: scopeProposal({service_category, brief})
        API->>Server: POST /api/ai/scope-proposal
        alt Scope response available
            Server-->>Form: estimated_timeline, recommended_stack, execution_phases, whatsapp_only
            Form-->>Visitor: Show ASVA-XXXX and selected scope suggestions
        else Scope request fails
            Form-->>Visitor: Show ASVA-XXXX; scope suggestions unavailable message
        end
    else Inquiry request fails or reference is invalid
        API-->>Form: ApiError or invalid-reference error
        Form-->>Visitor: Show submission error
    end
```

The current form calls `POST /api/inquiries`, followed by `POST /api/ai/scope-proposal` after a valid inquiry response. A separate `POST /api/proposals` method remains in the API client but is not called by the current Contact page.

### Founder authentication and admin workspace actions

```mermaid
sequenceDiagram
    actor Founder
    participant UI as App / Auth view
    participant AuthStore as localStorage
    participant API as Frontend API client
    participant Server as Configured backend
    participant Admin as AdminDashboard

    Founder->>UI: Double-click BrandLogo or press Alt+Enter on it
    UI-->>Founder: Navigate to /admin/login
    Founder->>UI: Submit email and password
    UI->>API: POST /api/auth/login
    API->>Server: Login JSON request
    alt OTP required
        Server-->>UI: requires_otp, message, optional dev_otp
        Founder->>UI: Enter OTP
        UI->>API: POST /api/auth/verify-otp
        API->>Server: email, otp, purpose
        Server-->>UI: access_token and user
    else Login returns token
        Server-->>UI: access_token and optional user
    end
    UI->>UI: Check email against the four-founder client-side allowlist
    alt Email is not allowlisted on founder-only login
        UI->>AuthStore: Clear token
        UI-->>Founder: Show founder-only sign-in error
    else Founder email accepted by frontend check
        UI->>AuthStore: Save asvatech_token and admin email
        UI->>Admin: Navigate to /admin
        Admin->>API: GET /api/auth/me (token attached)
        API->>Server: Verify account
        alt API returns 401/403 or email is not allowlisted
            Admin-->>Founder: Show 401/403 view with Back to Home
        else Account verified and founder email allowlisted
            Admin->>API: Load selected dashboard modules
            API->>Server: GET /api/admin/overview, inquiries, projects, team, audit-logs
            Server-->>Admin: Typed dashboard data
            Founder->>Admin: Approve/assign inquiry, log follow-up, retry alert, convert inquiry
            Admin->>API: PATCH/POST /api/admin/inquiries...
            Founder->>Admin: Edit project stage/details, record payment, manage team/profile/password
            Admin->>API: /api/admin/projects..., /team..., /settings..., /auth/reset-password
            Admin-->>Founder: Refresh affected modules; show success or module error state
        end
    end
```

The browser-side founder allowlist and route checks are user-interface gates, not a substitute for backend authorization. The backend must enforce founder access on all `/api/admin/*` resources.

## 4. Tech Stack & Dependencies

Versions below are those declared in the current `package.json`.

| Area | Implementation |
|---|---|
| UI framework | React `^19.3.1`, React DOM `^19.3.1` |
| Language | TypeScript `~7.0.2`; TS configuration enables `noEmit`, bundler resolution, and unused-local/parameter checks |
| Bundler/dev server | Vite `^8.4.0`, React plugin `^6.3.0` |
| Routing | `react-router-dom` `^7.18.7`; `BrowserRouter`, `Routes`, `Route`, `Navigate`, links, location/navigation hooks |
| Styling | Tailwind CSS `^4.3.5` via `@tailwindcss/vite` `^4.3.5`; `src\index.css` contains custom properties and component styles |
| Icons | `lucide-react` `^1.83.0`; social icons are inline SVGs in `src\App.tsx` |
| State and requests | React hooks (`useState`, `useEffect`, `useRef`), `fetch`, typed API functions in `src\lib\api.ts`; no external state-management or HTTP client dependency is declared |
| Tooling scripts | `npm run dev`, `npm run build` (`tsc && vite build`), and `npm run preview`; no test or lint script is declared in `package.json` |

### Theme and motion tokens

`src\index.css` defines logo-derived core tokens including:

- Blue `#1D4ED8`, cyan `#0284C7` / `#0369A1`, magenta `#DB2777` / `#BE185D`.
- Light and dark page gradients, surface/text/border/header/footer tokens, and low-opacity blue/cyan/magenta glows.
- Theme selectors `:root[data-theme="light"]` and `:root[data-theme="dark"]`.

`src\App.tsx` initializes the theme from `localStorage` key `asvatech-theme`, writes it to `document.documentElement.dataset.theme`, and updates the browser `theme-color` metadata. CSS handles the background aurora, responsive effects, and `prefers-reduced-motion: reduce`. On eligible desktop pointer devices, pointer movement updates ambient CSS variables through `requestAnimationFrame`.

## 5. Directory & Module Breakdown

| Path | Responsibility |
|---|---|
| `index.html` | SPA document root, title/description, Open Graph/Twitter metadata, initial light theme, logo favicon/touch icon, and `#app` mount point |
| `src\main.tsx` | React root, `StrictMode`, `BrowserRouter`, app import, global CSS import |
| `src\App.tsx` | Route table; public pages; header/footer; official channels; logo and theme toggle; inquiry flow; auth, role checks, workspace/client portal, 404/401/403 views; error boundary and section-reveal behavior |
| `src\index.css` | Tailwind import, theme variables, page/card/form/button styling, animation rules, responsive/reduced-motion overrides |
| `src\lib\api.ts` | API base URL, token helpers, `ApiError`, request serialization/error extraction, endpoint methods, and frontend request/response types |
| `src\components\AuthLive.tsx` | `useBackendAuth` login/register/forgot-password/OTP orchestration and OTP modal UI |
| `src\components\BackendIntegration.tsx` | `useAuthActions` utility hook and `useWorkspaceLive` data-loading hook |
| `src\components\AdminDashboard.tsx` | Admin module tabs, module state, loading/error/retry handling, inquiry queue, project/payment forms, team CRUD, password/profile controls, audit view |
| `src\App.tsx.bak`, `src\counter.ts`, `src\assets\` | Legacy/starter files remain in the repository. The counter has no application call site; these are not part of the described runtime flow. |
| `public\asvatech-logo.png` | Brand image used by `BrandLogo` and browser icons |
| `public\team\` | Four local founder portrait images |
| `public\visuals\` | Local SVG previews for case studies, services, and solution examples; image components use an icon fallback on error |
| `public\_redirects` | Static-host SPA fallback rule: `/* /index.html 200` |
| `vercel.json` | Vercel rewrite of all paths to `/index.html` |
| `vite.config.ts` | Vite React and Tailwind plugins |
| `tsconfig.json` | Frontend TypeScript compiler options and `src` include |
| `package.json` / `package-lock.json` | Dependency declarations, locked dependency tree, and npm scripts |

### Routes and views

| Path | Current behavior |
|---|---|
| `/` | Home |
| `/about` | About page and official company channels |
| `/services` | Filterable service cards with local previews |
| `/solutions` | Solution examples with Problem/Workflow switch |
| `/pipeline` | Interactive delivery stages |
| `/cases` | Selected project/prototype cards and detail drawer |
| `/case-studies` | Redirects to `/cases` |
| `/team` | Founder cards and modal profiles |
| `/contact` | Client Project Inquiry form |
| `/privacy-policy`, `/terms` | Static legal copy |
| `/404` and unknown paths | Not Found view with Back to Home |
| `/admin/login` | Founder-only login UI; intentionally unlinked in navigation, but reachable through the BrandLogo gesture |
| `/admin` | Founder admin dashboard, guarded by `/api/auth/me` plus frontend founder email check |
| `/workspace` | Founder overview, guarded by `/api/auth/me` plus frontend founder email check |
| `/client-portal` | Authenticated non-founder portal, guarded by `/api/auth/me` |
| `/login` | Redirects to `/admin/login` |
| `/register` | Redirects to `/` |
| `/forgot-password` | Redirects to `/admin/login` |

The public header/footer are omitted on the standalone auth/admin/workspace/portal paths. Those paths receive a floating theme toggle instead.

## 6. Backend Integration & Payload Contract

### Transport, tokens, and error handling

- Admin overview, inquiry, project, team, and audit-log responses accept direct arrays or common wrappers (`items`, `data`, and endpoint-specific collection keys). The overview parser accepts common snake/camel-case aliases, defaults absent or null totals to zero, treats overdue project lists as optional, and rejects non-object summary payloads. Founder assignment options always include the four canonical co-founders; selections continue submitting founder names.
- API base URL: trimmed `VITE_API_URL` with trailing slashes removed, falling back to `https://asvatech-backend.onrender.com` when the variable is blank or unset.
- Inquiry submission posts to `${API_BASE_URL}/api/inquiries`. After automatic retries for transient failures, the contact and founder sign-in screens show a clear service-start/retry message; the contact form also provides direct WhatsApp and email options.
- The request helper uses `fetch`, sends `Content-Type: application/json`, JSON-serializes method payloads, and attaches the stored token from `localStorage` key `asvatech_token` as a bearer authorization header when available.
- Requests have a 20-second per-attempt timeout and a 45-second total budget. Safe GETs, login requests, and idempotent submissions retry transient network/timeout and 408/429/5xx failures up to three attempts; non-idempotent writes are not retried.
- Non-2xx responses are represented as `ApiError` with the HTTP `status`. The helper tries to parse JSON and extracts a string `detail`/`message`, or supported strings from validation arrays.
- `401` and `403` are explicitly recognized by the `/admin` guard and render a founder-access message with Back to Home. A `401`/`403` from other API calls is otherwise handled by that page/module's generic error state; it does not automatically clear the token globally.
- `422` has no dedicated field-error mapping. It is exposed as `ApiError.status`; unsupported object-shaped `detail` entries produce the generic status message rather than `[object Object]`.
- Request and response types are TypeScript declarations/casts, not runtime schema validation. Backend response compatibility has not been verified from a backend implementation in this repository.

### Endpoint inventory

`GET` means no explicit body is supplied. Payload and response descriptions below reflect the frontend's declared TypeScript contracts and call sites, not independently verified backend schemas.

| Method and path | Request fields / headers | Declared response / frontend use |
|---|---|---|
| `GET /health` | None | `{ status: string; service: string }`. API helper exists; no current UI call site found. |
| `POST /api/auth/register` | `{ full_name, email, password, workspace? }` | `{ message, email, dev_otp? }`. Available through auth hooks, but current `/register` route redirects to `/`. |
| `POST /api/auth/verify-otp` | `{ email, otp, purpose? }` | `{ access_token, user: Record<string, unknown> }`. Used by OTP verification UI/hook. |
| `POST /api/auth/login` | `{ email, password }` | Optional `access_token`, `requires_otp`, `message`, `dev_otp`, `user`. Used by founder login. |
| `POST /api/auth/forgot-password` | `{ email }` | `{ message, dev_otp? }`. Used by admin Settings password flow and auth hooks. |
| `POST /api/auth/reset-password` | `{ email, otp, new_password }` | `{ message }`. Used by admin Settings after requesting an OTP. |
| `GET /api/auth/me` | Bearer token when stored | `{ user: Record<string, unknown>; whatsapp_only: string }`. The UI expects a string `user.email`, and optionally `full_name`/`name` and `workspace`; this drives founder/client routing. |
| `GET /api/workspace/overview` | Bearer token when stored | `{ authenticated, user, workspace, whatsapp_only, stats: { active_projects, avg_progress_pct, founders_count }, projects: [{ id, name, owner, progress, status }], activity: string[] }`. Used by `/workspace`. |
| `GET /api/client/portal` | Bearer token when stored | `has_selected_project`, optional user/workspace, and optional project/proposal collections described below. Used by `/client-portal`. |
| `POST /api/proposals` | `{ name, email, phone, service_category, budget_range, brief }` | `{ id: number; status: string }`. Present in `api` but not called by the current inquiry form. Its required `budget_range` is a legacy API-client contract; the current Contact form has no budget field. |
| `POST /api/inquiries` | `{ name, email, phone, project_type, timeline, description }`; `Idempotency-Key` header | `{ id: string; reference_code: string; status: "New" \| "Approved" \| "Accepted" \| "Rejected" \| "Converted" }`. Contact validates the reference format `ASVA-[A-Z0-9]{4}` before showing success. |
| `POST /api/ai/scope-proposal` | `{ service_category, brief }`; optional `budget_range` in the API type | `{ estimated_timeline, recommended_stack: string[], execution_phases: string[], whatsapp_only }`. Called after a successful inquiry; UI shows timeline, stack, and WhatsApp field if safe strings/primitives. A failure does not undo the inquiry success. |
| `POST /api/ai/ask` | `{ question: string }` | `{ answer: string; [other keys]: unknown }`. API helper exists; no current UI call site found. |
| `GET /api/admin/overview` | Bearer token when stored | `AdminOverview`: `counts.beginning/in_progress/completed`, `overdue: AdminProject[]`, and `financials.agreed/received/pending`. Used by dashboard and founder workspace. |
| `GET /api/admin/inquiries` | Bearer token when stored | `{ inquiries: Inquiry[] }`. Inquiry fields include `id`, contact/type/timeline/description, `reference_code`, status, optional `budget_range`, optional `owner_founder`, optional per-channel `alert_status`, and `created_at`. |
| `PATCH /api/admin/inquiries/{id}` | Partial `{ status?, owner_founder? }`; owner can be a non-empty founder name or `null` to clear assignment | Updated `Inquiry`. Status values are restricted to `New`, `Approved`, `Accepted`, `Rejected`, and `Converted`; unset fields are omitted. |
| `POST /api/admin/inquiries/{id}/follow-ups` | `{ channel: "call" \| "message"; note: string }` | `{ id: string }`. Admin records message/call notes. |
| `POST /api/admin/inquiries/{id}/alerts/{email\|whatsapp}/retry` | No body | `{ status: string }`. UI exposes Retry when the corresponding alert status is `failed`. |
| `POST /api/admin/inquiries/{id}/convert` | `{ start_date, target_end_date, owner_founder }` | `AdminProject`. Available for Accepted inquiries; reloads inquiries, projects, and overview. |
| `GET /api/admin/projects` | Bearer token when stored | `{ projects: AdminProject[] }`. |
| `POST /api/admin/projects` | `Partial<AdminProject>`; UI supplies name, client, owner, dates, status, agreed amount | `AdminProject`. |
| `PATCH /api/admin/projects/{id}` | `Partial<AdminProject>`; UI edits name, client, owner, dates, status, agreed amount | `AdminProject`. |
| `DELETE /api/admin/projects/{id}` | No body | `{ deleted: boolean }`. UI asks for confirmation first. |
| `POST /api/admin/projects/{id}/payments` | `{ amount, date, mode, note, founder }` | `AdminProject`. Payment mode choices in UI are Bank transfer, Cash, UPI, Other. |
| `GET /api/admin/team` | Bearer token when stored | `{ members: AdminTeamMember[] }`; member shape is `{ id, name, email, role }`. |
| `POST /api/admin/team` | `{ name, email, role }` | `AdminTeamMember`. |
| `PATCH /api/admin/team/{id}` | Partial `AdminTeamMember` | `AdminTeamMember`. |
| `DELETE /api/admin/team/{id}` | No body | `{ deleted: boolean }`. |
| `PATCH /api/admin/settings/profile` | `{ name: string }` | `{ user: Record<string, unknown> }`. |
| `GET /api/admin/audit-logs` | Bearer token when stored | `{ logs: [{ id, action, actor, created_at }] }`. Rendered read-only. |

### Project, inquiry, and portal type details

- `AdminProject` contains `id`, `name`, `client_name`, lifecycle status (`Beginning`, `In Progress`, `Completed`), `owner_founder`, `start_date`, `target_end_date`, `agreed_amount`, `received_amount`, `pending_amount`, and payment ledger entries (`id`, `amount`, `date`, `mode`, `note`, `founder`).
- Financial totals and overdue project lists are read from `/api/admin/overview`; project payment entry is submitted manually. The client calculates no accounting totals itself.
- `Inquiry` supports optional `budget_range` from the backend contract even though the current public form does not collect or submit one.
- Client portal entries are permissively typed with optional `id`, `name`, `title`, `status`, `description`, `service_category`, and `created_at`. The UI accepts project collections under `selected_project`, `selected_projects`, `projects`, `submitted_projects`, and proposal collections under `selected_proposals`, `proposals`, and `submitted_proposals`.
- Contact form sanitization uses `typeof value === "string" ? value : ""` for `FormData` and description state. The scope response's recommended stack is filtered to string/number/boolean primitives before display. Phone normalization strips non-digits and preserves a leading `+`, or converts a leading `00` to `+`; it does not perform country-specific number validation.

## 7. Current Progress, Guardrails & Known Next Steps

### Recent source changes visible in this checkout

- `src\main.tsx` now mounts `BrowserRouter` instead of `HashRouter`; the host rewrite files provide SPA route fallback.
- `index.html` now references the PNG brand image for favicon/touch icon and contains description, Open Graph, and Twitter metadata. The previous `public\favicon.svg` is deleted in the current worktree.
- `src\App.tsx` and `src\index.css` contain the expanded page/role flows, persistent themes, animations, forms, and responsive styling described above.
- The current tree adds `src\components\`, `src\lib\`, founder portrait files under `public\team\`, project/solution SVGs under `public\visuals\`, and the hosting fallback files.
- `package.json` updates the declared `lucide-react` version to `^1.83.0`.

### Implemented in the current frontend

- Public company pages, legal pages, clean-path routing, fallback rewrites, and 404 handling.
- Real logo rendering with an image-error text fallback, logo-based favicon/touch icon, and SEO/social metadata in `index.html`.
- Four local founder portraits in the required display order, white portrait containers, profile modal, backdrop/Escape close, focus handling, and personal links inside the profile modal.
- Official company links are centralized in `src\App.tsx`; the About page uses those links. LinkedIn points to `/404` pending a live URL. The footer displays `AsvaTech@ 2026`, `asvatech4@gmail.com`, WhatsApp, and social links.
- Light/dark navy/blue/cyan design tokens, persistent theme selection, responsive labeled navigation, low-motion ambient orbs/grid nodes, section reveals, card/service/solution/pipeline interactions, and reduced-motion CSS.
- Domain-specific local SVG previews for case-study/service/solution cards, with a visual fallback when an image fails.
- Inquiry form fields: Full Name, Work Email, WhatsApp number, Project Type, Preferred Timeline, and optional Project Description. It has no budget input, trims/sanitizes values, creates an idempotency key, and validates the displayed reference code.
- Founder workspace and admin dashboard UI with module loading/error states, inquiry assignment/status/follow-up/alerts/conversion, project CRUD/lifecycle/payments, backend team CRUD, founder profile/password actions, and read-only audit display. Admin responses check expected collection shapes, inquiry reference IDs, and project payment ledgers before rendering.
- Separate founder and non-founder route decisions based on verified `/api/auth/me` identity plus a frontend email allowlist.

### Guardrails and limitations visible in source

- Founder email allowlist in `src\App.tsx`: `abhayp.asvatech@gmail.com`, `shubham.asvatech@gmail.com`, `mraniketpatil64@gmail.com`, `vedant.asvatech@gmail.com`.
- The allowlist is enforced in frontend routing only. The API server must independently authorize admin endpoints; no backend source or policy is present here to confirm that behavior.
- Authentication tokens and the admin email are stored in browser `localStorage` (`asvatech_token`, `asvatech_admin_email`). Token storage is therefore accessible to JavaScript running on the same origin; deployment security and server-side session policy are outside this frontend repository.
- `/admin/login` is not included in public navigation, but it is still a routable path and can be opened through the BrandLogo double-click or Alt+Enter gesture.
- Public `/login`, `/register`, and `/forgot-password` do not expose client account flows: they redirect to founder login, home, and founder login respectively. The auth helper has OTP/register support, but current route wiring only exposes the founder-only login screen. As a result, a first-time client has no public sign-in/registration path in the current route table, even though `/client-portal` expects a valid token.
- The `AuthLive` and `BackendIntegration` modules contain auth/workspace helpers, but the existence of a helper is not proof that the corresponding server endpoint or workflow is deployed.
- The current inquiry UI uses `/api/inquiries`; the API client's `/api/proposals` method requires `budget_range` and has no current caller. Confirm whether the backend should retain this older proposal contract or remove/align it.
- The static Team page is hardcoded in `src\App.tsx`; admin team CRUD operates on `/api/admin/team`. The code does not connect those records to the public founder-profile array.
- `/api/health` and `/api/ai/ask` are declared in the API client but have no current UI call sites. `/api/auth/register` is available through auth hooks but has no reachable public registration route.
- Most frontend request/response types are TypeScript declarations rather than runtime schemas. Admin checks selected response shapes and inquiry IDs before rendering; verify all payloads and status/error shapes against the deployed backend, especially nested `422` validation details, authorization responses, inquiry idempotency behavior, and optional portal response aliases.
- API availability, email/WhatsApp alert delivery, OTP delivery, payment persistence, audit-log completeness, and server-side project/financial calculations are backend-dependent and unverified by this repository.
- No automated test or lint command is declared in `package.json`; the documented build script runs TypeScript checking followed by Vite production bundling.

### Recommended next steps

1. Confirm backend endpoint schemas and authorization, and add runtime response validation if these contracts are relied on across deployments.
2. Decide and implement an explicit client sign-in/registration route if clients are expected to use `/client-portal`.
3. Align or retire the unused `/api/proposals` method and clarify its budget field versus the budget-free inquiry form.
4. Decide whether backend-managed team members should feed the public Team page or remain an independent admin directory.
5. Add automated tests for routing guards, inquiry payload/idempotency and sanitization, API error parsing, admin actions, and light/dark/reduced-motion behavior.
6. Configure `VITE_API_URL` for each deployment and verify SPA rewrites on the selected hosting platform.
