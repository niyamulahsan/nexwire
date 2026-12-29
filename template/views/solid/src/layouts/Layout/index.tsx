import { useNavigate } from "@solidjs/router";
import type { ParentProps } from "solid-js";
import { initTheme, sidebarCollapsed, themeMode, toggleSidebar, toggleTheme } from "@/stores/admin-ui";
import { logout } from "@/stores/auth";
import Footer from "./Footer";
import Header from "./Header";
import Sidebar from "./Sidebar";

export default function DashboardLayout(props: ParentProps) {
  const navigate = useNavigate();

  initTheme();

  const onLogout = async () => {
    await logout();
    navigate("/login", { replace: true });
  };

  return (
    <div class={`wrapper ${sidebarCollapsed() ? "sidebar-collapsed" : ""}`} id="appWrapper">
      <Sidebar onToggleSidebar={toggleSidebar} />
      <div class="app-main">
        <Header
          themeMode={themeMode()}
          sidebarCollapsed={sidebarCollapsed()}
          onLogout={onLogout}
          onToggleSidebar={toggleSidebar}
          onToggleTheme={toggleTheme}
        />
        <main>{props.children}</main>
        <Footer />
      </div>
    </div>
  );
}
