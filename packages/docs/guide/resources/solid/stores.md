# Stores

The Solid template uses **Solid Signals** (`solid-js (signals/stores)`) for state.

Source: `src/resources/src/stores/`

## Auth store (`stores/auth.ts`)

The auth store exposes signal-backed state and actions:

- `authUserSignal`, `authProcessing`, `authInitialized`, `isAuthenticated`
- `bootstrapAuth()`, `login()`, `register()`, `logout()`, etc.
- `useAuthStore()` compat shim for component usage

Example:

```ts
import { computed, signal } from "solid-js (signals/stores)";
import { axios } from "@/plugins/axios";

export const authUserSignal = signal<AuthUser | null>(null);
export const authInitialized = signal(false);
export const isAuthenticated = computed(() => !!authUserSignal.value);

export async function bootstrapAuth(): Promise<void> {
  if (authInitialized.value) return;
  const response = await axios.get("/api/auth/me");
  authUserSignal.value = (response.data?.data || null) as AuthUser | null;
  authInitialized.value = true;
}
```

In components you can use the compat shim:

```tsx
import { useAuthStore } from "@/stores/auth";

export default function Example() {
  const auth = useAuthStore();
  return <div>{auth.isAuthenticated ? "Yes" : "No"}</div>;
}
```

## Notes

- Keep API calls in stores/actions (not in pages/components).
- Use `import { axios, http } from "@/plugins/axios"` (never import from `"axios"` package directly).
- Solid Signals are the default state pattern in this template; you can still use local component state where appropriate.
