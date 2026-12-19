# Layouts (React)

React view layouts live in `src/resources/src/layouts/`.

## Dashboard Layout

`layouts/Layout/index.tsx` composes the authenticated app shell:

- `Header`
- `Sidebar`
- page content (`<Outlet />` in router setup)
- `Footer`

Used for protected routes (dashboard pages).

## Auth Layout

`layouts/AuthLayout.tsx` provides the minimal centered layout for guest pages (login/register/forgot/reset/verify).

## Structure

```text
layouts/
├── AuthLayout.tsx
└── Layout/
    ├── index.tsx
    ├── Header.tsx
    ├── Sidebar.tsx
    └── Footer.tsx
```

Keep layout components focused on shell/UI. Route guards and data bootstrapping belong in router guards/stores.