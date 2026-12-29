# Gum

Gum is nexwire's lightweight Inertia-style helper for SPA visits and forms. One `useGum()` call gives you:

- **Visits** â€” axios requests plus sv-router navigation, query updates, scroll preservation and remembered-state reset.
- **Forms** â€” a reactive form object with validation, field errors, upload progress, dirty tracking and success timing.
- **Shared lifecycle** â€” both layers use the same hooks, the same error normalizer and the same global processing counter.

Gum does not replace your app store/state layer. The store still owns API data; Gum owns *navigation* and *submission* state.

## Imports

```ts
import { useGum, useGumRemember } from "@/plugins/gum";
```

## Mental Model

| Layer              | Purpose                                                       | Owns                                              |
| ------------------ | ------------------------------------------------------------- | ------------------------------------------------- |
| `route query/search` | Reload-safe request state: page, size, search, filters | URL |
| Store/module state | API data and shared application state | Data |
| `useGum()`         | Visits, query navigation, scroll preservation, remember reset | Router + global processing                        |
| `useGum(defaults)` | The same visit API **plus** `gum.form`                        | Field errors, dirty tracking, per-form processing |
| `useGumRemember()` | Local UI state that should not live in the URL                | localStorage                                      |

## Initialization

```ts
// Visit only â€” no form state, no `gum.form`.
const gum = useGum();

// Visit + form â€” `gum.form` is available and typed.
const gum = useGum({ email: "", password: "" });
```

Two rules:

1. **`useGum()` without defaults has no `form`.** TypeScript enforces it: `form` is typed `undefined`, so `gum.form.data` is a type error.
2. **One call per form instance.** Two forms on one page = two `useGum(defaults)` calls. `processing` is shared globally; `form.processing` is not.

```ts
const login = useGum({ email: "", password: "" });
const signup = useGum({ name: "", email: "", password: "" });

login.form.processing; // independent
signup.form.processing; // independent
login.processing; // shared global counter
signup.processing; // same global ref
```

## Method Matrix

### Visits â€” URL-based (axios)

| Method       | Signature                        | Request body       | Navigates?                     |
| ------------ | -------------------------------- | ------------------ | ------------------------------ |
| `gum.get`    | `(url, options?)`                | â€”                  | Yes                            |
| `gum.post`   | `(url, data?, options?)`         | Yes                | No                             |
| `gum.put`    | `(url, data?, options?)`         | Yes                | No                             |
| `gum.patch`  | `(url, data?, options?)`         | Yes                | No                             |
| `gum.delete` | `(url, options?)`                | via `options.data` | No                             |
| `gum.reload` | `(options?)`                     | â€”                  | Yes â€” current route, `replace` |
| `gum.visit`  | `(url, options?)` or `(options)` | depends            | depends                        |

### Visits â€” fetcher-only (no URL)

| Method           | Signature   | Request body       | Navigates?                     |
| ---------------- | ----------- | ------------------ | ------------------------------ |
| `gum.getWith`    | `(options)` | â€”                  | Yes                            |
| `gum.postWith`   | `(options)` | via `options.data` | No                             |
| `gum.putWith`    | `(options)` | via `options.data` | No                             |
| `gum.patchWith`  | `(options)` | via `options.data` | No                             |
| `gum.deleteWith` | `(options)` | via `options.data` | No                             |
| `gum.reloadWith` | `(options)` | â€”                  | Yes â€” current route, `replace` |

All `*With` methods **require `fetcher`** at the type level.

### Forms â€” URL-based (axios)

| Method            | Signature                            | Navigates? |
| ----------------- | ------------------------------------ | ---------- |
| `gum.form.post`   | `(url, payload?, options?)`          | No         |
| `gum.form.put`    | `(url, payload?, options?)`          | No         |
| `gum.form.patch`  | `(url, payload?, options?)`          | No         |
| `gum.form.delete` | `(url, payload?, options?)`          | No         |
| `gum.form.submit` | `(method, url?, payload?, options?)` | No         |

### Forms â€” fetcher-only (no URL)

