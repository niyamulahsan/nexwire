# Stores

The Svelte UI uses Svelte 5 runes in `.svelte.ts` modules for state management. Stores live in `src/resources/src/stores/`.

## Auth Store

`src/resources/src/stores/auth.svelte.ts`

```ts
let _user = $state<AuthUser | null>(null);
let _processing = $state(false);
let _initialized = $state(false);

export function authUser() { return _user ?? ({} as AuthUser); }
export function authUserOrNull() { return _user; }
export function isAuthenticated() { return !!_user; }
export function authProcessing() { return _processing; }
export function authInitialized() { return _initialized; }

export async function bootstrapAuth(): Promise<void> { /* restore/verify session */ }
export async function login(payload: LoginPayload): Promise<string> { /* ... */ }
export async function register(payload: RegisterPayload): Promise<string> { /* ... */ }
export async function verifyEmail(payload: VerifyEmailPayload): Promise<string> { /* ... */ }
export async function forgotPassword(payload: ForgotPayload): Promise<string> { /* ... */ }
export async function resetPassword(payload: ResetPayload): Promise<string> { /* ... */ }
export async function logout(): Promise<void> { /* ... */ }
export function hasRole(...wanted: string[]): boolean { /* ... */ }

export const authStore = {
  get user() { return _user; },
  get isAuthenticated() { return isAuthenticated(); },
  get processing() { return _processing; },
  get initialized() { return _initialized; },
  syncUser,
  bootstrap: bootstrapAuth,
  login,
  register,
  verifyEmail,
  forgotPassword,
  resetPassword,
  logout
};
```

| Action | Description |
| --- | --- |
| `bootstrapAuth()` / `authStore.bootstrap()` | Restores/verifies the session (deduped while in flight) |
| `login(payload)` | Authenticates and sets user |
| `register(payload)` | Creates a new account |
| `logout()` | Clears session and user state |
| `forgotPassword(payload)` | Sends password reset link |
| `resetPassword(payload)` | Resets password with token |
| `verifyEmail(payload)` | Verifies email address |
| `hasRole(...roles)` | Checks current user roles |
| `syncUser(value)` | Sets the current user manually |

## UI Store

`src/resources/src/stores/admin-ui.svelte.ts`

```ts
let _themeMode = $state<ThemeMode>("dark");
let _sidebarCollapsed = $state(false);

export function themeMode() { return _themeMode; }
export function sidebarCollapsed() { return _sidebarCollapsed; }
export function themeIcon() { return _themeMode === "dark" ? "bi bi-sun" : "bi bi-moon-stars"; }

export function initTheme() { /* read/apply saved theme */ }
export function toggleTheme() { /* light <-> dark */ }
export function toggleSidebar() { /* desktop collapse / mobile offcanvas */ }
export function closeSidebar() { /* close/collapse sidebar */ }
```

| Action | Description |
| --- | --- |
| `initTheme()` | Applies saved theme (`localStorage`) to the document |
| `toggleTheme()` | Toggles light/dark theme |
| `toggleSidebar()` | Toggles sidebar (desktop collapse / mobile offcanvas) |
| `closeSidebar()` | Closes/collapses the sidebar |

In Svelte components, call these functions/getters directly (e.g. `sidebarCollapsed()`, `themeMode()`).
