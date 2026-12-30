// ./src/framework/http/ratelimiter.ts

import { rateLimit } from "express-rate-limit";
import { openApiConfig, rateLimitConfig } from "@/config/index.js";

const skipPaths = new Set(["/health", "/ready", "/live", "/metrics", openApiConfig.scalar.specUrl, openApiConfig.scalar.docsPath]);

function isInfrastructurePath(pathname: string) {
  return (
    skipPaths.has(pathname) ||
    pathname.startsWith(`${openApiConfig.scalar.docsPath}/`) ||
    pathname.startsWith("/queues") ||
    pathname.startsWith("/storage") ||
    pathname.startsWith("/socket.io")
  );
}

export const rateLimiterMiddleware = rateLimit({
  windowMs: rateLimitConfig.windowMs,
  limit: rateLimitConfig.maxRequests,
  standardHeaders: "draft-7",
  legacyHeaders: true,
  skip: (req) => isInfrastructurePath((req.originalUrl || req.url || "").split("?")[0])
});

export const loginLimiter = rateLimit({
  windowMs: rateLimitConfig.windowMs,
  limit: rateLimitConfig.loginMaxRequests,
  standardHeaders: "draft-7",
  legacyHeaders: true
});
