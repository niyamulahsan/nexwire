# Entry Point

## `main.tsx`

`src/resources/src/main.tsx` bootstraps the Solid UI:

```tsx
import "@/plugins/axios";
import "bootstrap";
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap-icons/font/bootstrap-icons.min.css";
import "./assets/scss/custom.scss";

import { render } from "solid";
import App from "./App";

render(<App />, document.getElementById("app")!);
```

## `App.tsx`

The root component mounts the router:

```tsx
import { AppRouter } from "./router";

export default function App() {
  return <AppRouter />;
}
```

## `index.html`

`src/resources/index.html` is the HTML shell (same role as Vue/React). The Solid app mounts into `#app` and overlays/modals use portal targets (e.g. `#modal-show`, toast target) when present.

## Bootstrap order

| Import / setup | Purpose |
| --- | --- |
| `@/plugins/axios` (side-effect) | Configures app axios defaults + 401 interceptor; exports `{ axios, http }` |
| Bootstrap CSS/JS + icons | UI framework styles and JS behavior (dropdown/modal/collapse) |
| `custom.scss` | Project theme/layout/component styles |
| `render(<App />, #app)` | Mounts the Solid app |
| `AppRouter` | @solidjs/router routing (`LocationProvider` + `Router`) |

## Vue/React vs Solid (entry)

| Topic | Vue | Solid | Solid |
| --- | --- | --- | --- |
| Entry file | `main.ts` | `main.tsx` | `main.tsx` |
| Root mount | `createApp(App).mount('#app')` | `createRoot(...).render(...)` | `render(<App />, document.getElementById('app')!)` |
| Root component | `App.vue` with `<router-view />` | `App.tsx` with `<RouterProvider />` | `App.tsx` with `<AppRouter />` |
| Router | Vue Router | React Router | @solidjs/router |
| Head | `@unhead/vue/client` | `@unhead/react/client` | (project-specific; not included by default in base template) |

## Notes

- Use `import { axios, http } from "@/plugins/axios"` in app code (do not import `"axios"` package directly).
- Gum/Pulse/Dialog are used as modules/hooks/components in Solid (not Vue global plugin registration).
