# Journey Mentor — Flight Search

A Vue 3 flight search application built for the Journey Mentor frontend assignment. Search flights via the [Duffel sandbox API](https://duffel.com/docs), filter and sort results client-side, browse nearby departure dates, and persist your search across page reloads.

**Live URL:** _Add your Vercel deployment URL here after deploying._

## Prerequisites

- Node.js 20+
- A Duffel sandbox access token ([sign up free](https://app.duffel.com/join) → Developers → Access tokens). Sandbox tokens start with `duffel_test_`.

## Local setup

```bash
cp .env.example .env
# Edit .env and set DUFFEL_ACCESS_TOKEN=duffel_test_...

npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173).

### Recommended test search

For reliable sandbox results, try:

- **From:** London Heathrow (LHR)
- **To:** New York JFK (JFK)
- **Departure:** ~2 weeks from today
- **Passengers:** 1
- **Cabin:** Economy

Duffel searches can take up to 20 seconds while airlines respond.

## Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start Vite dev server with API proxy |
| `npm run build` | Type-check and build for production |
| `npm run preview` | Preview production build locally |

## CORS approach

Duffel does not allow direct browser requests. This app never exposes the API token to the client:

- **Development:** Vite's dev server proxies `/api/*` to `https://api.duffel.com`, injecting `Authorization`, `Duffel-Version`, and `Accept` headers from `.env` (server-side only).
- **Production:** Explicit Vercel serverless routes proxy to Duffel using `DUFFEL_ACCESS_TOKEN`:
  - [`api/places/suggestions.ts`](api/places/suggestions.ts)
  - [`api/air/offer_requests.ts`](api/air/offer_requests.ts)

The frontend only calls same-origin `/api/...` endpoints.

## Key decisions

### TypeScript

Used throughout. Duffel's offer/segment response shapes are deeply nested; TypeScript catches mapping errors at compile time and improves autocomplete when building filters, sorting, and detail views.

### State management — Pinia + composables

**Pinia** manages global state: search criteria, raw offers, filters, sort, loading/error status, and expanded offer ID. [`pinia-plugin-persistedstate`](https://github.com/prazdevs/pinia-plugin-persistedstate) persists criteria, results, filters, and sort to `localStorage` so a reload restores the current session.

**Composables** handle derived logic that does not need persistence:

- `useOfferFilters` — client-side stops, price, airline, and departure-time filtering
- `useOfferSort` — price, duration, and departure-time sorting
- `useDebouncedFn` — debounced airport autocomplete (300ms)

Pinia was chosen over composables-only because the assignment requires cross-component state, persistence, and devtools-friendly debugging for async search flows.

### Client-side filtering

Filters and sorting run on the cached offer list without re-fetching. This keeps the UI responsive and avoids redundant Duffel API calls (each search can take 10–20s).

### Race-condition handling

Each search increments a `searchGeneration` counter and aborts the previous in-flight request via `AbortController`. Stale responses are discarded if a newer search was started.

## Features

### Core

- Search form with validation (origin, destination, dates, passengers, cabin class)
- Results list with airline, times, duration, stops, and price
- Loading, empty, and error states
- Sort by price and duration
- Filter by stops and price range
- Offer detail expansion (segments, layovers, fare/baggage info)
- Date window shifting (±3 days) without re-entering the form
- Persistence across page reload
- Responsive layout (mobile stacked, desktop sidebar)

### Bonus

- Debounced origin/destination autocomplete (Duffel place suggestions)
- Sort by departure time
- Filter by departure time (morning / afternoon / evening)
- Filter by airline
- Persisted search history (last 10 searches)

## System-Level Recommendation (Production Direction)

For this assignment, I used a lightweight proxy to satisfy Duffel CORS/security constraints quickly. In production, I would move flight-search orchestration into a dedicated backend service so web and mobile clients consume a stable Journey Mentor API contract rather than supplier-specific APIs.

Based on prior experience building travel products, this pattern improves long-term maintainability and delivery speed.

### Why this direction

- Unified API contract for web and mobile clients
- Centralized secrets, rate limiting, and auditability
- Better resiliency (retries, timeouts, fallback suppliers)
- Easier business-rule layering (markup, policy, partner rules)
- Cleaner frontend architecture with less supplier coupling

### AI Enablement

A backend orchestration layer also unlocks safe and scalable AI features:

- Intent-to-search parsing from natural language
- Personalized ranking and recommendation strategies
- Fare/rule summarization and explanation
- Proactive alternatives and price insights

### Target architecture

`Web/Mobile Clients -> Journey Mentor Search API -> Flight Orchestration Service -> Duffel (+ future suppliers)`

This keeps clients thin, supports multi-supplier growth, and aligns engineering decisions with product scale.

### White-label and internal API alignment

Given Journey Mentor's platform model, this frontend should integrate with internal backend endpoints (not supplier endpoints directly), with feature flags driving tenant-specific behavior.

- **Shared codebase:** common booking/search flow with tenant-aware configuration
- **Feature-flag boundaries:** toggle modules (filters, ancillaries, fare rules, policies) per customer
- **Branding layer:** theme tokens (colors, typography, assets) injected per white-label tenant
- **Stable client contract:** frontend remains decoupled from supplier-specific payload shapes

## Deployment (Vercel)

1. Push this repository to GitHub/GitLab.
2. Import the project in [Vercel](https://vercel.com).
3. Add environment variable: `DUFFEL_ACCESS_TOKEN` = your sandbox token.
4. Deploy. Vercel serves the SPA from `dist/` and API routes from `api/`.

```bash
# Optional: deploy from CLI
npx vercel --prod
```

Do **not** commit `.env` or your token.

## Project structure

```
src/
├── api/           # Duffel client (calls /api proxy)
├── components/    # Search, results, filters, history UI
├── composables/   # Filters, sort, debounce
├── stores/        # Pinia stores with persistence
├── types/         # Duffel & app types
└── utils/         # Duration, validation, formatting
api/
├── air/offer_requests.ts
└── places/suggestions.ts
lib/
└── duffel-proxy.ts
```

## Trade-offs & skipped items

- **No airline logo images** — carrier names are shown prominently per Duffel's US regulation guidance; logos are optional and not required for the assignment.
- **Client-side batching instead of backend pagination** — results are rendered in batches with a "Show more" button to keep UX smooth. Duffel List Offers pagination can be added behind a backend service for larger datasets.
- **Single adult passenger type** — passenger count is supported; all passengers are sent as `type: "adult"` which is sufficient for sandbox searches.

## License

Private — Journey Mentor technical assignment.
