import type { AxiosError, AxiosProgressEvent, AxiosResponse } from "@/plugins/axios";
import { navigate, route } from "@/router";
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
  const pathname = route.pathname;
  const storageKey = `${gumConfig.rememberPrefix}:${key}`;
  registerRememberKey(pathname, key);
  let start = initial;

  try {
    if (typeof window !== "undefined") {
      const raw = localStorage.getItem(storageKey);
      if (raw != null) {
        const parsed = JSON.parse(raw);
        if (
          parsed &&
          typeof parsed === "object" &&
          !Array.isArray(parsed) &&
          initial &&
          typeof initial === "object" &&
          !Array.isArray(initial)
        ) {
          start = { ...(initial as any), ...parsed };
        } else start = parsed as T;
      }
    }
  } catch {}

  let value = $state(start as Exclude<T, Function>);
  const setAndStore = (next: T | ((p: T) => T)) => {
    const v = typeof next === "function" ? (next as any)(value) : next;
    value = v as any;
    try {
      localStorage.setItem(storageKey, JSON.stringify(v));
    } catch {}
    return v;
  };

  if (typeof window !== "undefined") {
    window.addEventListener("storage", (e: StorageEvent) => {
      if (e.key !== storageKey) return;
      try {
        if (e.newValue == null) {
          value = initial as any;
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
          value = { ...(initial as any), ...parsed } as any;
          return;
        }
        value = parsed as any;
      } catch {
        value = initial as any;
      }
    });
  }

  return {
    get value() {
      return value as T;
    },
    set: setAndStore
  };
}

export function useGum<T extends Record<string, unknown>>(defaults?: T) {
  let processing = $state(processingStore.get());
  processingStore.subscribe(() => {
    processing = processingStore.get();
  });

  const initial = defaults ? structuredClone(defaults) : undefined;
  let formData = $state((defaults ? structuredClone(defaults) : undefined) as any);
  let formErrors = $state<FormErrors<T>>({} as any);
  let formMeta = $state({ processing: false, progress: null as number | null, wasSuccessful: false, recentlySuccessful: false });

  const setMeta = (patch: any) => {
    formMeta = { ...formMeta, ...patch };
  };
  const clearErrors = (...fields: (keyof T | string)[]) => {
    if (!fields.length) {
      formErrors = {} as any;
      return;
    }
    const n: any = { ...(formErrors as any) };
    fields.forEach((f) => delete n[String(f)]);
    formErrors = n;
  };
  const setError = (field: keyof T | string, message: string) => {
    formErrors = { ...(formErrors as any), [String(field)]: message };
  };
  const reset = (...fields: (keyof T)[]) => {
    if (!fields.length) {
      formData = structuredClone(initial) as any;
      clearErrors();
      return;
    }

    const n: any = { ...(formData || {}) };
    fields.forEach((f) => {
      n[f] = structuredClone((initial as any)?.[f]);
    });

    formData = n;
    clearErrors(...fields);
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

    const validationErrors = validate?.($state.snapshot((formData || {}) as T) as T);

    if (validationErrors && Object.keys(validationErrors).length > 0) {
      clearErrors();
      Object.entries(validationErrors).forEach(([k, v]) => setError(k, v as string));
      return;
    }

    const body = transform
      ? transform($state.snapshot((formData || {}) as T) as T)
      : (payload ?? ($state.snapshot((formData || {}) as T) as T));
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

  const runVisit = async (params: {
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
        const targetPath = routePath ?? (route as any).pathname;
        if (!preserveState) clearRememberForPath(targetPath);
        const search = query
          ? Object.fromEntries(
              Object.entries(query)
                .filter(([, v]) => v !== undefined && v !== null && v !== "")
                .map(([k, v]) => [k, String(v)])
            )
          : undefined;
        const nav = navigate as any;
        const opts: any = { replace: !!replace };
        if (search) opts.search = search;
        nav(targetPath, opts);
      }

      await onSuccess?.(response!);
      return response;
    } finally {
      processingStore.end();
      await onFinish?.();
      await restoreScroll(preserveScroll, savedY);
    }
  };

  const visit = (urlOrOptions: string | (GumVisitOptions & { fetcher: Fetcher }), options: GumVisitOptions = {}) => {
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
  };

  const api: any = {
    get processing() {
      return processing;
    },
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
        url: route.pathname,
        query: Object.fromEntries(new URLSearchParams(window.location.search)) as Record<string, unknown>,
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
      })
  };

  if (defaults === undefined) return api as any;

  const form: any = {
    get data() {
      return (formData || {}) as T;
    },
    get errors() {
      return formErrors as FormErrors<T>;
    },
    get progress() {
      return formMeta.progress;
    },
    get processing() {
      return formMeta.processing;
    },
    get wasSuccessful() {
      return formMeta.wasSuccessful;
    },
    get recentlySuccessful() {
      return formMeta.recentlySuccessful;
    },
    get isDirty() {
      return JSON.stringify(formData ?? {}) !== JSON.stringify(initial ?? {});
    },
    setError,
    clearErrors,
    reset,
    set: (field: keyof T | string, value: any) => {
      formData = { ...(formData || {}), [String(field)]: value };
    },
    setData: (patch: Partial<T> | ((prev: T) => T)) => {
      formData = typeof patch === "function" ? (patch as any)(formData) : { ...(formData || {}), ...(patch as any) };
    },
    submit: (method: FormMethod, url: string | undefined, payload?: Record<string, unknown>, opts?: FormSubmitOptions<T>) =>
      submitForm(method, url, payload, opts ?? {}),
    post: (url: string, payload?: Record<string, unknown>, opts?: FormSubmitOptions<T>) => submitForm("post", url, payload, opts ?? {}),
    put: (url: string, payload?: Record<string, unknown>, opts?: FormSubmitOptions<T>) => submitForm("put", url, payload, opts ?? {}),
    patch: (url: string, payload?: Record<string, unknown>, opts?: FormSubmitOptions<T>) => submitForm("patch", url, payload, opts ?? {}),
    delete: (url: string, payload?: Record<string, unknown>, opts?: FormSubmitOptions<T>) => submitForm("delete", url, payload, opts ?? {}),
    postWith: (o: FormWithFetcherOptions<T>) => submitForm("post", undefined, undefined, o),
    putWith: (o: FormWithFetcherOptions<T>) => submitForm("put", undefined, undefined, o),
    patchWith: (o: FormWithFetcherOptions<T>) => submitForm("patch", undefined, undefined, o),
    deleteWith: (o: FormWithFetcherOptions<T>) => submitForm("delete", undefined, undefined, o)
  };

  return { ...api, form } as any;
}

export function useGumConfig(options: GumPluginOptions = {}) {
  if (options.rememberPrefix) gumConfig.rememberPrefix = options.rememberPrefix;
  if (typeof options.recentlySuccessfulDuration === "number") gumConfig.recentlySuccessfulDuration = options.recentlySuccessfulDuration;
}