| Method                | Signature   | Navigates? |
| --------------------- | ----------- | ---------- |
| `gum.form.postWith`   | `(options)` | No         |
| `gum.form.putWith`    | `(options)` | No         |
| `gum.form.patchWith`  | `(options)` | No         |
| `gum.form.deleteWith` | `(options)` | No         |

`*With` requires `fetcher`. The payload is `form.data` after `transform` (or the explicit `payload` argument).

## Visit Options

Every visit method accepts the same options object:

| Option           | Type                                              | Default                   | Meaning                                                                        |
| ---------------- | ------------------------------------------------- | ------------------------- | ------------------------------------------------------------------------------ |
| `method`         | `"get" \| "post" \| "put" \| "patch" \| "delete"` | `"get"`                   | HTTP verb (used directly by `visit()`)                                         |
| `data`           | `object \| FormData`                              | â€”                         | Request body (ignored for GET)                                                 |
| `query`          | `object`                                          | `route.query`             | Query-string params, always merged into the request params                     |
| `routePath`      | `string`                                          | `(route as any).pathname` | Destination path when navigating                                               |
| `replace`        | `boolean`                                         | `false`                   | Use `router.replace` instead of `router.push`                                  |
| `preserveState`  | `boolean`                                         | `method !== "get"`        | When `false`, clears `useGumRemember` keys for the destination                 |
| `preserveScroll` | `boolean`                                         | `false`                   | Restore `window.scrollY` after the call, re-applying it until the page settles |
| `skipFetch`      | `boolean`                                         | `false`                   | Skip the network call â€” navigate only                                          |
| `fetcher`        | `(payload) => Promise<unknown>`                   | â€”                         | Delegate the network call (e.g. a store method)                                |
| `onBefore`       | `() => boolean \| Promise<boolean>`               | â€”                         | Return `false` to cancel                                                       |
| `onStart`        | `() => void \| Promise<void>`                     | â€”                         | Before the network call                                                        |
| `onProgress`     | `(event: AxiosProgressEvent) => void`             | â€”                         | Raw upload-progress event                                                      |
| `onSuccess`      | `(response: AxiosResponse) => void`               | â€”                         | After a successful response                                                    |
| `onError`        | `(errors, error) => void`                         | â€”                         | If provided, the error is swallowed                                            |
| `onFinish`       | `() => void \| Promise<void>`                     | â€”                         | Always runs, after processing stops                                            |

## Form Options

Form methods accept `onBefore`, `onStart`, `onProgress`, `onSuccess`, `onError`, `onFinish`, `fetcher`, plus:

| Option      | Type                                                       | Meaning                                                                           |
| ----------- | ---------------------------------------------------------- | --------------------------------------------------------------------------------- |
| `validate`  | `(data: T) => Record<string, string> \| null \| undefined` | Local validation before the network. Errors map to `form.errors`.                 |
| `transform` | `(data: T) => object \| FormData`                          | Reshape the payload before sending. Takes precedence over the `payload` argument. |
| `fetcher`   | `(payload) => Promise<unknown>`                            | Delegate the network call                                                         |

An empty `{}` from `validate` means "no errors" and the submit continues.

## Visits

### Basic REST calls

```ts
const gum = useGum();

// GET with query params
await gum.get("/api/users", { query: { page: 2 } });

// POST / PUT / PATCH with a body
await gum.post("/api/users", { name: "A" });
await gum.put("/api/users/1", { name: "B" });
await gum.patch("/api/users/1", { name: "B" });

// DELETE with a body (sent as the request body)
await gum.delete("/api/users/1", { data: { force: true } });
```

`gum.get()` also pushes the destination route. `post`, `put`, `patch` and `delete` never navigate.

### Navigate only, no request

```ts
await gum.get("/about", { skipFetch: true });
await gum.visit("/about", { skipFetch: true, replace: true });
```

### Replace instead of push

```ts
await gum.get("/login", { replace: true });
await gum.reload(); // current route, implicit replace
```

### Multi-parameter GET

```ts
await gum.get("/search", {
  query: { q: "nexwire", page: 3 },
  routePath: "/search/results",
  replace: true,
  preserveScroll: true
});
```

`routePath` controls the router destination; `query` controls both the axios params and the URL query.

### Preserve or reset remembered state

