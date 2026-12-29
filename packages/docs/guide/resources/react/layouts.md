# Layouts

Two layouts are provided, each registered as a parent route in the router.

## Dashboard Layout (`Layout/index.tsx`)

Renders the full application shell for authenticated pages:

```text
┌────────────────────────────────────────────┐
│ Header (toggle, title, theme, user)        │
├──────────┬─────────────────────────────────┤
│ Sidebar  │ <Outlet /> (page content)       │
│          │                                 │
├──────────┴─────────────────────────────────┤
│ Footer                                     │
└────────────────────────────────────────────┘
```

### Components

| Component | File                 | Description                                                                                 |
| --------- | -------------------- | ------------------------------------------------------------------------------------------- |
| `Sidebar` | `Layout/Sidebar.tsx` | Left navigation with links, active state, collapse/accordion behavior                       |
| `Header`  | `Layout/Header.tsx`  | Sidebar toggle, page title target (`#pagebar`), refresh button, theme switch, user dropdown |
| `Footer`  | `Layout/Footer.tsx`  | Simple footer with copyright                                                                |

## Auth Layout (`AuthLayout.tsx`)

Minimal layout for guest-only pages. It initializes the theme and renders the current auth page via `<Outlet />`.

Used by: `login`, `register`, `forgetPassword`, `resetPassword`, `verifyEmail` routes.
