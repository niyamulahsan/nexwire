<script lang="ts">
import logo from "@/assets/images/logo.png";
import Button from "@/components/Button.svelte";
import Checkbox from "@/components/Checkbox.svelte";
import Input from "@/components/Input.svelte";
import InputPasswordToggle from "@/components/InputPasswordToggle.svelte";
import { useGum } from "@/plugins/gum";
import { navigate } from "@/router";
import { type LoginPayload, login } from "@/stores/auth.svelte";

let errorMessage = $state("");

const gum = useGum({ email: "", password: "", remember: false });
const form = (gum as any).form;

async function onSubmit(e: Event) {
  e.preventDefault();
  errorMessage = "";
  await form.postWith({
    fetcher: (body: any) => login(body as LoginPayload),
    transform: (data: any) => ({
      email: String(data.email || "").trim(),
      password: data.password,
      remember: !!data.remember
    }),
    onSuccess: async () => {
      form.reset("password");
      navigate("/");
    },
    onError: (_errors: any, error: any) => {
      errorMessage = error instanceof Error ? error.message : "Unable to login right now";
      form.reset("password");
    }
  });
}
</script>

<main class="container-fluid d-flex justify-content-center align-items-center vh-100" style="width: 24rem;">
  <div class="row">
    <div class="col-12">
      <div class="card card-body border-0 bg-transparent">
        <div class="text-center mb-2">
          <img src={logo} alt="logo" style="max-height: 50px;">
          <h5 class="text-uppercase mt-2">Login</h5>
        </div>
        {#if errorMessage}
          <p class="text-center alert alert-danger text-danger py-1 mb-2">
            {errorMessage}
          </p>
        {/if}
        <form onsubmit={onSubmit}>
          <div class="mb-2">
            <Input
              id="email"
              type="email"
              placeholder="Enter your email..."
              focus={true}
              value={form.data.email}
              onValueChange={(v: string) => form.set("email", v)}
            />
          </div>
          <div class="d-flex mb-2">
            <InputPasswordToggle
              id="password"
              placeholder="Enter your password..."
              value={form.data.password}
              onValueChange={(v: string) => form.set("password", v)}
            />
            <Button
              type="submit"
              class="btn btn-primary d-flex flex-shrink-0 flex-nowrap ms-2 align-items-start"
              label="Login"
              icon="bi bi-box-arrow-in-right"
              disabled={form.processing}
            />
          </div>
          <div class="mb-2">
            <Checkbox
              id="remember-me"
              label="Remember me"
              checked={!!form.data.remember}
              onchange={(e: any) => form.set("remember", e.currentTarget.checked)}
            />
          </div>
        </form>
        <div class="d-flex justify-content-between">
          <a href="/forget-password" class="text-decoration-none"> Forget Password? </a>
          <a href="/register" class="text-decoration-none">Register</a>
        </div>
      </div>
    </div>
  </div>
</main>
