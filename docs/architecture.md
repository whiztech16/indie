# Architecture

Indie is a TypeScript monorepo managed with `pnpm` workspaces.

## Workspace Layout

```text
indie/
├── api/        Express + TypeScript REST API (modular monolith)
├── web/        React + TypeScript SPA (Vite, Tailwind CSS, TanStack Query, React Router)
├── db/         Drizzle ORM schema, migrations, and database client (Neon PostgreSQL)
├── shared/     Shared Zod validation schemas, enums, and types
├── services/   Reusable service adapters (Brevo email, local signed file storage)
├── worker/     Background jobs workspace (upcoming)
├── agent/      AI agent workspace (upcoming)
└── docs/       Project documentation and ADRs
```

## Backend Request Flow

1. `helmet()`, request logger (method, path without query string, status, duration), and single-origin `cors({ origin: appOrigin, credentials: true })`.
2. `/api/webhooks` is mounted **before** `clerkMiddleware` and `express.json()` so Clerk's webhook signature check receives the exact raw body.
3. `clerkMiddleware({ authorizedParties })` attaches Clerk auth context (`authorizedParties` is enforced outside `development`).
4. `/api` applies `apiRateLimit`, then `express.json({ limit: "100kb" })`.
5. Routes under `/api/v1` enforce:
   - `requireAuth` — verifies Clerk `userId` and loads/creates the local `users` row.
   - `requireOnboarded` — checks `artists.onboardingCompletedAt` before allowing access to releases or dashboard.
   - `validateBody(schema)` — validates input with strict Zod schemas from `@indie/shared`.
   - `writeRateLimit` / `releaseRateLimit` on mutating endpoints.
6. `errorHandler` formats `AppError`, `ZodError`, and `413` payloads cleanly and hides internal stack/DB details on `500` responses.

## Auth & Onboarding Flow

- Authentication is handled by Clerk (email/password and Google OAuth via `/sso-callback`).
- New users are synced to PostgreSQL on their first authenticated API request (or via Clerk's webhook when configured).
- Onboarding runs in 4 ordered steps: `identity` → `music` → `social` → `goals`. Completing step 4 (`goals`) sets `onboardingCompletedAt` on the artist row.
- Frontend route guards:
  - `ProtectedRoute` — requires a signed-in Clerk session; redirects to `/login` otherwise.
  - `OnboardedRoute` — reads `/api/v1/auth/me` and redirects to `/onboarding` until `onboardingComplete` is `true`.

## File Storage

- Currently implemented with the local disk driver (`services/storage/local.ts`) under `LOCAL_STORAGE_DIR`.
- Keys follow `<artistId>/<cover|snippet|clip>/<uuid>.<ext>` and are validated against a strict UUID pattern and root directory check to prevent path traversal.
- Files are served from `/api/v1/files/...` using HMAC-SHA256 signed URLs (`timingSafeEqual`) that expire after 15 minutes, with `X-Content-Type-Options: nosniff` and `dotfiles: "deny"`.

## Current Status

**Built:**
- Landing page, Privacy & Terms pages, 404 page
- Clerk auth (login, signup, forgot password, Google SSO callback)
- 4-step resumable onboarding with backend persistence
- Dashboard API & UI shell (`/app`)
- Settings & Profile editing (`/app/settings`, `/app/settings/account`, `/app/settings/security`)
- Releases API & signed file serving (`/api/v1/releases`, `/api/v1/files`)

**Upcoming:**
- Releases UI (`/app/releases`, `/app/releases/new`)
- Promo clip maker worker (`ffmpeg` + queue)
- AI research agent & pitch drafting/approval flow
- Email sending, follow-ups, and full progress tracking
