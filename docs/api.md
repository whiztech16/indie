# API Reference

Base URL (local): `http://localhost:3000` (proxied at `/api` by Vite).

All `/api/v1/*` routes except `/api/v1/files/*` require a Clerk Bearer token:

```http
Authorization: Bearer <clerk-session-jwt>
```

## Rate Limits

- **General (`/api`):** 120 requests / 1 min per user (or IP when signed out)
- **Writes (`/onboarding/*`, `PATCH /artists/me`):** 30 requests / 15 min
- **Releases (`/releases/*`):** 60 requests / 15 min

## Endpoints

### System & Webhooks

| Method | Path | Auth | Notes |
| --- | --- | --- | --- |
| `GET` | `/api/health` | None | Returns `{ "status": "ok" }` |
| `POST` | `/api/webhooks/clerk` | Svix signature | Mounted only when `CLERK_WEBHOOK_SIGNING_SECRET` is set; syncs verified user create/update and deletes |

### Auth

| Method | Path | Auth | Notes |
| --- | --- | --- | --- |
| `GET` | `/api/v1/auth/me` | Required | Returns `{ id, email, onboardingStep, onboardingComplete }` |

### Onboarding (run in order 1 → 4)

All onboarding endpoints return the artist profile DTO (no internal IDs or timestamps).

| Step | Method | Path | Notes |
| --- | --- | --- | --- |
| 1 | `PUT` | `/api/v1/onboarding/identity` | `stageName`, `country`, `city`, `bio` |
| 2 | `PUT` | `/api/v1/onboarding/music` | `mainGenre`, `subgenres`, `lyricsLanguage?`, `highlights?`, `musicLinks` |
| 3 | `PUT` | `/api/v1/onboarding/social` | `socialHandles`, `targetCountries`, `baseline` |
| 4 | `PUT` | `/api/v1/onboarding/goals` | `mainGoal`, `budgetBand`, `biggestChallenge?` — marks onboarding complete |

### Artists / Profile

| Method | Path | Auth | Notes |
| --- | --- | --- | --- |
| `GET` | `/api/v1/artists/me` | Required | Returns the artist profile DTO or `null` |
| `PATCH` | `/api/v1/artists/me` | Required + Onboarded | Partial update using `profileUpdateSchema.partial().strict()`. Send `""` to clear optional text fields (`lyricsLanguage`, `highlights`, `biggestChallenge`). Returns `409` if onboarding is incomplete. |

### Releases

All release endpoints require auth and completed onboarding. Max 10 releases per artist.

| Method | Path | Notes |
| --- | --- | --- |
| `GET` | `/api/v1/releases` | Lists the artist's releases with short-lived signed media URLs |
| `POST` | `/api/v1/releases` | Creates a release (`title`, `type`: `single` \| `ep` \| `album`, optional `releaseDate`, `genre`, `explicit`, `links`, `rightsConfirmed`) |
| `GET` | `/api/v1/releases/:id` | Gets one release (UUID, owned by the signed-in artist) |
| `PATCH` | `/api/v1/releases/:id` | Partial update. Send `{"removeVideo":true}` to clear only the video. Omit to preserve it. |
| `DELETE` | `/api/v1/releases/:id` | Deletes a release (`204`); returns `409` if it has campaigns |
| `PUT` | `/api/v1/releases/:id/cover` | Raw binary upload (`JPG`/`PNG`, 1000×1000 to 8000×8000 px, max 5 MB) |
| `PUT` | `/api/v1/releases/:id/snippet` | Raw binary upload (`MP3`/`WAV`/`M4A`, 15–70s ±0.5s, max 20 MB; requires `rightsConfirmed: true` first) |

### Files

| Method | Path | Auth | Notes |
| --- | --- | --- | --- |
| `GET` | `/api/v1/files/:artistId/:kind/:file` | Signed query (`expires`, `sig`) | Serves private media; URLs expire after 15 minutes |

### Dashboard

| Method | Path | Auth | Notes |
| --- | --- | --- | --- |
| `GET` | `/api/v1/dashboard?days=7\|30\|90` | Required + Onboarded | Returns metrics, period-over-period trends, all-time outreach funnel, and recent campaigns (`days` defaults to `30`) |

### Direct media uploads

POST JSON with an integer size in bytes to /api/v1/releases/:id/:kind/upload-url (cover, snippet or video) or /api/v1/artists/me/photo/upload-url. Use normal Clerk auth for API calls. Local mode uses the existing binary PUT endpoint. For R2, PUT the original file to the returned url within five minutes with Content-Type application/octet-stream and no cookies or authorization header. POST the returned ticket as the JSON body to the matching /complete-upload endpoint in place of /upload-url within ten minutes. Save files sequentially because each ticket depends on the current record revision.

The API reads the staged object for validation, copies the validated version to private storage and saves its key. Preview URLs expire after 15 minutes. Refresh the record for a new URL. Treat signed URLs as private.

### Optional account profile

GET /api/v1/auth/me?include=artist returns the normal signed-in account plus an artist field. It uses the same profile projection as GET /api/v1/artists/me and returns null for an account without a profile. Without the include parameter the existing response stays unchanged. Keep both responses private because the profile can contain a temporary media URL.
