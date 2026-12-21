# Entry Point

## `main.tsx`

`src/resources/src/main.tsx` bootstraps the React UI:

```tsx
import "@/plugins/axios";
import "bootstrap";
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap-icons/font/bootstrap-icons.min.css";
import "./assets/scss/custom.scss";

import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { createHead, UnheadProvider } from "@unhead/react/client";
import App from "./App";

const head = createHead();

createRoot(document.getElementById("app")!).render(
  <StrictMode>
    <UnheadProvider head={head}>
      <App />
    </UnheadProvider>
  </StrictMode>,
);
```

## `App.tsx`

The root component mounts the router:

```tsx
import { RouterProvider } from "react-router-dom";
import { router } from "./router";

export default function App() {
  return <RouterProvider router={router} />;
}
```

## `index.html`

`src/resources/index.html` is the HTML shell (same role as Vue). The React app mounts into `#app` and overlays/modals use portal targets (e.g. `#modal-show`, toast target) when present.

## Bootstrap order

| Import / setup | Purpose |
| --- | --- |
| `@/plugins/axios` (side-effect) | Configures app axios defaults + 401 interceptor; exports `{ axios, http }` |
| Bootstrap CSS/JS + icons | UI framework styles and JS behavior (dropdown/modal/collapse) |
| `custom.scss` | Project theme/layout/component styles |
| `createHead()` + `UnheadProvider` | Head/title/meta management (`@unhead/react`) |
| `RouterProvider` | React Router app routing |

## Vue vs React (entry)

| Topic | Vue | React |
| --- | --- | --- |
| Entry file | `main.ts` | `main.tsx` |
| Root mount | `createApp(App).mount('#app')` | `createRoot(...).render(...)` |
| Root component | `App.vue` with `<router-view />` | `App.tsx` with `<RouterProvider router={router} />` |
| Plugin registration | `app.use(pinia/router/head/Dialog/Gum/Pulse)` | No Vue plugin install; modules/hooks are imported directly |
| Head | `@unhead/vue/client` | `@unhead/react/client` + `UnheadProvider` |

## Notes

- Use `import { axios, http } from "@/plugins/axios"` in app code (do not import `"axios"` package directly).
- Gum/Pulse/Dialog are used as modules/hooks/components in React (not Vue global plugin registration).