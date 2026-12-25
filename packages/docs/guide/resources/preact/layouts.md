# Layouts

Two layouts are provided and used by route components in the Preact router.

## Dashboard Layout (`layouts/Layout/index.tsx`)

Renders the full application shell for authenticated pages:

```text
+----------------------------------------------------+
| Header (toggle, title, theme, user)               |
+------------------+---------------------------------+
| Sidebar          | children (page content)         |
|                  |                                 |
+------------------+---------------------------------+
| Footer                                             |
+----------------------------------------------------+
```

`DashboardLayout` receives `children` and renders the page content inside `<main>{children}</main>`.

### Components

| Component | File | Description |
| --- | --- | --- |
| `Sidebar` | `layouts/Layout/Sidebar.tsx` | Left navigation, active link state, collapsible menu sections |
| `Header` | `layouts/Layout/Header.tsx` | Sidebar toggle, page title target (`#pagebar`), theme toggle, user dropdown |
| `Footer` | `layouts/Layout/Footer.tsx` | Footer content |

## Auth Layout (`layouts/AuthLayout.tsx`)

Minimal layout for guest-only pages (login, register, forget/reset password, verify email).

```text
+----------------------------------------------------+
|                                                    |
|              +--------------------------+          |
|              | children (auth page)     |          |
|              +--------------------------+          |
|                                                    |
+----------------------------------------------------+
```

`AuthLayout` receives `children` and renders them directly (wrapped in a fragment).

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

## Vue vs Preact (layouts)

| Topic | Vue | Preact |
| --- | --- | --- |
| Route mounting | `<router-view />` in layout SFC | `children` rendered by layout component (`<DashboardLayout><Page /></DashboardLayout>`) |
| Header title slot | Teleported `Pagebar` target (`#pagebar`) | `Pagebar` portals into `#pagebar` |
| State/composables | Vue composables / stores | Preact hooks / Preact Signals stores |

::: tip
Keep layout components focused on shell/UI. Route guards and data bootstrapping belong in router guards/stores.
:::
