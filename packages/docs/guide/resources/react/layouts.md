# Layouts

Two layouts are provided and used as route wrapper elements in React Router.

## Dashboard Layout (`layouts/Layout/index.tsx`)

Renders the full application shell for authenticated pages:

```text
┌──────────────────────────────────────────┐
│ Header (toggle, title, theme, user)      │
├──────────┬───────────────────────────────┤
│ Sidebar  │ <Outlet /> (page content)     │
│          │                               │
├──────────┴───────────────────────────────┤
│ Footer                                   │
└──────────────────────────────────────────┘
```

### Components

| Component | File | Description |
| --- | --- | --- |
| `Sidebar` | `layouts/Layout/Sidebar.tsx` | Left navigation, active link state, collapsible menu sections |
| `Header` | `layouts/Layout/Header.tsx` | Sidebar toggle, page title target (`#pagebar`), theme toggle, user dropdown |
| `Footer` | `layouts/Layout/Footer.tsx` | Footer content |

## Auth Layout (`layouts/AuthLayout.tsx`)

Minimal centered layout for guest-only pages (login, register, forget/reset password, verify email).

```text
┌──────────────────────────────────────────┐
│                                          │
│      ┌──────────────────────────┐        │
│      │ Logo / <Outlet />        │        │
│      │ (auth page content)      │        │
│      └──────────────────────────┘        │
│                                          │
└──────────────────────────────────────────┘
```

## Structure

```text
layouts/
  AuthLayout.tsx
  Layout/
    index.tsx
    Header.tsx
    Sidebar.tsx
    Footer.tsx
```

## Vue vs React (layouts)

| Topic | Vue | React |
| --- | --- | --- |
| Route mounting | `<router-view />` in layout SFC | `<Outlet />` in route wrapper/layout composition |
| Header title slot | Teleported `Pagebar` target (`#pagebar`) | `Pagebar` portals into `#pagebar` |
| State/composables | Vue composables / stores | React hooks / Zustand stores |

::: tip
Keep layout components focused on shell/UI. Route guards and data bootstrapping belong in router guards/stores.
:::