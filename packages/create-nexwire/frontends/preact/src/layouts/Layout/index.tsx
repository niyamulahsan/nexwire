import type { ComponentChildren } from "preact";
import { useEffect } from "preact/hooks";
import { useLocation } from "preact-iso";
import { initTheme, sidebarCollapsed, themeMode, toggleSidebar, toggleTheme } from "@/stores/admin-ui";
import { logout } from "@/stores/auth";
import Footer from "./Footer";
import Header from "./Header";
import Sidebar from "./Sidebar";

export default function DashboardLayout({ children }: { children?: ComponentChildren }) {
  const { route } = useLocation();

  useEffect(() => {
    initTheme();
  }, []);

  const onLogout = async () => {
    await logout();
    route("/login", true);
  };

  return (
    <div className={`wrapper ${sidebarCollapsed.value ? "sidebar-collapsed" : ""}`} id="appWrapper">
      <Sidebar onToggleSidebar={toggleSidebar} />
      <div className="app-main">
        <Header
          themeMode={themeMode.value}
          sidebarCollapsed={sidebarCollapsed.value}
          onLogout={onLogout}
          onToggleSidebar={toggleSidebar}
          onToggleTheme={toggleTheme}
        />
        <main>{children}</main>
        <Footer />
      </div>
    </div>
  );
}
