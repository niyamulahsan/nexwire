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
