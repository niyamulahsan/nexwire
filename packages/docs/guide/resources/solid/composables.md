# Composables

Vue calls these "composables"; in Solid the equivalent is hooks/helpers.

In the current Solid template there is no `src/resources/src/composables/` folder by default. Auth helpers are exported from `src/resources/src/stores/auth.ts`.

## `useAuth`

```ts
import { useAuth } from "@/stores/auth";

const auth = useAuth();
```

### Return values

| Property | Type | Description |
| --- | --- | --- |
| `user` | `AuthUser \| null` (getter) | The current authenticated user |
| `isAuthenticated` | `boolean` (getter) | `true` when a user is logged in |

For actions (`login`, `logout`, `bootstrap`, etc.), use `useAuthStore()`.

### Usage

```tsx
import { useAuth } from "@/stores/auth";

export default function Profile() {
  const auth = useAuth();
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

Returns the current user (or `{}` fallback) as a plain helper (useful outside reactive components).

## Auth store helpers (`@/stores/auth`)

`useAuthStore()` exposes state + actions:

```ts
import { useAuthStore } from "@/stores/auth";

const auth = useAuthStore();
await auth.bootstrap();
await auth.login({ email, password });
await auth.logout();
```

### Available helpers

| Export | Description |
| --- | --- |
| `useAuth()` | Minimal auth state helper (`user`, `isAuthenticated`) |
| `useAuthStore()` | Full auth store helper (state + actions) |
| `authUser()` | Current user object or `{}` |
| `hasRole(...roles)` | Role check (`name`/`title`/`slug`, case-insensitive) |
| `bootstrapAuth()/login()/logout()/...` | Direct action exports |

## Direct plugin imports

As in Vue, use plugin modules directly (no composable wrapper needed):

| Need | Import |
| --- | --- |
| Gum | `import { useGum } from "@/plugins/gum"` |
| Pulse | `import { pulse } from "@/plugins/pulse"` |
| Dialog | `import { dialog } from "@/plugins/dialog"` |
| Browser detect | `import { browserDetect } from "@/plugins/browserDetect"` |
