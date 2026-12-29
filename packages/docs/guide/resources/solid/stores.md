# Stores

The Solid UI uses Solid signals for state management. Stores live in `src/resources/src/stores/`.

## Auth Store

`src/resources/src/stores/auth.ts`

```ts
import { createSignal } from "solid-js";

export const [authUserSignal, setAuthUser] = createSignal<AuthUser | null>(null);
export const [authProcessing, setAuthProcessing] = createSignal(false);
export const [authInitialized, setAuthInitialized] = createSignal(false);
export const isAuthenticated = () => !!authUserSignal();

export async function bootstrapAuth(): Promise<void> { /* restore/verify session */ }
export async function login(payload: LoginPayload): Promise<string> { /* ... */ }
export async function register(payload: RegisterPayload): Promise<string> { /* ... */ }
export async function verifyEmail(payload: VerifyEmailPayload): Promise<string> { /* ... */ }
export async function forgotPassword(payload: ForgotPayload): Promise<string> { /* ... */ }
export async function resetPassword(payload: ResetPayload): Promise<string> { /* ... */ }
export async function logout(): Promise<void> { /* ... */ }
```

A convenience helper is also exported:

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
import { createSignal } from "solid-js";

export const [themeMode, setThemeMode] = createSignal<ThemeMode>("dark");
export const [sidebarCollapsed, setSidebarCollapsed] = createSignal(false);
export const themeIcon = () => (themeMode() === "dark" ? "bi bi-sun" : "bi bi-moon-stars");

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

Signal accessors are functions in Solid (e.g. `sidebarCollapsed()`, `themeMode()`).
