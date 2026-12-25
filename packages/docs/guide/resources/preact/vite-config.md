# Vite Configuration

`src/resources/vite.config.ts` configures the Vite dev server and build for the Preact UI SPA.

```ts
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, URL } from "node:url";
import preact from "@preact/preset-vite";
import { defineConfig, loadEnv } from "vite";

const configDir = path.dirname(fileURLToPath(import.meta.url));
// When used inside nexwire engine resources (src/resources), ../../ is the engine root (.env lives there).
// When used standalone (template/views/react), local .env is used.
const projectRoot = path.resolve(configDir, "../..");
const localRoot = configDir;

function isNexwireResources(): boolean {
  // src/resources/vite.config.ts -> ../../package.json is the engine root
  try {
    const pkgPath = path.join(projectRoot, "package.json");
    const pkg = JSON.parse(fs.readFileSync(pkgPath, "utf-8"));
    return !!(pkg?.scripts?.maker || pkg?.bin?.maker || String(pkg?.name || "").includes("nexwire"));
  } catch {
    return false;
  }
}

export default defineConfig(({ mode }) => {
  // Load .env like nexwire backend does. Prefer local .env, then engine project root (when inside resources).
  const env = {
    ...(isNexwireResources() ? loadEnv(mode, projectRoot, "") : {}),
    ...loadEnv(mode, localRoot, ""),
  };

  const cacheBase = process.env.LOCALAPPDATA || process.env.TEMP || ".";
  const apiUrl = env.APP_URL || "http://localhost:3000";

  // Match nexwire default: Socket.IO is off unless SOCKET=true
  const socketEnabled = env.SOCKET === "true";

  const proxy: Record<string, any> = {
    "/api": { target: apiUrl, changeOrigin: true },
    "/health": { target: apiUrl, changeOrigin: true },
    "/storage": { target: apiUrl, changeOrigin: true },
  };

  if (socketEnabled) {
    proxy["/socket.io"] = { target: apiUrl, changeOrigin: true, ws: true, timeout: 10000 };
  }

  const inNexwire = isNexwireResources();

  return {
    define: {
      // Always stringify values when using Vite define.
      "import.meta.env.VITE_SOCKET_ENABLED": JSON.stringify(socketEnabled),
      __SOCKET_ENABLED__: JSON.stringify(socketEnabled),
      __API_URL__: JSON.stringify(apiUrl),
    },
    root: fileURLToPath(new URL(".", import.meta.url)),
    cacheDir: path.join(cacheBase, "nexwire", "vite-cache", "resources"),
    plugins: [preact()],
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
      // Nexwire expects ../../public when this is used as src/resources.
      outDir: inNexwire ? "../../public" : "dist",
      emptyOutDir: true,
    },
    server: {
      port: 5173,
      proxy,
    },
  };
});
```

## Sass

The project depends on **`sass`** (pure JavaScript) and deliberately does **not** depend on `sass-embedded`.

Vite resolves its Sass compiler in this order: `sass-embedded` first, then `sass`. `sass-embedded` downloads a native `dart-sass` executable into `node_modules`, and that binary is blocked on machines with Windows Application Control / AppLocker or a strict antivirus policy â€” the UI then fails on the first `npm run dev` with:

```text
[vite] Internal server error: [sass] spawn UNKNOWN
```

Because `sass-embedded` is an *optional peer dependency* of Vite, simply not depending on it is enough: Vite falls back to the pure-JS `sass` package, which needs no executable and works everywhere. The trade-off is slightly slower compilation for larger stylesheets.

If you hit `spawn UNKNOWN` on an older project, the fix is to drop the native package:

```bash
npm uninstall sass-embedded
npm install -D sass
```

## Key settings

| Setting               | Value                                                     | Notes                                                                                   |
| --------------------- | --------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| `root`                | Config file's directory (`new URL(".", import.meta.url)`) | Vite serves from the config directory regardless of process CWD                         |
| `@` alias             | `./src`                                                   | Maps to the UI `src/` directory (`src/resources/src/` in engine)                        |
| `outDir`              | `../../public`                                            | Build output goes to the Nexwire public directory                                       |
| `server.port`         | `5173`                                                    | Dev server port                                                                         |
| `VITE_SOCKET_ENABLED` | `JSON.stringify(env.SOCKET === "true")`                   | Boolean inlined into Pulse by both dev and build; must be stringified for Vite `define` |
| `__SOCKET_ENABLED__`  | `JSON.stringify(env.SOCKET === "true")`                   | Legacy global kept for compatibility; Pulse reads `VITE_SOCKET_ENABLED`                 |
| `__API_URL__`         | `JSON.stringify(env.APP_URL \|\| "http://localhost:3000")`| Compile-time API base URL fallback                                                      |
| `cacheDir`            | `%LOCALAPPDATA%/nexwire/vite-cache/resources`             | Offloads cache from project directory                                                   |

## Proxy

All backend requests are proxied to `env.APP_URL` to avoid CORS issues during development:

| Path         | Target        | WebSocket       |
| ------------ | ------------- | --------------- |
| `/api/*`     | `env.APP_URL` | â€”               |
| `/health`    | `env.APP_URL` | â€”               |
| `/storage/*` | `env.APP_URL` | â€”               |
| `/socket.io` | `env.APP_URL` | Yes (for Pulse) |

The `/socket.io` entry is only added when `SOCKET` is exactly `"true"`; with realtime disabled there is nothing to proxy, and Vite does not hold a websocket upgrade path open to a server that is not listening on it. This matches the backend default: an unset `SOCKET` means off.

The UI never reads `SOCKET` at runtime. `VITE_SOCKET_ENABLED` is inlined into the client by Vite in both dev and build, so `SOCKET=false` produces a no-op Pulse client even after a dev-server restart or a cached `/@vite/env` module. `__SOCKET_ENABLED__` is still emitted for compatibility, but new code should not rely on it.

## Env behavior

- `APP_URL` = backend target (e.g. `http://localhost:3000`)
- `SOCKET=true` enables socket proxy + socket flag
- `SOCKET` unset/false means realtime disabled by default

## Vue vs Preact

Only the framework plugin changes. Everything else (proxy, build output, defines, aliases, SCSS options) stays the same:

```ts
// Vue
import vue from "@vitejs/plugin-vue";
plugins: [vue()],

// Preact
import preact from "@preact/preset-vite";
plugins: [preact()];
```

