# Layouts

Two layouts are provided and used as route wrapper elements.

## Dashboard Layout (`Layout/index.tsx`)

Renders the full application shell for authenticated pages:

```text
┌────────────────────────────────────────────┐
│ Header (toggle, title, theme, user)        │
├──────────┬─────────────────────────────────┤
│ Sidebar  │ main (page content)             │
│          │                                 │
├──────────┴─────────────────────────────────┤
│ Footer                                     │
└────────────────────────────────────────────┘
```

### Components

| Component | File                 | Description                                                                          |
| --------- | -------------------- | ------------------------------------------------------------------------------------ |
| `Sidebar` | `Layout/Sidebar.tsx` | Left navigation with links/active state/collapse behavior                            |
| `Header`  | `Layout/Header.tsx`  | Sidebar toggle, page title target (`#pagebar`), refresh, theme switch, user dropdown |
| `Footer`  | `Layout/Footer.tsx`  | Simple footer with copyright                                                         |

## Auth Layout (`AuthLayout.tsx`)

Minimal layout for guest-only pages. It initializes the theme and renders `children`.

Used by: `login`, `register`, `forgetPassword`, `resetPassword`, `verifyEmail` routes.
