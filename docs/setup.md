# Local Setup

## Prerequisites

- Node.js `>= 20`
- `pnpm`
- A Neon PostgreSQL database (`DATABASE_URL` and `DATABASE_URL_DIRECT`)
- A Clerk development application (with Google sign-in and email/password enabled)

## Install & Configure

1. Install dependencies from the repo root:
   ```powershell
   pnpm install
   ```
2. Copy `.env.example` to `.env` and fill in the values required by the API and web app:
   - **Database:** `DATABASE_URL`, `DATABASE_URL_DIRECT`
   - **App URL:** `APP_URL=http://localhost:5173`
   - **Auth (Clerk):** `CLERK_PUBLISHABLE_KEY`, `VITE_CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY`
   - **Optional webhook:** `CLERK_WEBHOOK_SIGNING_SECRET` (must start with `whsec_`; webhook route is only mounted when set)
   - **Optional email (Brevo):** `BREVO_API_KEY`, `BREVO_SENDER_EMAIL`
   - **Storage:** `STORAGE_DRIVER=r2` (or `local` for offline development), `LOCAL_STORAGE_DIR=./uploads`, `FILE_SIGNING_SECRET` (at least 32 characters)
   - **Runtime:** `NODE_ENV=development`, `PORT=3000`
3. Run database migrations:
   ```powershell
   pnpm db:migrate
   ```
4. Start the API and web app together:
   ```powershell
   pnpm dev
   ```
   - Web app: `http://localhost:5173`
   - API server: `http://localhost:3000` (Vite proxies `/api` to it)

## Useful Commands

```powershell
pnpm typecheck      # Run tsc --noEmit across all packages
pnpm lint           # Run ESLint across the repo
pnpm build          # Build packages (includes Vite production build for web)
pnpm db:generate    # Generate Drizzle migration files after schema changes
pnpm db:migrate     # Apply pending migrations
```

## Common Issues

- **`401 Unauthorized` on `/api/v1/auth/me` even when signed in:** Check your system clock. If Windows time is skewed by more than ~1 minute, Clerk JWT verification rejects valid tokens (`nbf` / `iat` check). Enable **Set time automatically** and sync.
- **`Cannot read properties of null (reading 'useContext')` in the browser:** Usually caused by a stale Vite dependency cache loading two copies of React. Stop `pnpm dev`, delete `web\node_modules\.vite`, restart `pnpm dev`, and hard-refresh (`Ctrl+Shift+R`).
- **Vite `command-lock` error on startup:** Another Vite dev server is already running for this project. Stop the existing process before starting a new one.
- **Slow first request after idle:** Neon's free tier suspends after 5 minutes of inactivity, so the first query wakes the database up.

### Private R2 storage

Set R2_ACCOUNT_ID, R2_BUCKET, R2_ACCESS_KEY_ID and R2_SECRET_ACCESS_KEY in the API environment only. Use a private bucket per environment and object read/write credentials scoped to that bucket. Restart the API after changing settings. Keep the original uploads directory for older local keys.

Allow the exact web origins (including http://localhost:5173 for development), methods PUT, GET, HEAD and request headers Content-Type and Range in bucket CORS. Set a one-day expiration rule scoped only to indie-staging/ to clear abandoned uploads. Never apply this rule to r2/ where saved files live.
