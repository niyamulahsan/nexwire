// Shared gum core (framework-agnostic). Vue/React wrappers provide routing + reactivity.

import { axios } from "@/plugins/axios";
import type { AxiosError, AxiosProgressEvent, AxiosResponse } from "@/plugins/axios";

/* -------------------------------------------------------------------------- */
/* Types                                                                      */
/* -------------------------------------------------------------------------- */

export type GumPluginOptions = {
  rememberPrefix?: string;
  recentlySuccessfulDuration?: number;
};

export type GumMethod = "get" | "post" | "put" | "patch" | "delete";
export type FormMethod = "post" | "put" | "patch" | "delete";

export type LifecycleHooks = {
  onBefore?: () => boolean | undefined | Promise<boolean | undefined>;
  onStart?: () => void | Promise<void>;
  onProgress?: (event: AxiosProgressEvent) => void;
  onSuccess?: (response: AxiosResponse) => void | Promise<void>;
  onError?: (errors: NormalizedErrors, error: AxiosError) => void | Promise<void>;
  onFinish?: () => void | Promise<void>;
};

/**
 * A fetcher returns either an AxiosResponse or any plain payload.
 * Gum wraps plain values into `{ data, status: 200 }`, so store methods
 * returning `Promise<string>` / `Promise<User>` work without a wrapper.
 */
export type Fetcher = (payload: Record<string, unknown> | FormData) => Promise<unknown>;

export type GumVisitOptions = LifecycleHooks & {
  method?: GumMethod;
  data?: Record<string, unknown> | FormData;
  query?: Record<string, unknown>;
  routePath?: string;
  replace?: boolean;
  preserveState?: boolean;
  preserveScroll?: boolean;
  skipFetch?: boolean;
  fetcher?: Fetcher;
};

/** URL-less visit: fetcher REQUIRED, method injected by the helper. */
export type VisitWithFetcherOptions = Omit<GumVisitOptions, "method" | "fetcher"> & { fetcher: Fetcher };
/** For body-carrying methods (post/put/patch/delete). */
export type VisitWithFetcherDataOptions = VisitWithFetcherOptions & {
  data?: Record<string, unknown> | FormData;
};

export type FormSubmitOptions<T> = LifecycleHooks & {
  validate?: (data: T) => Record<string, string> | null | undefined;
  transform?: (data: T) => Record<string, unknown> | FormData;
  fetcher?: Fetcher;
};

/** URL-less form submit: fetcher REQUIRED, method injected by the helper. */
export type FormWithFetcherOptions<T> = Omit<FormSubmitOptions<T>, "fetcher"> & { fetcher: Fetcher };

export type FormErrors<T> = Partial<Record<keyof T | string, string>>;
export type NormalizedErrors = Record<string, string[] | string>;

export type ValidationErrorPayload = {
  errors?: Record<string, string[] | string>;
  error?: { issues?: Array<{ path?: Array<string | number>; message?: string }> };
};

/* -------------------------------------------------------------------------- */
/* Config + registry                                                          */
/* -------------------------------------------------------------------------- */

export const gumConfig: Required<GumPluginOptions> = {
  rememberPrefix: "gum",
  recentlySuccessfulDuration: 2000,
};

const routeRememberKeys = new Map<string, Set<string>>();

export function normalizePath(path: string) {
  const clean = (path || "/").split("?")[0];
  return clean || "/";
}

export function registerRememberKey(path: string, key: string) {
  const routePath = normalizePath(path);
  if (!routeRememberKeys.has(routePath)) routeRememberKeys.set(routePath, new Set());
  routeRememberKeys.get(routePath)!.add(key);
}

export function clearRememberForPath(path: string) {
  const routePath = normalizePath(path);
  const keys = routeRememberKeys.get(routePath);
  if (!keys) return;
  keys.forEach((key) => localStorage.removeItem(`${gumConfig.rememberPrefix}:${key}`));
}

/* -------------------------------------------------------------------------- */
/* Global processing tracker (shared across all useGum() instances)           */
/* -------------------------------------------------------------------------- */

let activeRequests = 0;
let globalProcessing = false;
const processingListeners = new Set<() => void>();

function notifyProcessing() {
  processingListeners.forEach((listener) => listener());
}

