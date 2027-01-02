# Framework Improvement Plan

Status: draft (discussion plan)
Branch rule: all work on release branch, no direct commit to `main`.

## 1) Goal
Improve Nexwire as a framework (not app-specific/frontend-specific) while keeping:
- backward compatibility (no breaking defaults)
- opt-in behavior for new capabilities
- human-readable code (optimize only when clear/measured)
- express/hono parity where framework scaffolds are shared

## 2) Principles
- Default OFF / safe defaults for new features.
- Add framework primitives/hooks; do not force product/business rules.
- Prefer facade/public APIs over internal imports.
- Keep multi-engine support in mind (express/hono/fastify differences explicit).
- One change at a time, with verification and changelog entry.

## 3) Phase A - Core Framework Audit (one-by-one)
Audit existing core modules before adding new features.

Checklist (review + tests + small safe refactors only):
- [x] Config/env (`env.ts`, defaults, validation) — hardened `env.ts` (trim `APP_NAME`, `APP_PORT` int 1-65535, reject whitespace/empty secrets, require `REDIS_PREFIX`); typechecked.
- [x] HTTP app/bootstrap (express/hono/fastify parity) — hardened session cookie `secure` in prod/cross-site, aligned Express CORS CSV allowlist+credentials, aligned Hono HSTS HTTPS detection; `/live` parity confirmed; typechecked + runtime smoke.
- [x] Auth (JWT/cookies/refresh/role middleware) — hardened auth cookie secure/clear options, fixed silent-refresh remember/role normalization, removed duplicate logout cookie-clear (Express/Fastify), refresh accepts body token or cookie fallback; typechecked + Hono/Fastify/Express runtime smoke.
- [x] DB/Drizzle (connection, migrations, transactions) — strict `DATABASE_URL` dialect detection (no silent sqlite fallback), seeder real-failure exit/summary (stub skip preserved), migrate-hooks fallback error visibility; runtime cases tested (dialect/seed/import/exec/circular/migrate fallback) + typechecked.
- [x] Cache/Redis/session fallback — Redis client clears stale ready state on runtime error/end (reconnect-safe with retries disabled); session cookie maxAge refreshed each request to match Redis TTL; existing redis/session tests pass + runtime disconnect case tested.
- [x] Queue/jobs/events (`shouldQueue`, dispatch, worker flow) — worker uses `queueConfig.concurrency` (normal+durable); dropped-job warning uses TTL dedupe (60s) to avoid flood but re-warn on later outages; stale pruned queues closed/removed from memory maps; `dispatchCommand()` made explicit (no silent sync->queue fallback when no in-process handler) with clear error; docs updated.
- [x] Scheduler/cron — fixed `runWithLock` double-run bug (handler/release error after Redis lock acquired no longer falls back to DB and reruns handler); owner-safe Redis lock release; scheduler boot/start guarded against duplicate task registration.
- [x] Mail/storage/notifications — storage: segment-safe key normalization (blocks traversal/NUL/Windows drive segments, no false-positive on `file..txt`), validates disk/default disk+driver, paginates S3 list/delete operations; notification: validates target id; mail channel keeps redis-aware queue/direct path (fixed accidental unused-import removal). Tests/typecheck pass.
- [x] Realtime/socket - audited auth/room-join/broadcast relay/adapter lifecycle across express/hono/fastify. Fixed Redis adapter subclient leak on attach failure and hardened broadcast relay subscription boot (warn when Redis not ready; no boot crash on subscribe failure, cleanup). Realtime + full template tests/typecheck pass.
- [x] Security middleware (rate limit, headers, CORS) - audited all engines. Added infra-path skip to Express/Hono global rate limiters (health/ready/live/metrics/docs/queues/storage/socket.io) for Fastify parity; small Hono key fallback hardening. CORS/security headers verified.
- [x] Logging/error handling - audited all engines. Hono onError no longer leaks 500 internals (safe message/stack only non-prod, status logged); Hono request-log skips aligned (favicon/OpenAPI). Fastify structured JSON 404 notFound handler added. All-engine tests/typecheck pass.
- [x] CLI/maker (core commands used by runtime) - audited commands/stubs/runtime/db flows (maker-cli tests 139 passed + temp smoke generation + isolated DB smoke). Cleaned DB CLI to canonical commands only (`db:fresh`,`db:status`,`db:reset`); removed duplicate/unused unsupported command surface and aligned help/docs.
- [x] Deploy/runtime scripts (basic sanity) - audited dockerignore/deploy stubs/runtime adapters. Hardened .dockerignore (ignore root env/sqlite/logs, keep deploy/.env), aligned Dockerfile stubs (env copy before db:schema/build; bun lockfile install tolerant). Auto-migrate/supervisor/runtime commands sanity-checked. All-engine tests pass.

