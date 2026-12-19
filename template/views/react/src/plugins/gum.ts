// ./src/resources/src/plugins/gum.ts (React)

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { axios } from "@/plugins/axios";
import type { AxiosError, AxiosProgressEvent, AxiosResponse } from "@/plugins/axios";

export type GumPluginOptions = { rememberPrefix?: string; recentlySuccessfulDuration?: number };
type GumMethod = "get" | "post" | "put" | "patch" | "delete";
type FormMethod = "post" | "put" | "patch" | "delete";
type LifecycleHooks = {
  onBefore?: () => boolean | undefined | Promise<boolean | undefined>;
  onStart?: () => void | Promise<void>;
  onProgress?: (event: AxiosProgressEvent) => void;
  onSuccess?: (response: AxiosResponse) => void | Promise<void>;
  onError?: (errors: NormalizedErrors, error: AxiosError) => void | Promise<void>;
  onFinish?: () => void | Promise<void>;
};
type Fetcher = (payload: Record<string, unknown> | FormData) => Promise<unknown>;
type GumVisitOptions = LifecycleHooks & {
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
type VisitWithFetcherOptions = Omit<GumVisitOptions, "method" | "fetcher"> & { fetcher: Fetcher };
type VisitWithFetcherDataOptions = VisitWithFetcherOptions & { data?: Record<string, unknown> | FormData };
type FormSubmitOptions<T> = LifecycleHooks & {
  validate?: (data: T) => Record<string, string> | null | undefined;
  transform?: (data: T) => Record<string, unknown> | FormData;
  fetcher?: Fetcher;
};
type FormWithFetcherOptions<T> = Omit<FormSubmitOptions<T>, "fetcher"> & { fetcher: Fetcher };
type FormErrors<T> = Partial<Record<keyof T | string, string>>;
type NormalizedErrors = Record<string, string[] | string>;
type ValidationErrorPayload = { errors?: Record<string, string[] | string>; error?: { issues?: Array<{ path?: Array<string | number>; message?: string }> } };

const config: Required<GumPluginOptions> = { rememberPrefix: "gum", recentlySuccessfulDuration: 2000 };
const routeRememberKeys = new Map<string, Set<string>>();

function normalizePath(path: string) { const clean = (path || "/").split("?")[0]; return clean || "/"; }
function registerRememberKey(path: string, key: string) {
  const routePath = normalizePath(path);
  if (!routeRememberKeys.has(routePath)) routeRememberKeys.set(routePath, new Set());
  routeRememberKeys.get(routePath)!.add(key);
}
export function clearRememberForPath(path: string) {
  const routePath = normalizePath(path);
  const keys = routeRememberKeys.get(routePath);
  if (!keys) return;
  keys.forEach((key) => localStorage.removeItem(`${config.rememberPrefix}:${key}`));
}

// global processing tracker
let activeRequests = 0;
let globalProcessing = false;
const processingListeners = new Set<() => void>();
function notifyProcessing() { processingListeners.forEach((l) => l()); }
function trackStart() { activeRequests++; const next = true; if (globalProcessing !== next) { globalProcessing = next; notifyProcessing(); } else { globalProcessing = next; } }
function trackEnd() { activeRequests = Math.max(0, activeRequests - 1); const next = activeRequests > 0; if (globalProcessing !== next) { globalProcessing = next; notifyProcessing(); } }
function subscribeProcessing(listener: () => void) { processingListeners.add(listener); return () => processingListeners.delete(listener); }
function getProcessing() { return globalProcessing; }

export function normalizeValidationErrors(payload?: ValidationErrorPayload): NormalizedErrors {
  const normalized: NormalizedErrors = { ...((payload?.errors as any) || {}) };
  const issues = payload?.error?.issues;
  if (Array.isArray(issues)) {
    issues.forEach((issue) => {
      const key = issue.path?.map(String).join(".");
      if (key) normalized[key] = String(issue.message || "Invalid value");
    });
  }
  return normalized;
}

async function runBefore(onBefore?: LifecycleHooks["onBefore"]) { const allow = await onBefore?.(); return allow !== false; }

async function restoreScroll(enabled: boolean, y: number) {
  if (!enabled || y <= 0) return;
  await new Promise((r) => requestAnimationFrame(() => r(null)));
  let stop = false;
  const cancel = () => { stop = true; };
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

function startRecentTimer(setRecently: (v: boolean) => void) {
  setRecently(true);
  setTimeout(() => setRecently(false), config.recentlySuccessfulDuration);
}

function assertSource(url: string | undefined, fetcher: Fetcher | undefined, ctx: string) {
  if (!url && !fetcher) throw new Error(`gum: ${ctx} requires either "url" or "fetcher".`);
  if ((import.meta as any).env?.DEV && url && fetcher) console.warn(`gum: ${ctx} - "url" is ignored when "fetcher" is provided.`);
}
function readScrollY(): number { return typeof window !== "undefined" ? window.scrollY : 0; }

type ExecuteOptions = { method: GumMethod; url?: string; payload: Record<string, unknown> | FormData | undefined; query?: Record<string, unknown>; fetcher?: Fetcher; onProgress?: (event: AxiosProgressEvent) => void; };
async function execute(options: ExecuteOptions): Promise<AxiosResponse> {
  if (options.fetcher) {
    const result = await options.fetcher(options.payload ?? {});
    const looksLikeResponse = result !== null && typeof result === "object" && "data" in (result as Record<string, unknown>) && typeof (result as { status?: unknown }).status === "number";
    if (looksLikeResponse) return result as AxiosResponse;
    return { data: result, status: 200, statusText: "OK", headers: {}, config: {} as any } as AxiosResponse;
  }
  return await axios.request({ method: options.method, url: options.url, params: options.query, data: options.method === "get" ? undefined : options.payload, onUploadProgress: options.onProgress });
}

export function useGumRemember<T>(key: string, initial: T) {
  const location = useLocation();
  const storageKey = `${config.rememberPrefix}:${key}`;
  registerRememberKey(location.pathname, key);
  const [value, setValue] = useState<T>(() => {
    try {
      const raw = localStorage.getItem(storageKey);
      if (raw == null) return initial;
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === "object" && !Array.isArray(parsed) && initial && typeof initial === "object" && !Array.isArray(initial)) {
        return { ...(initial as any), ...parsed };
      }
      return parsed as T;
    } catch {
      return initial;
    }
  });
  useEffect(() => { try { localStorage.setItem(storageKey, JSON.stringify(value)); } catch { } }, [storageKey, value]);
  return [value, setValue] as const;
}

function createFormApi<T extends Record<string, unknown>>(defaults: T, getState: () => T, setState: (v: T | ((p: T) => T)) => void, getErrors: () => FormErrors<T>, setErrors: (v: FormErrors<T> | ((p: FormErrors<T>) => FormErrors<T>)) => void, getMeta: () => any, setMeta: (patch: any) => void) {
  const initial = structuredClone(defaults);
  const setError = (field: keyof T | string, message: string) => setErrors((p) => ({ ...(p as any), [String(field)]: message }));
  const clearErrors = (...fields: (keyof T | string)[]) => {
    if (!fields.length) { setErrors({} as FormErrors<T>); return; }
    setErrors((p) => { const n: any = { ...(p as any) }; fields.forEach((f) => delete n[String(f)]); return n; });
  };
  const reset = (...fields: (keyof T)[]) => {
    if (!fields.length) { setState(structuredClone(initial)); clearErrors(); return; }
    setState((p) => { const n: any = { ...(p as any) }; fields.forEach((f) => { n[f] = structuredClone((initial as any)[f]); }); return n; });
    setErrors((p) => { const n: any = { ...(p as any) }; fields.forEach((f) => delete n[String(f)]); return n; });
  };
  const submitForm = async (method: FormMethod, url: string | undefined, payload: Record<string, unknown> | undefined, opts: FormSubmitOptions<T>): Promise<AxiosResponse | undefined> => {
    const { onBefore, onStart, onProgress, onSuccess, onError, onFinish, validate, transform, fetcher } = opts;
    const userOnError = onError;
    if (!(await runBefore(onBefore))) return;
    assertSource(url, fetcher, "submit");
    const validationErrors = validate?.(structuredClone(getState()));
    if (validationErrors && Object.keys(validationErrors).length > 0) {
      clearErrors();
      Object.entries(validationErrors).forEach(([k, v]) => setError(k, v));
      return;
    }
    const body = transform ? transform(structuredClone(getState())) : (payload ?? structuredClone(getState()));
    setMeta({ wasSuccessful: false, progress: null });
    clearErrors();
    setMeta({ processing: true });
    trackStart();
    try {
      await onStart?.();
      let response: AxiosResponse;
      try {
        response = await execute({ method, url, payload: body, fetcher, onProgress: (event) => { onProgress?.(event); if (event.total) setMeta({ progress: Math.round((event.loaded * 100) / event.total) }); } });
      } catch (error) {
        const err = error as AxiosError<ValidationErrorPayload>;
        const normalized = normalizeValidationErrors(err.response?.data);
        Object.entries(normalized).forEach(([k, v]) => setError(k, Array.isArray(v) ? (v[0] as string) : (v as string)));
        await userOnError?.(normalized, err);
        if (!userOnError) throw error;
        return;
      }
      setMeta({ wasSuccessful: true });
      startRecentTimer((v) => setMeta({ recentlySuccessful: v }));
      await onSuccess?.(response);
      return response;
    } finally {
      setMeta({ processing: false, progress: null });
      trackEnd();
      await onFinish?.();
    }
  };
  return { setError, clearErrors, reset, submitForm };
}

export function useGum<T extends Record<string, unknown>>(defaults?: T) {
  const location = useLocation();
  const navigate = useNavigate();
  const processing = useSyncExternalStore(subscribeProcessing, getProcessing, getProcessing);

  const [formData, setFormData] = useState<T | undefined>(() => (defaults ? structuredClone(defaults) : undefined));
  const [formErrors, setFormErrors] = useState<FormErrors<T>>({} as FormErrors<T>);
  const [formMeta, setFormMetaState] = useState({ processing: false, progress: null as number | null, wasSuccessful: false, recentlySuccessful: false });
  const formDataRef = useRef(formData);
  const formErrorsRef = useRef(formErrors);
  const formMetaRef = useRef(formMeta);
  useEffect(() => { formDataRef.current = formData; }, [formData]);
  useEffect(() => { formErrorsRef.current = formErrors; }, [formErrors]);
  useEffect(() => { formMetaRef.current = formMeta; }, [formMeta]);
  const setFormMeta = (patch: any) => setFormMetaState((p) => ({ ...p, ...patch }));

  const runVisit = useCallback(async (params: { method: GumMethod; url?: string; data?: Record<string, unknown> | FormData; query?: Record<string, unknown>; routePath?: string; replace?: boolean; preserveState?: boolean; preserveScroll?: boolean; skipFetch?: boolean; fetcher?: Fetcher; hooks?: GumVisitOptions; }) => {
    const { method, url, data, query, routePath, replace = false, preserveState = method !== "get", preserveScroll = false, skipFetch = false, fetcher, hooks = {} } = params;
    const { onBefore, onStart, onProgress, onSuccess, onError, onFinish } = hooks;
    if (!(await runBefore(onBefore))) return;
    const savedY = readScrollY();
    trackStart();
    let response: AxiosResponse | undefined;
    try {
      await onStart?.();
      if (!skipFetch) {
        assertSource(url, fetcher, "visit");
        try {
          response = await execute({ method, url, payload: data, query, fetcher, onProgress });
        } catch (error) {
          const err = error as AxiosError<ValidationErrorPayload>;
          const normalized = normalizeValidationErrors(err.response?.data);
          await onError?.(normalized, err);
          if (!onError) throw error;
          return;
        }
      }
      if (method === "get") {
        const targetPath = routePath ?? location.pathname;
        if (!preserveState) clearRememberForPath(targetPath);
        const qs = query ? ("?" + new URLSearchParams(Object.entries(query).filter(([, v]) => v !== undefined && v !== null && v !== "").map(([k, v]) => [k, String(v)])).toString()) : (routePath ? "" : location.search);
        const to = targetPath + (qs === "?" ? "" : qs);
        if (replace) navigate(to, { replace: true }); else navigate(to);
      }
      await onSuccess?.(response!);
      return response;
    } finally {
      trackEnd();
      await onFinish?.();
      await restoreScroll(preserveScroll, savedY);
    }
  }, [location.pathname, location.search, navigate]);

  const visit = useCallback((urlOrOptions: string | (GumVisitOptions & { fetcher: Fetcher }), options: GumVisitOptions = {}) => {
    if (typeof urlOrOptions === "object") {
      return runVisit({ method: urlOrOptions.method ?? "get", fetcher: urlOrOptions.fetcher, data: urlOrOptions.data, query: urlOrOptions.query, routePath: urlOrOptions.routePath, replace: urlOrOptions.replace, preserveState: urlOrOptions.preserveState, preserveScroll: urlOrOptions.preserveScroll, skipFetch: urlOrOptions.skipFetch, hooks: urlOrOptions });
    }
    return runVisit({ method: options.method ?? "get", url: urlOrOptions, data: options.data, query: options.query, routePath: options.routePath, replace: options.replace, preserveState: options.preserveState, preserveScroll: options.preserveScroll, skipFetch: options.skipFetch, fetcher: options.fetcher, hooks: options });
  }, [runVisit]);

  const api = useMemo(() => ({
    processing,
    visit,
    get: (url: string, o: GumVisitOptions = {}) => runVisit({ method: "get", url, query: o.query, routePath: o.routePath, replace: o.replace, preserveState: o.preserveState, preserveScroll: o.preserveScroll, skipFetch: o.skipFetch, fetcher: o.fetcher, hooks: o }),
    post: (url: string, data?: GumVisitOptions["data"], o: GumVisitOptions = {}) => runVisit({ method: "post", url, data, query: o.query, routePath: o.routePath, replace: o.replace, preserveState: o.preserveState, preserveScroll: o.preserveScroll, skipFetch: o.skipFetch, fetcher: o.fetcher, hooks: o }),
    put: (url: string, data?: GumVisitOptions["data"], o: GumVisitOptions = {}) => runVisit({ method: "put", url, data, query: o.query, routePath: o.routePath, replace: o.replace, preserveState: o.preserveState, preserveScroll: o.preserveScroll, skipFetch: o.skipFetch, fetcher: o.fetcher, hooks: o }),
    patch: (url: string, data?: GumVisitOptions["data"], o: GumVisitOptions = {}) => runVisit({ method: "patch", url, data, query: o.query, routePath: o.routePath, replace: o.replace, preserveState: o.preserveState, preserveScroll: o.preserveScroll, skipFetch: o.skipFetch, fetcher: o.fetcher, hooks: o }),
    delete: (url: string, o: GumVisitOptions = {}) => runVisit({ method: "delete", url, data: o.data, query: o.query, routePath: o.routePath, replace: o.replace, preserveState: o.preserveState, preserveScroll: o.preserveScroll, skipFetch: o.skipFetch, fetcher: o.fetcher, hooks: o }),
    reload: (o: GumVisitOptions = {}) => runVisit({ method: "get", url: location.pathname, query: Object.fromEntries(new URLSearchParams(location.search)) as Record<string, unknown>, replace: true, preserveState: o.preserveState, preserveScroll: o.preserveScroll, skipFetch: o.skipFetch, fetcher: o.fetcher, hooks: o }),
    getWith: (o: VisitWithFetcherOptions) => runVisit({ method: "get", query: o.query, routePath: o.routePath, replace: o.replace, preserveState: o.preserveState, preserveScroll: o.preserveScroll, skipFetch: o.skipFetch, fetcher: o.fetcher, hooks: o }),
    postWith: (o: VisitWithFetcherDataOptions) => runVisit({ method: "post", data: o.data, query: o.query, routePath: o.routePath, replace: o.replace, preserveState: o.preserveState, preserveScroll: o.preserveScroll, skipFetch: o.skipFetch, fetcher: o.fetcher, hooks: o }),
    putWith: (o: VisitWithFetcherDataOptions) => runVisit({ method: "put", data: o.data, query: o.query, routePath: o.routePath, replace: o.replace, preserveState: o.preserveState, preserveScroll: o.preserveScroll, skipFetch: o.skipFetch, fetcher: o.fetcher, hooks: o }),
    patchWith: (o: VisitWithFetcherDataOptions) => runVisit({ method: "patch", data: o.data, query: o.query, routePath: o.routePath, replace: o.replace, preserveState: o.preserveState, preserveScroll: o.preserveScroll, skipFetch: o.skipFetch, fetcher: o.fetcher, hooks: o }),
    deleteWith: (o: VisitWithFetcherDataOptions) => runVisit({ method: "delete", data: o.data, query: o.query, routePath: o.routePath, replace: o.replace, preserveState: o.preserveState, preserveScroll: o.preserveScroll, skipFetch: o.skipFetch, fetcher: o.fetcher, hooks: o }),
    reloadWith: (o: VisitWithFetcherOptions) => runVisit({ method: "get", query: (o.query ?? Object.fromEntries(new URLSearchParams(location.search))) as Record<string, unknown>, routePath: o.routePath, replace: true, preserveState: o.preserveState, preserveScroll: o.preserveScroll, skipFetch: o.skipFetch, fetcher: o.fetcher, hooks: o }),
  }), [processing, runVisit, visit, location.pathname, location.search]);

  if (defaults === undefined) return api as any;

  const initial = useMemo(() => structuredClone(defaults), []); // stable
  const formHelpers = useMemo(() => createFormApi<T>(initial, () => formDataRef.current as T, setFormData as any, () => formErrorsRef.current, setFormErrors as any, () => formMetaRef.current, setFormMeta), [initial]);
  const form = {
    data: formData as T,
    errors: formErrors as FormErrors<T>,
    progress: formMeta.progress,
    processing: formMeta.processing,
    wasSuccessful: formMeta.wasSuccessful,
    recentlySuccessful: formMeta.recentlySuccessful,
    isDirty: JSON.stringify(formData ?? {}) !== JSON.stringify(initial),
    setError: formHelpers.setError,
    clearErrors: formHelpers.clearErrors,
    reset: formHelpers.reset,
    set: (field: keyof T | string, value: any) => setFormData((p: any) => ({ ...(p || {}), [String(field)]: value })),
    setData: (patch: Partial<T> | ((prev: T) => T)) => setFormData((p: any) => (typeof patch === "function" ? (patch as any)(p) : { ...(p || {}), ...(patch as any) })),
    submit: (method: FormMethod, url: string | undefined, payload?: Record<string, unknown>, opts?: FormSubmitOptions<T>) => formHelpers.submitForm(method, url, payload, opts ?? {}),
    post: (url: string, payload?: Record<string, unknown>, opts?: FormSubmitOptions<T>) => formHelpers.submitForm("post", url, payload, opts ?? {}),
    put: (url: string, payload?: Record<string, unknown>, opts?: FormSubmitOptions<T>) => formHelpers.submitForm("put", url, payload, opts ?? {}),
    patch: (url: string, payload?: Record<string, unknown>, opts?: FormSubmitOptions<T>) => formHelpers.submitForm("patch", url, payload, opts ?? {}),
    delete: (url: string, payload?: Record<string, unknown>, opts?: FormSubmitOptions<T>) => formHelpers.submitForm("delete", url, payload, opts ?? {}),
    postWith: (o: FormWithFetcherOptions<T>) => formHelpers.submitForm("post", undefined, undefined, o),
    putWith: (o: FormWithFetcherOptions<T>) => formHelpers.submitForm("put", undefined, undefined, o),
    patchWith: (o: FormWithFetcherOptions<T>) => formHelpers.submitForm("patch", undefined, undefined, o),
    deleteWith: (o: FormWithFetcherOptions<T>) => formHelpers.submitForm("delete", undefined, undefined, o),
  };

  return { ...api, form } as any;
}

// Backward-compat alias
export function useGumForm<T extends Record<string, unknown>>(defaults: T) {
  const g = useGum(defaults) as any;
  return g.form;
}

export function useGumConfig(options: GumPluginOptions = {}) {
  if (options.rememberPrefix) config.rememberPrefix = options.rememberPrefix;
  if (typeof options.recentlySuccessfulDuration === "number") config.recentlySuccessfulDuration = options.recentlySuccessfulDuration;
}
