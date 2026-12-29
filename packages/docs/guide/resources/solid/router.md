# Router

Routes are defined in `src/resources/src/router/index.tsx` using `@solidjs/router`.

```tsx
import { createRouter, useNavigate } from "@solidjs/router";
import { createEffect, Show } from "solid-js";
import DashboardLayout from "@/layouts/Layout";
import Dashboard from "@/pages/dashboard/index";
import NotFound from "@/pages/NotFound";
import { RouteProgress } from "@/plugins/routeProgress";
import { authInitialized, bootstrapAuth, isAuthenticated } from "@/stores/auth";

export const Router = createRouter({
  routes: [
    { path: "/", component: Protected, children: [{ path: "/", component: Dashboard }] },
    { component: Guest, children: [/* /login, /register, ... */] },
    { path: "*404", component: NotFound }
  ]
});

export function AppRouter() {
  return <Router>{(props: any) => <><RouteProgress />{props.children}</>}</Router>;
}
```

### Scroll behavior

The Solid template uses `@solidjs/router` `createRouter`. Scroll behavior is not custom-configured in `src/resources/src/router/index.tsx` (default behavior applies unless you add your own handling).

## Route structure

- **Protected route** (`/`) — wrapped by `RequireAuth` + `DashboardLayout`
- **Guest routes** (`/login`, `/register`, `/forget-password`, `/reset-password`, `/verify-email`) — wrapped by `GuestOnly` + `AuthLayout`
- **Fallback route** (`*404`) — `NotFound`

## Route meta flags

Vue uses `meta.requiresAuth` / `meta.guestOnly`. Solid router in this template does **not** use route meta flags for auth; it uses wrapper components (`RequireAuth`, `GuestOnly`).

## Auth guard

Solid uses wrapper components (`RequireAuth` / `GuestOnly`) with Solid 2 `createEffect(compute, effect)` for redirects.

- `RequireAuth`: bootstraps auth, redirects unauthenticated users to `/login`.
- `GuestOnly`: bootstraps auth, redirects authenticated users to `/`.

Both guards render children only when auth state is ready and matches the guard condition (`<Show when={...}>`).

## Adding a new page

1. Create the page under `src/resources/src/pages/<feature>/index.tsx`.
2. Add a route object in `createRouter({ routes: [...] })`.
3. Put it under the `Protected` route for authenticated pages.
4. Add a sidebar/nav link if needed.

## Lazy loading

You can lazy-load pages with Solid lazy patterns when needed (the default template currently imports pages directly).

## Route progress bar

`<RouteProgress />` is rendered by `AppRouter()` and shows a top progress bar during route navigation.
