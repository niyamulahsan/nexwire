// ./src/framework/http/app.ts

import cookieParser from "cookie-parser";
import express from "express";
import { z } from "zod";
import { appConfig, cookieConfig, loggingConfig, mailConfig, redisConfig } from "@/config/index.js";
import { database } from "@/framework/database/connection.js";
import { corsMiddleware } from "@/framework/http/cors.js";
import { loggerMiddleware } from "@/framework/http/logger.js";
import { getMetrics, incrementRequestCount, observeRequest } from "@/framework/http/metrics.js";
import { configureOpenApi, registerOpenApiRoute } from "@/framework/http/openapi.js";
import { rateLimiterMiddleware } from "@/framework/http/ratelimiter.js";
import { createRoute, jsonContent } from "@/framework/http/router.js";
import { securityMiddleware } from "@/framework/http/security.js";
import { hasUiBuild, storageStaticMiddleware } from "@/framework/http/static.js";
import { redisClientIfReady } from "@/framework/redis/client.js";
import { sessionMiddleware } from "@/framework/session/session.js";
import { mail } from "@/framework/support/mail.js";

export function createHttpApp() {
  const app = express();

  app.disable("x-powered-by");
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));
  app.use(cookieParser(cookieConfig.secret));
  app.use(corsMiddleware);
  app.use(sessionMiddleware);
  app.use(securityMiddleware);

  app.use((req, res, next) => {
    incrementRequestCount();
    const startedAt = Date.now();
    res.on("finish", () => {
      const routePath = req.route?.path ? `${req.baseUrl || ""}${req.route.path}` : (req.path || "unknown");
      observeRequest(req.method, routePath, res.statusCode, Date.now() - startedAt);
    });
    next();
  });

  app.use(loggerMiddleware);

  if (appConfig.openApiEnabled) {
    configureOpenApi(app);
    registerOpenApiRoute(
      createRoute({
        path: "/health",
        method: "get",
        tags: ["System"],
        responses: {
          200: jsonContent(z.object({ message: z.string() }), "Application health status")
        }
      })
    );

    app.get("/health", (_req, res) => {
      res.json({ status: "ok", message: "Application is healthy" });
    });
  }

  app.use(rateLimiterMiddleware);

  const readyHandler = async (_req: any, res: any) => {
    const checks: Record<string, string> = {};
    let allOk = true;
    try {
      database();
      checks.database = "ok";
    } catch {
      checks.database = "error";
      allOk = false;
    }
    if (redisConfig.enabled) {
      checks.redis = redisClientIfReady() ? "ok" : "error";
      if (checks.redis === "error") allOk = false;
    } else {
      checks.redis = "disabled";
    }
    if (mailConfig.readyCheck) {
      try {
        await mail.verify();
        checks.mail = "ok";
      } catch {
        checks.mail = "error";
        allOk = false;
      }
    } else {
      checks.mail = "skipped";
    }
    const status = allOk ? 200 : 503;
    res.status(status).json({ status: allOk ? "ready" : "not_ready", checks });
  };

  const liveHandler = (_req: any, res: any) => {
    res.json({ status: "alive" });
  };

  app.get("/ready", readyHandler);
  app.get("/health/ready", readyHandler);
  app.get("/live", liveHandler);
  app.get("/health/live", liveHandler);

  app.get("/metrics", (_req, res) => {
    const m = getMetrics();
    const lines = [
      "# HELP http_requests_total Total HTTP requests",
      "# TYPE http_requests_total counter",
      `http_requests_total ${m.requestCount}`,
      "# HELP http_errors_total Total HTTP errors",
      "# TYPE http_errors_total counter",
      `http_errors_total ${m.errorCount}`,
      "# HELP http_request_duration_ms HTTP request duration in milliseconds",
      "# TYPE http_request_duration_ms histogram",
    ];
    for (let i = 0; i < m.durationBucketsMs.length; i++) {
      lines.push(`http_request_duration_ms_bucket{le="${m.durationBucketsMs[i]}"} ${m.durationBucketCounts[i]}`);
    }
    lines.push(`http_request_duration_ms_bucket{le="+Inf"} ${m.requestDurationCount}`);
    lines.push(`http_request_duration_ms_sum ${m.requestDurationMsSum}`);
    lines.push(`http_request_duration_ms_count ${m.requestDurationCount}`);
    lines.push("# HELP http_route_requests_total Total HTTP requests by route");
    lines.push("# TYPE http_route_requests_total counter");
    for (const r of m.routes) {
      const [method, ...rest] = r.key.split(" ");
      const route = rest.join(" ") || "unknown";
      const labels = `method="${method}",route="${route.replace(/\\/g, "\\\\").replace(/"/g, '\\"')}"`;
      lines.push(`http_route_requests_total{${labels}} ${r.count}`);
      lines.push(`http_route_errors_total{${labels}} ${r.errors}`);
      lines.push(`http_route_request_duration_ms_sum{${labels}} ${r.sum}`);
      lines.push(`http_route_request_duration_ms_count{${labels}} ${r.count}`);
    }
    res.type("text/plain").status(200).send(lines.join("\n"));
  });

  if (!appConfig.openApiEnabled) {
    app.get("/health", (_req, res) => {
      res.json({ status: "ok", message: "Application is healthy" });
    });
  }

  if (!hasUiBuild()) {
    app.get("/", (_req, res) => {
      res.json({ name: appConfig.name, ok: true });
    });
  }

  app.use("/storage", storageStaticMiddleware);

  return app;
}
