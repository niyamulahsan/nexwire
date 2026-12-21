// ./src/resources/src/plugins/gum.ts

import type { App } from "vue";
import { computed, nextTick, onScopeDispose, reactive, ref, toRaw, watch } from "vue";
import { type LocationQueryRaw, useRoute, useRouter } from "vue-router";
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

/* -------------------------------------------------------------------------- */
/* Global processing tracker (shared across all useGum() instances)           */
/* -------------------------------------------------------------------------- */

const globalProcessing = ref(false);
processingStore.subscribe(() => {
  globalProcessing.value = processingStore.get();
});

/* -------------------------------------------------------------------------- */
/* Remember                                                                   */
/* -------------------------------------------------------------------------- */

export function useGumRemember<T extends object>(key: string, initial: T) {
  const route = useRoute();
  registerRememberKey(route.path, key);
  const storageKey = `${gumConfig.rememberPrefix}:${key}`;

  const read = (): T => {
    try {
      if (typeof window === "undefined") return structuredClone(initial);
      const raw = localStorage.getItem(storageKey);
      if (raw == null) return structuredClone(initial);
      const parsed = JSON.parse(raw);
      if (
        parsed &&
        typeof parsed === "object" &&
        !Array.isArray(parsed) &&
        initial &&
        typeof initial === "object" &&
        !Array.isArray(initial)
      ) {
        return { ...(structuredClone(initial) as any), ...(parsed as any) };
      }
      return parsed as T;
    } catch {
      return structuredClone(initial);
    }
  };

  const state = ref<T>(read()) as unknown as { value: T };

  watch(
    state as any,
    (value: T) => {
      try {
        localStorage.setItem(storageKey, JSON.stringify(value));
      } catch {}
    },
    { deep: true }
  );

  if (typeof window !== "undefined") {
    const onStorage = (e: StorageEvent) => {
      if (e.key !== storageKey) return;
      try {
        if (e.newValue == null) {
          state.value = structuredClone(initial);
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
          state.value = { ...(structuredClone(initial) as any), ...(parsed as any) };
          return;
        }
        state.value = parsed as T;
      } catch {
        state.value = structuredClone(initial);
      }
    };
    window.addEventListener("storage", onStorage);
    onScopeDispose(() => window.removeEventListener("storage", onStorage));
  }

  return state as any;
}

/* -------------------------------------------------------------------------- */
/* Visit API                                                                  */
/* -------------------------------------------------------------------------- */

function buildVisitApi() {
  const router = useRouter();
  const route = useRoute();

  async function runVisit(params: {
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
  }) {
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
        const targetPath = routePath ?? route.path;
        if (!preserveState) clearRememberForPath(targetPath);
        const payload = { path: targetPath, query: (query ?? route.query) as LocationQueryRaw };
        if (replace) await router.replace(payload);
        else await router.push(payload);
      }

      await onSuccess?.(response!);
      return response;
    } finally {
      processingStore.end();
      await onFinish?.();
      await restoreScroll(preserveScroll, savedY);
    }
  }

  function visit(url: string, options?: GumVisitOptions): Promise<AxiosResponse | undefined>;
  function visit(options: GumVisitOptions & { fetcher: Fetcher }): Promise<AxiosResponse | undefined>;
  function visit(urlOrOptions: string | (GumVisitOptions & { fetcher: Fetcher }), options: GumVisitOptions = {}) {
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
  }

  const api = reactive({
    processing: globalProcessing,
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
        url: route.path,
        query: route.query as Record<string, unknown>,
        replace: true,
        preserveState: o.preserveState,
        preserveScroll: o.preserveScroll,
        skipFetch: o.skipFetch,
        fetcher: o.fetcher,
        hooks: o
      }),

    /* URL-less, fetcher-based variants */
    getWith: (o: VisitWithFetcherOptions): Promise<AxiosResponse | undefined> =>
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
    postWith: (o: VisitWithFetcherDataOptions): Promise<AxiosResponse | undefined> =>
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
    putWith: (o: VisitWithFetcherDataOptions): Promise<AxiosResponse | undefined> =>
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
    patchWith: (o: VisitWithFetcherDataOptions): Promise<AxiosResponse | undefined> =>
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
    deleteWith: (o: VisitWithFetcherDataOptions): Promise<AxiosResponse | undefined> =>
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
    reloadWith: (o: VisitWithFetcherOptions): Promise<AxiosResponse | undefined> =>
      runVisit({
        method: "get",
        query: (o.query ?? route.query) as Record<string, unknown>,
        routePath: o.routePath,
        replace: true,
        preserveState: o.preserveState,
        preserveScroll: o.preserveScroll,
        skipFetch: o.skipFetch,
        fetcher: o.fetcher,
        hooks: o
      })
  });

  return api;
}

