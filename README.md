# AquaBalance

AquaBalance is an individual React university project for aquarium planning. It connects an actual species catalog to personal tank management and an ecosystem simulation API. The simulation API is the source of scores, compatibility issues, recommendations, and forecasts; the frontend does not invent those results.

## Main features

- Search and explore 161+ species with API-side filters, sorting, and pagination.
- Save guest favorites in browser storage; authenticated favorites sync to a private Firestore subcollection.
- Create, edit, and delete aquariums with species stock and revision tracking.
- Run a simulation, review the API result, and save/compare history.
- Dashboard statistics use current Firestore tanks and species API prices.
- Installable PWA with a precached app shell, cached catalog GETs, and an offline status message.

## Technology

Vite, React 18, JavaScript, React Router v6, Firebase Authentication, Cloud Firestore, Recharts, `vite-plugin-pwa`/Workbox, Vitest, React Testing Library, and ESLint.

## Run locally

```bash
npm install
npm run dev
```

Copy `.env.example` to `.env.local`. The public AquaBalance API URL is already filled in. Firebase values are required to enable account, favorites sync, tank storage, and simulation history. Restart Vite after changing environment values.

```bash
npm test
npm run lint
npm run build
npm run preview
```

## Environment variables

| Variable | Purpose |
| --- | --- |
| `VITE_API_URL` | Deployed AquaBalance API base URL |
| `VITE_FIREBASE_API_KEY` | Firebase web app configuration |
| `VITE_FIREBASE_AUTH_DOMAIN` | Firebase Authentication domain |
| `VITE_FIREBASE_PROJECT_ID` | Firebase project ID |
| `VITE_FIREBASE_STORAGE_BUCKET` | Firebase Storage configuration value |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | Firebase web app configuration |
| `VITE_FIREBASE_APP_ID` | Firebase web app configuration |

Firebase web configuration is visible to browsers by design. Access to user data is enforced by Authentication and Firestore rules, not by hiding these values. `.env.local` is ignored by Git; never commit secrets.

## Architecture

```text
src/
  app/          Application providers and React Router routes
  components/   Layout, species, tank, chart, and shared UI pieces
  context/      Authentication, favorites, and tank state
  hooks/        Reusable fetching, query, auth, online, and simulation behavior
  models/       JSDoc descriptions of API and Firestore data
  pages/        Route-level screens
  services/     API and Firebase operations, caching, guest storage
  test/         API, query, validation, favorites, tank, and calculation tests
  utils/        Validation and dashboard calculations
```

Components render data and handle interaction. API requests and Firestore operations live in services. Shared state is provided through Context; `useReducer` models simulation state transitions. Browser storage is accessed only in `guestStorage.js`.

## AquaBalance API

The base URL is configured through `VITE_API_URL`.

| Method and path | Use | Response |
| --- | --- | --- |
| `GET /api/species` | Search/filter/sort/page the catalog | `{ data: Species[], meta: PageMeta }` |
| `GET /api/species/:id` | Load one full species record | `{ data: Species, related: RelatedSpecies[] }` |
| `GET /api/species/facets` | Load available filters and ranges | Facet arrays plus `ranges` |
| `POST /api/simulations/run` | Analyze tank settings and stock | `{ data: SimulationResult }` |

Catalog parameters include `q`, `category`, `water`, `temperament`, `diet`, `difficulty`, `origin`, size/price/water ranges, `sort`, `order`, `page`, and `pageSize`. All catalog filtering and pagination stay on the server. The UI synchronizes its search and filter state to the URL.

The species model includes `id`, `name`, `latinName`, `category`, `water`, `origin`, temperature and pH ranges, size, temperament, diet, difficulty, minimum tank volume/group, lifespan, price, popularity, and description.

The simulation request is:

```json
{
  "tank": { "volumeLiters": 200, "temperature": 26, "ph": 7, "filterLevel": 3, "waterType": "freshwater" },
  "stock": [{ "speciesId": 78, "quantity": 1 }]
}
```

The API returns a score/grade, breakdown, stocking assessment, issues, recommendations, species verdicts, and eight timeline points. The UI sends a simulation POST once; it never retries automatically.

## Firebase setup

1. Create a Firebase project and register a web app.
2. Enable Email/Password in Authentication.
3. Put the Firebase web app values in `.env.local`.
4. Publish the included `firestore.rules` to the project.
5. Add `localhost` and the deployed frontend hostname to Firebase Authentication’s authorized domains.

