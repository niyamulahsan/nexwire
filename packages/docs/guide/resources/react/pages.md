# Pages

Pages are React components under `src/resources/src/pages/`. Each page is lazy-loaded by the router.

## Dashboard page example

```tsx
import { useEffect } from "react";
import Pagebar from "@/components/Pagebar";
import "./index.scss";

export default function Dashboard() {
  useEffect(() => {
    document.title = "Dashboard | nexwire";
  }, []);

  return (
    <>
      <Pagebar title="Dashboard" />

      <div className="container-fluid p-0">
        <div className="row g-2 mb-2">
          <div className="col-12 col-md-4">
            <div className="placeholder-card shadow-sm"></div>
          </div>
          <div className="col-12 col-md-4">
            <div className="placeholder-card shadow-sm"></div>
          </div>
          <div className="col-12 col-md-4">
            <div className="placeholder-card shadow-sm"></div>
          </div>
          <div className="col-12">
            <div className="placeholder-panel shadow-sm"></div>
          </div>
        </div>
      </div>
    </>
  );
}
```

## Auth page example

```tsx
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import logo from "@/assets/images/logo.png";
import Button from "@/components/Button";
import Checkbox from "@/components/Checkbox";
import Input from "@/components/Input";
import InputPasswordToggle from "@/components/InputPasswordToggle";
import { useGum } from "@/plugins/gum";
import { type LoginPayload, useAuthStore } from "@/stores/auth";

export default function Login() {
  const navigate = useNavigate();
  const auth = useAuthStore();
  const [errorMessage, setErrorMessage] = useState("");

  const gum = useGum({
    email: "",
    password: "",
    remember: false,
  });
  const form = (gum as any).form;

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");
    await form.postWith({
      fetcher: (body: any) => auth.login(body as LoginPayload),
      transform: (data: any) => ({
        email: String(data.email || "").trim(),
        password: data.password,
        remember: !!data.remember,
      }),
      onSuccess: async () => {
        form.reset("password");
        navigate("/");
      },
      onError: (_errors: any, error: any) => {
        setErrorMessage(error instanceof Error ? error.message : "Unable to login right now");
        form.reset("password");
      },
    });
  };

  return (
    <form onSubmit={onSubmit}>
      <Input
        id="email"
        type="email"
        value={form.data.email}
        onChange={(e: any) => form.set("email", e.target.value)}
      />
      <InputPasswordToggle
        id="password"
        value={form.data.password}
        onChange={(e: any) => form.set("password", e.target.value)}
      />
      <Checkbox
        id="remember-me"
        label="Remember me"
        checked={!!form.data.remember}
        onChange={(e: any) => form.set("remember", e.target.checked)}
      />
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

This example combines a Zustand store, Gum, Pulse realtime updates, Pagebar, and DataTable:

```tsx
import { useEffect } from "react";
import Pagebar from "@/components/Pagebar";
import DataTable from "@/components/datatable";
import { pulse } from "@/plugins/pulse";
import { useAuthStore } from "@/stores/auth";
import { usePostsStore } from "@/stores/posts";

type Row = { id: number; title: string; status: string; created_at: string };

export default function PostsPage() {
  const user = useAuthStore((s) => s.user);
  const posts = usePostsStore((s) => s.posts);
  const fetchPosts = usePostsStore((s) => s.fetchPosts);

  useEffect(() => {
    if (!user?.id) return;
    const channel = pulse.channel(`user:${user.id}`);
    channel.listen("post.created", () => {
      void fetchPosts({ page: 1, size: 10, search: "" });
    });
    return () => {
      channel.stopListening("post.created");
      pulse.leave(`user:${user.id}`);
    };
  }, [user?.id, fetchPosts]);

  return (
    <>
      <Pagebar title="Posts" />
      <div className="card">
        <div className="card-body">
          <DataTable
            data={posts}
            option={[10, 25, 50]}
            fetcher={(q) =>
              fetchPosts({
                page: Number(q.page || 1),
                size: Number(q.size || 10),
                search: String(q.search || ""),
              })
            }
            thead={
              <>
                <th>Title</th>
                <th>Status</th>
                <th>Created</th>
              </>
            }
            tbody={(td: Row) => (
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
