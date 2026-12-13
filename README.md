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
- The API running (see the repository-dashboard README), on http://localhost:18080 by default

## Configuration

Create a `.env` file at the root (ignored by git):

```properties
VITE_API_URL=http://localhost:18080

# Keycloak (public values, no secret)
VITE_OIDC_AUTHORITY=http://localhost:18081/realms/dashboard
VITE_OIDC_CLIENT_ID=dashboard-front

# Optional: playlist id (end of the Spotify playlist URL). Missing = "not configured" card.
VITE_SPOTIFY_JOURNAL_PLAYLIST_ID=
VITE_SPOTIFY_PLANNER_PLAYLIST_ID=
VITE_SPOTIFY_WORKOUTS_PLAYLIST_ID=
VITE_SPOTIFY_RECIPES_PLAYLIST_ID=
VITE_SPOTIFY_BOOKS_PLAYLIST_ID=
```

## Authentication

Keycloak, OIDC Authorization Code + PKCE (public client `dashboard-front`, redirect `<origin>/auth/callback`). Sign-up and sign-in happen on Keycloak pages: the password never reaches this app.

1. On load the app signs the user in through Keycloak (silent SSO if a session exists); the callback URL is handled by `+layout.svelte`, no page.
2. Tokens are kept in memory only (never in localStorage/sessionStorage) and renewed with the refresh token, so a page reload does a quick round trip to Keycloak.
3. Every API call sends `Authorization: Bearer <token>`; a 401 restarts the sign-in once. The CSP (built `index.html`, configured in `vite.config.ts`) only allows the API, Keycloak and the Spotify embed.

The front end origin (http://localhost:15173 for the compose build, http://localhost:5173 in dev) must be listed in the API's `CORS_ALLOWED_ORIGINS`.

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
├── routes/                 one page per module (+ dynamic routes journal/[id], recipes/[id])
└── lib/                    one folder per theme, named in the singular like the backend: api.ts + types.ts + components (tests next to them)
    ├── assets/             images
    ├── shared/             API client (client.ts), auth, dates, errors, autosave, rating, month-colors,
    │                       field-class, shared types (YearMonth, MasterTodo, EmojiNote),
    │                       FormDialog, ConfirmDeleteDialog, TaskList, HighlightCard, HabitCheckbox,
    │                       testing/bits-ui.ts
    ├── layout/             Sidebar, PageBanner, QuoteGarland, SpotifyEmbed, navigation.ts
    ├── home/               TodaySummary
    ├── habit/              api, types, HabitHeader, HabitTiles, PriorityHabits, RoutineChecklist
    ├── workout/            api, types, WorkoutRoutine
    ├── planner/            api, types, MonthlyOverview, CalendarEventDialog, WeekPlanner, MasterTodoList, PlannerClock, event-status
    ├── journal/            api, types (journal, note to self, check-in), DailyCheckIn
    ├── goal/               api, types, GoalDialog, GoalGallery, VisionBoard, goal-status, goal-horizon
    ├── food/               api, types (meals, groceries, recipes), MealIdeas, GroceryList, meal-type
    ├── media/              api, types (books, TV/movies), BookDialog, BookReviews, MonthlyReads, ReadingLists,
    │                       MediaDialog, MediaGallery, MediaQueue, MediaWatchList, watch-status
    ├── travel/             api, types, TripDialog, TripGallery, BucketList, PackingList, trip-tag
    └── stats/              api, types, StatsHabits, StatsBooks, StatsMedia, StatsPlanner, StatBar
```

Internal imports use the `#lib/...` alias with the extension (`#lib/habit/api.ts`).
A component used by three or more themes goes in `shared`.

## CI

`.github/workflows/ci.yml`: `npm ci`, lint, check, build, tests with coverage, SonarQube Cloud analysis.

## License

MIT
