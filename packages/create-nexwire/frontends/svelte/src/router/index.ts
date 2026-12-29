import { createRouter } from "sv-router";
import AuthLayout from "@/layouts/AuthLayout.svelte";
import DashboardLayout from "@/layouts/Layout/index.svelte";
import ForgetPassword from "@/pages/auth/forgetPassword.svelte";
import Login from "@/pages/auth/login.svelte";
import Register from "@/pages/auth/register.svelte";
import ResetPassword from "@/pages/auth/resetPassword.svelte";
import VerifyEmail from "@/pages/auth/verifyEmail.svelte";
import Dashboard from "@/pages/dashboard/index.svelte";
import NotFound from "@/pages/NotFound.svelte";
import { doneRouteProgress, startRouteProgress } from "@/plugins/routeProgress";
import { bootstrapAuth, isAuthenticated } from "@/stores/auth.svelte";

async function requireAuth() {
  startRouteProgress();
  await bootstrapAuth();
  if (!isAuthenticated()) throw navigate("/login", { replace: true });
}

async function guestOnly() {
  startRouteProgress();
  await bootstrapAuth();
  if (isAuthenticated()) throw navigate("/", { replace: true });
}

function done() {
  doneRouteProgress();
}

export const { p, navigate, isActive, route } = createRouter({
  "/": {
    "/": Dashboard,
    layout: DashboardLayout,
    hooks: { beforeLoad: requireAuth, afterLoad: done, onError: done }
  },
  "/login": {
    "/": Login,
    layout: AuthLayout,
    hooks: { beforeLoad: guestOnly, afterLoad: done, onError: done }
  },
  "/register": {
    "/": Register,
    layout: AuthLayout,
    hooks: { beforeLoad: guestOnly, afterLoad: done, onError: done }
  },
  "/forget-password": {
    "/": ForgetPassword,
    layout: AuthLayout,
    hooks: { beforeLoad: guestOnly, afterLoad: done, onError: done }
  },
  "/reset-password": {
    "/": ResetPassword,
    layout: AuthLayout,
    hooks: { beforeLoad: guestOnly, afterLoad: done, onError: done }
  },
  "/verify-email": {
    "/": VerifyEmail,
    layout: AuthLayout,
    hooks: { beforeLoad: guestOnly, afterLoad: done, onError: done }
  },
  "*notfound": NotFound
});
