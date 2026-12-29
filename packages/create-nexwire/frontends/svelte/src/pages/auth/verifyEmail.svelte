<script lang="ts">
import { onMount } from "svelte";
import logo from "@/assets/images/logo.png";
import { navigate, route } from "@/router";
import { verifyEmail } from "@/stores/auth.svelte";

let message = $state("Verifying...");
let ok = $state(false);

onMount(async () => {
  try {
    const sp = ((route as any).search ?? {}) as any;
    const email = String(sp.email ?? new URLSearchParams(location.search).get("email") ?? "");
    const token = String(sp.token ?? new URLSearchParams(location.search).get("token") ?? "");
    message = await verifyEmail({ email, token });
    ok = true;
    setTimeout(() => navigate("/login"), 1200);
  } catch (e: any) {
    message = e?.message || "Verification failed";
    ok = false;
  }
});
</script>

<main class="container-fluid d-flex justify-content-center align-items-center vh-100" style="width: 24rem;">
  <div class="row">
    <div class="col-12">
      <div class="card card-body border-0 bg-transparent text-center">
        <img src={logo} alt="logo" style="max-height: 50px;" class="mx-auto mb-2">
        <h5 class="text-uppercase mt-2">Verify Email</h5>
        <p class={ok ? "text-success" : "text-danger"}>{message}</p>
        <a href="/login" class="text-decoration-none">Back to Login</a>
      </div>
    </div>
  </div>
</main>
