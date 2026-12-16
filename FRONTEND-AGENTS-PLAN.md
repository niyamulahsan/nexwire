# Frontend AGENTS Split Plan (Nexwire)

## Problem
- Root repo `AGENTS.md` is small (repo workflow rules) — OK.
- Engine template `AGENTS.md` files (`template/express|hono|fastify/AGENTS.md`) are ~31 KB / 764 lines.
- Large agent rule files risk truncation (tail sections like DataTable `:fetcher` rules and "Before you say done" can be missed).
- Frontend component/plugin contracts (exact props/events/slots/expose) are not documented in a dedicated UI-level AGENTS file, so agents guess.

## Agreed Direction
- **Backend rules stay as-is** (no backend runtime/architecture change).
- **Split frontend rules out of root template AGENTS into a UI-level AGENTS file**.
- **Vue first** (`template/views/vue` is the source of truth), then sync to engine templates (`express`, `hono`, `fastify`).
- Keep all 3 engine templates in sync (byte-identical where intended).

## Plan

### 1) Add frontend AGENTS (Vue first)
Create a frontend-focused AGENTS for the Vue UI (target location in engine: `src/resources/AGENTS.md`).

Contents (concise, exact):
- UI folder/import rules (`@/` alias, no deep backend imports)
- page/store/component boundaries (dumb components, store submits, no axios in components/pages where rule applies)
- plugin usage contracts (`gum`, `dialog`, `pulse`, `axios`)
- component catalog with **exact** props/events/slots/`defineExpose` methods for:
  - form/input components (`Button`, `Input`, `InputPasswordToggle`, `Checkbox`, `Switch`, `TextArea`, `Select`, `Datepicker`, `Href`)
  - feedback/layout (`Modal`, `Toast`, `Spinner`, `Pagebar`, `Refresh`)
  - datatable (`DataTable`, `Pagination`, `DataTableSkeleton`, `SelectOpption`/related)
- common UI do/don't examples (short)

### 2) Tighten Vue component contracts (Vue first)
Audit `template/views/vue/src/components/**`:
- ensure explicit `defineProps<...>()`
- ensure explicit `defineEmits<...>()` where events are emitted
- ensure explicit `defineExpose(...)` typings where exposed
- keep behavior unchanged (typing/contract clarity only)

### 3) Sync Vue view -> engine resources
- Sync `src/` + `index.html` as already agreed (do not overwrite engine `vite.config.ts` / `tsconfig.json`).
- Add/sync `src/resources/AGENTS.md` into all 3 engines.
- Keep engines in sync.

### 4) Slim root template AGENTS (all engines)
- Keep backend/framework rules, remove/compact long repetitive code blocks.
- Move frontend API details to `src/resources/AGENTS.md`.
- Target < ~20 KB so tail rules are reliably loaded.
- Confirm critical tail sections remain present (`DataTable :fetcher` rule, "Before you say done").

### 5) Lint guard (optional but recommended)
- Add Biome `noRestrictedImports` rule to block deep internal imports (allow approved facade/public paths only).
- No backend runtime changes; lint-only enforcement.

## Constraints
- No backend runtime/architecture changes.
- Frontend behavior must remain the same; changes are docs/typing/structure.
- Vue first, then propagate to other frontend views/frameworks.
- All 3 engine templates must stay in sync.