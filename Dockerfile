FROM node:24-alpine AS build
WORKDIR /build

COPY package.json package-lock.json .npmrc ./
RUN npm ci

ARG VITE_API_URL
ARG VITE_OIDC_AUTHORITY
ARG VITE_OIDC_CLIENT_ID
ARG VITE_AUTH_ENABLED
ARG VITE_SPOTIFY_JOURNAL_PLAYLIST_ID
ARG VITE_SPOTIFY_PLANNER_PLAYLIST_ID
ARG VITE_SPOTIFY_WORKOUTS_PLAYLIST_ID
ARG VITE_SPOTIFY_RECIPES_PLAYLIST_ID
ARG VITE_SPOTIFY_BOOKS_PLAYLIST_ID
COPY . .
RUN npm run build

# Unprivileged nginx: no root, listens on 8080
FROM nginxinc/nginx-unprivileged:stable-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /build/build /usr/share/nginx/html

EXPOSE 8080
