# React UI (WIP)

Nexwire's React UI is an alternative frontend base (in progress) for `src/resources/`.

It follows the same backend contract as Vue, but uses a React stack:

- **React + Vite**
- **React Router** (`react-router-dom`) for routing
- **Zustand** for stores/state
- **Bootstrap 5** + SCSS (shared style approach)
- **`@/plugins/axios`** for HTTP (`{ axios, http }`)

::: warning Work in progress
The React view is being built/tested in `template/views/react` and is not yet the default engine template. APIs/components may change while it is being finalized.
:::

## Directory Shape (React view)

```text
src/resources/src/
├── assets/
├── components/
├── helpers/
├── layouts/
├── pages/
├── plugins/
├── router/
├── stores/
├── App.tsx
└── main.tsx
```

## Key Differences vs Vue

| Area | Vue | React |
| --- | --- | --- |
| Router | Vue Router | React Router |
| State | Pinia | Zustand |
| Pages | `.vue` SFC pages | `.tsx` pages/components |
| Gum form updates | reactive `form.data.x = ...` | `form.set("x", value)` / `form.setData(...)` |
| Toast | plugin/composable pattern | `Toast` component (ref API) in current view |

## Sections

| Topic | Purpose |
| --- | --- |
| [Entry Point](/guide/resources/react/entry-point) | `main.tsx`, `App.tsx`, bootstrap/plugins |
| [Vite Config](/guide/resources/react/vite-config) | Vite aliases/proxy/build/env flags |
| [Router](/guide/resources/react/router) | React Router setup and guards |
| [Pages](/guide/resources/react/pages) | Page patterns (DataTable/gum/forms) |
| [Layouts](/guide/resources/react/layouts) | Dashboard/auth layouts |
| [Plugins](/guide/resources/react/gum) | Gum, Pulse, Dialog, Axios |
| [Stores](/guide/resources/react/stores) | Zustand stores |
| [Hooks](/guide/resources/react/composables) | Reusable hook patterns (composables equivalent) |
| [Components](/guide/resources/react/components) | Reusable UI components |
| [Helpers](/guide/resources/react/helpers) | Pure utility helpers |
| [Validation](/guide/resources/react/validation) | Validation/error display |
| [Assets](/guide/resources/react/assets) | SCSS/assets/theme |

## Shared Rules

- Import app HTTP clients from `@/plugins/axios` (`axios` for app API, `http` for external APIs).
- Do not import from `"axios"` package directly.
- Keep pages thin; put API/business logic in stores/actions.
- Reuse existing components from `@/components/**`.
