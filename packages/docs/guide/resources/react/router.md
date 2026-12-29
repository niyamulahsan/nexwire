# Router

Routes are defined in `src/resources/src/router/index.tsx` using React Router (`createBrowserRouter`).

```tsx
import { useEffect, useState } from "react";
import { createBrowserRouter, Navigate, Outlet } from "react-router-dom";
import AuthLayout from "@/layouts/AuthLayout";
import DashboardLayout from "@/layouts/Layout";
import Dashboard from "@/pages/dashboard/index";
import NotFound from "@/pages/NotFound";
import { setupRouteProgress } from "@/plugins/routeProgress";
import { useAuthStore } from "@/stores/auth";

function RequireAuth() {
  const bootstrap = useAuthStore((s) => s.bootstrap);
  const initialized = useAuthStore((s) => s.initialized);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    (async () => { await bootstrap(); setReady(true); })();
  }, [bootstrap]);
  if (!ready && !initialized) return null;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return <Outlet />;
}

export const router = createBrowserRouter([
  {
    element: <RequireAuth />,
    children: [{ element: <DashboardLayout />, children: [{ path: "/", element: <Dashboard /> }] }]
  },
  // ...guest routes...
  { path: "*", element: <NotFound /> }
]);

setupRouteProgress(router);
```

### Scroll behavior

The React template uses `createBrowserRouter` in `src/resources/src/router/index.tsx`. Scroll restoration/behavior is not custom-configured there (React Router defaults apply unless you add your own scroll handling).

## Route structure

- **Protected routes** (`/`) — wrapped by `RequireAuth` + `DashboardLayout`
- **Guest routes** (`/login`, `/register`, `/forget-password`, `/reset-password`, `/verify-email`) — wrapped by `GuestOnly` + `AuthLayout`
- **Fallback route** (`*`) — `NotFound`

## Route meta flags

Vue uses `meta.requiresAuth` / `meta.guestOnly`. React Router in this template does **not** use route meta flags for auth; it uses wrapper route elements (`RequireAuth`, `GuestOnly`) in the router config.

## Auth guard

React uses route wrapper components and Zustand auth state.

- `RequireAuth`: calls `bootstrap()`, waits for initialization, redirects unauthenticated users to `/login`.
- `GuestOnly`: calls `bootstrap()`, waits for initialization, redirects authenticated users to `/`.

## Adding a new page

1. Create the page under `src/resources/src/pages/<feature>/index.tsx`.
2. Add a route object in `router/index.tsx` (under the protected or guest branch).
3. Add a sidebar link in `layouts/Layout/Sidebar.tsx` if needed.

## Lazy loading

You can lazy-load pages with `React.lazy()` / dynamic imports when needed (the default template currently imports pages directly).

## Route progress bar

Route progress is initialized by `setupRouteProgress(router)` in `router/index.tsx` (`@/plugins/routeProgress`).
