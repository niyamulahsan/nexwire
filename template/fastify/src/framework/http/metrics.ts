// ./src/framework/http/metrics.ts

let requestCount = 0;
let errorCount = 0;
let requestDurationMsSum = 0;
const durationBucketsMs = [5, 10, 25, 50, 100, 250, 500, 1000, 2500, 5000, 10000];
const durationBucketCounts = new Array(durationBucketsMs.length).fill(0);
let durationInfCount = 0;

type RouteMetric = { count: number; errors: number; sum: number; buckets: number[] };
const routeMetrics = new Map<string, RouteMetric>();

function routeKey(method: string, route: string) {
  return `${method.toUpperCase()} ${route || "unknown"}`;
}

function getRouteMetric(method: string, route: string) {
  const key = routeKey(method, route);
  let m = routeMetrics.get(key);
  if (!m) {
    m = { count: 0, errors: 0, sum: 0, buckets: new Array(durationBucketsMs.length).fill(0) };
    routeMetrics.set(key, m);
  }
  return { key, m };
}

export function incrementRequestCount() {
  requestCount++;
}

export function incrementErrorCount() {
  errorCount++;
}

export function observeRequestDuration(durationMs: number) {
  const ms = Number.isFinite(durationMs) && durationMs >= 0 ? durationMs : 0;
  requestDurationMsSum += ms;
  durationInfCount++;
  for (let i = 0; i < durationBucketsMs.length; i++) {
    if (ms <= durationBucketsMs[i]) durationBucketCounts[i]++;
  }
}

export function observeRequest(method: string, route: string, status: number, durationMs: number) {
  const ms = Number.isFinite(durationMs) && durationMs >= 0 ? durationMs : 0;
  requestDurationMsSum += ms;
  durationInfCount++;
  for (let i = 0; i < durationBucketsMs.length; i++) {
    if (ms <= durationBucketsMs[i]) durationBucketCounts[i]++;
  }

  const { m } = getRouteMetric(method, route);
  m.count++;
  if (status >= 500) m.errors++;
  m.sum += ms;
  for (let i = 0; i < durationBucketsMs.length; i++) {
    if (ms <= durationBucketsMs[i]) m.buckets[i]++;
  }
}

export function resetMetrics() {
  requestCount = 0;
  errorCount = 0;
  requestDurationMsSum = 0;
  for (let i = 0; i < durationBucketCounts.length; i++) durationBucketCounts[i] = 0;
  durationInfCount = 0;
  routeMetrics.clear();
}

export function getMetrics() {
  return {
    requestCount,
    errorCount,
    requestDurationMsSum,
    requestDurationCount: durationInfCount,
    durationBucketsMs: [...durationBucketsMs],
    durationBucketCounts: [...durationBucketCounts],
    routes: Array.from(routeMetrics.entries()).map(([key, v]) => ({ key, ...v, buckets: [...v.buckets] }))
  };
}
