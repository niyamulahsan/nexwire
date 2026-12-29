# Pages

Pages are Solid components under `src/resources/src/pages/`. Each page is mapped by the router.

## Dashboard page example

```tsx
import Pagebar from "@/components/Pagebar";
import "./index.scss";

export default function Dashboard() {
  document.title = "Dashboard | nexwire";

  return (
    <>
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
    </>
  );
}
```

## Auth page example

```tsx
import { useNavigate } from "@solidjs/router";
import { createSignal } from "solid-js";
import Button from "@/components/Button";
import Checkbox from "@/components/Checkbox";
import Input from "@/components/Input";
import InputPasswordToggle from "@/components/InputPasswordToggle";
import { useGum } from "@/plugins/gum";
import { type LoginPayload, useAuthStore } from "@/stores/auth";

export default function Login() {
  const navigate = useNavigate();
  const auth = useAuthStore();
  const [errorMessage, setErrorMessage] = createSignal("");

  const gum = useGum({ email: "", password: "", remember: false });
  const form = (gum as any).form;

  const onSubmit = async (e: SubmitEvent) => {
    e.preventDefault();
    setErrorMessage("");
    await form.postWith({
      fetcher: (body: any) => auth.login(body as LoginPayload),
      transform: (data: any) => ({ email: String(data.email || "").trim(), password: data.password, remember: !!data.remember }),
      onSuccess: async () => {
        form.reset("password");
        navigate("/");
      },
      onError: (_errors: any, error: any) => {
        setErrorMessage(error instanceof Error ? error.message : "Unable to login right now");
        form.reset("password");
      }
    });
  };

  return (
    <form onSubmit={onSubmit}>
      <Input value={form.data.email} onValueChange={(v: string) => form.set("email", v)} />
      <InputPasswordToggle value={form.data.password} onValueChange={(v: string) => form.set("password", v)} />
      <Checkbox checked={!!form.data.remember} onChange={(e: any) => form.set("remember", e.currentTarget.checked)} />
      <Button type="submit" label="Login" disabled={form.processing} />
    </form>
  );
}
```

## Directory structure

```text
src/resources/src/pages/
  auth/
    login.tsx
    register.tsx
    forgetPassword.tsx
    resetPassword.tsx
    verifyEmail.tsx
  dashboard/
    index.tsx
  (your feature pages)
```

Each feature area gets its own subdirectory under `pages/` with an `index.tsx` as the main entry.
## Complete example: Posts page with realtime

```tsx
import { useLocation } from "@solidjs/router";
import { createEffect, onCleanup } from "solid-js";
import Pagebar from "@/components/Pagebar";
import DataTable from "@/components/datatable";
import { useGum } from "@/plugins/gum";
import { pulse } from "@/plugins/pulse";
import { useAuthStore } from "@/stores/auth";
import { usePostsStore } from "@/stores/posts";

export default function PostsIndex() {
  const location = useLocation();
  const auth = useAuthStore();
  const store = usePostsStore();
  const gum = useGum();

  const queryParams = () => ({
    page: Number((location.query as any)?.page || 1),
    size: Number((location.query as any)?.size || 10),
    search: String((location.query as any)?.search || "")
  });

  let channel: any;

  createEffect(() => {
    // refetch when URL query changes
    void store.fetchPosts(queryParams());
  });

  createEffect(() => {
    const user = auth.user;
    if (!user?.id) return;
    channel = pulse.channel(`user:${user.id}`);
    channel.listen("post.created", async () => {
      await store.fetchPosts(queryParams());
    });
  });

  async function remove(ids: Array<string | number>) {
    await gum.delete(`/api/posts/${ids[0]}`, {
      preserveScroll: true,
      preserveState: true,
      onSuccess: async () => {
        await store.fetchPosts(queryParams());
      }
    });
  }

  onCleanup(() => {
    const user = auth.user;
    if (channel && user?.id) {
      channel.stopListening("post.created");
      pulse.leave(`user:${user.id}`);
    }
  });

  return (
    <>
      <Pagebar>Posts</Pagebar>

      <div class="card">
        <div class="card-body">
          <DataTable
            data={store.posts}
            search={String((location.query as any)?.search || "")}
            option={[10, 25, 50]}
            onRemove={remove}
            thead={<><th>Title</th><th>Status</th><th>Created</th></>}
            tbody={(td: any) => (
              <>
                <td>{td.title}</td>
                <td>{td.status}</td>
                <td>{td.created_at}</td>
              </>
            )}
          />
        </div>
      </div>
    </>
  );
}
```
