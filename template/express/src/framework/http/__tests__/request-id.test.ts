import express from "express";
import { describe, expect, it } from "vitest";
import { loggerMiddleware } from "@/framework/http/logger.js";

describe("request id (express)", () => {
  it("sets x-request-id header", async () => {
    const app = express();
    app.use(loggerMiddleware);
    app.get("/t", (_req, res) => res.json({ ok: true }));
    const server = app.listen(0);
    const port = (server.address() as any).port;
    try {
      const res = await fetch(`http://127.0.0.1:${port}/t`);
      expect(res.headers.get("x-request-id")).toBeTruthy();
    } finally {
      server.close();
    }
  });
});
