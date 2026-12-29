# Composables

Vue calls these "composables"; in Svelte the equivalent is helpers/stores/modules.

In the current Svelte template there is no `src/resources/src/composables/` folder by default. Auth helpers are exported from `src/resources/src/stores/auth.svelte.ts`.

## Auth helpers (`@/stores/auth.svelte`)

```ts
import {
  authUser,
  authUserOrNull,
  isAuthenticated,
  hasRole,
  bootstrapAuth,
  login,
  logout
} from "@/stores/auth.svelte";
```

### Available helpers

| Export | Description |
| --- | --- |
| `authUser()` | Returns current user (or `{}` fallback) |
| `authUserOrNull()` | Returns current user or `null` |
| `isAuthenticated()` | `true` when a user is logged in |
| `hasRole(...roles)` | Role check (`name`/`title`/`slug`, case-insensitive) |
| `bootstrapAuth()` | Restore/verify session |
| `login()/logout()/...` | Auth actions (see Stores page) |

### Usage

```svelte
<script lang="ts">
  import { authUser, isAuthenticated } from "@/stores/auth.svelte";
</script>

{#if isAuthenticated()}
  <div>Welcome, {authUser()?.name}</div>
{:else}
  <div>Please log in.</div>
{/if}
```

## `hasRole`

```ts
import { hasRole } from "@/stores/auth.svelte";

if (hasRole("admin")) {
  // show admin panel
}

if (hasRole("admin", "editor")) {
  // user is admin OR editor
}
```

## Direct plugin imports

As in Vue, use plugin modules directly (no composable wrapper needed):

| Need | Import |
| --- | --- |
| Gum | `import { useGum } from "@/plugins/gum"` |
| Pulse | `import { pulse } from "@/plugins/pulse"` |
| Dialog | `import { dialog } from "@/plugins/dialog"` |
| Browser detect | `import { browserDetect } from "@/plugins/browserDetect"` |
