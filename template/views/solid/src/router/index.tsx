import { createRouter, useNavigate } from "@solidjs/router";
import { createEffect, Show } from "solid-js";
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

function RequireAuth(props: any) {
  const navigate = useNavigate();
  setTimeout(() => {
    void bootstrapAuth();
  }, 0);
  createEffect(
    () => ({ ready: authInitialized(), authed: isAuthenticated() }),
    ({ ready, authed }) => {
      if (ready && !authed) navigate("/login", { replace: true });
    }
  );
  return <Show when={authInitialized() && isAuthenticated()}>{props.children}</Show>;
}

function GuestOnly(props: any) {
  const navigate = useNavigate();
  setTimeout(() => {
    void bootstrapAuth();
  }, 0);
  createEffect(
    () => ({ ready: authInitialized(), authed: isAuthenticated() }),
    ({ ready, authed }) => {
      if (ready && authed) navigate("/", { replace: true });
    }
  );
  return <Show when={authInitialized() && !isAuthenticated()}>{props.children}</Show>;
}

const Protected = (props: any) => (
  <RequireAuth>
    <DashboardLayout>{props.children}</DashboardLayout>
  </RequireAuth>
);

const Guest = (props: any) => (
  <GuestOnly>
    <AuthLayout>{props.children}</AuthLayout>
  </GuestOnly>
);

export const Router = createRouter({
  routes: [
    {
      path: "/",
      component: Protected,
      children: [
        { path: "/", component: Dashboard }
      ]
    },
    {
      component: Guest,
      children: [
        { path: "/login", component: Login },
        { path: "/register", component: Register },
        { path: "/forget-password", component: ForgetPassword },
        { path: "/reset-password", component: ResetPassword },
        { path: "/verify-email", component: VerifyEmail }
      ]
    },
    {
      path: "*404",
      component: NotFound
    }
  ]
});

export function AppRouter() {
  return (
    <Router>
      {(props: any) => (
        <>
          <RouteProgress />
          {props.children}
        </>
      )}
    </Router>
  );
}
