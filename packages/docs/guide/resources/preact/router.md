# Router

Routes are defined in `src/resources/src/router/index.tsx` using `preact-iso`.

```tsx
import { LocationProvider, Route, Router, useLocation } from "preact-iso";
import AuthLayout from "@/layouts/AuthLayout";
import DashboardLayout from "@/layouts/Layout";
import Dashboard from "@/pages/dashboard/index";
import NotFound from "@/pages/NotFound";
import { RouteProgress } from "@/plugins/routeProgress";
import { authInitialized, bootstrapAuth, isAuthenticated } from "@/stores/auth";

function RequireAuth({ children }: { children: any }) {
  const { route } = useLocation();
  // bootstrap + redirect if not authenticated
  return <>{children}</>;
}

export function AppRouter() {
  return (
    <LocationProvider>
      <RouteProgress />
      <Router>
        <Route path="/" component={ProtectedDashboard} />
        {/* guest routes */}
        <Route default component={NotFound} />
      </Router>
    </LocationProvider>
  );
}
```

### Scroll behavior

The Preact template uses `preact-iso` routing. Scroll behavior is not custom-configured in `src/resources/src/router/index.tsx` (default browser/router behavior applies unless you add your own handling).

## Route structure

- **Protected route** (`/`) — wrapped by `RequireAuth` + `DashboardLayout`
- **Guest routes** (`/login`, `/register`, `/forget-password`, `/reset-password`, `/verify-email`) — wrapped by `GuestOnly` + `AuthLayout`
- **Default route** — `NotFound`

## Route meta flags

Vue uses `meta.requiresAuth` / `meta.guestOnly`. Preact Router in this template does **not** use route meta flags for auth; it uses wrapper components (`RequireAuth`, `GuestOnly`).

## Auth guard

Preact uses wrapper components and Preact signals auth state.

- `RequireAuth`: calls `bootstrapAuth()`, waits for initialization, redirects unauthenticated users to `/login`.
- `GuestOnly`: calls `bootstrapAuth()`, waits for initialization, redirects authenticated users to `/`.

## Adding a new page

1. Create the page under `src/resources/src/pages/<feature>/index.tsx`.
2. Add a `<Route ... />` in `AppRouter()`.
3. Wrap it with `RequireAuth` + `DashboardLayout` for authenticated pages.
4. Add a sidebar link in `layouts/Layout/Sidebar.tsx` if needed.

## Lazy loading

You can lazy-load pages with dynamic imports when needed (the default template currently imports pages directly).

## Route progress bar

`<RouteProgress />` is rendered inside `LocationProvider` in `router/index.tsx`.
