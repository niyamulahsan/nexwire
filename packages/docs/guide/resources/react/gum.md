# Gum

Gum is Nexwire's UI navigation/form helper (same concept as Vue): it can make API requests, track form state, normalize validation errors, and optionally sync URL/query state.

React uses the same Gum core contracts as Vue, but the form API is hook/state-based.

```ts
import { useGum, useGumRemember } from "@/plugins/gum";
```

## Mental model

- **Visit (`useGum()`)**: request/navigation helper (`get/post/put/patch/delete/visit/reload`).
- **Form (`useGum(defaults).form`)**: visit helper + form state (`data`, `errors`, `processing`, etc.).
- **Remember (`useGumRemember`)**: persist page-local state (filters/pagination) in localStorage.

## Initialization

```tsx
const gum = useGum(); // visit-only

const form = useGum({
  email: "",
  password: "",
}).form;
```

## React form shape

```ts
form.data            // current form data
form.set("email", v) // update one field
form.setData({...})  // replace/merge style setter (see implementation)
form.reset(...)      // reset fields
form.errors          // normalized validation errors
form.processing      // boolean
form.progress        // upload progress (when supported)
form.wasSuccessful   // boolean
form.recentlySuccessful // boolean
form.clearErrors(...fields?)
```

Vue difference: Vue uses reactive `form.data.x = ...` / `v-model`; React uses explicit setters.

## Visits

### Basic URL-based visit

```tsx
const gum = useGum();
await gum.get("/api/users", { params: { page: 1 } });
await gum.post("/api/users", { name: "Ada" });
```

### Navigate + API (store/fetcher-driven pattern)

```tsx
await gum.get("/posts", {
  params: q,
  preserveState: "page",
  preserveScroll: true,
  only: ["posts"],
  onSuccess: (page: any) => {
    if (page?.posts) usePostsStore.setState({ posts: page.posts });
  },
});
```

## Forms

### URL-based submit

```tsx
const form = useGum({ email: "", password: "" }).form;

function onSubmit(e: React.FormEvent) {
  e.preventDefault();
  form.post("/api/auth/login", undefined, {
    onSuccess: () => navigate("/"),
  });
}
```

```tsx
<Input label="Email" value={form.data.email}
  onChange={(e) => form.set("email", e.target.value)}
  err={form.errors.email} />
```

### Store/fetcher submit (`postWith` style)

Use this when the store owns the API call (same pattern used in auth pages).

```tsx
const form = useGum({ email: "", password: "" }).form;
const login = useAuthStore((s) => s.login);

form.postWith({
  fetcher: login,
  transform: (data) => ({ email: data.email, password: data.password }),
  onSuccess: () => navigate("/"),
  onError: (error: any) => setErr(error?.response?.data?.message || "Login failed"),
});
```

`postWith/putWith/patchWith/deleteWith` are the React form helpers for fetcher-owned submits.

## Validation errors

Gum normalizes backend validation errors into `form.errors`.

```tsx
<Input err={form.errors?.email} ... />
<InputPasswordToggle err={form.errors?.password} ... />
```

Manual control:

```ts
form.clearErrors("email");
form.clearErrors();
```

## `useGumRemember`

Persists local page state (filters/pagination) by key.

```tsx
const [params, setParams] = useGumRemember("posts-index", {
  page: 1,
  size: 10,
  search: "",
});
```

Use it with DataTable/gum visit loading so URL/query state survives navigation.

## Listing + DataTable pattern

```tsx
const [params, setParams] = useGumRemember("users-index", { page: 1, size: 10, search: "" });

const load = (overrides: Partial<typeof params> = {}) => {
  const q = { ...params, ...overrides };
  return gum.get("/users", {
    params: q,
    preserveState: "page",
    preserveScroll: true,
    only: ["users"],
    onSuccess: (page: any) => {
      if (page?.users) useUsersStore.setState({ users: page.users });
      setParams(q);
    },
  });
};
```

```tsx
<DataTable
  data={users}
  search={params.search}
  option={[10, 25, 50]}
  onNavigate={(q) => load({ page: Number(q.page || 1), size: Number(q.size || 10), search: String(q.search || "") })}
  thead={<><th>Name</th><th>Email</th></>}
  renderRow={(row: any) => (<><td>{row.name}</td><td>{row.email}</td></>)}
/>
```

## Vue vs React

| Topic | Vue | React |
| --- | --- | --- |
| Form binding | `v-model` + reactive `form.data` | `value` + `form.set(field, value)` |
| Form object | Vue reactive form (`useGum(defaults).form`) | Hook-state form (`useGum(defaults).form`) |
| Store submit | `form.postWith({ fetcher, ... })` / direct store + gum | same concept (`postWith/putWith/...`) |
| Remember | `useGumRemember(key, initial)` (Vue ref/composable) | `useGumRemember(key, initial)` returns `[value, setValue]` |
| Error display | `:err="form.errors.email"` | `err={form.errors.email}` |
| Lifecycle hooks | same option names (`onStart/onSuccess/onError/...`) | same option names |

## Notes

- Import app HTTP via `@/plugins/axios` when making raw API calls; Gum uses the same client contract.
- Keep pages thin: prefer store actions/fetchers for business API calls.
- For full backend/option semantics, Vue Gum docs are the reference baseline; React API matches the same core behavior with React-style form state.