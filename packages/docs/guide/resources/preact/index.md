# Resources (Preact UI)

The Preact UI lives under `src/resources/` and is served by the framework's Vite dev server with the same backend contract as Vue/React (API, auth, storage, WebSocket/pulse).

It uses **Preact + Vite + preact-iso + Preact Signals + Bootstrap 5**.

::: tip Preact frontend
Preact is a supported alternative frontend base in Nexwire (Vue remains the default template). It follows the same backend contract and the same UI component/plugin patterns where applicable.
:::

## Project structure

```text
src/resources/
  index.html              # HTML shell
  vite.config.ts          # Vite dev server & build config
  src/
    main.tsx              # App entry - mounts Preact app
    App.tsx               # Root component (<AppRouter />)
    plugins/              # App plugins (gum, pulse, dialog, axios, routeProgress, browserDetect)
    router/               # preact-iso router configuration & guards
    stores/               # Signal-based stores (auth, admin-ui)
    composables/          # (optional) hook helpers
    layouts/              # Page layouts (dashboard, auth)
    pages/                # Route-level page components
    components/           # Reusable UI components
    helpers/              # Utility functions (assets, nformatter, utils)
    assets/               # SCSS theme, CSS, images
```

## Key differences vs React

| Area | React | Preact |
| --- | --- | --- |
| Router | React Router (`createBrowserRouter`) | `preact-iso` (`LocationProvider`, `Router`, `Route`) |
| State | Preact Signals | Preact Signals (`@preact/signals`) |
| Imports | `react` / `react-dom` | `preact` / `preact/hooks` |
| Render | `createRoot(...).render(...)` | `render(<App />, document.getElementById("app")!)` |
| Gum form binding | `form.data.x` + `form.set("x", value)` | Same pattern |
| Realtime usage | `useEffect` cleanup | `useEffect` cleanup (from `preact/hooks`) |
| Toast/Dialog usage | `dialog` API + `Toast` ref component | Same pattern |

## Quick reference

| Page | What it covers |
| --- | --- |
| [Entry Point](/guide/resources/preact/entry-point) | `main.tsx`, `App.tsx`, bootstrap order |
| [Vite Config](/guide/resources/preact/vite-config) | Dev server proxy, aliases, build output, SCSS/env flags |
| [Router](/guide/resources/preact/router) | preact-iso setup, guards, route progress |
| [Pages](/guide/resources/preact/pages) | Page patterns, auth/dashboard examples, DataTable + Gum + Pulse |
| [Layouts](/guide/resources/preact/layouts) | Dashboard layout and auth layout |
| [Plugins](/guide/resources/preact/gum) | Gum, Pulse, Dialog, Axios (Preact usage) |
| [Stores](/guide/resources/preact/stores) | Signal-based stores |
| [Hooks](/guide/resources/preact/composables) | Hook-style composables |
| [Components](/guide/resources/preact/components) | Reusable UI components and props |
| [Helpers](/guide/resources/preact/helpers) | Asset URLs and utility helpers |

## Shared rules

- Import app HTTP clients from `@/plugins/axios` (`axios` for app API, `http` for external APIs).
- Do not import from `"axios"` package directly.
- Keep pages thin; put API/business logic in stores/actions.
- Reuse existing components from `@/components/**`.
