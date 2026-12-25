// ./src/resources/src/plugins/gum.ts (React)

import { useSyncExternalStore } from "preact/compat";
import { useCallback, useEffect, useMemo, useRef, useState } from "preact/hooks";
import { useLocation } from "preact-iso";
import type { AxiosError, AxiosProgressEvent, AxiosResponse } from "@/plugins/axios";
import {
  assertSource,
  clearRememberForPath,
  execute,
  type Fetcher,
  type FormMethod,
  type FormSubmitOptions,
  type FormWithFetcherOptions,
  type GumMethod,
  type GumPluginOptions,
  type GumVisitOptions,
  gumConfig,
  type NormalizedErrors,
  normalizeValidationErrors,
  processingStore,
  readScrollY,
  registerRememberKey,
  restoreScroll,
  runBefore,
  startRecentTimer,
  type ValidationErrorPayload,
  type VisitWithFetcherDataOptions,
  type VisitWithFetcherOptions
} from "./core";

export type { GumPluginOptions, NormalizedErrors } from "./core";
export { clearRememberForPath, normalizeValidationErrors } from "./core";

type FormErrors<T> = Partial<Record<keyof T | string, string>>;

export function useGumRemember<T>(key: string, initial: T) {
  const location = useLocation();
  const storageKey = `${gumConfig.rememberPrefix}:${key}`;
  registerRememberKey(location.path, key);
  const [value, setValue] = useState<T>(() => {
    try {
      if (typeof window === "undefined") return initial;
      const raw = localStorage.getItem(storageKey);
      if (raw == null) return initial;
      const parsed = JSON.parse(raw);
      if (
        parsed &&
        typeof parsed === "object" &&
        !Array.isArray(parsed) &&
        initial &&
        typeof initial === "object" &&
        !Array.isArray(initial)
      ) {
        return { ...(initial as any), ...parsed };
      }
      return parsed as T;
    } catch {
      return initial;
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(value));
    } catch {}
  }, [storageKey, value]);
  useEffect(() => {
    if (typeof window === "undefined") return;
    const onStorage = (e: StorageEvent) => {
      if (e.key !== storageKey) return;
      try {
        if (e.newValue == null) {
          setValue(initial);
          return;
        }
        const parsed = JSON.parse(e.newValue);
        if (
          parsed &&
          typeof parsed === "object" &&
          !Array.isArray(parsed) &&
          initial &&
          typeof initial === "object" &&
          !Array.isArray(initial)
        ) {
          setValue({ ...(initial as any), ...parsed });
          return;
        }
        setValue(parsed as T);
      } catch {
        setValue(initial);
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [storageKey]);
  return [value, setValue] as const;
}

function createFormApi<T extends Record<string, unknown>>(
  defaults: T,
  getState: () => T,
  setState: (v: T | ((p: T) => T)) => void,
  _getErrors: () => FormErrors<T>,
  setErrors: (v: FormErrors<T> | ((p: FormErrors<T>) => FormErrors<T>)) => void,
  _getMeta: () => any,
  setMeta: (patch: any) => void
) {
  const initial = structuredClone(defaults);
  const setError = (field: keyof T | string, message: string) => setErrors((p) => ({ ...(p as any), [String(field)]: message }));
  const clearErrors = (...fields: (keyof T | string)[]) => {
    if (!fields.length) {
      setErrors({} as FormErrors<T>);
      return;
    }
    setErrors((p) => {
      const n: any = { ...(p as any) };
      fields.forEach((f) => delete n[String(f)]);
      return n;
    });
  };
  const reset = (...fields: (keyof T)[]) => {
    if (!fields.length) {
      setState(structuredClone(initial));
      clearErrors();
      return;
    }
    setState((p) => {
      const n: any = { ...(p as any) };
      fields.forEach((f) => {
        n[f] = structuredClone((initial as any)[f]);
      });
      return n;
    });
    setErrors((p) => {
      const n: any = { ...(p as any) };
      fields.forEach((f) => delete n[String(f)]);
      return n;
    });
  };
  const submitForm = async (
    method: FormMethod,
    url: string | undefined,
    payload: Record<string, unknown> | undefined,
    opts: FormSubmitOptions<T>
  ): Promise<AxiosResponse | undefined> => {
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
    processingStore.start();
    try {
      await onStart?.();
      let response: AxiosResponse;
      try {
        response = await execute({
          method,
          url,
          payload: body,
          fetcher,
          onProgress: (event) => {
            onProgress?.(event);
            if (event.total) setMeta({ progress: Math.round((event.loaded * 100) / event.total) });
          }
        });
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
      processingStore.end();
      await onFinish?.();
    }
  };
  return { setError, clearErrors, reset, submitForm };
}

export function useGum<T extends Record<string, unknown>>(defaults?: T) {
  const location = useLocation();
  const navigate = location.route;
  const processing = useSyncExternalStore(processingStore.subscribe, processingStore.get, processingStore.get);

  const [formData, setFormData] = useState<T | undefined>(() => (defaults ? structuredClone(defaults) : undefined));
  const [formErrors, setFormErrors] = useState<FormErrors<T>>({} as FormErrors<T>);
  const [formMeta, setFormMetaState] = useState({
    processing: false,
    progress: null as number | null,
    wasSuccessful: false,
    recentlySuccessful: false
  });
  const formDataRef = useRef(formData);
  const formErrorsRef = useRef(formErrors);
  const formMetaRef = useRef(formMeta);
  useEffect(() => {
    formDataRef.current = formData;
  }, [formData]);
  useEffect(() => {
    formErrorsRef.current = formErrors;
  }, [formErrors]);
  useEffect(() => {
    formMetaRef.current = formMeta;
  }, [formMeta]);
  const setFormMeta = (patch: any) => setFormMetaState((p) => ({ ...p, ...patch }));

  const runVisit = useCallback(
    async (params: {
      method: GumMethod;
      url?: string;
      data?: Record<string, unknown> | FormData;
      query?: Record<string, unknown>;
      routePath?: string;
      replace?: boolean;
      preserveState?: boolean;
      preserveScroll?: boolean;
      skipFetch?: boolean;
      fetcher?: Fetcher;
      hooks?: GumVisitOptions;
    }) => {
      const {
        method,
        url,
        data,
        query,
        routePath,
        replace = false,
        preserveState = method !== "get",
        preserveScroll = false,
        skipFetch = false,
        fetcher,
        hooks = {}
      } = params;
      const { onBefore, onStart, onProgress, onSuccess, onError, onFinish } = hooks;
      if (!(await runBefore(onBefore))) return;
      const savedY = readScrollY();
      processingStore.start();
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
          const targetPath = routePath ?? location.path;
          if (!preserveState) clearRememberForPath(targetPath);
          const search = location.url.includes("?") ? location.url.slice(location.url.indexOf("?")) : "";
          const qs = query
            ? "?" +
              new URLSearchParams(
                Object.entries(query)
                  .filter(([, v]) => v !== undefined && v !== null && v !== "")
                  .map(([k, v]) => [k, String(v)])
              ).toString()
            : routePath
              ? ""
              : search;
          const to = targetPath + (qs === "?" ? "" : qs);
          if (replace) navigate(to, true);
          else navigate(to);
        }
        await onSuccess?.(response!);
        return response;
      } finally {
        processingStore.end();
        await onFinish?.();
        await restoreScroll(preserveScroll, savedY);
      }
    },
    [location.path, location.url, navigate]
  );

  const visit = useCallback(
    (urlOrOptions: string | (GumVisitOptions & { fetcher: Fetcher }), options: GumVisitOptions = {}) => {
      if (typeof urlOrOptions === "object") {
        return runVisit({
          method: urlOrOptions.method ?? "get",
          fetcher: urlOrOptions.fetcher,
          data: urlOrOptions.data,
          query: urlOrOptions.query,
          routePath: urlOrOptions.routePath,
          replace: urlOrOptions.replace,
          preserveState: urlOrOptions.preserveState,
          preserveScroll: urlOrOptions.preserveScroll,
          skipFetch: urlOrOptions.skipFetch,
          hooks: urlOrOptions
        });
      }
      return runVisit({
        method: options.method ?? "get",
        url: urlOrOptions,
        data: options.data,
        query: options.query,
        routePath: options.routePath,
        replace: options.replace,
        preserveState: options.preserveState,
        preserveScroll: options.preserveScroll,
        skipFetch: options.skipFetch,
        fetcher: options.fetcher,
        hooks: options
      });
    },
    [runVisit]
  );

  const api = useMemo(
    () => ({
      processing,
      visit,
      get: (url: string, o: GumVisitOptions = {}) =>
        runVisit({
          method: "get",
          url,
          query: o.query,
          routePath: o.routePath,
          replace: o.replace,
          preserveState: o.preserveState,
          preserveScroll: o.preserveScroll,
          skipFetch: o.skipFetch,
          fetcher: o.fetcher,
          hooks: o
        }),
      post: (url: string, data?: GumVisitOptions["data"], o: GumVisitOptions = {}) =>
        runVisit({
          method: "post",
          url,
          data,
          query: o.query,
          routePath: o.routePath,
          replace: o.replace,
          preserveState: o.preserveState,
          preserveScroll: o.preserveScroll,
          skipFetch: o.skipFetch,
          fetcher: o.fetcher,
          hooks: o
        }),
      put: (url: string, data?: GumVisitOptions["data"], o: GumVisitOptions = {}) =>
        runVisit({
          method: "put",
          url,
          data,
          query: o.query,
          routePath: o.routePath,
          replace: o.replace,
          preserveState: o.preserveState,
          preserveScroll: o.preserveScroll,
          skipFetch: o.skipFetch,
          fetcher: o.fetcher,
          hooks: o
        }),
      patch: (url: string, data?: GumVisitOptions["data"], o: GumVisitOptions = {}) =>
        runVisit({
          method: "patch",
          url,
          data,
          query: o.query,
          routePath: o.routePath,
          replace: o.replace,
          preserveState: o.preserveState,
          preserveScroll: o.preserveScroll,
          skipFetch: o.skipFetch,
          fetcher: o.fetcher,
          hooks: o
        }),
      delete: (url: string, o: GumVisitOptions = {}) =>
        runVisit({
          method: "delete",
          url,
          data: o.data,
          query: o.query,
          routePath: o.routePath,
          replace: o.replace,
          preserveState: o.preserveState,
          preserveScroll: o.preserveScroll,
          skipFetch: o.skipFetch,
          fetcher: o.fetcher,
          hooks: o
        }),
      reload: (o: GumVisitOptions = {}) =>
        runVisit({
          method: "get",
          url: location.path,
          query: Object.fromEntries(
            new URLSearchParams(location.url.includes("?") ? location.url.slice(location.url.indexOf("?")) : "")
          ) as Record<string, unknown>,
          replace: true,
          preserveState: o.preserveState,
          preserveScroll: o.preserveScroll,
          skipFetch: o.skipFetch,
          fetcher: o.fetcher,
          hooks: o
        }),
      getWith: (o: VisitWithFetcherOptions) =>
        runVisit({
          method: "get",
          query: o.query,
          routePath: o.routePath,
          replace: o.replace,
          preserveState: o.preserveState,
          preserveScroll: o.preserveScroll,
          skipFetch: o.skipFetch,
          fetcher: o.fetcher,
          hooks: o
        }),
      postWith: (o: VisitWithFetcherDataOptions) =>
        runVisit({
          method: "post",
          data: o.data,
          query: o.query,
          routePath: o.routePath,
          replace: o.replace,
          preserveState: o.preserveState,
          preserveScroll: o.preserveScroll,
          skipFetch: o.skipFetch,
          fetcher: o.fetcher,
          hooks: o
        }),
      putWith: (o: VisitWithFetcherDataOptions) =>
        runVisit({
          method: "put",
          data: o.data,
          query: o.query,
          routePath: o.routePath,
          replace: o.replace,
          preserveState: o.preserveState,
          preserveScroll: o.preserveScroll,
          skipFetch: o.skipFetch,
          fetcher: o.fetcher,
          hooks: o
        }),
      patchWith: (o: VisitWithFetcherDataOptions) =>
        runVisit({
          method: "patch",
          data: o.data,
          query: o.query,
          routePath: o.routePath,
          replace: o.replace,
          preserveState: o.preserveState,
          preserveScroll: o.preserveScroll,
          skipFetch: o.skipFetch,
          fetcher: o.fetcher,
          hooks: o
        }),
      deleteWith: (o: VisitWithFetcherDataOptions) =>
        runVisit({
          method: "delete",
          data: o.data,
          query: o.query,
          routePath: o.routePath,
          replace: o.replace,
          preserveState: o.preserveState,
          preserveScroll: o.preserveScroll,
          skipFetch: o.skipFetch,
          fetcher: o.fetcher,
          hooks: o
        }),
      reloadWith: (o: VisitWithFetcherOptions) =>
        runVisit({
          method: "get",
          query: (o.query ??
            Object.fromEntries(
              new URLSearchParams(location.url.includes("?") ? location.url.slice(location.url.indexOf("?")) : "")
            )) as Record<string, unknown>,
          routePath: o.routePath,
          replace: true,
          preserveState: o.preserveState,
          preserveScroll: o.preserveScroll,
          skipFetch: o.skipFetch,
          fetcher: o.fetcher,
          hooks: o
        })
    }),
    [processing, runVisit, visit, location.path, location.url]
  );

  if (defaults === undefined) return api as any;

  const initial = useMemo(() => structuredClone(defaults), []); // stable
  const formHelpers = useMemo(
    () =>
      createFormApi<T>(
        initial,
        () => formDataRef.current as T,
        setFormData as any,
        () => formErrorsRef.current,
        setFormErrors as any,
        () => formMetaRef.current,
        setFormMeta
      ),
    [initial]
  );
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
    setData: (patch: Partial<T> | ((prev: T) => T)) =>
      setFormData((p: any) => (typeof patch === "function" ? (patch as any)(p) : { ...(p || {}), ...(patch as any) })),
    submit: (method: FormMethod, url: string | undefined, payload?: Record<string, unknown>, opts?: FormSubmitOptions<T>) =>
      formHelpers.submitForm(method, url, payload, opts ?? {}),
    post: (url: string, payload?: Record<string, unknown>, opts?: FormSubmitOptions<T>) =>
      formHelpers.submitForm("post", url, payload, opts ?? {}),
    put: (url: string, payload?: Record<string, unknown>, opts?: FormSubmitOptions<T>) =>
      formHelpers.submitForm("put", url, payload, opts ?? {}),
    patch: (url: string, payload?: Record<string, unknown>, opts?: FormSubmitOptions<T>) =>
      formHelpers.submitForm("patch", url, payload, opts ?? {}),
    delete: (url: string, payload?: Record<string, unknown>, opts?: FormSubmitOptions<T>) =>
      formHelpers.submitForm("delete", url, payload, opts ?? {}),
    postWith: (o: FormWithFetcherOptions<T>) => formHelpers.submitForm("post", undefined, undefined, o),
    putWith: (o: FormWithFetcherOptions<T>) => formHelpers.submitForm("put", undefined, undefined, o),
    patchWith: (o: FormWithFetcherOptions<T>) => formHelpers.submitForm("patch", undefined, undefined, o),
    deleteWith: (o: FormWithFetcherOptions<T>) => formHelpers.submitForm("delete", undefined, undefined, o)
  };

  return { ...api, form } as any;
}

export function useGumConfig(options: GumPluginOptions = {}) {
  if (options.rememberPrefix) gumConfig.rememberPrefix = options.rememberPrefix;
  if (typeof options.recentlySuccessfulDuration === "number") gumConfig.recentlySuccessfulDuration = options.recentlySuccessfulDuration;
}
