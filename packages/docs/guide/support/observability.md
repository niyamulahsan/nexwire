# Observability

Nexwire includes lightweight, built-in observability (no external dashboard required, no extra config).

## Request ID (`X-Request-ID`)

Every HTTP response includes an `X-Request-ID` header. The same `requestId` is included in HTTP request/error logs so you can trace a single request.

- The ID is generated per request (or reused by the framework request context).
- Use it to correlate an API response with logs and queue jobs.

## Metrics (`/metrics`)

`GET /metrics` exposes Prometheus-style text metrics:

- `http_requests_total` / `http_errors_total`
- `http_request_duration_ms_*` global histogram (`bucket`, `sum`, `count`)
- per-route metrics by **route template** (`method + route`): request count, error count, duration sum/count

Example:

```txt
http_route_requests_total{method="GET",route="/health"} 2
http_route_errors_total{method="GET",route="/health"} 0
http_route_request_duration_ms_sum{method="GET",route="/health"} 5
http_route_request_duration_ms_count{method="GET",route="/health"} 2
```

Use per-route metrics to find which endpoint is slow, then use logs (`requestId`, `duration_ms`, `path`) for request-level detail.

> Route labels use route templates (for example `/users/:id`), not raw URLs with IDs, to keep metric cardinality bounded.

## Request -> Queue correlation

When a job is queued during an HTTP request, Nexwire auto-attaches the current request `requestId` to object payloads (as `__requestId`) and worker logs include `requestId` / `jobId`.

You can also pass it explicitly:

```ts
await queueJob("send-email", payload, { queue: "mail", requestId });
```

This makes it easy to trace: HTTP request -> queued job -> worker log.
