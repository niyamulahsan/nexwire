// ./src/framework/support/request-context.ts

import { AsyncLocalStorage } from "node:async_hooks";

export type RequestContext = {
  requestId?: string;
};

const storage = new AsyncLocalStorage<RequestContext>();

export function runWithRequestContext<T>(context: RequestContext, fn: () => T): T {
  return storage.run(context, fn);
}

export function getRequestContext(): RequestContext | undefined {
  return storage.getStore();
}

export function getRequestId(): string | undefined {
  return storage.getStore()?.requestId;
}

export function enterRequestContext(context: RequestContext) {
  storage.enterWith(context);
}
