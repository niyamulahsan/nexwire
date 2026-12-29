# Axios

The UI HTTP clients live in `src/resources/src/plugins/axios.ts` and are imported as a side-effect in `main.tsx` (so defaults/interceptor are configured on app boot):

```ts
import "@/plugins/axios";
```

## Exports

`@/plugins/axios` exports two named clients:

```ts
import { axios, http } from "@/plugins/axios";
```

| Export  | Use for                   | Behavior                                                                                                        |
| ------- | ------------------------- | --------------------------------------------------------------------------------------------------------------- |
| `axios` | App/backend API calls     | Configured client (base URL, credentials, JSON headers, 401 redirect interceptor)                               |
| `http`  | External/third-party APIs | Clean/plain `axios.create()` instance (no app baseURL, no app credentials/headers, no 401 redirect interceptor) |

::: warning Import rule
Do not import from the `"axios"` package directly in UI code. Import from `@/plugins/axios`.
The template enforces this with Biome `noRestrictedImports` for `src/resources/src/**` (except `plugins/axios.ts`).
:::

## `axios` defaults (app client)

| Setting            | Value                                                                    |
| ------------------ | ------------------------------------------------------------------------ |
| `baseURL`          | `VITE_API_URL` env var (empty by default — proxied by Vite to `APP_URL`) |
| `withCredentials`  | `true` (sends cookies cross-origin)                                      |
| `Accept`           | `application/json`                                                       |
| `X-Requested-With` | `XMLHttpRequest`                                                         |

## 401 interceptor (app client)

When a response returns `401` and the current page is not an auth page, `axios` redirects to `/login` with a `redirect` query param so the user returns to the original page after login:

```ts
// Current page: /dashboard
// 401 response -> redirects to /login?redirect=%2Fdashboard
```

Auth pages (`/login`, `/register`, `/forget-password`, `/reset-password`, `/verify-email`) are excluded from the redirect.

## Usage

Use `axios` for your app API (store actions / API calls):

```ts
import { axios } from "@/plugins/axios";

const response = await axios.get("/api/users");
```

Use `http` for external APIs (no app base URL/cookies/interceptor):

```ts
import { http } from "@/plugins/axios";

const res = await http.get("https://api.example.com/public-data");
```

Use Gum for SPA-style visits/forms when appropriate:

```ts
const gum = useGum();
await gum.get("/api/users", { query: { page: 1 } });
```
