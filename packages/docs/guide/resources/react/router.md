# Router

The React frontend uses **React Router v7** (`react-router-dom`) with `createBrowserRouter` in `src/resources/src/router/index.tsx`.

```tsx
import { createBrowserRouter, Navigate, Outlet } from "react-router-dom";
import { useEffect, useState } from "react";
import AuthLayout from "@/layouts/AuthLayout";
import DashboardLayout from "@/layouts/Layout";
import Dashboard from "@/pages/dashboard";
import Login from "@/pages/auth/login";
import Register from "@/pages/auth/register";
import ForgetPassword from "@/pages/auth/forgetPassword";
import ResetPassword from "@/pages/auth/resetPassword";
import VerifyEmail from "@/pages/auth/verifyEmail";
import { setupRouteProgress } from "@/plugins/routeProgress";
import { useAuthStore } from "@/stores/auth";

function RequireAuth() {
  const bootstrap = useAuthStore((s) => s.bootstrap);
  const initialized = useAuthStore((s) => s.initialized);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const [ready, setReady] = useState(false);

  useEffect(() => { (async () => { await bootstrap(); setReady(true); })(); }, [bootstrap]);
  if (!ready && !initialized) return null;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return <Outlet />;
}

function GuestOnly() {
  const bootstrap = useAuthStore((s) => s.bootstrap);
  const initialized = useAuthStore((s) => s.initialized);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const [ready, setReady] = useState(false);

  useEffect(() => { (async () => { await bootstrap(); setReady(true); })(); }, [bootstrap]);
  if (!ready && !initialized) return null;
  if (isAuthenticated) return <Navigate to="/" replace />;
  return <Outlet />;
}

export const router = createBrowserRouter([
  {
    element: <RequireAuth />,
    children: [
      {
        element: <DashboardLayout />,
        children: [
          { path: "/", element: <Dashboard /> },
        ],
      },
    ],
  },
  {
    element: <GuestOnly />,
    children: [
      {
        element: <AuthLayout />,
        children: [
          { path: "/login", element: <Login /> },
          { path: "/register", element: <Register /> },
          { path: "/forget-password", element: <ForgetPassword /> },
          { path: "/reset-password", element: <ResetPassword /> },
          { path: "/verify-email", element: <VerifyEmail /> },
        ],
      },
    ],
  },
]);

setupRouteProgress(router);
```

## Route structure

Two layout wrappers with nested child routes:

- **`RequireAuth` + `DashboardLayout`** (`/`) — wraps authenticated app pages (Sidebar + Header + Footer)
- **`GuestOnly` + `AuthLayout`** — wraps guest-only auth pages (centered auth layout)

## Auth guards

React uses wrapper route components (instead of Vue Router `beforeEach` meta guards):

- `RequireAuth`: calls `auth.bootstrap()` to restore/verify session, then redirects to `/login` when unauthenticated.
- `GuestOnly`: bootstraps and redirects authenticated users to `/`.

Both guards wait for bootstrap/initialization before rendering or redirecting.

## Adding a new page

1. Create the page under `src/resources/src/pages/<feature>/index.tsx`.
2. Import it in `src/resources/src/router/index.tsx`.
3. Add the route under the `DashboardLayout` children (inside `RequireAuth`).
4. Add a sidebar/nav link if needed.

```tsx
import UsersPage from "@/pages/users";

// inside DashboardLayout children
{ path: "/users", element: <UsersPage /> }
```

## Route progress bar

`setupRouteProgress(router)` is wired in `router/index.tsx`. It shows a thin top progress bar during route navigation (same visual intent as Vue).

## Vue vs React (router)

| Topic | Vue (`vue-router`) | React (`react-router-dom`) |
|---|---|---|
| Router API | `createRouter({ history: createWebHistory(), routes })` | `createBrowserRouter([...])` |
| Route config style | `routes` array with `name`, `component: () => import(...)`, `meta`, nested `children` | Route objects with `element`, nested `children` (JSX components) |
| Auth guard | `router.beforeEach` checks `meta.requiresAuth` / `meta.guestOnly` | `RequireAuth` / `GuestOnly` wrapper components using store bootstrap + `<Navigate />` |
| Redirect query | Unauthenticated redirect preserves target: `/login?redirect=<fullPath>` | Current implementation redirects to `/login` (no redirect query) |
| Layouts | Layout components used as route `component` | Layout components used as wrapper `element` with `<Outlet />` |
| Lazy loading | Route components use dynamic `import()` (code-split by route) | Current router uses direct imports (can be changed to lazy routes if needed) |
| Scroll behavior | Custom `scrollBehavior` (top on path change, keep position on query-only changes) | No custom scroll behavior configured in router |
| Progress bar | `setupRouteProgress(router)` in router | `setupRouteProgress(router)` in router |

::: tip
When porting Vue pages/routes to React, keep the same URL paths and auth intent. The guard implementation differs (wrapper components vs `beforeEach`), but route access rules should match.
:::