```ts
// Any GET defaults to preserveState: false â€” remember keys for the destination are cleared.
await gum.get("/dashboard");

// Keep remembered state.
await gum.get("/dashboard", { preserveState: true });
```

`preserveState` only affects `useGumRemember` keys registered for the destination route. Writes on `post`/`put`/`patch`/`delete` default to `true`.

### Navigate with a store call (fetcher)

```ts
const auth = useAuthStore();

await gum.getWith({
  fetcher: () => auth.me(),
  preserveScroll: true
});

await gum.postWith({
  fetcher: () => auth.logout(),
  onSuccess: () => router.push("/login")
});

await gum.reloadWith({ fetcher: () => api.me() });
```

The fetcher receives `{}` when there is no body, and `options.data` when there is one.

### Object form of `visit`

```ts
await gum.visit({
  fetcher: () => auth.me(),
  query: { tab: "profile" },
  routePath: "/profile",
  preserveScroll: true
});
```

The object form requires `fetcher` and forwards every visit option. The string form accepts a URL:

```ts
await gum.visit("/about", { skipFetch: true, replace: true });
```

### Cancel before the request

```ts
await gum.get("/admin", {
  onBefore: () => (auth.isAuthenticated ? true : (router.push("/login"), false))
});
// No request, no processing, no navigation.
```

### Swallow errors (opt-in)

```ts
await gum.get("/api/optional", {
  onError: () => {
    /* handled â€” no throw */
  }
});
```

Without `onError`, the error re-throws after `onFinish` so callers and error trackers can handle it.

### Listing + DataTable pattern

```ts

const gum = useGum();

const queryParams = () => ({
  page: Number(route.query.page || 1),
  size: Number(route.query.size || 10),
  search: String(route.query.search || "")
});

// DataTable / Pagination call this, then the query watcher refetches the store.
gum.get("/api/posts", {
  query: queryParams(),
  routePath: (route as any).pathname,
  preserveState: true,
  preserveScroll: true,
  skipFetch: true
});

// Svelte: react to route search/query changes (example pattern)
$effect(() => {
  // read route search/query so this reruns when it changes
  void (route as any).search;
  void store.fetchPosts(queryParams());
});
```

The URL is the source of truth; the store fetches from route query/search. `skipFetch: true` stops Gum from double-fetching.

## Forms

`gum.form` exists only when defaults are passed:

```ts
const gum = useGum({
  name: "",
  email: "",
  password: ""
});

const form = gum.form;
```

In Svelte Gum, `form` fields are getter-backed reactive properties (`form.data`, `form.errors`, `form.processing`, `form.progress`, `form.isDirty`, etc.). Read them directly (no `.value`).

### Submit a URL-based form

```ts
await gum.form.post("/api/auth/register", undefined, {
  transform: (data) => ({
    name: data.name.trim(),
    email: data.email.trim(),
    password: data.password
  }),
  onSuccess: () => navigate("/")
});
```

Pass a second argument to override the payload entirely:

```ts
await gum.form.post("/api/tags", { name: "nexwire" });
```

### Submit through a store (fetcher)

```ts
const auth = useAuthStore();

await gum.form.postWith({
  fetcher: (body) => auth.register(body as RegisterPayload),
  transform: (data) => ({ email: data.email.trim(), password: data.password }),
  onSuccess: () => navigate("/")
});
```

