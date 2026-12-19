# Axios (React)

The React UI uses the same axios plugin contract as Vue: `src/resources/src/plugins/axios.ts`.

It is imported as a side-effect in `main.tsx` so defaults/interceptor are configured on app boot:

```ts
import "@/plugins/axios";
```

## Exports

```ts
import { axios, http } from "@/plugins/axios";
```

| Export | Use for | Behavior |
| --- | --- | --- |
| `axios` | App/backend API calls | Configured client (base URL, credentials, JSON headers, 401 redirect interceptor) |
| `http` | External/third-party APIs | Clean/plain `axios.create()` instance (no app baseURL, no app credentials/headers, no 401 redirect interceptor) |

::: warning Import rule
Do not import from the `"axios"` package directly in UI code. Import from `@/plugins/axios`.
:::

## `axios` defaults (app client)

| Setting | Value |
| --- | --- |
| `baseURL` | `VITE_API_URL` env var (or Vite proxy setup) |
| `withCredentials` | `true` |
| `Accept` | `application/json` |
| `X-Requested-With` | `XMLHttpRequest` |

## 401 interceptor (app client)

On `401` (non-auth pages), axios redirects to `/login?redirect=...` so the user returns after login.

## Usage

```ts
import { axios, http } from "@/plugins/axios";

// app API
const res = await axios.get("/api/users");

// external API
const publicRes = await http.get("https://api.example.com/data");
```

For shared full details, see [Vue Axios](/guide/resources/vue/axios).