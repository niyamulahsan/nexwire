# Stores

The React UI uses **Zustand** for state management. Stores live in `src/resources/src/stores/`.

## Auth Store

```ts
import { create } from "zustand";
import { axios } from "@/plugins/axios";

type User = { id: number | string; name?: string; email?: string; [k: string]: any };

type AuthState = {
  user: User | null;
  loading: boolean;
  initialized: boolean;
  isAuthenticated: boolean;
  bootstrap: () => Promise<void>;
  login: (payload: { email: string; password: string }) => Promise<any>;
  register: (payload: any) => Promise<any>;
  logout: () => Promise<void>;
  // other auth actions (forgot/reset/verify) follow the same pattern
};

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  loading: false,
  initialized: false,
  get isAuthenticated() { return !!get().user; } as any, // actual store uses explicit state
  bootstrap: async () => { /* restore/verify session */ },
  login: async (payload) => { /* POST /api/auth/login, set user */ },
  register: async (payload) => { /* POST /api/auth/register */ },
  logout: async () => { /* POST /api/auth/logout, clear user */ },
}));
```

Common actions (same intent as Vue):

| Action | Description |
| --- | --- |
| `bootstrap()` | Called by route guards to restore/verify session |
| `login(credentials)` | Authenticates and sets `user` |
| `register(data)` | Creates account |
| `logout()` | Clears session and redirects/clears state |
| `forgotPassword(email)` | Sends password reset link |
| `resetPassword(data)` | Resets password with token |
| `verifyEmail(data)` | Verifies email address |

## UI Store (`admin-ui`)

```ts
import { create } from "zustand";

export const useAdminUiStore = create((set) => ({
  sidebarCollapsed: false,
  themeMode: "light" as "light" | "dark" | "auto",
  toggleSidebar: () => set((s: any) => ({ sidebarCollapsed: !s.sidebarCollapsed })),
  toggleTheme: () => { /* cycles light/dark/auto */ },
}));
```

| Action | Description |
| --- | --- |
| `toggleSidebar()` | Collapses/expands dashboard sidebar |
| `toggleTheme()` | Cycles light -> dark -> auto (applies theme mode) |

## Usage

```tsx
import { useAuthStore } from "@/stores/auth";

export default function HeaderUser() {
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  return <button onClick={() => void logout()}>{user?.name}</button>;
}
```

## Vue vs React (stores)

| Topic | Vue | React |
| --- | --- | --- |
| Library | Pinia (`defineStore`) | Zustand (`create`) |
| State access | `store.user` / `storeToRefs()` | `useStore((s) => s.user)` selector |
| Computed/getters | Pinia `getters` | derived values/selectors (or state fields) |
| Actions | Pinia `actions` | functions in store object |
| Outside components | store is callable directly | `useStore.getState()` / `useStore.setState()` |

::: tip
Keep API logic in stores/actions, not in generic components. Components should receive props/callbacks.
:::