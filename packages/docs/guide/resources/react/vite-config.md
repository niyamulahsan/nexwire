# Vite Config (React)

`src/resources/vite.config.ts` configures the Vite dev server and build for the React UI.

It uses the same Nexwire conventions as Vue (alias, proxy, env, build output) — the main difference is the React plugin.

```ts
import path from "node:path";
import { fileURLToPath, URL } from "node:url";
import react from "@vitejs/plugin-react";
import { defineConfig, loadEnv } from "vite";

export default defineConfig(({ mode }) => {
  // Load .env (local view env; and engine root env when used inside src/resources)
  const env = loadEnv(mode, process.cwd(), "");

  const cacheBase = process.env.LOCALAPPDATA || process.env.TEMP || ".";
  const apiUrl = env.APP_URL || "http://localhost:3000";
  const socketEnabled = env.SOCKET === "true";

  const proxy: Record<string, any> = {
    "/api": { target: apiUrl, changeOrigin: true },
    "/health": { target: apiUrl, changeOrigin: true },
    "/storage": { target: apiUrl, changeOrigin: true },
  };

  if (socketEnabled) {
    proxy["/socket.io"] = { target: apiUrl, changeOrigin: true, ws: true, timeout: 10000 };
  }

  return {
    define: {
      "import.meta.env.VITE_SOCKET_ENABLED": JSON.stringify(socketEnabled),
      __SOCKET_ENABLED__: JSON.stringify(socketEnabled),
      __API_URL__: JSON.stringify(apiUrl),
    },
    root: fileURLToPath(new URL(".", import.meta.url)),
    cacheDir: path.join(cacheBase, "nexwire", "vite-cache", "resources"),
    plugins: [react()],
    css: {
      preprocessorOptions: {
        scss: {
          quietDeps: true,
          silenceDeprecations: ["import", "if-function", "global-builtin", "color-functions", "slash-div"],
        },
      },
    },
    resolve: {
      alias: {
        "@": fileURLToPath(new URL("./src", import.meta.url)),
      },
    },
    build: {
      outDir: "../../public",
      emptyOutDir: true,
    },
    server: {
      port: 5173,
      proxy,
    },
  };
});
```

## Key settings

| Setting               | Value                                         | Notes                                  |
| --------------------- | --------------------------------------------- | -------------------------------------- |
| `root`                | config directory                              | Vite serves from `src/resources/`      |
| `@` alias             | `./src`                                       | Maps to `src/resources/src/`           |
| `outDir`              | `../../public`                                | Build output goes to engine public dir |
| `server.port`         | `5173`                                        | Dev server port                        |
| `VITE_SOCKET_ENABLED` | `JSON.stringify(env.SOCKET === "true")`       | Inlined for client socket behavior     |
| `__SOCKET_ENABLED__`  | same                                          | Legacy compatibility define            |
| `__API_URL__`         | `JSON.stringify(env.APP_URL)`                 | Compile-time API base URL              |
| `cacheDir`            | `%LOCALAPPDATA%/nexwire/vite-cache/resources` | Keeps cache outside project            |

## Proxy

All backend requests are proxied to `env.APP_URL` during development:

| Path         | Target        | WebSocket                     |
| ------------ | ------------- | ----------------------------- |
| `/api/*`     | `env.APP_URL` | —                             |
| `/health`    | `env.APP_URL` | —                             |
| `/storage/*` | `env.APP_URL` | —                             |
| `/socket.io` | `env.APP_URL` | Yes (only when `SOCKET=true`) |

`/socket.io` is added only when `SOCKET` is exactly `"true"`.

## Env behavior

- `APP_URL` = backend target (e.g. `http://localhost:3000`)
- `SOCKET=true` enables socket proxy + socket flag
- `SOCKET` unset/false means realtime disabled by default

For local React view testing:
- engine `.env`: `UI=false`
- view `.env`: `APP_URL=http://localhost:3000`, `SOCKET=false`

## Vue vs React

Only the framework plugin changes:

```ts
// Vue
import vue from "@vitejs/plugin-vue";
plugins: [vue()];

// React
import react from "@vitejs/plugin-react";
plugins: [react()];
```

Everything else (proxy, build output, defines, aliases, SCSS options) stays the same.