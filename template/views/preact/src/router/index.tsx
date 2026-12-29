import type { ComponentChildren } from "preact";
import { useEffect, useState } from "preact/hooks";
import { LocationProvider, Route, Router, useLocation } from "preact-iso";
import AuthLayout from "@/layouts/AuthLayout";
import DashboardLayout from "@/layouts/Layout";
import ForgetPassword from "@/pages/auth/forgetPassword";
import Login from "@/pages/auth/login";
import Register from "@/pages/auth/register";
import ResetPassword from "@/pages/auth/resetPassword";
import VerifyEmail from "@/pages/auth/verifyEmail";
import Dashboard from "@/pages/dashboard/index";
import NotFound from "@/pages/NotFound";
import { RouteProgress } from "@/plugins/routeProgress";
import { authInitialized, bootstrapAuth, isAuthenticated } from "@/stores/auth";

function RequireAuth({ children }: { children: ComponentChildren }) {
  const { route } = useLocation();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    (async () => {
      await bootstrapAuth();
      setReady(true);
    })();
  }, []);

  if (!ready && !authInitialized.value) return null;
  if (!isAuthenticated.value) {
    route("/login", true);
    return null;
  }
  return <>{children}</>;
}

function GuestOnly({ children }: { children: ComponentChildren }) {
  const { route } = useLocation();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    (async () => {
      await bootstrapAuth();
      setReady(true);
    })();
  }, []);

  if (!ready && !authInitialized.value) return null;
  if (isAuthenticated.value) {
    route("/", true);
    return null;
  }
  return <>{children}</>;
}

function ProtectedDashboard() {
  return (
    <RequireAuth>
      <DashboardLayout>
        <Dashboard />
      </DashboardLayout>
    </RequireAuth>
  );
}

function GuestPage({ page }: { page: "login" | "register" | "forget-password" | "reset-password" | "verify-email" }) {
  let node: ComponentChildren = null;
  if (page === "login") node = <Login />;
  else if (page === "register") node = <Register />;
  else if (page === "forget-password") node = <ForgetPassword />;
  else if (page === "reset-password") node = <ResetPassword />;
  else if (page === "verify-email") node = <VerifyEmail />;

  return (
    <GuestOnly>
      <AuthLayout>{node}</AuthLayout>
    </GuestOnly>
  );
}

export function AppRouter() {
  return (
    <LocationProvider>
      <RouteProgress />
      <Router>
        <Route path="/" component={ProtectedDashboard} />
        <Route path="/login" component={() => <GuestPage page="login" />} />
        <Route path="/register" component={() => <GuestPage page="register" />} />
        <Route path="/forget-password" component={() => <GuestPage page="forget-password" />} />
        <Route path="/reset-password" component={() => <GuestPage page="reset-password" />} />
        <Route path="/verify-email" component={() => <GuestPage page="verify-email" />} />
        <Route default component={NotFound} />
      </Router>
    </LocationProvider>
  );
}