For each item record:
- current behavior
- issues/risks
- optimization opportunity (if any)
- decision: keep / refactor / defer
- tests/verification

## 4) Phase B - Reliability/Production Primitives (opt-in)
Implement after audit, in small steps.

### B1. Health conventions
- [x] Standardize `/health/live` and `/health/ready` (keep `/health`, `/live`, `/ready` compatible aliases)
- [x] Readiness inferred from existing config (DB on, Redis when `REDIS=true`, mail off by default; optional mail probe via `config/mail.ts` `readyCheck`)
- [x] Docs updated (no extra env vars)

### B2. Timeout conventions
- [~] Skipped as global framework feature (global request timeout is not a good default; special-case only)
- [x] Local helper added: `withTimeout()` / `createTimeoutError()` (facade + API docs)

### B3. Idempotency primitives
- [~] Skipped as generic framework built-in (idempotency is mostly project/domain-specific: tenant/scope/transaction/response semantics vary; wallet/SaaS cases need app-owned policy)
- [ ] If revisited later: keep only tiny opt-in primitives (no tenant/schema hardcoding)

### B4. Observability hooks
- [x] Keep structured logging as base
- [x] Improve metrics (latency/duration histogram, p95-ready) in `/metrics` + per-route route-template metrics
- [~] Optional tracing adapter (OpenTelemetry/no-op) deferred/not planned (docs + lightweight built-ins are enough)
- [x] Request ID correlation (`x-request-id`) + request-context auto propagation to queue/job logs/metadata
- [x] Basic tests + logger/observability guide docs (no new env vars)

## 5) Phase C - Optional Multi-Tenant Primitives (later, opt-in)
Skipped for now.
- [~] Deferred/not planned for framework core (multi-tenancy is project/DB-contract specific: tenant resolution, schema/RLS, query scoping, jobs/storage/cache isolation).
- [ ] Revisit only if a very small neutral context primitive is clearly needed (docs-first, no opinionated tenant model).

## 6) Phase D - Security Default Improvements (generic)
### D1. Password hashing (argon2id, migration-safe)
- [ ] Default new password hashes to `argon2id` (Node/Bun-compatible implementation choice confirmed first)
- [ ] `verify()` supports existing `bcrypt` hashes (no breaking login)
- [ ] Optional rehash-on-login path when legacy bcrypt hash is detected
- [ ] Tests (hash/verify/legacy bcrypt verify/rehash) across express/hono/fastify
- [ ] Docs + changelog update

## 7) Implementation Rules
- No breaking behavior when feature flags are off.
- Add/update docs in same change.
- Add/update tests where practical.
- Update CHANGELOG for user-visible changes.
- For template/scaffolder/shared framework changes: verify express/hono sync/byte-identity as required by AGENTS.

## 8) Definition of Done (per item)
- [ ] Code implemented (opt-in)
- [ ] Tests/verification passed
- [ ] Docs updated
- [ ] Changelog updated (if user-visible)
- [ ] Sync/byte-identity checks done (if applicable)
