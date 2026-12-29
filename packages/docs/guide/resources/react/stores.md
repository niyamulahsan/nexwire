# Stores

The React UI uses Zustand for state management. Stores live in `src/resources/src/stores/`.

## Auth Store

`src/resources/src/stores/auth.ts`

```ts
import { create } from "zustand";
import { axios } from "@/plugins/axios";

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  isAuthenticated: false,
  processing: false,
  initialized: false,

  syncUser: (value) => set({ user: value, isAuthenticated: !!value }),
  bootstrap: async () => { /* restore/verify session via /api/auth/me */ },
  login: async (payload) => { /* POST /api/auth/login */ },
  register: async (payload) => { /* POST /api/auth/register */ },
  verifyEmail: async (payload) => { /* POST /api/auth/verify-email */ },
  forgotPassword: async (payload) => { /* POST /api/auth/forgot-password */ },
  resetPassword: async (payload) => { /* POST /api/auth/reset-password */ },
  logout: async () => { /* POST /api/auth/logout and clear user */ },
}));
```

| Action                    | Description                                                                     |
| ------------------------- | ------------------------------------------------------------------------------- |
| `bootstrap()`             | Restores/verifies the session (called by route guards; deduped while in flight) |
| `login(payload)`          | Authenticates and sets `user`                                                   |
| `register(payload)`       | Creates a new account                                                           |
| `logout()`                | Clears session and user state                                                   |
| `forgotPassword(payload)` | Sends password reset link                                                       |
| `resetPassword(payload)`  | Resets password with token                                                      |
| `verifyEmail(payload)`    | Verifies email address                                                          |

## UI Store

`src/resources/src/stores/admin-ui.ts`

```ts
import { create } from "zustand";

export const useAdminUiStore = create((set, get) => ({
  themeMode: "dark",
  sidebarCollapsed: false,

  initTheme: () => { /* read/apply saved theme */ },
  toggleTheme: () => { /* light <-> dark */ },
  toggleSidebar: () => { /* desktop collapse / mobile offcanvas */ },
  closeSidebar: () => { /* close mobile offcanvas or collapse desktop */ },
}));
```

| Action            | Description                                           |
| ----------------- | ----------------------------------------------------- |
| `initTheme()`     | Applies saved theme (`localStorage`) to the document  |
| `toggleTheme()`   | Toggles light/dark theme                              |
| `toggleSidebar()` | Toggles sidebar (desktop collapse / mobile offcanvas) |
| `closeSidebar()`  | Closes/collapses the sidebar                          |

Usage:

```tsx
import { useAuthStore } from "@/stores/auth";

const user = useAuthStore((s) => s.user);
const logout = useAuthStore((s) => s.logout);
```
