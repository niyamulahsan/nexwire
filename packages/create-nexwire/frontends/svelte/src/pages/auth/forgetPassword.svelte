<script lang="ts">
import logo from "@/assets/images/logo.png";
import Button from "@/components/Button.svelte";
import Input from "@/components/Input.svelte";
import { useGum } from "@/plugins/gum";
import { forgotPassword } from "@/stores/auth.svelte";

let errorMessage = $state("");
let successMessage = $state("");
const gum = useGum({ email: "" });
const form = (gum as any).form;

async function onSubmit(e: Event) {
  e.preventDefault();
  errorMessage = "";
  successMessage = "";
  await form.postWith({
    fetcher: (body: any) => forgotPassword(body),
    transform: (data: any) => ({ email: String(data.email || "").trim() }),
    onSuccess: async (res: any) => {
      successMessage = (typeof res === "string" ? res : res?.message) || "If this email exists, a reset link has been sent";
    },
    onError: (_errors: any, error: any) => {
      errorMessage = error instanceof Error ? error.message : "Unable to process request";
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
          <h5 class="text-uppercase mt-2">Forget Password</h5>
        </div>
        {#if errorMessage}
          <p class="text-center alert alert-danger text-danger py-1 mb-2">{errorMessage}</p>
        {/if}
        {#if successMessage}
          <p class="text-center alert alert-success text-success py-1 mb-2">{successMessage}</p>
        {/if}
        <form onsubmit={onSubmit}>
          <div class="d-flex mb-2">
            <Input
              id="email"
              type="email"
              placeholder="Enter your email..."
              focus={true}
              value={form.data.email}
              onValueChange={(v: string) => form.set("email", v)}
            />
            <Button
              type="submit"
              class="btn btn-primary d-flex flex-shrink-0 flex-nowrap ms-2 align-items-start"
              label="Send"
              icon="bi bi-send"
              disabled={form.processing}
            />
          </div>
        </form>
        <div class="d-flex justify-content-between"><a href="/login" class="text-decoration-none">Back to Login</a></div>
      </div>
    </div>
  </div>
</main>
