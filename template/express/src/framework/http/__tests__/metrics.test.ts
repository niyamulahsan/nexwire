import { describe, expect, it } from "vitest";
import { getMetrics, observeRequestDuration, resetMetrics } from "@/framework/http/metrics.js";

describe("metrics", () => {
  it("records duration histogram", () => {
    resetMetrics();
    observeRequestDuration(2);
    observeRequestDuration(30);
    const m = getMetrics();
    expect(m.requestDurationCount).toBe(2);
    expect(m.requestDurationMsSum).toBe(32);
    expect(m.durationBucketCounts[0]).toBe(1); // <=5
    expect(m.durationBucketCounts[2]).toBe(1); // <=25
    expect(m.durationBucketCounts[3]).toBe(2); // <=50
    expect(m.durationBucketCounts[m.durationBucketCounts.length - 1]).toBe(2);
  });
});
