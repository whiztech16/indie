# API performance profiling

Profiling defaults to off. To enable it for one run from the workspace root in PowerShell, run

```powershell
Set-Location api
$env:PERFORMANCE_LOGGING = "true"
node --import tsx --env-file=../.env src/server.ts
```

After stopping the server, remove the process setting with `Remove-Item Env:PERFORMANCE_LOGGING` or close that shell. SLOW_REQUEST_MS and SLOW_QUERY_MS default to 300 and 100. They flag slow operations without filtering out fast samples.

## Reading a trace

Each finished request emits one JSON line with a route template, method, status and elapsed milliseconds. No raw URLs, request data, SQL, error messages or query parameters are collected by the profiler.

- `ms` measures server time through response finish. It excludes direct browser uploads to R2 and subsequent cleanup.
- `queryMs` lists completed promise-based pool calls in completion order, including connection checkout, transport and PostgreSQL work. Direct transaction-client calls and callback queries are outside this measurement.
- `dbWallMs` counts overlapping calls once. Account and release timings include database calls, so adding those stages to dbWallMs double counts time.
- `readR2` includes the staged download. `copyR2` measures conditional promotion. `validate` measures release media inspection. `signPut` and `signGet` measure URL generation.
- Routes rejected before matching use /unmatched. Repeated stages accumulate within a request.

## Development baseline

One signed-in browser session used a synthetic PNG, WAV and MP4, in that order. The API ran locally against remote Neon and R2. These small samples describe this run only.

| Operation | Request ms | Database wall ms | R2 read ms | R2 copy ms | Validation ms |
| --- | ---: | ---: | ---: | ---: | ---: |
| Cover completion | 2883 | 1105 | 1127 | 597 | 3 |
| Audio completion | 2628 | 1081 | 824 | 458 | 215 |
| Video completion | 2135 | 952 | 417 | 542 | 179 |

The three signing requests took 631, 860 and 667 ms. Database calls occupied 471, 828 and 633 ms. Signing itself took 130, 6 and 5 ms. The dashboard made 17 pool calls in one request, with 1957 ms of its 1985 ms occupied by database calls. Cached navigation did not produce further dashboard samples.

A fresh pool checkout took 1059 ms. After 500 ms idle, reuse took 0.4 ms. After 11 seconds idle the pool had no idle connections and checkout took 1121 ms. Eight SELECT 1 calls on an established connection had a median of 202 ms. Three read-only EXPLAIN ANALYZE checks with synthetic IDs measured 0.027–0.039 ms execution inside PostgreSQL. These misses cannot establish execution cost for every real data set.

Repeat the same flow after each change. Compare fresh, reused and post-idle requests separately. Prioritize pool reuse, deployment proximity to Neon and fewer sequential queries while retaining authorization and revision checks. Use an isolated environment for throughput and tail latency tests.

## Connection reuse and query consolidation

The pool keeps up to 10 connections per process. Idle connections now close after 60 seconds instead of 10. No keepalive queries are sent. Account resolution joins the artist on the Clerk user's internal ID once per request. A missing profile still permits onboarding. Protected routes check ownership and onboarding completion. Dashboard counts are grouped by source to avoid multiplying events and pitches, with a second query for recent campaigns only when campaigns exist.

### Local comparison against Neon

Five sequential passes per revision used the same existing artist, one release and no campaigns. Each process first looked up the test record. The table reports median milliseconds for backend operations with that initial connection available. These timings exclude HTTP and Clerk middleware. The signing case includes account resolution, an ownership lookup and generating a URL without uploading any file.

| Work per pass | Before | After | Pool calls before / after |
| --- | ---: | ---: | ---: |
| Account lookup | 351 | 131 | 2 / 1 |
| Account and release list | 468 | 303 | 3 / 2 |
| Account, release and R2 signing | 641 | 334 | 3 / 2 |
| Account and dashboard | 674 | 257 | 17 / 2 |

One account lookup after an 11-second pause took 1,564 ms before and 130 ms after. The old pool had zero idle connections at that point and the new one had one. Connections can still expire after longer pauses.

### Signed-in browser verification

The first auth/me after API restart took 3,064 ms, including 1,691 ms in Clerk and 1,315 ms in the account query. Five subsequent auth/me requests had a median of 160 ms. Four subsequent release list calls had a median of 417 ms. Three dashboard calls had a median of 286 ms. These server timings include middleware and exclude client rendering. Small development samples vary with network conditions and do not measure production throughput.

Read-only synthetic PostgreSQL checks covered distinct targets, multiple events, null targets, cross-artist filtering and time-window boundaries. The browser account had no campaigns, so populated campaign rendering was not measured.

## Clerk startup and frontend requests

A signed-in browser reloaded Releases, opened one item immediately and returned to the list. Only Indie JSON endpoints are counted. Before the change both cold and warm runs made four calls (account, profile, list, detail). Both runs after the change made two (account including profile, list). Direct detail loads still fetch the release. The detail cache retains the original list timestamp and refreshes after 60 seconds. A confirmed test deletion from a fresh list produced no further GETs, eliminating a deleted-detail 404 and a list refetch.

| API measurement, milliseconds | Before | After with normal Clerk settings |
| --- | ---: | ---: |
| First auth/me | 2853 | 2747 |
| Clerk portion of first auth/me | 1434 | 1234 |
| Warm auth/me | 254 | 187 |
| Warm release list | 504 | 482 |
| Warm detail GET | 534 | avoided |

Each timing is a single local sample. Request duration varies with network and connection reuse. The two removed requests are the repeatable improvement. The table excludes rendering and direct media traffic.

An isolated timing probe measured 1296 ms to response headers for Clerk's initial public signing key request. Warm Clerk middleware took 4.6 ms on the next auth/me. An experiment fetched the public key through the Clerk SDK before starting a fresh API and used Clerk's local verification option. Key loading took 757 ms at startup, then the first auth/me took 1367 ms (26 ms Clerk, 1315 ms database). This shifts work to startup and uses a key snapshot. The experiment was removed. The running API uses standard Clerk key retrieval and rotation. No verification keys or tokens are recorded here.

## Route-based JavaScript loading

The landing page loads the entry bundle. Account providers and individual pages load on demand when the router matches their routes. Protected routes continue to use the existing application loading skeleton and access checks. Signed media, saved form state and API authorization are unchanged.

The Vite production build reported 1,018.24 kB of initial JavaScript and 282.23 kB gzipped before the split. The latest build reports a 545.17 kB entry and 167.34 kB gzipped. The build still warns that the entry exceeds its 500 kB threshold. Other JavaScript chunks are fetched for the routes that need them, so the entry size is not the full download size for an authenticated page. These are build sizes, not measured page-load times.

## Responsive and frontend check

The current production entry is 545.19 kB, or 167.32 kB gzipped. Three warm local browser reloads took 313, 394 and 364 ms from initiating reload to observing the landing-page heading. These include browser automation overhead and do not measure cold loads, real mobile networks or real devices.

The browser check covered signed-in dashboard, releases, release form and details, profile, settings and Outreach, plus signed-out login, sign-up and password recovery. Landing and legal pages were also inspected. Widths included 320, 375, 768 and 1,024 CSS pixels, plus a 667 by 375 landscape viewport. The public header was adjusted for small screens, and the mobile drawer now scrolls on short screens. Signed-in onboarding steps and real-device behaviour were not tested in this pass.
