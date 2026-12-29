# Resources (React UI)

The React UI lives under `src/resources/` and is served by the framework's Vite dev server with the same backend contract as Vue (API, auth, storage, WebSocket/pulse).

It uses **React 19 + Vite + React Router + Zustand + Bootstrap 5**.

## Framework agnostic

The backend is frontend-agnostic. The default template ships with Vue, but the same backend works with React, Svelte, Astro, Solid, or any other frontend.

The backend exposes:

- **REST API** at `/api/*` (JSON responses)
- **Cookie-based JWT auth** (httpOnly cookies, no token management needed on the frontend)
- **WebSocket** via Socket.IO at `/socket.io` (optional, for real-time via Pulse)
- **Static file serving** for the built frontend from `public/`

### What to change

| Layer | What to do |
| --- | --- |
| **UI** | Replace `src/resources/` with your React app (or keep the provided React template) |
| **Vite config** | Keep the proxy setup (`/api`, `/socket.io`, `/storage`) pointing to your backend URL |
| **API calls** | Use `@/plugins/axios` (app `axios`) or `http` for external APIs |
| **Auth** | Call `/api/auth/*` endpoints — cookies are handled automatically |
| **WebSocket** | Connect to Socket.IO at the same origin — auth is cookie-based |
| **Backend** | No changes needed |

## Project structure

```text
src/resources/
├── index.html              # HTML shell
├── vite.config.ts          # Vite dev server & build config
├── src/
│   ├── main.tsx            # App entry — mounts React app
│   ├── App.tsx             # Root component (<RouterProvider />)
│   ├── plugins/            # App plugins (gum, pulse, dialog, axios, routeProgress, browserDetect)
│   ├── router/             # React Router configuration & guards
│   ├── stores/             # Zustand stores (auth, admin-ui)
│   ├── composables/        # Hook helpers (if present)
│   ├── layouts/            # Page layouts (dashboard, auth)
│   ├── pages/              # Route-level page components
│   ├── components/         # Reusable UI components
│   ├── helpers/            # Utility functions (assets, nformatter, utils)
│   └── assets/             # SCSS theme, CSS, images
```

## Quick reference

| Page | What it covers |
| --- | --- |
| [Entry Point](/guide/resources/react/entry-point) | `main.tsx`, `App.tsx`, bootstrap order |
| [Vite Config](/guide/resources/react/vite-config) | Dev server proxy, aliases, build output, SCSS/env flags |
| [Router](/guide/resources/react/router) | React Router setup, guards, route progress |
| [Pages](/guide/resources/react/pages) | Page patterns, auth/dashboard examples |
| [Layouts](/guide/resources/react/layouts) | Dashboard layout and auth layout |
| [Plugins](/guide/resources/react/gum) | Gum, Pulse, Dialog, Axios (React usage) |
| [Stores](/guide/resources/react/stores) | Zustand stores (auth, admin-ui) |
| [Composables](/guide/resources/react/composables) | Hook helpers |
| [Components](/guide/resources/react/components) | Reusable UI components and props |
| [Helpers](/guide/resources/react/helpers) | Asset URLs and utility helpers |
