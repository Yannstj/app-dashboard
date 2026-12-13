# app-dashboard

Front du planner / life tracker personnel. API associée : [repository-dashboard](https://github.com/Yannstj/repository-dashboard).

## Stack

- SvelteKit 3 (SPA, adapter-static), Svelte 5 (runes), TypeScript
- Tailwind CSS 4, Bits UI (composants accessibles), phosphor-svelte (icônes), @internationalized/date
- Vite 8, Vitest + Testing Library (jsdom)
- ESLint + Prettier

## Pages

Home (check-in + calendrier), Habits, Routines, Planner, Journal, Note to Self, Goals & Vision Board, Workouts, Meals & Groceries, My Recipes, Books, TV/Movies. Travel Plans est grisé dans le menu (à venir).

## Prérequis

- Node 24
- L'API en marche (voir le README de repository-dashboard), par défaut sur http://localhost:8080

## Configuration

Créer un fichier `.env` à la racine (ignoré par git) :

```properties
VITE_API_URL=http://localhost:8080

# Optionnel : identifiant de playlist (fin de l'URL Spotify). Absent = carte « non configurée ».
VITE_SPOTIFY_JOURNAL_PLAYLIST_ID=
VITE_SPOTIFY_PLANNER_PLAYLIST_ID=
VITE_SPOTIFY_WORKOUTS_PLAYLIST_ID=
VITE_SPOTIFY_RECIPES_PLAYLIST_ID=
VITE_SPOTIFY_BOOKS_PLAYLIST_ID=
```

L'origine du front (http://localhost:5173 en dev) doit figurer dans `CORS_ALLOWED_ORIGINS` côté API.

## Lancer

```bash
npm install
npm run dev
```

http://localhost:5173

## Scripts

| Commande                | Rôle                                 |
| ----------------------- | ------------------------------------ |
| `npm run dev`           | serveur de développement             |
| `npm run build`         | build statique dans `build/`         |
| `npm run preview`       | prévisualise le build                |
| `npm run check`         | svelte-check (types)                 |
| `npm run lint`          | Prettier + ESLint                    |
| `npm run format`        | formate le code                      |
| `npm test`              | tests Vitest                         |
| `npm run test:coverage` | tests + couverture (lcov pour Sonar) |

## Structure

```
src/
├── routes/          une page par module (+ routes dynamiques journal/[id], recipes/[id])
└── lib/
    ├── api.ts       client de l'API
    ├── types.ts     types partagés
    ├── dates.ts     dates en heure locale
    ├── navigation.ts menu latéral
    └── components/  composants, tests à côté (*.test.ts)
```

Imports internes via l'alias `#lib/...` avec extension (`#lib/api.ts`).

## CI

`.github/workflows/ci.yml` : `npm ci`, lint, check, build, tests avec couverture, analyse SonarQube Cloud.

## Licence

MIT