Firestore data belongs to `users/{uid}`. Tanks use `users/{uid}/tanks/{tankId}`, favorites use `users/{uid}/favorites/{speciesId}`, and simulation history uses `users/{uid}/tanks/{tankId}/simulationHistory/{simulationId}`. Rules permit access only when the signed-in UID matches the path UID. Tank creation/update dates use Firestore server timestamps; persistent local Firestore cache is enabled when supported.

## PWA and offline behavior

The Vite PWA plugin generates the web manifest and service worker. The app shell and local static assets are precached. Species catalog GET requests use a named NetworkFirst cache; suitable image/font requests have separate CacheFirst caches and expiration. Icons include 192px, 512px, and maskable variants. The offline banner explains that cached catalog data and Firestore’s local cache may be available, while a new simulation requires internet.

The service worker displays an update prompt when a newer build is waiting. Confirm installation, offline navigation, and reconnection in the target browser before presenting the PWA.

## Vercel deployment

`vercel.json` rewrites frontend paths to `index.html` for React Router. Build with `npm run build`, configure the environment variables in Vercel, deploy the project, then add the public hostname to Firebase Authentication’s authorized domains. A public deployment URL has not been claimed: this workspace has no Vercel CLI or linked project configuration.

## Current limitations

- Firebase project values have not been supplied in `.env.local`, so live sign-in and Firestore persistence cannot be verified here.
- The species API provides no image field. The image mapping service intentionally has no fabricated URLs; species profiles clearly show an unavailable-image fallback until verified assets are added.
- React Router v6 is retained because it is an explicit project requirement. `npm audit` reports advisories whose suggested automatic fix is a major upgrade to v7.

## Defense preparation

### Short explanation

AquaBalance uses a deployed API for species data and all simulation results. React Router handles public/private pages. Firebase Auth identifies the user, Firestore stores only that user’s tanks/favorites/history, and security rules enforce ownership. The catalog query hook turns URL parameters into API requests, debounces text search, aborts outdated requests, and ignores stale responses. A tank revision marks simulations that no longer match changed settings or stock.

### Code to understand

- `src/hooks/useSpeciesQuery.js` and `src/services/apiClient.js`: URL-driven catalog queries, debounce, cancellation, and network errors.
- `src/hooks/useSimulation.js` and `src/services/simulationService.js`: simulation state transitions and saving API results to Firestore.
- `src/services/tankService.js` and `firestore.rules`: tank ownership, revision updates, and data access rules.
- `src/utils/calculations.js`: dashboard totals and the rule for counting only current simulation results.
- `vite.config.js`: manifest, service worker generation, and runtime cache rules.

### Demonstration flow

1. Search the species catalog, filter to freshwater fish, change sort order, and open a profile.
2. Save a species as a guest favorite.
3. Sign in, create a freshwater tank, and add species with quantities.
4. Run the simulation; show score, breakdown, issues/recommendations, species verdicts, and one forecast metric at a time.
5. Change tank stock, show the old simulation is marked outdated, run again, and compare saved history.
6. Open the dashboard and follow a water-type or grade chart segment to the filtered tank list.

### Likely questions

1. **Why debounce search?** It waits for a short pause before calling the API, which avoids a request for each keystroke.
2. **How do you prevent old results replacing new ones?** Each request has an `AbortController` and request ID; only the latest ID can update the hook state.
3. **Why keep filters in the URL?** Refresh and browser back/forward restore the same catalog state, and results can be shared as a link.
4. **Where is the simulation calculated?** In the deployed API. The frontend only sends tank/stock inputs and displays the returned response.
5. **How do you know a simulation is current?** Tank settings/stock changes increment `tankRevision`; results store the revision used.
6. **How is private data protected?** The client requires Firebase Auth and Firestore rules compare `request.auth.uid` with the user path.
7. **Why use Context?** Authentication, favorites, and tanks are shared across pages; local form and chart choices remain local.
8. **What happens if saving history fails?** The API result remains in memory and can be saved again without repeating the POST.

### Live-coding practice

- Add a new species filter by reading its facet from `/api/species/facets`, adding it to the URL, and resetting `page` to 1.
- Extend `validateTank` with a new range and cover both valid and invalid values with a small test.
- Explain the request ID and abort cleanup in `useSpeciesQuery`.
- Add one API response property to its JSDoc model and render it in `SpeciesDetailsPage` without inventing a fallback value.