export const processingStore = {
  get: () => globalProcessing,
  subscribe: (listener: () => void) => {
    processingListeners.add(listener);
    return () => processingListeners.delete(listener);
  },
  start() {
    activeRequests++;
    globalProcessing = true;
    notifyProcessing();
  },
  end() {
    activeRequests = Math.max(0, activeRequests - 1);
    const next = activeRequests > 0;
    if (globalProcessing !== next || !next) {
      globalProcessing = next;
      notifyProcessing();
    }
  },
};

/* -------------------------------------------------------------------------- */
/* Small shared helpers                                                       */
/* -------------------------------------------------------------------------- */

export function normalizeValidationErrors(payload?: ValidationErrorPayload): NormalizedErrors {
  const normalized: NormalizedErrors = { ...(payload?.errors as NormalizedErrors | undefined) };
  const issues = payload?.error?.issues;
  if (Array.isArray(issues)) {
    issues.forEach((issue) => {
      const key = issue.path?.map(String).join(".");
      if (key) normalized[key] = String(issue.message || "Invalid value");
    });
  }
  return normalized;
}

export async function runBefore(onBefore?: LifecycleHooks["onBefore"]) {
  const allow = await onBefore?.();
  return allow !== false;
}

export async function restoreScroll(enabled: boolean, y: number) {
  if (!enabled || y <= 0) return;
  await new Promise((r) => requestAnimationFrame(() => r(null)));
  // Restore once, then keep re-applying while the document is still settling.
  let stop = false;
  const cancel = () => {
    stop = true;
  };
  window.addEventListener("wheel", cancel, { passive: true, once: true });
  window.addEventListener("touchstart", cancel, { passive: true, once: true });
  const deadline = performance.now() + 800;
  const apply = () => {
    window.scrollTo({ top: y, behavior: "instant" as ScrollBehavior });
    if (stop || Math.abs(window.scrollY - y) < 1 || performance.now() > deadline) {
      window.removeEventListener("wheel", cancel);
      window.removeEventListener("touchstart", cancel);
      return;
    }
    requestAnimationFrame(apply);
  };
  requestAnimationFrame(apply);
}

export function startRecentTimer(setRecently: (value: boolean) => void) {
  setRecently(true);
  setTimeout(() => setRecently(false), gumConfig.recentlySuccessfulDuration);
}

export function assertSource(url: string | undefined, fetcher: Fetcher | undefined, ctx: string) {
  if (!url && !fetcher) {
    throw new Error(
      `gum: ${ctx} requires either "url" or "fetcher". Pass a URL for axios, or a fetcher (e.g. a store method) to delegate the call.`,
    );
  }
  if ((import.meta as any).env?.DEV && url && fetcher) {
    console.warn(`gum: ${ctx} - "url" is ignored when "fetcher" is provided.`);
  }
}

/** Read the current scroll position - plain read, no per-instance listeners. */
export function readScrollY(): number {
  return typeof window !== "undefined" ? window.scrollY : 0;
}

/* -------------------------------------------------------------------------- */
/* Shared core executor - dumb transport, never swallows errors               */
/* -------------------------------------------------------------------------- */

export type ExecuteOptions = {
  method: GumMethod;
  url?: string;
  payload: Record<string, unknown> | FormData | undefined;
  query?: Record<string, unknown>;
  fetcher?: Fetcher;
  onProgress?: (event: AxiosProgressEvent) => void;
};

/**
 * Execute the network call. Throws on error - the caller normalizes and
 * decides whether to rethrow based on whether `onError` was provided.
 */
export async function execute(options: ExecuteOptions): Promise<AxiosResponse> {
  if (options.fetcher) {
    const result = await options.fetcher(options.payload ?? {});
    const looksLikeResponse =
      result !== null &&
      typeof result === "object" &&
      "data" in (result as Record<string, unknown>) &&
      typeof (result as { status?: unknown }).status === "number";
    if (looksLikeResponse) return result as AxiosResponse;
    return { data: result, status: 200, statusText: "OK", headers: {}, config: {} as any } as AxiosResponse;
  }

  return await axios.request({
    method: options.method,
    url: options.url,
    params: options.query,
    data: options.method === "get" ? undefined : options.payload,
    onUploadProgress: options.onProgress,
  });
}
