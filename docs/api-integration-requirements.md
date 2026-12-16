# API integration: setup, coverage, and remaining gaps

## Local setup

1. Copy `.env.example` to `.env` if needed. Set `VITE_API_URL` to the API
   origin, normally `http://localhost:8080`, and `VITE_USE_MOCK_API=false`.
   An empty API URL uses the frontend origin and requires a reverse proxy for
   `/api` and `/files`. Mock mode is opt-in with `VITE_USE_MOCK_API=true`.
2. Start the sibling `BG-Demonlist-API` using its README. Configure its
   `FRONTEND_URL` to the exact Vite origin, normally `http://localhost:5173`,
   so credentialed CORS and OAuth redirects match. Restart Vite after env changes.
3. Use the same hostname for both services (for example `localhost`, rather
   than mixing it with `127.0.0.1`). The client sends HTTP-only auth cookies
   using `withCredentials`; it does not store JWTs in local storage.
4. Configure backend mail, Google and Discord credentials and callback URLs.
   Frontend callbacks are `/process-oauth2` and `/process-discord-link`.
   Registration confirmation redirects to `/login`; reset emails must point
   to `/forgotten-password?token=...`. See the API's frontend/cookie settings
   for the relevant deployment configuration.

## Connected surfaces

| Surface | API contract |
| --- | --- |
| Home | `/stats`, `/demons?sort=NEWEST&size=5` |
| Demon list | Position bounds, repeated `tagIds`, `tagMatch`, one-based pages; `/skillset-tags` |
| Level details | Numeric level ID; separate paginated `/demons/{levelId}/records` envelope |
| Leaderboard/profile | `/players`, `/players/regions`, `/players/{id}`; server regions, membership, completions, badges |
| Calculator | Every demon/player page, bounded demon page size 100, fixed leaderboard size 15 |
| Record creation | Full `/demons/options` catalog; cookie-owned `POST /records`, no submitted `playerId` or moderation status |
| Record history | `/records/me` with page controls and nullable legacy raw footage |
| Settings | Profile PATCH, paginated claim history and `/players/claimable` search (including zero-point players) |
| Password changes | Current/new password POST; successful 204 clears session/private caches and returns to login |
| Auth | Login, registration, session, single shared refresh, logout, reset email/token, Google login, Discord link/unlink |
| Events | Public paginated/searchable events, bilingual text, linked demon options and badge definitions |
| Roulette | Full demon catalog via `/demons` pagination (`useFetchAllDemons`), thumbnail override support, local save persistence |
| Admin Records | `/records` (filtered/paginated), `POST /records/admin`, `PUT /records` (`{ id, status }`), `DELETE /records/{id}`, searchable `/players/all` |
| Admin Demons & Tags | `POST /demons`, `PUT /demons/{levelId}`, `PATCH /demons/{levelId}/thumbnail`, `DELETE /demons/{id}`, `GET /gd/api/{levelId}`, `/skillset-tags` CRUD |
| Admin Events & Badges | `/events/admin` + `/events` CRUD, `/badges` CRUD, `PUT/DELETE /badges/{id}/players/{playerId}` (manual badges only; automatic badge codes locked) |
| Admin Claims & Users | `/player-claims` + `PUT /player-claims/{id}`, `/players/all`, `POST /players`, `/users/all` (role/enabled/search), `PUT /users/{id}`, `PUT /users/{id}/player/{playerId}`, `DELETE /users/{id}` (soft-delete/restore toggle) |

Public record rows include partial accepted runs. `totalVictors` and
`firstVictor` come from the server, independently of the visible page. Dates
are labelled "Submitted" because imported dates need not represent completion
dates. Normal submissions remain 100% completions, as in the original UI.
Raw footage is required on every tier. The frontend keeps the existing
500-character note limit and 50-character username limit, both stricter than
the corresponding API fields.

YouTube thumbnails are attempted before enabled override thumbnails; failed
sources stop retrying. Badge icons and region flags use the API `/files` route;
missing or failed badge icons have a local fallback. Unknown GD versions stay
unknown instead of displaying an invented version.

## Remaining gaps and decisions

- No additional backend endpoint is required for the implemented screens.
- Event timestamps are local ISO date-times without timezone/offset data. The
  UI currently interprets them in the browser's timezone. Before deploying
  across timezones, the API should return timestamps with an offset (preferred),
  or publish its authoritative timezone so the frontend can convert explicitly.
- Google sign-in currently returns to home. Preserving an original protected
  destination through an external OAuth round trip would require a separately
  specified redirect/state flow; ordinary email login preserves its destination.
- Roulette persistence remains local in `localStorage` and JSON import/export;
  no server-save endpoint is currently specified.
- Registration and password-reset validation is inconsistent in the backend:
  password changes enforce 8 characters/72 UTF-8 bytes, while registration/reset
  use different validation paths. The SPA preserves their existing validation
  until the backend defines one policy. Do not infer this policy from mock mode.
- Mock authentication is a demo convenience and does not validate real
  credentials. Production OAuth, mail delivery, cookie attributes, and CORS must
  be checked against the running configured API.

## Verification

Run `npm test`, `npm run lint`, and `npm run build`. Tests use the installed
TypeScript compiler and Node's test runner (Node 24.15+), with no new dependency.
They exercise the real request hooks through TanStack Query, Axios adapters,
server-rendered components, API validation boundaries, and optional mock mode.

The local API was not running during implementation. Browser verification used
a disposable HTTP fixture API with cookies and real frontend HTTP requests:
home stats, public records/pages, guest redirects, login destination retention,
record preselection/submission/history, profile name/region updates, zero-point
player claims, events, and desktop/mobile layout. No real user/backend data was
changed. Real Google/Discord handshakes and outgoing mail remain deployment
checks. The production build retains Vite's existing large-bundle advisory.
