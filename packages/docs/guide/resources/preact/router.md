# Router

The Preact frontend uses **preact-iso** in `src/resources/src/router/index.tsx`.

```tsx
import type { ComponentChildren } from "preact";
import { useEffect, useState } from "preact/hooks";
import { LocationProvider, Route, Router, useLocation } from "preact-iso";
import AuthLayout from "@/layouts/AuthLayout";
import DashboardLayout from "@/layouts/Layout";
import ForgetPassword from "@/pages/auth/forgetPassword";
import Login from "@/pages/auth/login";
import Register from "@/pages/auth/register";
import ResetPassword from "@/pages/auth/resetPassword";
import VerifyEmail from "@/pages/auth/verifyEmail";
import Dashboard from "@/pages/dashboard/index";
import { RouteProgress } from "@/plugins/routeProgress";
import { authInitialized, bootstrapAuth, isAuthenticated } from "@/stores/auth";

function RequireAuth({ children }: { children: ComponentChildren }) {
  const { route } = useLocation();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    (async () => {
      await bootstrapAuth();
      setReady(true);
    })();
  }, []);

  if (!ready && !authInitialized.value) return null;
  if (!isAuthenticated.value) {
    route("/login", true);
    return null;
  }
  return <>{children}</>;
}

function GuestOnly({ children }: { children: ComponentChildren }) {
  const { route } = useLocation();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    (async () => {
      await bootstrapAuth();
      setReady(true);
    })();
  }, []);

  if (!ready && !authInitialized.value) return null;
  if (isAuthenticated.value) {
    route("/", true);
    return null;
  }
  return <>{children}</>;
}

function ProtectedDashboard() {
  return (
    <RequireAuth>
      <DashboardLayout>
        <Dashboard />
      </DashboardLayout>
    </RequireAuth>
  );
}

export function AppRouter() {
  return (
    <LocationProvider>
      <RouteProgress />
      <Router>
        <Route path="/" component={ProtectedDashboard} />
        <Route path="/login" component={() => <GuestPage page="login" />} />
        <Route path="/register" component={() => <GuestPage page="register" />} />
        <Route path="/forget-password" component={() => <GuestPage page="forget-password" />} />
        <Route path="/reset-password" component={() => <GuestPage page="reset-password" />} />
        <Route path="/verify-email" component={() => <GuestPage page="verify-email" />} />
        <Route default component={() => <GuestPage page="login" />} />
      </Router>
    </LocationProvider>
  );
}
```

## Route structure

Preact uses `LocationProvider` + `Router` + `Route`:

- **Protected routes** render a page wrapped by `RequireAuth` and `DashboardLayout`
- **Guest routes** render auth pages wrapped by `GuestOnly` and `AuthLayout`
- **Default route** (`<Route default ... />`) handles unknown paths (currently falls back to login guest page)

## Auth guards

Preact uses wrapper components (same intent as React):

- `RequireAuth`: calls `bootstrapAuth()`, waits for initialization, then redirects to `/login` when unauthenticated.
- `GuestOnly`: bootstraps and redirects authenticated users to `/`.

Both guards use `route(path, true)` for replace-style navigation.

## Adding a new page

1. Create the page under `src/resources/src/pages/<feature>/index.tsx`.
2. Import it in `src/resources/src/router/index.tsx`.
3. Add a protected route (wrap with `RequireAuth` + `DashboardLayout`) or a guest route as appropriate.
4. Add a sidebar/nav link if needed.

```tsx
function ProtectedUsers() {
  return (
    <RequireAuth>
      <DashboardLayout>
        <UsersPage />
      </DashboardLayout>
    </RequireAuth>
  );
}

// inside <Router>
<Route path="/users" component={ProtectedUsers} />
```

## Route progress bar

`<RouteProgress />` is rendered inside `LocationProvider` in `router/index.tsx`. It shows a thin top progress bar during route navigation (same visual intent as Vue/React).

## Vue vs Preact vs Preact (router)

| Topic | Vue (`vue-router`) | React (`react-router-dom`) | Preact (`preact-iso`) |
|---|---|---|---|
| Router API | `createRouter({ history: createWebHistory(), routes })` | `createBrowserRouter([...])` | `<LocationProvider><Router>...</Router></LocationProvider>` |
| Route config style | `routes` array with `component`, `meta`, nested `children` | Route objects with `element`, nested `children` | `<Route path="..." component={...} />` entries |
| Auth guard | `router.beforeEach` checks `meta` | Wrapper components + `<Navigate />` | Wrapper components + `useLocation().route(path, true)` |
| Layouts | Layout route component | Wrapper `element` with `<Outlet />` | Layout wrapped directly inside protected route component |
| Current location | `useRoute()` | `useLocation()` (react-router) | `useLocation()` from `preact-iso` (`path`, `url`, `query`, `route`) |
| Progress bar | `setupRouteProgress(router)` | `setupRouteProgress(router)` | `<RouteProgress />` component |

::: tip
When porting Vue/React pages/routes to Preact, keep the same URL paths and auth intent. The router API differs (`preact-iso`), but route access rules should match.
:::

## Notes

- Use `path` (pathname) for active-link matching, not `url` (which includes the query string).
- This project currently uses direct component imports in the router (no route-level lazy loading setup).
