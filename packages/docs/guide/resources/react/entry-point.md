# Entry Point (React)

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
  </StrictMode>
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

## Bootstrap order

| Import / Setup                    | Purpose                                                                    |
| --------------------------------- | -------------------------------------------------------------------------- |
| `@/plugins/axios` (side-effect)   | Configures app axios defaults + 401 interceptor; exports `{ axios, http }` |
| Bootstrap + icons + SCSS          | UI styles/scripts                                                          |
| `createHead()` + `UnheadProvider` | Head/title/meta management (`useHead`)                                     |
| `RouterProvider`                  | React Router app routing                                                   |

## Head (`useHead`)

Use `useHead()` in pages/components:

```tsx
import { useHead } from "@unhead/react";

export default function UsersPage() {
  useHead({ title: "Users" });
  return <div />;
}
```

## Notes

- Use `import { axios, http } from "@/plugins/axios"` in app code (do not import `"axios"` package directly).
- Zustand and app plugins (gum/dialog/pulse) are module/hook based in React view (no Vue-style `app.use(...)` registration).