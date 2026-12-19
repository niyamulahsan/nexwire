import { createBrowserRouter, Navigate, Outlet } from "react-router-dom";
import { useEffect, useState } from "react";
import AuthLayout from "@/layouts/AuthLayout";
import DashboardLayout from "@/layouts/Layout";
import Dashboard from "@/pages/dashboard";
import Login from "@/pages/auth/login";
import Register from "@/pages/auth/register";
import ForgetPassword from "@/pages/auth/forgetPassword";
import ResetPassword from "@/pages/auth/resetPassword";
import VerifyEmail from "@/pages/auth/verifyEmail";
import PluginsTest from "@/pages/test/plugins";
import SourcesTest from "@/pages/test/sources";
import ServiceRunsTest from "@/pages/test/service-runs";
import { useAuthStore } from "@/stores/auth";

function RequireAuth() {
  const bootstrap = useAuthStore((s) => s.bootstrap);
  const initialized = useAuthStore((s) => s.initialized);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const [ready, setReady] = useState(false);

  useEffect(() => { (async () => { await bootstrap(); setReady(true); })(); }, [bootstrap]);
  if (!ready && !initialized) return null;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return <Outlet />;
}

function GuestOnly() {
  const bootstrap = useAuthStore((s) => s.bootstrap);
  const initialized = useAuthStore((s) => s.initialized);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const [ready, setReady] = useState(false);

  useEffect(() => { (async () => { await bootstrap(); setReady(true); })(); }, [bootstrap]);
  if (!ready && !initialized) return null;
  if (isAuthenticated) return <Navigate to="/" replace />;
  return <Outlet />;
}

export const router = createBrowserRouter([
  {
    element: <RequireAuth />,
    children: [
      {
        element: <DashboardLayout />,
        children: [
          { path: "/", element: <Dashboard /> },
          { path: "/test/plugins", element: <PluginsTest /> },
          { path: "/test/sources", element: <SourcesTest /> },
          { path: "/test/service-runs", element: <ServiceRunsTest /> },
        ],
      },
    ],
  },
  {
    element: <GuestOnly />,
    children: [
      {
        element: <AuthLayout />,
        children: [
          { path: "/login", element: <Login /> },
          { path: "/register", element: <Register /> },
          { path: "/forget-password", element: <ForgetPassword /> },
          { path: "/reset-password", element: <ResetPassword /> },
          { path: "/verify-email", element: <VerifyEmail /> },
        ],
      },
    ],
  },
]);
