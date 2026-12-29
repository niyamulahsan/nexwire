# Vite Configuration

`src/resources/vite.config.ts` configures the Vite dev server and build for the Solid UI SPA.

```ts
import path from "node:path";
import { fileURLToPath } from "node:url";
import solidPlugin from "@solidjs/vite-plugin";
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
    plugins: [solidPlugin()],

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

## Sass

The project depends on **`sass`** (pure JavaScript). Bootstrap SCSS deprecation noise is silenced for the current dependency set.

If you hit `spawn UNKNOWN` on an older project, the fix is to drop the native package:

```bash
npm uninstall sass-embedded
npm install -D sass
```

## Swapping the UI framework

This template is already configured for **Solid** (`@solidjs/vite-plugin`). Only the plugin line (and framework dependencies/entry) changes for other frontends. The proxy, aliases, build output, and env-loading pattern stay the same.

```ts
// Solid (this template)
import solidPlugin from "@solidjs/vite-plugin";
plugins: [solidPlugin()],

// Vue
import vue from "@vitejs/plugin-vue";
plugins: [vue()],

// React
import react from "@vitejs/plugin-react";
plugins: [react()],

// Svelte
import { svelte } from "@sveltejs/vite-plugin-svelte";
plugins: [svelte()],
```

Then use the matching framework entry point (`main.tsx` / `main.ts`) and router/stores for that frontend.

## Key settings

| Setting | Value | Notes |
| --- | --- | --- |
| `plugins` | `solidPlugin()` | Solid 2 Vite plugin |
| `base` | `UI_BASE_PATH` (normalized) | Public base path for built asset URLs |
| `@` alias | `./src` | Maps to the UI `src/` directory |
| `outDir` | `../../public` | Build output goes to the framework's public directory |
| `manifest` | `true` | Emits Vite manifest |
| `server.host` | `true` | Exposes dev server on network |
| `server.https` | enabled when `APP_URL` is `https` | Uses local cert/key from `storage/private/` |

## Proxy

Backend requests are proxied to `APP_URL` (default `http://localhost:3000`) to avoid CORS issues during development:

| Path | Target | WebSocket |
| --- | --- | --- |
| `/api/*` | `APP_URL` | — |
| `/health` | `APP_URL` | — |
| `/storage/*` | `APP_URL` | — |
| `/socket.io` | `APP_URL` | Yes (for Pulse) |

The `/socket.io` entry is only added when `SOCKET` is not `"false"` (default enabled).
