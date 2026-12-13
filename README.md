# app-dashboard

Front end of a personal planner / life tracker. Companion API: [repository-dashboard](https://github.com/Yannstj/repository-dashboard).

## Stack

- SvelteKit 3 (SPA, adapter-static), Svelte 5 (runes), TypeScript
- Tailwind CSS 4, Bits UI (accessible components), phosphor-svelte (icons), @internationalized/date
- Vite 8, Vitest + Testing Library (jsdom)
- ESLint + Prettier

## Pages

Home (check-in + calendar), Habits, Routines, Planner, Journal, Note to Self, Goals & Vision Board, Workouts, Meals & Groceries, My Recipes, Books, TV/Movies, Travel Plans, Stats.

## Prerequisites

- Node 24
- The API running (see the repository-dashboard README), on http://localhost:8080 by default

## Configuration

Create a `.env` file at the root (ignored by git):

```properties
VITE_API_URL=http://localhost:8080

# Optional: playlist id (end of the Spotify playlist URL). Missing = "not configured" card.
VITE_SPOTIFY_JOURNAL_PLAYLIST_ID=
VITE_SPOTIFY_PLANNER_PLAYLIST_ID=
VITE_SPOTIFY_WORKOUTS_PLAYLIST_ID=
VITE_SPOTIFY_RECIPES_PLAYLIST_ID=
VITE_SPOTIFY_BOOKS_PLAYLIST_ID=
```

The front end origin (http://localhost:5173 in dev) must be listed in the API's `CORS_ALLOWED_ORIGINS`.

## Run

```bash
npm install
npm run dev
```

http://localhost:5173

## Scripts

| Command                 | Purpose                           |
| ----------------------- | --------------------------------- |
| `npm run dev`           | development server                |
| `npm run build`         | static build in `build/`          |
| `npm run preview`       | preview the build                 |
| `npm run check`         | svelte-check (types)              |
| `npm run lint`          | Prettier + ESLint                 |
| `npm run format`        | format the code                   |
| `npm test`              | Vitest tests                      |
| `npm run test:coverage` | tests + coverage (lcov for Sonar) |

## Structure

```
src/
├── routes/          one page per module (+ dynamic routes journal/[id], recipes/[id])
└── lib/
    ├── api.ts       API client
    ├── types.ts     shared types
    ├── dates.ts     local-time dates
    ├── navigation.ts sidebar menu
    └── components/  components, tests next to them (*.test.ts)
```

Internal imports use the `#lib/...` alias with the extension (`#lib/api.ts`).

## CI

`.github/workflows/ci.yml`: `npm ci`, lint, check, build, tests with coverage, SonarQube Cloud analysis.

## License

MIT
