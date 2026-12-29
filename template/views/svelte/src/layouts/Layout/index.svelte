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
