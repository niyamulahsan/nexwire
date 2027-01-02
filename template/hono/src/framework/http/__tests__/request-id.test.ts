import { Hono } from "hono";
import { describe, expect, it } from "vitest";
import { loggerMiddleware } from "@/framework/http/logger.js";

describe("request id (hono)", () => {
  it("sets x-request-id header", async () => {
    const app = new Hono();
    app.use("*", loggerMiddleware);
    app.get("/t", (c) => c.json({ ok: true }));
    const res = await app.request("http://localhost/t");
    expect(res.headers.get("x-request-id")).toBeTruthy();
  });
});
