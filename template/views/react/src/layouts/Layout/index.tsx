import { useEffect } from "react";
import { Outlet, useNavigate } from "react-router-dom";
import { useAdminUiStore } from "@/stores/admin-ui";
import { useAuthStore } from "@/stores/auth";
import Footer from "./Footer";
import Header from "./Header";
import Sidebar from "./Sidebar";

export default function DashboardLayout() {
  const ui = useAdminUiStore();
  const logout = useAuthStore((s) => s.logout);
  const navigate = useNavigate();

  useEffect(() => {
    ui.initTheme();
  }, []);

  const onLogout = async () => {
    await logout();
    navigate("/login");
  };

  return (
    <div className={`wrapper ${ui.sidebarCollapsed ? "sidebar-collapsed" : ""}`} id="appWrapper">
      <Sidebar onToggleSidebar={ui.toggleSidebar} />
      <div className="app-main">
        <Header
          themeMode={ui.themeMode}
          sidebarCollapsed={ui.sidebarCollapsed}
          onLogout={onLogout}
          onToggleSidebar={ui.toggleSidebar}
          onToggleTheme={ui.toggleTheme}
        />
        <main>
          <Outlet />
        </main>
        <Footer />
      </div>
    </div>
  );
}
