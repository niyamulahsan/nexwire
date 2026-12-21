# Resources (React UI)

The React UI lives under `src/resources/` and is served by the framework's Vite dev server with the same backend contract as Vue (API, auth, storage, WebSocket/pulse).

It uses **React + Vite + React Router + Zustand + Bootstrap 5**.

::: tip React frontend
React is a supported alternative frontend base in Nexwire (Vue remains the default template). It follows the same backend contract and the same UI component/plugin patterns where applicable.
:::

## Project structure

```text
src/resources/
  index.html              # HTML shell
  vite.config.ts          # Vite dev server & build config
  src/
    main.tsx              # App entry �?" mounts React providers
    App.tsx               # Root component (<RouterProvider />)
    plugins/              # App plugins (gum, pulse, dialog, axios, routeProgress, browserDetect)
    router/               # React Router configuration & guards
    stores/               # Zustand stores (auth, admin-ui)
    composables/          # (optional) hook helpers (React currently exports auth helpers from stores/auth)
    layouts/              # Page layouts (dashboard, auth)
    pages/                # Route-level page components
    components/           # Reusable UI components
    helpers/              # Utility functions (assets, nformatter, utils)
    assets/               # SCSS theme, CSS, images
```

## Key differences vs Vue

| Area | Vue | React |
| --- | --- | --- |
| Router | Vue Router | React Router (`createBrowserRouter`) |
| State | Pinia | Zustand |
| Pages | `.vue` SFC pages | `.tsx` pages/components |
| Gum form binding | reactive `form.data.x` / `v-model` | `form.data.x` + `form.set("x", value)` (hook state) |
| Realtime usage | `onMounted/onUnmounted` | `useEffect` cleanup |
| Toast/Dialog usage | Vue component/plugin patterns | `dialog` API + `Toast` ref component |

## Quick reference

| Page | What it covers |
| --- | --- |
| [Entry Point](/guide/resources/react/entry-point) | `main.tsx`, `App.tsx`, provider/bootstrap order |
| [Vite Config](/guide/resources/react/vite-config) | Dev server proxy, aliases, build output, SCSS/env flags |
| [Router](/guide/resources/react/router) | React Router setup, guards, route progress, Vue/React comparison |
| [Pages](/guide/resources/react/pages) | Page patterns, auth/dashboard examples, DataTable + Gum + Pulse |
| [Layouts](/guide/resources/react/layouts) | Dashboard layout and auth layout |
| [Plugins](/guide/resources/react/gum) | Gum, Pulse, Dialog, Axios (React usage) |
| [Stores](/guide/resources/react/stores) | Zustand stores |
| [Hooks](/guide/resources/react/composables) | Hook-style composables (`useAuth`) |
| [Components](/guide/resources/react/components) | Reusable UI components and props |
| [Helpers](/guide/resources/react/helpers) | Asset URLs and utility helpers |

## Shared rules

- Import app HTTP clients from `@/plugins/axios` (`axios` for app API, `http` for external APIs).
- Do not import from `"axios"` package directly.
- Keep pages thin; put API/business logic in stores/actions.
- Reuse existing components from `@/components/**`.
