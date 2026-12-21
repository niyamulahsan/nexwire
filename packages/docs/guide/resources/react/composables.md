# Hooks / Composables

Vue calls these "composables"; in React the equivalent is custom hooks.

In the current React template, auth helpers are exported from `src/resources/src/stores/auth.ts` (there is no separate `src/resources/src/composables/` folder by default).

## `useAuth`

```ts
import { useAuth } from "@/stores/auth";
```

Typical return values:

| Property | Type | Description |
| --- | --- | --- |
| `user` | `User \| null` | Current authenticated user |
| `isAuthenticated` | `boolean` | `true` when a user is logged in |

### Usage

```tsx
import { useAuth } from "@/stores/auth";

export default function Profile() {
  const { user, isAuthenticated } = useAuth();
  if (!isAuthenticated) return null;
  return <div>Welcome, {user?.name}</div>;
}
```

## `hasRole` / `authUser`

The React auth store also exports `hasRole(...)` and `authUser()` helpers (same intent as Vue).

```ts
import { hasRole, authUser } from "@/stores/auth";

if (hasRole("admin")) {
  // show admin panel
}

const user = authUser();
```

## Vue vs React

| Topic | Vue | React |
| --- | --- | --- |
| Name | Composable (`useAuth`) | Hook/helper (`useAuth`) |
| Location | `src/resources/src/composables/useAuth.ts` | `src/resources/src/stores/auth.ts` (current template) |
| Reactivity | Vue refs/computed | Zustand selectors / store state |
| Usage | SFC `<script setup>` | function component/hook |

::: tip
For new React code, prefer direct Zustand selectors (`useAuthStore((s) => s.user)`) when simple. Use `useAuth()` when you want a small convenience API.
:::