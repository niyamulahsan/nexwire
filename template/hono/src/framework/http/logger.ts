// ./src/framework/http/logger.ts

import type { Context, Next } from "hono";
import { loggingConfig, openApiConfig } from "@/config/index.js";
import { incrementErrorCount } from "@/framework/http/metrics.js";
import { logger } from "@/framework/support/logger.js";
import { runWithRequestContext } from "@/framework/support/request-context.js";

function ip(c: Context) {
  return c.req.header("cf-connecting-ip") || c.req.header("x-forwarded-for") || c.req.header("x-real-ip") || null;
}

// Probe endpoints and the queue dashboard are infrastructure traffic, not
// application requests. Skip them on every engine so the access log stays
// useful (the dev CLI polls /health while it boots).
const PROBE_PATHS = new Set(["/health", "/ready", "/live"]);

function shouldSkipHttpLog(pathname: string) {
  return (
    PROBE_PATHS.has(pathname) ||
    pathname.startsWith("/queues") ||
    pathname === "/favicon.ico" ||
    pathname === openApiConfig.scalar.specUrl ||
    pathname === openApiConfig.scalar.docsPath ||
    pathname.startsWith(`${openApiConfig.scalar.docsPath}/`)
  );
}

/**
 * Why: Logs each HTTP request with latency and request metadata.
 * When: Applied globally to app routes.
 * Where: HTTP middleware stack.
 * How: Captures start time, assigns request id, logs after downstream response.
 */
export async function loggerMiddleware(c: Context, next: Next) {
  const start = Date.now();
  const requestId = crypto.randomUUID();

  c.set("requestId", requestId);
  c.header("x-request-id", requestId);
  await runWithRequestContext({ requestId }, () => next());

  if (!loggingConfig.httpRequests || shouldSkipHttpLog(c.req.path)) {
    return;
  }

  logger.info("HTTP Request", {
    requestId,
    method: c.req.method,
    path: c.req.path,
    url: c.req.url,
    status: c.res.status,
    duration_ms: Date.now() - start,
    ip: ip(c),
    userAgent: c.req.header("user-agent") || null
  });
}

/**
 * Why: Standard 404 handler with structured log context.
 * When: No route matches request path.
 * Where: App notFound handler registration.
 * How: Emits warning log and returns JSON 404 payload.
 */
export function notFound(c: Context) {
  logger.warn("404 Not Found", {
    requestId: c.get("requestId") || null,
    method: c.req.method,
    path: c.req.path,
    url: c.req.url,
    ip: ip(c),
    userAgent: c.req.header("user-agent") || null
  });

  return c.json({ message: "Not Found" }, 404);
}

/**
 * Why: Centralized unhandled error responder and logger.
 * When: Route/middleware throws uncaught error.
 * Where: App onError handler registration.
 * How: Logs stack + request context and returns status/message JSON.
 */
export function onError(error: any, c: Context) {
  const status = typeof error?.status === "number" ? error.status : typeof error?.statusCode === "number" ? error.statusCode : 500;
  if (status >= 500) incrementErrorCount();
  const message = status >= 500 && !error?.expose ? "Internal Server Error" : (error?.message || "Internal Server Error");
  const stack = process.env.NODE_ENV === "production" ? undefined : error?.stack;

  logger.error("Unhandled Application Error", {
    requestId: c.get("requestId") || null,
    name: error?.name || "Error",
    message: error?.message,
    stack: error?.stack,
    status,
    method: c.req.method,
    path: c.req.path,
    url: c.req.url,
    ip: ip(c),
    userAgent: c.req.header("user-agent") || null
  });

  return c.json({ message, ...(stack ? { stack } : {}) }, status);
}
