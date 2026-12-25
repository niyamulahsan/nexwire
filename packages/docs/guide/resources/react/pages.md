# Pages

Pages are React components under `src/resources/src/pages/`. Each feature usually gets its own folder with an `index.tsx` entry.

## Dashboard page example

```tsx
import { useEffect } from "react";
import { useAuthStore } from "@/stores/auth";
import { pulse } from "@/plugins/pulse";

export default function Dashboard() {
  const user = useAuthStore((s) => s.user);

  useEffect(() => {
    if (!user?.id) return;
    const channel = pulse.channel(`user:${user.id}`);
    channel.listen("notification.created", (payload: any) => {
      // handle real-time notification
    });
    return () => {
      channel.stopListening("notification.created");
    };
  }, [user?.id]);

  return (
    <div className="row">
      <div className="col-12">
        <h1>Welcome, {user?.name}</h1>
      </div>
    </div>
  );
}
```

## Auth page example

```tsx
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuthStore } from "@/stores/auth";
import { useGum } from "@/plugins/gum";
import Button from "@/components/Button";
import Input from "@/components/Input";
import InputPasswordToggle from "@/components/InputPasswordToggle";

export default function Login() {
  const navigate = useNavigate();
  const login = useAuthStore((s) => s.login);
  const form = useGum({ email: "", password: "" }).form;
  const [err, setErr] = useState("");

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    form.postWith({
      fetcher: login,
      onSuccess: () => navigate("/"),
      onError: (error: any) => setErr(error?.response?.data?.message || "Login failed"),
    });
  };

  return (
    <form onSubmit={onSubmit}>
      <Input label="Email" type="email" value={form.data.email}
        onChange={(e) => form.set("email", e.target.value)} err={form.errors.email} />
      <InputPasswordToggle label="Password" value={form.data.password}
        onChange={(e) => form.set("password", e.target.value)} err={form.errors.password} />
      <Button label={form.processing ? "Signing in..." : "Sign In"} type="submit" disabled={form.processing} />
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

This example combines a Zustand store, Gum (`useGumRemember` + `get`), Pulse realtime updates, Pagebar, and DataTable:

```tsx
import { useEffect } from "react";
import { useAuthStore } from "@/stores/auth";
import { usePostsStore } from "@/stores/posts";
import { pulse } from "@/plugins/pulse";
import { useGum, useGumRemember } from "@/plugins/gum";
import Pagebar from "@/components/Pagebar";
import DataTable from "@/components/datatable";

type Row = { id: number; title: string; status: string; created_at: string };

export default function PostsPage() {
  const user = useAuthStore((s) => s.user);
  const posts = usePostsStore((s) => s.posts);
  const fetchPosts = usePostsStore((s) => s.fetchPosts);
  const gum = useGum();

  const [params, setParams] = useGumRemember("posts-index", {
    page: 1, size: 10, search: "",
  });

  const load = (overrides: Partial<typeof params> = {}) => {
    const q = { ...params, ...overrides };
    return gum.get("/posts", {
      params: q,
      preserveState: "page",
      preserveScroll: true,
      only: ["posts"],
      onSuccess: (page: any) => {
        if (page?.posts) usePostsStore.setState({ posts: page.posts });
        setParams(q);
      },
    });
  };

  useEffect(() => { void load(); }, []);

  useEffect(() => {
    if (!user?.id) return;
    const channel = pulse.channel(`user:${user.id}`);
    channel.listen("post.created", () => { void load(); });
    return () => { channel.stopListening("post.created"); };
  }, [user?.id]);

  async function remove(ids: Array<string | number>) {
    await gum.delete(`/api/posts/${ids[0]}`, {
      preserveScroll: true,
      preserveState: true,
      onSuccess: async () => { await load(); },
    });
  }

  return (
    <div className="container-fluid p-0">
      <Pagebar title="Posts" />
      <div className="card">
        <div className="card-body">
          <DataTable
            data={posts}
            search={params.search}
            option={[10, 25, 50]}
            onRemove={remove}
            fetcher={(q) => load({ page: Number(q.page || 1), size: Number(q.size || 10), search: String(q.search || "") })}
            thead={<><th>Title</th><th>Status</th><th>Created</th></>}
            renderRow={(td: Row) => (<><td>{td.title}</td><td>{td.status}</td><td>{td.created_at}</td></>)}
          />
        </div>
      </div>
    </div>
  );
}
```

## Vue vs React (pages)

| Topic | Vue | React |
|---|---|---|
| File type | `.vue` SFC (`<script setup>` + `<template>`) | `.tsx` function component |
| State/store | Pinia (`storeToRefs`) | Zustand (`useXStore(selector)`) |
| Route/query | `useRoute()` / `useRouter()`, watch `route.query` | `useNavigate()`, `useParams()`, `useSearchParams()` (or Gum remember/get) |
| Realtime | `onMounted/onUnmounted` + `pulse.channel().listen()` | `useEffect` + `pulse.channel().listen()` + cleanup return |
| Forms | `v-model` + `useGum(defaults).form` (reactive) | `value` + `form.set(...)` + `useGum(defaults).form` (hook state) |
| DataTable slots/props | `#thead` / `#tbody="{ td }"` slots | `thead` / `tbody(row,i)` or `renderRow(row,i)` props (also `customhead`/`custombody`) |
| Page title | `useHead({ title })` / router title patterns | `document.title = ...` (or `@unhead/react` where used) |

::: tip
Keep pages focused on route/query/UI composition. Put API calls and business state in stores (Pinia/Zustand) or store actions, and keep reusable components dumb (props/callbacks).
:::
