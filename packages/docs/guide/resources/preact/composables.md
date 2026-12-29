# Composables

Vue calls these "composables"; in Preact the equivalent is hooks/helpers.

In the current Preact template there is no `src/resources/src/composables/` folder by default. Auth helpers are exported from `src/resources/src/stores/auth.ts`.

## Auth helpers (`@/stores/auth`)

```ts
import { useAuthStore, authUser, hasRole } from "@/stores/auth";
```

### Available helpers

| Export | Description |
| --- | --- |
| `useAuthStore()` | Store helper for auth state/actions (signal-based) |
| `authUser()` | Returns current user (or `{}` fallback) |
| `hasRole(...roles)` | Role check (`name`/`title`/`slug`, case-insensitive) |
| `bootstrapAuth()/login()/logout()/...` | Direct action exports |

### Usage

```tsx
import { useAuthStore } from "@/stores/auth";

export default function Profile() {
  const auth = useAuthStore();
  if (!auth.isAuthenticated) return <div>Please log in.</div>;
  return <div>Welcome, {auth.user?.name}</div>;
}
```

## `hasRole`

```ts
import { hasRole } from "@/stores/auth";

if (hasRole("admin")) {
  // show admin panel
}

if (hasRole("admin", "editor")) {
  // user is admin OR editor
}
```

## `authUser`

```ts
import { authUser } from "@/stores/auth";

const user = authUser();
```

Returns the current user (or `{}` fallback) as a plain helper.

## Direct plugin imports

As in Vue, use plugin modules directly (no composable wrapper needed):

| Need | Import |
| --- | --- |
| Gum | `import { useGum } from "@/plugins/gum"` |
| Pulse | `import { pulse } from "@/plugins/pulse"` |
| Dialog | `import { dialog } from "@/plugins/dialog"` |
| Browser detect | `import { browserDetect } from "@/plugins/browserDetect"` |
