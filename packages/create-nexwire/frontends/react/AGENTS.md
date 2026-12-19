# Frontend AGENTS (React / Nexwire UI)

Scope: `src/resources/` (React UI). Backend rules remain in the root project `AGENTS.md`.

## Rules
- Use `@/` imports for app code. Do not deep-import backend internals.
- Pages handle route/query concerns. Stores own API/state/business actions. Reusable components stay dumb (props/callbacks only; no store/axios/dialog/pulse inside generic components unless already designed that way).
- Submit data through stores/forms (`gum`/store actions), not ad-hoc axios in pages/components.
- Import HTTP clients only from `@/plugins/axios`: `import { axios, http } from "@/plugins/axios"`. Never import from `"axios"` package (Biome-enforced). `axios` = app client (baseURL/credentials/401 interceptor). `http` = clean/plain client for external APIs (no app baseURL/headers/interceptor).
- Use existing UI components from `@/components/**` before adding new ones.
- Keep behavior unchanged when refactoring; prefer typed props.

## Plugins (use as-is)
- `@/plugins/axios` — exports `{ axios, http }`. Use `axios` for app API (baseURL/credentials/401 redirect). Use `http` for external APIs (clean instance). Never import `"axios"` package directly.
- `@/plugins/gum` — `useGum()` for requests/navigation/state preservation; `useGum(defaults)` for form state.
  - React difference: do not mutate `form.data.x = ...` expecting rerender. Use `form.set("x", value)` or `form.setData({...})`.
  - Supports `preserveScroll`, `preserveState`, `replace`, fetcher/URL calls, and `useGumRemember(key, initial)`.
- `@/plugins/dialog` — named export `dialog` (`alert/confirm/prompt`).
- `@/plugins/pulse` — named export `pulse` (`connect/disconnect/channel/private/leave/setToken`).
- Toast UI is component-based (`@/components/Toast`, ref API) in this React view.

## Gum / Data / Forms
- Use `useGum()` for listing/navigation flows that need `preserveState`/`preserveScroll`.
- Use `useGum(defaults)` for form submit state (`processing/errors/wasSuccessful/recentlySuccessful`), `form.set(...)`, `form.setData(...)`, `form.reset(...)`.
- Prefer store fetcher/actions where they exist; keep URL/query and fetched params aligned.

## Router / Stores
- Router: React Router (`react-router-dom`) in `src/router/index.tsx`.
- Stores: Zustand stores in `src/stores/**` (state + actions). Keep API calls in stores/actions (or dedicated API layer), not scattered in dumb components.
- Pages live under `src/pages/**`; layouts under `src/layouts/**`.

## UI Components (existing)
- `Button` (`@/components/Button.tsx`) — Bootstrap button; supports `label`, `icon`, `className`, native button props.
- `Href` (`@/components/Href.tsx`) — React Router link wrapper.
- `Input` (`@/components/Input.tsx`) — controlled input with `label/title`, `must`, `err`, `topclass`, etc.
- `InputGroup` (`@/components/InputGroup.tsx`) — input with left/right slot.
- `InputPasswordToggle` (`@/components/InputPasswordToggle.tsx`) — password visibility toggle.
- `TextArea` (`@/components/TextArea.tsx`) — textarea with label/error.
- `Checkbox` (`@/components/Checkbox.tsx`) — controlled checkbox.
- `Radio` (`@/components/Radio.tsx`) — radio input (`name`, `value`, `checked`, `onChange`).
- `Switch` (`@/components/Switch.tsx`) — switch/checkbox UI.
- `Select` (`@/components/Select.tsx`) — normal Bootstrap `form-select` (simple options). For advanced remote/search/infinite-scroll select, implement/extend deliberately (do not guess API).
- `Datepicker` (if present) / form controls — reuse existing component patterns.
- `DataTable` (`@/components/datatable/index.tsx`) — paginator/table UI. Pass `data`, `thead`, `renderRow`, and `onNavigate`/`fetcher` as designed; keep query/page/size/search in sync.
- `DataTableSkeleton` — loading placeholder.
- `Modal` (`@/components/Modal.tsx`) — Bootstrap modal wrapper.
- `Toast` (`@/components/Toast.tsx`) — Bootstrap toast (ref-based API).
- `Pagebar`, `Spinner`, `Refresh` — reuse before custom UI.

## Practical Rules
- `DataTable`: do not put fetch logic in `watch`/effect loops that fight navigation; use explicit `load()`/navigate handlers and keep query params stable.
- Keep components dumb: pass data + callbacks.
- Prefer `@/plugins/axios` (`axios`/`http`) over direct package imports.
- For local dev against Nexwire engine: engine `.env` `UI=false`, run engine (`:3000`), run view with `APP_URL=http://localhost:3000` and `vp dev`.

## Do Not
- Import `"axios"` package directly in UI code (except inside `src/plugins/axios.ts`).
- Put store/axios/dialog/pulse inside generic reusable components.
- Duplicate existing components.
- Change backend contracts from UI code.
