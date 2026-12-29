# Stores

The Preact UI uses Preact Signals for state management. Stores live in `src/resources/src/stores/`.

## Auth Store

`src/resources/src/stores/auth.ts`

```ts
import { computed, signal } from "@preact/signals";
import { axios } from "@/plugins/axios";

export const authUserSignal = signal<AuthUser | null>(null);
export const authProcessing = signal(false);
export const authInitialized = signal(false);
export const isAuthenticated = computed(() => !!authUserSignal.value);

export async function bootstrapAuth(): Promise<void> { /* restore/verify session */ }
export async function login(payload: LoginPayload): Promise<string> { /* ... */ }
export async function register(payload: RegisterPayload): Promise<string> { /* ... */ }
export async function verifyEmail(payload: VerifyEmailPayload): Promise<string> { /* ... */ }
export async function forgotPassword(payload: ForgotPayload): Promise<string> { /* ... */ }
export async function resetPassword(payload: ResetPayload): Promise<string> { /* ... */ }
export async function logout(): Promise<void> { /* ... */ }
```

The store also exports a `useAuthStore()` helper for component usage.

```ts
import { useAuthStore } from "@/stores/auth";

const auth = useAuthStore();
await auth.login(payload);
```

| Action                    | Description                                             |
| ------------------------- | ------------------------------------------------------- |
| `bootstrapAuth()`         | Restores/verifies the session (deduped while in flight) |
| `login(payload)`          | Authenticates and sets user                             |
| `register(payload)`       | Creates a new account                                   |
| `logout()`                | Clears session and user state                           |
| `forgotPassword(payload)` | Sends password reset link                               |
| `resetPassword(payload)`  | Resets password with token                              |
| `verifyEmail(payload)`    | Verifies email address                                  |

## UI Store

`src/resources/src/stores/admin-ui.ts`

```ts
import { computed, signal } from "@preact/signals";

export const themeMode = signal<ThemeMode>("dark");
export const sidebarCollapsed = signal(false);
export const themeIcon = computed(() => (themeMode.value === "dark" ? "bi bi-sun" : "bi bi-moon-stars"));

export function initTheme() { /* read/apply saved theme */ }
export function toggleTheme() { /* light <-> dark */ }
export function toggleSidebar() { /* desktop collapse / mobile offcanvas */ }
export function closeSidebar() { /* close/collapse sidebar */ }
```

| Action            | Description                                           |
| ----------------- | ----------------------------------------------------- |
| `initTheme()`     | Applies saved theme (`localStorage`) to the document  |
| `toggleTheme()`   | Toggles light/dark theme                              |
| `toggleSidebar()` | Toggles sidebar (desktop collapse / mobile offcanvas) |
| `closeSidebar()`  | Closes/collapses the sidebar                          |

Signal values are read/written via `.value` (e.g. `sidebarCollapsed.value`).
