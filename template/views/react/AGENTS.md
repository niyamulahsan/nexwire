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
- `@/plugins/gum` — `useGum()` for visit/reload and `useGum(defaults).form` for form submit/validation/errors/processing.
- `@/plugins/dialog` — `dialog.alert/confirm/prompt`.
- `@/plugins/pulse` — socket channel wrapper (`pulse.channel(name).listen(event, cb)`, cleanup with `stopListening`).

## DataTable
### DataTable (`@/components/datatable/index.tsx`)
- Props: `data` (required), `search?`, `option?` (default `[10,25,50]`), `removable/countable/searchable/optionable?` (default `true`), `disabled?`, `loading?: boolean` (default `false`), `skeletonRows?` (default `5`), `skeletonCols?` (default `4`), `emptyText?` (default `"No records found."`), `emptyColspan?`, `empty?` (ReactNode), `thead`, `renderRow(row,index)`, `onRemove(ids)`, `fetcher?`, `onNavigate?`, `extra?`, `extraTools?`.
- Behavior: when `loading` is true or `data` is missing, renders `DataTableSkeleton` (`skeletonRows`/`skeletonCols`). When loaded with no rows, renders an empty-state row (`emptyText` / `empty`).

## Notes
- Follow Vue view (`template/views/vue`) as behavior/reference for component parity.
- If a component contract changes, update this file in the same change.
