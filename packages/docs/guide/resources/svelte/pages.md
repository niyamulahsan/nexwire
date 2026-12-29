# Pages

Pages are Svelte components under `src/resources/src/pages/`. Each page is mapped by the router.

## Dashboard page example

```svelte
<script lang="ts">
  import Pagebar from "@/components/Pagebar.svelte";
  import "./index.scss";

  if (typeof document !== "undefined") document.title = "Dashboard | nexwire";
</script>

<Pagebar title="Dashboard" />

<div class="container-fluid p-0">
  <div class="row g-2 mb-2">
    <div class="col-12 col-md-4">
      <div class="placeholder-card shadow-sm"></div>
    </div>
    <div class="col-12">
      <div class="placeholder-panel shadow-sm"></div>
    </div>
  </div>
</div>
```

## Auth page example

```svelte
<script lang="ts">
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

<form onsubmit={onSubmit}>
  <Input value={form.data.email} onValueChange={(v: string) => form.set("email", v)} />
  <InputPasswordToggle value={form.data.password} onValueChange={(v: string) => form.set("password", v)} />
  <Checkbox checked={!!form.data.remember} onchange={(e: any) => form.set("remember", e.currentTarget.checked)} />
  <Button type="submit" label="Login" disabled={form.processing} />
</form>
```

## Directory structure

```text
src/resources/src/pages/
  auth/
    login.svelte
    register.svelte
    forgetPassword.svelte
    resetPassword.svelte
    verifyEmail.svelte
  dashboard/
    index.svelte
  (your feature pages)
```

Each feature area gets its own subdirectory under `pages/` with an `index.svelte` as the main entry.
