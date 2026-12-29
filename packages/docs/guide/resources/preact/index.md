# Resources (Preact UI)

The Preact UI lives under `src/resources/` and is served by the framework's Vite dev server with the same backend contract as Vue (API, auth, storage, WebSocket/pulse).

It uses **Preact + Vite + preact-iso + Preact Signals + Bootstrap 5**.

::: tip Preact frontend
Preact is a supported alternative frontend in Nexwire (Vue remains the default template). It follows the same backend contract and the same UI component/plugin patterns where applicable.
:::

## Framework agnostic

The backend is frontend-agnostic. The default template ships with Vue, but the same backend works with Preact, React, Svelte, Astro, Solid, or any other frontend.

The backend exposes:

- **REST API** at `/api/*` (JSON responses)
- **Cookie-based JWT auth** (httpOnly cookies, no token management needed on the frontend)
- **WebSocket** via Socket.IO at `/socket.io` (optional, for real-time via Pulse)
- **Static file serving** for the built frontend from `public/`

### What to change

| Layer | What to do |
| --- | --- |
| **UI** | Replace `src/resources/` with your Preact app (or keep the provided Preact template) |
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
│   ├── main.tsx            # App entry — mounts Preact app
│   ├── App.tsx             # Root component (<AppRouter />)
│   ├── plugins/            # App plugins (gum, pulse, dialog, axios, routeProgress, browserDetect)
│   ├── router/             # preact-iso router configuration & guards
│   ├── stores/             # Signal-based stores (auth, admin-ui)
│   ├── composables/        # Hook helpers
│   ├── layouts/            # Page layouts (dashboard, auth)
│   ├── pages/              # Route-level page components
│   ├── components/         # Reusable UI components
│   ├── helpers/            # Utility functions (assets, nformatter, utils)
│   └── assets/             # SCSS theme, CSS, images
```

## Quick reference

| Page | What it covers |
| --- | --- |
| [Entry Point](/guide/resources/preact/entry-point) | `main.tsx`, `App.tsx`, bootstrap order |
| [Vite Config](/guide/resources/preact/vite-config) | Dev server proxy, aliases, build output, SCSS/env flags |
| [Router](/guide/resources/preact/router) | preact-iso setup, guards, route progress |
| [Pages](/guide/resources/preact/pages) | Page patterns, auth/dashboard examples |
| [Layouts](/guide/resources/preact/layouts) | Dashboard layout and auth layout |
| [Plugins](/guide/resources/preact/gum) | Gum, Pulse, Dialog, Axios (Preact usage) |
| [Stores](/guide/resources/preact/stores) | Signal-based stores (auth, admin-ui) |
| [Composables](/guide/resources/preact/composables) | Hook helpers |
| [Components](/guide/resources/preact/components) | Reusable UI components and props |
| [Helpers](/guide/resources/preact/helpers) | Asset URLs and utility helpers |