Plain return values are wrapped automatically, so store methods that return `string`, `User` or `void` work without a wrapper (see [Fetcher Contract](#fetcher-contract)).

### Full lifecycle

```ts
await gum.form.post("/api/auth/register", undefined, {
  validate: (data) => (data.name ? null : { name: "Required" }),
  transform: (data) => ({ name: data.name.trim(), email: data.email.trim() }),
  onBefore: () => !gum.form.processing,
  onStart: () => console.log("start"),
  onProgress: (event) => console.log(event.loaded, event.total),
  onSuccess: () => navigate("/"),
  onError: (errors, error) => console.warn("field errors:", errors, error),
  onFinish: () => console.log("done")
});
```

### Validation and server errors

```ts
const result = await gum.form.post("/api/users", undefined, {
  validate: (data) => {
    const errors: Record<string, string> = {};
    if (!data.email) errors.email = "Email is required";
    if (data.password.length < 8) errors.password = "Too short";
    return errors;
  }
});

// Server validation is normalized into form.errors automatically.
form.errors.email; // string | undefined
```

When `validate` returns errors, no request is made. `form.errors` is populated and the promise resolves `undefined`.

### Read submission state

```ts
const processing = form.processing; // destructure refs for templates
const isDirty = form.isDirty;
const saved = form.recentlySuccessful;
```

```svelte

  <button disabled={form.processing} type="submit">Save</button>
  <p {#if form.recentlySuccessful}...{/if}>Saved!</p>
  <span {#if form.isDirty}...{/if}>Unsaved changes</span>

```

| State                     | Meaning                                                    |
| ------------------------- | ---------------------------------------------------------- |
| `form.processing`         | `true` while this form is submitting                       |
| `form.wasSuccessful`      | `true` after the last success, until the next submit       |
| `form.recentlySuccessful` | `true` for `recentlySuccessfulDuration` ms after a success |
| `form.isDirty`            | `true` when `form.data` differs from the initial defaults  |
| `form.progress`           | `0..100` during an upload, otherwise `null`                |
| `gum.processing`          | `true` while **any** Gum request anywhere is running       |

### Manual field errors

```ts
form.setError("email", "Already taken");
form.clearErrors("email");
form.clearErrors(); // all fields
```

### Reset

```ts
form.reset(); // all fields to defaults + clear errors
form.reset("email"); // one field
```

### File upload with progress

```ts
const fd = new FormData();
fd.append("file", file);

await gum.form.post("/api/upload", undefined, {
  transform: () => fd,
  onProgress: (event) => console.log(event.loaded, event.total)
});

form.progress; // 0..100 or null
```

### Two forms on one page

```ts
const login = useGum({ email: "", password: "" });
const signup = useGum({ name: "", email: "", password: "" });

await login.form.postWith({ fetcher: (body) => auth.login(body as LoginPayload) });
await signup.form.postWith({ fetcher: (body) => auth.register(body as RegisterPayload) });
```

### Both URL and fetcher

```ts
await gum.form.post("/ignored", undefined, {
  fetcher: (body) => auth.register(body)
});
```

In development Gum warns that the URL is ignored. At runtime the fetcher always wins.

### Neither URL nor fetcher

```ts
await gum.form.post("", undefined, {});
// gum: submit requires either "url" or "fetcher". Pass a URL for axios, or a fetcher ...
```

### Mixed visit + form calls

```ts
const gum = useGum({ q: "" });

await Promise.all([
  gum.get("/api/counts"),
  gum.form.postWith({ fetcher: () => api.search(gum.form.data.q) })
]);
```

Both calls increment and decrement the same global counter, so `gum.processing` is only `false` when everything has finished.

## `useGumRemember`

Remembered UI state is persisted to `localStorage` and cleared automatically by a GET visit whose `preserveState` is `false`.

```ts
const ui = useGumRemember("filters", {
  selected: [] as number[],
  open: false
});

ui.value.selected; // script
```

```svelte
<input type="checkbox" checked={ui.value.open} onchange={(e:any)=>ui.set((p:any)=>({...p,open:e.currentTarget.checked}))} />
```

Keys are stored as `${rememberPrefix}:${key}` (`gum:` by default) and registered against the current route, so a visit can clear them.

## Plugin Install

Gum is a plain utility in Svelte. No `app.use()` is required.

Optional global defaults:

```ts
import { useGumConfig } from "@/plugins/gum";

useGumConfig({
  rememberPrefix: "nx",
  recentlySuccessfulDuration: 3000
});
```

| Option | Default | Meaning |
| --- | --- | --- |
| `rememberPrefix` | `"gum"` | `localStorage` key prefix for `useGumRemember` |
| `recentlySuccessfulDuration` | `2000` | How long `recentlySuccessful` stays `true`, in ms |

## Lifecycle Order

Visits and forms share the same order:

```txt
onBefore â†’ (validate? form only) â†’ (transform? form only)
â†’ processing = true, trackStart
â†’ onStart
â†’ network (axios or fetcher)
â†’ onError (if it failed) | onSuccess (if it succeeded)
â†’ processing = false, trackEnd
â†’ onFinish
â†’ restoreScroll (visits only, when preserveScroll)
```

Scroll restoration runs after `onFinish` so `onFinish` can adjust layout first.

## Error Contract

Server errors are normalized into a flat `{ field: message }` shape. Two common formats are understood:

```ts
// Laravel / Rails style
{ errors: { email: ["taken"], password: "too short" } }

// Zod / class-validator style
{ error: { issues: [{ path: ["email"], message: "taken" }] } }
```

Both become `{ email: "taken", password: "too short" }`. Array values use the first element. `normalizeValidationErrors()` is exported if you need the same behavior elsewhere.

Throw policy:

| You passed `onError`? | Result                                                                          |
| --------------------- | ------------------------------------------------------------------------------- |
| No                    | The error re-throws **after** `onFinish`                                        |
| Yes                   | The error is swallowed; the promise resolves `undefined`; `onFinish` still runs |

## Fetcher Contract

A `fetcher` delegates the network call to your own function â€” usually a store method. It receives the post-transform, post-validation payload and may return **either**:

- an `AxiosResponse` (`{ data, status, headers, config, ... }`), or
- **any plain value** (`string`, `User`, `void`, â€¦).

Plain values are wrapped into `{ data: <value>, status: 200, ... }` before `onSuccess` receives them. All of these work without wrappers:

```ts
// Returns an AxiosResponse
fetcher: (body) => axios.post("/api/auth/register", body)

// Returns a User
fetcher: (body) => auth.register(body as RegisterPayload)

// Returns a string message
fetcher: (body) => auth.forgotPassword(body as ForgotPayload)

// Returns void
fetcher: async () => {
  await auth.logout();
}
```

The `Fetcher` return type is intentionally `Promise<unknown>`; do not rely on the fetcher's return type being narrow. When a plain value is returned, `onSuccess(response)` receives `response.data` equal to that value.

An object is treated as an `AxiosResponse` only when it has a `data` property **and** a numeric `status`. Anything else is wrapped.

## Complete Example â€” URL-Based (the component owns the URL)

```svelte
<script lang="ts">
  import { route } from "@/router";
  import { useGum, useGumRemember } from "@/plugins/gum";
  import { usePostsStore } from "@/stores/posts"; // example store
  import DataTable from "@/components/datatable/index.svelte";

  const gum = useGum({ title: "", body: "" });
  const store = usePostsStore();

  const ui = useGumRemember("posts.index.ui", {
    selected: [] as number[],
    formOpen: false
  });

  let searchText = $state(String(((route as any).search?.search) || ""));

  function queryParams() {
    const s: any = (route as any).search || {};
    return {
      page: Number(s.page || 1),
      size: Number(s.size || 10),
      search: String(s.search || "")
    };
  }

  function applySearch() {
    gum.get("/api/posts", {
      query: { ...queryParams(), page: 1, search: searchText },
      routePath: (route as any).pathname,
      preserveState: true,
      preserveScroll: true,
      skipFetch: true
    });
  }

  function openCreate() {
    gum.form.reset();
    ui.set((p: any) => ({ ...p, formOpen: true }));
  }

  async function submit() {
    await gum.form.post("/api/posts", undefined, {
      validate: (data: any) => (String(data.title || "").trim() ? null : { title: "Title is required" }),
      onSuccess: async () => {
        ui.set((p: any) => ({ ...p, formOpen: false }));
        await store.fetchPosts(queryParams());
      }
    });
  }

  function destroy(id: number) {
    void gum.delete(`/api/posts/${id}`, {
      onBefore: () => window.confirm("Delete this post?"),
      preserveScroll: true,
      onSuccess: async () => {
        await store.fetchPosts(queryParams());
      }
    });
  }

  // URL is source of truth: refetch when route search changes
  $effect(() => {
    void (route as any).search;
    void store.fetchPosts(queryParams());
  });
</script>

<DataTable data={store.posts} option={[10,25,50]} search={String(((route as any).search?.search) || "")}>
  {#snippet thead()}
    <th>Title</th><th>Actions</th>
  {/snippet}
  {#snippet row(td: any)}
    <td>{td.title}</td>
    <td><button type="button" onclick={() => destroy(td.id)}>Delete</button></td>
  {/snippet}
</DataTable>
```

## Complete Example â€” Store-Owned (the fetcher owns the call)

Same page, but the component never builds URLs. Each store action owns its request.

```ts
// stores/posts.ts (example)
import { axios } from "@/plugins/axios";

export function usePostsStore() {
  let posts = $state<any>({ data: [], current_page: 1, per_page: 10, last_page: 1, total: 0 });

  return {
    get posts() { return posts; },
    async index(params: Record<string, unknown>) {
      const res = await axios.get("/api/posts", { params });
      posts = res.data;
      return res;
    },
    async store(body: Record<string, unknown>) {
      return axios.post("/api/posts", body);
    }
  };
}
```

```svelte
<script lang="ts">
  import { route } from "@/router";
  import { useGum } from "@/plugins/gum";
  import { usePostsStore } from "@/stores/posts";
  import DataTable from "@/components/datatable/index.svelte";

  const gum = useGum({ title: "", body: "" });
  const store = usePostsStore();

  const queryParams = () => {
    const s: any = (route as any).search || {};
    return { page: Number(s.page || 1), size: Number(s.size || 10), search: String(s.search || "") };
  };

  async function submit() {
    await gum.form.postWith({
      fetcher: (body) => store.store(body as Record<string, unknown>),
      onSuccess: async () => { await gum.getWith({ fetcher: () => store.index(queryParams()), query: queryParams(), routePath: (route as any).pathname }); }
    });
  }

  $effect(() => { void (route as any).search; void store.index(queryParams()); });
</script>
```

### Fully fetcher-driven listing

When the store owns the list request, prefer `gum.getWith(...)` / DataTable `fetcher` mode so the same action handles fetch + URL sync. Do not also keep a separate query watcher that fetches again for the same navigation.

### Built-in `DataTable` and fetcher mode

```svelte
<DataTable data={store.posts} option={[10,25,50]} fetcher={(q) => store.index(q)}>
  {#snippet thead()}<th>Title</th>{/snippet}
  {#snippet row(td: any)}<td>{td.title}</td>{/snippet}
</DataTable>
```

- **Fetcher mode (`fetcher={...}`) â€” preferred** when a store action owns the request. DataTable calls `gum.getWith({ fetcher, query, routePath, preserveState, preserveScroll })`.
- **URL mode (no fetcher)** â€” DataTable updates the URL (`skipFetch: true`) and the page reacts to route query/search changes.
- Do not combine fetcher mode with a page-side query watcher for the same table (double fetch).

## Rules of Thumb

| Situation                                   | Use                                                                   |
| ------------------------------------------- | --------------------------------------------------------------------- |
| Listing page with pagination/search/filters | `gum.get(..., { query, routePath, skipFetch: true })` + store watcher |
| Dashboard navigation                        | `gum.get("/dashboard")`                                               |
| Login redirect                              | `gum.get("/login", { replace: true })`                                |
| Store owns the endpoint                     | `*With({ fetcher })`                                                  |
| Plain REST endpoint                         | URL-based `gum.*` / `gum.form.*`                                      |
| Form submission                             | `useGum(defaults)` + `gum.form.*`                                     |
| Navigate without a request                  | `{ skipFetch: true }`                                                 |
| Keep scroll position                        | `{ preserveScroll: true }`                                            |
| Preserve remembered UI state on navigation  | `{ preserveState: true }`                                             |
| Global spinner                              | `gum.processing`                                                      |
| Button spinner                              | `gum.form.processing`                                                 |
| "Saved" toast                               | `gum.form.recentlySuccessful`                                         |
| Upload bar                                  | `gum.form.progress` + `onProgress`                                    |
| Local validation                            | `validate` option                                                     |
| Reshape before send                         | `transform` option                                                    |
| Cancel from the UI                          | `onBefore: () => confirm(...)`                                        |
| Handle errors locally                       | pass `onError`                                                        |
| Let errors bubble                           | omit `onError`                                                        |

