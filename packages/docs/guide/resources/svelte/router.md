# Router

Routes are defined in `src/resources/src/router/index.ts` using `sv-router`.

```ts
import { createRouter } from "sv-router";
import AuthLayout from "@/layouts/AuthLayout.svelte";
import DashboardLayout from "@/layouts/Layout/index.svelte";
import Login from "@/pages/auth/login.svelte";
import Dashboard from "@/pages/dashboard/index.svelte";
import NotFound from "@/pages/NotFound.svelte";
import { doneRouteProgress, startRouteProgress } from "@/plugins/routeProgress";
import { bootstrapAuth, isAuthenticated } from "@/stores/auth.svelte";

async function requireAuth() {
  startRouteProgress();
  await bootstrapAuth();
  if (!isAuthenticated()) throw navigate("/login", { replace: true });
}

async function guestOnly() {
  startRouteProgress();
  await bootstrapAuth();
  if (isAuthenticated()) throw navigate("/", { replace: true });
}

function done() {
  doneRouteProgress();
}

export const { p, navigate, isActive, route } = createRouter({
  "/": {
    "/": Dashboard,
    layout: DashboardLayout,
    hooks: { beforeLoad: requireAuth, afterLoad: done, onError: done }
  },
  "/login": {
    "/": Login,
    layout: AuthLayout,
    hooks: { beforeLoad: guestOnly, afterLoad: done, onError: done }
  },
  // ... other guest routes
  "*notfound": NotFound
});
```

## Route structure

- **Protected route** (`/`) — uses `DashboardLayout` and `requireAuth` hook
- **Guest routes** (`/login`, `/register`, `/forget-password`, `/reset-password`, `/verify-email`) — use `AuthLayout` and `guestOnly` hook
- **Fallback route** (`*notfound`) — `NotFound`

## Auth guard

Svelte uses `sv-router` route hooks (`beforeLoad`) for guards.

- `requireAuth()`: starts route progress, bootstraps auth, redirects unauthenticated users to `/login`.
- `guestOnly()`: starts route progress, bootstraps auth, redirects authenticated users to `/`.

`afterLoad` / `onError` call `doneRouteProgress()`.

## Navigation helpers

`createRouter(...)` exports:

| Export                     | Purpose                 |
| -------------------------- | ----------------------- |
| `navigate(path, options?)` | Programmatic navigation |
| `isActive(path)`           | Active-path check       |
| `route`                    | Current route state     |
| `p`                        | Route path helper       |

## Adding a new page

1. Create the page under `src/resources/src/pages/<feature>/index.svelte`.
2. Add a route entry in `createRouter(...)`.
3. Use `DashboardLayout` + `requireAuth` for authenticated pages.
4. Add a sidebar/nav link if needed.
