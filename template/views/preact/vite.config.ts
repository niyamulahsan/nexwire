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
