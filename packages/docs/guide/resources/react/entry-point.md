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

### Registration order

| Import / setup                      | Source                 | Purpose                                                                    |
| ----------------------------------- | ---------------------- | -------------------------------------------------------------------------- |
| `axios` plugin (side-effect import) | `@/plugins/axios`      | Configures app `axios` defaults/401 interceptor; exports `{ axios, http }` |
| Bootstrap JS (side-effect import)   | `bootstrap`            | Bootstrap behavior (collapse, modal, dropdown, toast)                      |
| `createHead()` + `UnheadProvider`   | `@unhead/react/client` | Head/title/meta management                                                 |
| `RouterProvider` (in `App.tsx`)     | `react-router-dom`     | React Router app routing                                                   |

### CSS imports (in order)

1. `bootstrap/dist/css/bootstrap.min.css` — Bootstrap grid, utilities, components
2. `bootstrap-icons/font/bootstrap-icons.min.css` — Icon font
3. `@/assets/scss/custom.scss` — Project-specific overrides, theme variables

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

`src/resources/index.html` is the HTML shell:

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <link rel="icon" type="image/x-icon" href="./src/assets/images/favicon/favicon.ico">
  </head>
  <body>
    <div id="modal-show"></div>
    <div id="toast-show"></div>
    <div id="app"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

The `#modal-show` and `#toast-show` elements are portal targets used by the `Modal` and `Toast` components.
