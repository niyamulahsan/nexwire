# Router

The Solid frontend uses `@solidjs/router` (v2) with `createRouter`.

## Setup

```tsx
// src/router/index.tsx
import { Show, createEffect } from "solid-js";
import { createRouter, useNavigate } from "@solidjs/router";

const Protected = (props: any) => (
  <RequireAuth>
    <DashboardLayout>{props.children}</DashboardLayout>
  </RequireAuth>
);

const Guest = (props: any) => (
  <GuestOnly>
    <AuthLayout>{props.children}</AuthLayout>
  </GuestOnly>
);

export const Router = createRouter({
  routes: [
    { path: "/", component: Protected, children: [{ path: "/", component: Dashboard }] },
    {
      component: Guest,
      children: [
        { path: "/login", component: Login },
        { path: "/register", component: Register },
        { path: "/forget-password", component: ForgetPassword },
        { path: "/reset-password", component: ResetPassword },
        { path: "/verify-email", component: VerifyEmail },
      ],
    },
    { path: "*404", component: () => <Guest><Login /></Guest> },
  ],
});

export function AppRouter() {
  return <Router>{(props) => <><RouteProgress />{props.children}</>}</Router>;
}
```

## Notes (Solid 2)

- This template uses **Solid 2** (`solid-js ^2`) + `@solidjs/router ^2` + `@solidjs/web ^2`.
- Uses native Solid 2 APIs: `createEffect(compute, effect)`, signals, `omit` (replaces Solid 1 `splitProps`), router v2 `createRouter`.
- Use plain `<a href="/path">` for links and `useNavigate()` for programmatic navigation.
