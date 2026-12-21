import { useEffect } from "react";
import { Outlet } from "react-router-dom";
import { useAdminUiStore } from "@/stores/admin-ui";

export default function AuthLayout() {
  const initTheme = useAdminUiStore((s) => s.initTheme);
  useEffect(() => {
    initTheme();
  }, [initTheme]);
  return <Outlet />;
}
