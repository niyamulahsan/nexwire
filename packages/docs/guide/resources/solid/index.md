# Resources (Solid UI)

The Solid UI lives under `src/resources/` and is served by the framework's Vite dev server with the same backend contract as Vue/React (API, auth, storage, WebSocket/pulse).

It uses **Solid + Vite + @solidjs/router + Solid Signals + Bootstrap 5**.

::: tip Solid frontend
Solid is a supported alternative frontend base in Nexwire (Vue remains the default template). It follows the same backend contract and the same UI component/plugin patterns where applicable.
:::

## Project structure

```text
src/resources/
  index.html              # HTML shell
  vite.config.ts          # Vite dev server & build config
  src/
    main.tsx              # App entry - mounts Solid app
    App.tsx               # Root component (<AppRouter />)
    plugins/              # App plugins (gum, pulse, dialog, axios, routeProgress, browserDetect)
    router/               # @solidjs/router router configuration & guards
    stores/               # Signal-based stores (auth, admin-ui)
    composables/          # (optional) hook helpers
    layouts/              # Page layouts (dashboard, auth)
    pages/                # Route-level page components
    components/           # Reusable UI components
    helpers/              # Utility functions (assets, nformatter, utils)
    assets/               # SCSS theme, CSS, images
```

## Key differences vs React

| Area | React | Solid |
| --- | --- | --- |
| Router | React Router (`createBrowserRouter`) | `@solidjs/router` (`Router`, `Route`, `useNavigate`) |
| State | Zustand | Solid signals (`createSignal`) |
| Imports | `react` / `react-dom` | `solid-js` / `solid-js/web` |
| Render | `createRoot(...).render(...)` | `render(<App />, document.getElementById("app")!)` |
| Gum form binding | `form.data.x` + `form.set("x", value)` | Same pattern |
| Realtime usage | `useEffect` cleanup | `onMount` / `onCleanup` (from `solid-js`) |
| Toast/Dialog usage | `dialog` API + `Toast` ref component | Same pattern (Solid ref callback) |

## Quick reference

| Page | What it covers |
| --- | --- |
| [Entry Point](/guide/resources/solid/entry-point) | `main.tsx`, `App.tsx`, bootstrap order |
| [Vite Config](/guide/resources/solid/vite-config) | Dev server proxy, aliases, build output, SCSS/env flags |
| [Router](/guide/resources/solid/router) | @solidjs/router setup, guards, route progress |
| [Pages](/guide/resources/solid/pages) | Page patterns, auth/dashboard examples, DataTable + Gum + Pulse |
| [Layouts](/guide/resources/solid/layouts) | Dashboard layout and auth layout |
| [Plugins](/guide/resources/solid/gum) | Gum, Pulse, Dialog, Axios (Solid usage) |
| [Stores](/guide/resources/solid/stores) | Signal-based stores |
| [Hooks](/guide/resources/solid/composables) | Hook-style composables |
| [Components](/guide/resources/solid/components) | Reusable UI components and props |
| [Helpers](/guide/resources/solid/helpers) | Asset URLs and utility helpers |

## Shared rules

- Import app HTTP clients from `@/plugins/axios` (`axios` for app API, `http` for external APIs).
- Do not import from `"axios"` package directly.
- Keep pages thin; put API/business logic in stores/actions.
- Reuse existing components from `@/components/**`.

