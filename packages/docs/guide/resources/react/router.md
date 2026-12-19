# Router (React)

The React view uses **React Router** (`react-router-dom`) in `src/resources/src/router/index.tsx`.

## Current structure

```tsx
import { createBrowserRouter, Navigate, Outlet } from "react-router-dom";
import AuthLayout from "@/layouts/AuthLayout";
import DashboardLayout from "@/layouts/Layout";
import Dashboard from "@/pages/dashboard";
// ...auth pages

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
          // ...
        ],
      },
    ],
  },
]);
```

## Auth guards (current pattern)

- `RequireAuth`: calls `useAuthStore().bootstrap()`, waits for init, redirects to `/login` if not authenticated.
- `GuestOnly`: bootstraps and redirects authenticated users to `/`.

## Adding a page

1. Create the page under `src/pages/<feature>/index.tsx`.
2. Register route in `src/router/index.tsx`.
3. Add sidebar/nav link in layout if needed.

Example:

```tsx
import UsersPage from "@/pages/users";

{ path: "/users", element: <UsersPage /> }
```

::: tip
Keep route guards/layout wrappers consistent with existing patterns (`RequireAuth`, `GuestOnly`, `DashboardLayout`, `AuthLayout`).
:::