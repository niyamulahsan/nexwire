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

```tsx
import { useNavigate } from "@solidjs/router";
import type { ParentProps } from "solid-js";
import { initTheme, sidebarCollapsed, themeMode, toggleSidebar, toggleTheme } from "@/stores/admin-ui";
import { logout } from "@/stores/auth";

export default function DashboardLayout(props: ParentProps) {
  const navigate = useNavigate();
  initTheme();

  const onLogout = async () => {
    await logout();
    navigate("/login", { replace: true });
  };

  return (
    <div class={`wrapper ${sidebarCollapsed() ? "sidebar-collapsed" : ""}`} id="appWrapper">
      {/* Sidebar + Header + <main>{props.children}</main> + Footer */}
    </div>
  );
}
```

### Components

| Component | File                 | Description                                                                          |
| --------- | -------------------- | ------------------------------------------------------------------------------------ |
| `Sidebar` | `Layout/Sidebar.tsx` | Left navigation with links/active state/collapse behavior                            |
| `Header`  | `Layout/Header.tsx`  | Sidebar toggle, page title target (`#pagebar`), refresh, theme switch, user dropdown |
| `Footer`  | `Layout/Footer.tsx`  | Simple footer with copyright                                                         |

## Auth Layout (`AuthLayout.tsx`)

Minimal layout for guest-only pages. It initializes the theme and renders `props.children`.

Used by: `login`, `register`, `forgetPassword`, `resetPassword`, `verifyEmail` routes.