type GumApi = ReturnType<typeof buildVisitApi>;

/* -------------------------------------------------------------------------- */
/* Form state                                                                 */
/* -------------------------------------------------------------------------- */

function createForm<T extends Record<string, unknown>>(defaults: T) {
  const initial = structuredClone(defaults);
  const data = reactive(structuredClone(defaults)) as T;
  const errors = reactive<Record<string, string>>({});
  const progress = ref<number | null>(null);
  const formProcessing = ref(false);
  const wasSuccessful = ref(false);
  const recentlySuccessful = ref(false);
  const isDirty = computed(() => JSON.stringify(toRaw(data)) !== JSON.stringify(initial));

  function setError(field: keyof T | string, message: string) {
    errors[String(field)] = message;
  }

  function clearErrors(...fields: (keyof T | string)[]) {
    if (!fields.length) {
      Object.keys(errors).forEach((k) => delete errors[k]);
      return;
    }
    fields.forEach((f) => delete errors[String(f)]);
  }

  function reset(...fields: (keyof T)[]) {
    if (!fields.length) {
      Object.assign(data, structuredClone(initial));
      clearErrors();
      return;
    }
    fields.forEach((f) => {
      (data as any)[f] = structuredClone(initial[f]);
      delete errors[String(f)];
    });
  }

  async function submitForm(
    method: FormMethod,
    url: string | undefined,
    payload: Record<string, unknown> | undefined,
    opts: FormSubmitOptions<T>
  ): Promise<AxiosResponse | undefined> {
    const { onBefore, onStart, onProgress, onSuccess, onError, onFinish, validate, transform, fetcher } = opts;
    const userOnError = onError;

    if (!(await runBefore(onBefore))) return;
    assertSource(url, fetcher, "submit");

    const validationErrors = validate?.(toRaw(data) as T);
    if (validationErrors && Object.keys(validationErrors).length > 0) {
      clearErrors();
      Object.entries(validationErrors).forEach(([k, v]) => setError(k, v));
      return;
    }

    const body = transform ? transform(toRaw(data) as T) : (payload ?? toRaw(data));

    wasSuccessful.value = false;
    clearErrors();
    formProcessing.value = true;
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
            if (event.total) progress.value = Math.round((event.loaded * 100) / event.total);
          }
        });
      } catch (error) {
        const err = error as AxiosError<ValidationErrorPayload>;
        const normalized = normalizeValidationErrors(err.response?.data);
        Object.entries(normalized).forEach(([k, v]) => setError(k, Array.isArray(v) ? v[0] : v));
        await userOnError?.(normalized, err);
        if (!userOnError) throw error;
        return;
      }

      wasSuccessful.value = true;
      startRecentTimer((v) => {
        recentlySuccessful.value = v;
      });
      await onSuccess?.(response);
      return response;
    } finally {
      formProcessing.value = false;
      progress.value = null;
      processingStore.end();
      await onFinish?.();
    }
  }

  return reactive({
    data,
    errors: errors as FormErrors<T>,
    progress,
    processing: formProcessing,
    wasSuccessful,
    recentlySuccessful,
    isDirty,
    setError,
    clearErrors,
    reset,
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
  });
}

type GumForm<T extends Record<string, unknown>> = ReturnType<typeof createForm<T>>;

/* -------------------------------------------------------------------------- */
/* useGum - unified visit + form                                              */
/* -------------------------------------------------------------------------- */

export function useGum(): GumApi & { form?: undefined };
export function useGum<T extends Record<string, unknown>>(defaults: T): GumApi & { form: GumForm<T> };

export function useGum<T extends Record<string, unknown>>(defaults?: T): GumApi & { form?: GumForm<T> } {
  const api = buildVisitApi();
  if (defaults === undefined) return api;
  return { ...api, form: createForm(defaults) };
}

/* -------------------------------------------------------------------------- */
/* Plugin                                                                     */
/* -------------------------------------------------------------------------- */

export const GumPlugin = {
  install(_app: App, options: GumPluginOptions = {}) {
    if (options.rememberPrefix) gumConfig.rememberPrefix = options.rememberPrefix;
    if (typeof options.recentlySuccessfulDuration === "number") {
      gumConfig.recentlySuccessfulDuration = options.recentlySuccessfulDuration;
    }
  }
};
