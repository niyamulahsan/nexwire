# Vite Configuration

`src/resources/vite.config.ts` configures the Vite dev server and build for the Svelte UI SPA.

## `svelte.config.js`

The Svelte template also includes `src/resources/svelte.config.js` (Svelte compiler config). It is **`.js` (ESM)** with a JSDoc type annotation — this is the common/default Svelte config format and is loaded directly by tooling.

```js
/** @type {{ compilerOptions?: import('svelte/compiler').CompileOptions }} */
const config = {
  compilerOptions: {
    warningFilter: (warning) => !warning.code.startsWith("a11y_")
  }
};

export default config;
```

Why not `.ts`? It can be done in some setups, but `.js` + JSDoc keeps tooling simple (no extra config-loading step). If you prefer TS, only do it when your Svelte/Vite toolchain is configured to load it.

**Lint/format:** this template uses **Biome** (`npm run lint`, `npm run format`), not Svelte-specific ESLint/Prettier plugins.

```ts
import path from "node:path";
import { fileURLToPath } from "node:url";
import { svelte } from "@sveltejs/vite-plugin-svelte";
import { defineConfig, loadEnv } from "vite";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function normalizeBasePath(value: string | undefined): string {
  const raw = (value ?? "").trim();
  if (!raw) return "/";

  const withLeadingSlash = raw.startsWith("/") ? raw : `/${raw}`;
  return withLeadingSlash.endsWith("/") ? withLeadingSlash : `${withLeadingSlash}/`;
}

export default defineConfig(({ mode }) => {
  // Load .env from project root (two levels up from src/resources/)
  const env = loadEnv(mode, path.resolve(__dirname, "../.."), "");

  const isHttps = (env.APP_URL ?? "").startsWith("https");
  const base = normalizeBasePath(env.UI_BASE_PATH);
  const backendTarget = (env.APP_URL ?? "http://localhost:3000").replace(/\/+$/, "");
  const socketEnabled = (env.SOCKET ?? "true") === "true";

  return {
    plugins: [svelte()],

    // Public base path for built asset URLs.
    base,

    // Dev server
    server: {
      host: true,
      https: isHttps
        ? {
            key: path.resolve(__dirname, "../../storage/private/localhost-key.pem"),
            cert: path.resolve(__dirname, "../../storage/private/localhost.pem")
          }
        : undefined,
      proxy: {
        "/api": backendTarget,
        "/health": backendTarget,
        "/storage": backendTarget,
        ...(socketEnabled ? { "/socket.io": { target: backendTarget, ws: true } } : {})
      }
    },

    // SCSS (Bootstrap)
    css: {
      preprocessorOptions: {
        scss: {
          silenceDeprecations: ["import", "if-function", "global-builtin", "color-functions"]
        }
      }
    },

    // Path alias
    resolve: {
      alias: {
        "@": path.resolve(__dirname, "./src")
      }
    },

    // Production build output goes to public/ so the backend can serve it
    build: {
      outDir: "../../public",
      emptyOutDir: false,
      manifest: true,
      rollupOptions: {
        input: path.resolve(__dirname, "index.html")
      }
    }
  };
});
```

## Key settings

| Setting        | Value                             | Notes                                       |
| -------------- | --------------------------------- | ------------------------------------------- |
| `plugins`      | `svelte()`                        | Svelte 5 Vite plugin                        |
| `base`         | `UI_BASE_PATH` (normalized)       | Public base path for built asset URLs       |
| `@` alias      | `./src`                           | Maps to the UI `src/` directory             |
| `outDir`       | `../../public`                    | Build output served by the backend          |
| `manifest`     | `true`                            | Emits Vite manifest                         |
| `server.host`  | `true`                            | Exposes dev server on network               |
| `server.https` | enabled when `APP_URL` is `https` | Uses local cert/key from `storage/private/` |

## Proxy

Backend requests are proxied to `APP_URL` (default `http://localhost:3000`) to avoid CORS issues during development:

| Path         | Target    | WebSocket       |
| ------------ | --------- | --------------- |
| `/api/*`     | `APP_URL` | —               |
| `/health`    | `APP_URL` | —               |
| `/storage/*` | `APP_URL` | —               |
| `/socket.io` | `APP_URL` | Yes (for Pulse) |

The `/socket.io` entry is only added when `SOCKET` is not `"false"` (default enabled).
