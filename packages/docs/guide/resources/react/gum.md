# Gum (React)

`gum` is available in the React view as a hook-based helper (`useGum`) for requests, navigation state, and form submission state.

```ts
import { useGum, useGumRemember } from "@/plugins/gum";
```

## What it provides

- `useGum()` for visit/request helpers (`get/post/put/patch/delete`, fetcher variants)
- global `processing` state
- `preserveScroll`, `preserveState`, `replace`
- `useGumRemember(key, initial)` for remembered UI/query state
- `useGum(defaults)` for form helper (`data/errors/processing/...`)

## React difference (important)

Vue gum uses reactive objects; React state does not update on direct mutation.

Use:

```ts
const gum = useGum({ email: "" });
gum.form.set("email", "a@b.com");
// or
gum.form.setData({ email: "a@b.com" });
```

Do **not** rely on `gum.form.data.email = ...` for rerenders.

## Example

```ts
const gum = useGum();
await gum.get("/api/service/runs", {
  query: { page: 1, per_page: 10 },
  routePath: "/test/service-runs",
  replace: true,
  preserveState: true,
  preserveScroll: true,
  onSuccess: (res) => setData((res.data as any)?.data),
});
```
