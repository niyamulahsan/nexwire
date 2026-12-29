# Layouts

Two layouts are provided and used by the router.

## Dashboard Layout (`Layout/index.svelte`)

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

```svelte
<script lang="ts">
import type { Snippet } from "svelte";
import { navigate } from "@/router";
import { initTheme, sidebarCollapsed, themeMode, toggleSidebar, toggleTheme } from "@/stores/admin-ui.svelte";
import { logout } from "@/stores/auth.svelte";
import Footer from "./Footer.svelte";
import Header from "./Header.svelte";
import Sidebar from "./Sidebar.svelte";

let { children }: { children: Snippet } = $props();
initTheme();

async function onLogout() {
  await logout();
  navigate("/login", { replace: true } as any);
}
</script>

<div class={`wrapper ${sidebarCollapsed() ? "sidebar-collapsed" : ""}`} id="appWrapper">
  <Sidebar onToggleSidebar={toggleSidebar} />
  <div class="app-main">
    <Header
      themeMode={themeMode()}
      sidebarCollapsed={sidebarCollapsed()}
      {onLogout}
      onToggleSidebar={toggleSidebar}
      onToggleTheme={toggleTheme}
    />
    <main>{@render children()}</main>
    <Footer />
  </div>
</div>
```

### Components

| Component | File                    | Description                                                                          |
| --------- | ----------------------- | ------------------------------------------------------------------------------------ |
| `Sidebar` | `Layout/Sidebar.svelte` | Left navigation with links/active state/collapse behavior                            |
| `Header`  | `Layout/Header.svelte`  | Sidebar toggle, page title target (`#pagebar`), refresh, theme switch, user dropdown |
| `Footer`  | `Layout/Footer.svelte`  | Simple footer with copyright                                                         |

## Auth Layout (`AuthLayout.svelte`)

Minimal layout for guest-only pages. It initializes the theme and renders `children`.

```svelte
<script lang="ts">
import type { Snippet } from "svelte";
import { initTheme } from "@/stores/admin-ui.svelte";

let { children }: { children: Snippet } = $props();
initTheme();
</script>

{@render children()}
```

Used by: `login`, `register`, `forgetPassword`, `resetPassword`, `verifyEmail` routes.
