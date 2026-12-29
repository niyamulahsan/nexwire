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
// When used standalone (template/views/preact), local .env is used.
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
        "react": "preact/compat",
        "react-dom/test-utils": "preact/test-utils",
        "react-dom": "preact/compat",
        "react/jsx-runtime": "preact/jsx-runtime",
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

If you hit `spawn UNKNOWN` on an older project, the fix is to drop the native package:

```bash
npm uninstall sass-embedded
npm install -D sass
```

## Swapping the UI framework

This template is already configured for **Preact** (`@preact/preset-vite`). Only the plugin line (and framework dependencies/entry) changes for other frontends. The proxy, aliases, build output, and env-loading pattern stay the same.

```ts
// Preact (this template)
import preact from "@preact/preset-vite";
plugins: [preact()],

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

| Setting               | Value                                             | Notes                                                           |
| --------------------- | ------------------------------------------------- | --------------------------------------------------------------- |
| `root`                | Config file directory                             | Vite serves from the config directory regardless of process CWD |
| `@` alias             | `./src`                                           | Maps to the UI `src/` directory                                 |
| `react` aliases       | `preact/compat`                                   | Compatibility for libraries that import React                   |
| `outDir`              | `../../public` (in Nexwire) / `dist` (standalone) | Build output for engine vs standalone use                       |
| `server.port`         | `5173`                                            | Dev server port                                                 |
| `VITE_SOCKET_ENABLED` | `JSON.stringify(env.SOCKET === "true")`           | Inlined into the client by Vite                                 |

## Proxy

All backend requests are proxied to `env.APP_URL` to avoid CORS issues during development:

| Path         | Target        | WebSocket       |
| ------------ | ------------- | --------------- |
| `/api/*`     | `env.APP_URL` | —               |
| `/health`    | `env.APP_URL` | —               |
| `/storage/*` | `env.APP_URL` | —               |
| `/socket.io` | `env.APP_URL` | Yes (for Pulse) |

The `/socket.io` entry is only added when `SOCKET` is exactly `"true"`.
