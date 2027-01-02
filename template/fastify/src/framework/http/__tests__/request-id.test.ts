import Fastify from "fastify";
import { describe, expect, it } from "vitest";
import { registerRequestLogger } from "@/framework/http/logger.js";

describe("request id (fastify)", () => {
  it("sets x-request-id header", async () => {
    const app = Fastify({ logger: false });
    registerRequestLogger(app);
    app.get("/t", async () => ({ ok: true }));
    const res = await app.inject({ method: "GET", url: "/t" });
    expect(res.headers["x-request-id"]).toBeTruthy();
    await app.close();
  });
});
