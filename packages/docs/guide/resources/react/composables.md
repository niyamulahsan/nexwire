# Composables

Vue calls these "composables"; in React the equivalent is hooks/helpers.

In the current React template there is no `src/resources/src/composables/` folder by default. Auth helpers are exported from `src/resources/src/stores/auth.ts`.

## `useAuth`

```ts
import { useAuth } from "@/stores/auth";

const { user, isAuthenticated } = useAuth();
```

### Return values

| Property | Type | Description |
| --- | --- | --- |
| `user` | `AuthUser \| null` | The current authenticated user |
| `isAuthenticated` | `boolean` | `true` when a user is logged in |

For actions (`login`, `logout`, `bootstrap`, etc.), use `useAuthStore()`.

### Usage

```tsx
import { useAuth } from "@/stores/auth";

export default function Profile() {
  const { user, isAuthenticated } = useAuth();
  if (!isAuthenticated) return <div>Please log in.</div>;
  return <div>Welcome, {user?.name}</div>;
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

## Auth store helpers (`@/stores/auth`)

`useAuthStore()` exposes state + actions (Zustand):

```ts
import { useAuthStore } from "@/stores/auth";

const user = useAuthStore((s) => s.user);
const login = useAuthStore((s) => s.login);
```

### Available helpers

| Export | Description |
| --- | --- |
| `useAuth()` | Minimal auth state hook (`user`, `isAuthenticated`) |
| `useAuthStore(selector)` | Zustand hook (full store/actions) |
| `authUser()` | Current user object or `{}` |
| `hasRole(...roles)` | Role check (`name`/`title`/`slug`, case-insensitive) |

## Direct plugin imports

As in Vue, use plugin modules directly (no composable wrapper needed):

| Need | Import |
| --- | --- |
| Gum | `import { useGum } from "@/plugins/gum"` |
| Pulse | `import { pulse } from "@/plugins/pulse"` |
| Dialog | `import { dialog } from "@/plugins/dialog"` |
| Browser detect | `import { browserDetect } from "@/plugins/browserDetect"` |
