<script lang="ts">
import logo from "@/assets/images/logo.png";
import Button from "@/components/Button.svelte";
import Input from "@/components/Input.svelte";
import InputPasswordToggle from "@/components/InputPasswordToggle.svelte";
import { useGum } from "@/plugins/gum";
import { navigate } from "@/router";
import { register as registerUser } from "@/stores/auth.svelte";

let errorMessage = $state("");
const gum = useGum({ name: "", email: "", password: "", password_confirmation: "" });
const form = (gum as any).form;

async function onSubmit(e: Event) {
  e.preventDefault();
  errorMessage = "";
  await form.postWith({
    fetcher: (body: any) => registerUser(body),
    transform: (data: any) => ({
      name: String(data.name || "").trim(),
      email: String(data.email || "").trim(),
      password: data.password,
      password_confirmation: data.password_confirmation
    }),
    onSuccess: async () => {
      navigate("/");
    },
    onError: (_errors: any, error: any) => {
      errorMessage = error instanceof Error ? error.message : "Unable to register right now";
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
          <h5 class="text-uppercase mt-2">Register</h5>
        </div>
        {#if errorMessage}
          <p class="text-center alert alert-danger text-danger py-1 mb-2">{errorMessage}</p>
        {/if}
        <form onsubmit={onSubmit}>
          <div class="mb-2">
            <Input
              id="name"
              type="text"
              placeholder="Name..."
              focus={true}
              value={form.data.name}
              onValueChange={(v: string) => form.set("name", v)}
            />
          </div>
          <div class="mb-2">
            <Input
              id="email"
              type="email"
              placeholder="Email..."
              value={form.data.email}
              onValueChange={(v: string) => form.set("email", v)}
            />
          </div>
          <div class="mb-2">
            <InputPasswordToggle
              id="password"
              placeholder="Password..."
              value={form.data.password}
              onValueChange={(v: string) => form.set("password", v)}
            />
          </div>
          <div class="d-flex mb-2">
            <InputPasswordToggle
              id="password_confirmation"
              placeholder="Confirm password..."
              value={form.data.password_confirmation}
              onValueChange={(v: string) => form.set("password_confirmation", v)}
            />
            <Button
              type="submit"
              class="btn btn-primary d-flex flex-shrink-0 flex-nowrap ms-2 align-items-start"
              label="Register"
              icon="bi bi-person-plus"
              disabled={form.processing}
            />
          </div>
        </form>
        <div class="d-flex justify-content-between"><a href="/login" class="text-decoration-none">Login</a></div>
      </div>
    </div>
  </div>
</main>
