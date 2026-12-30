# Frontend AGENTS (Preact / Nexwire UI)

Scope: `template/views/preact/src/` (Preact UI). Backend rules remain in the root project `AGENTS.md`.

## Rules
- Use `@/` imports for app code. Do not deep-import backend internals.
- Pages handle route/query concerns. Stores own API/state/business actions. Reusable components stay dumb (props/callbacks only; no store/axios/dialog/pulse inside generic components unless already designed that way).
- Submit data through stores/forms (`gum`/store actions), not ad-hoc axios in pages/components.
- Import HTTP clients only from `@/plugins/axios`: `import { axios, http } from "@/plugins/axios"`. Never import from `"axios"` package (Biome-enforced). `axios` = app client (baseURL/credentials/401 interceptor). `http` = clean/plain client for external APIs (no app baseURL/headers/interceptor).
- Use existing UI components from `@/components/**` before adding new ones.
- Keep behavior unchanged when refactoring; prefer typed props.

## Stack (Preact, native)
- Preact + `preact-iso` router (`LocationProvider`, `Router`, `Route`, `useLocation`).
- State uses `@preact/signals` (`signal`, `computed`) in `@/stores/*` (no Zustand/Pinia).
- Gum form is hook-state based (Preact hooks + `preact/compat` `useSyncExternalStore`).

## Plugins (same role as Vue)
- `@/plugins/axios` — exports `{ axios, http }`. Use `axios` for app API, `http` for clean external requests.
- `@/plugins/gum` — same core/pattern as Vue (`core.ts` + framework wrapper). Use `useGum()` for visit/reload and `useGum(defaults).form` for form submit/validation/errors/processing.
- `@/plugins/pulse` — same core/API as Vue (`core.ts` + wrapper; core is shared). Use `pulse.channel(name).listen(event, cb)` and cleanup with `stopListening` / `pulse.leave(...)`.
- `@/plugins/dialog` — `dialog.alert/confirm/prompt`.

## Preact usage notes
- Gum form binding is explicit (no `v-model`): `value={form.data.email}` + `onChange={(e) => form.set("email", (e.currentTarget as HTMLInputElement).value)}` (or `onValueChange={(v) => form.set("email", v)}` where supported).
- Form API: `form.data`, `form.set(field, value)`, `form.errors`, `form.processing`, `form.reset(...)`, `form.postWith/putWith/patchWith/deleteWith`.
- For checkbox/switch/radio, set boolean/value via `form.set(...)` (e.g. `onChange={(e) => form.set("remember", (e.currentTarget as HTMLInputElement).checked)}`).
- Page submits should use `form.postWith({ fetcher: (body) => store.action(body), transform, onSuccess, onError })` (same pattern as Vue).
- Use Preact signals/stores from `@/stores/*` directly (`signal` values are read/written as `.value`).

## Component Contracts (exact)
Use these components as-is (do not replace with raw HTML/third-party widgets unless asked).

- `Button` (`@/components/Button`)
  - Props: `label?`, `icon?`, `children?`, `type?` (`button|submit|reset`, default `button`), plus native button attrs (`className`, `onClick`, `disabled`, etc.)
  - Renders `children` when provided; otherwise renders `label` + `icon`.
- `Input` (`@/components/Input`)
  - Props: `value?`, `onChange?`, `onValueChange?(value,e)?`, `label?`, `focus?`, `must?`, `err?` (string|boolean), `category?`, `hood?`, `readonly?`, `topclass?`, `id?`, `type?`, `maxLength?`, `autoComplete?`, plus native input attrs.
  - `category` formats input: `number`, `decimal`, `+decimal-`, `mobile`, `tax-period`, `bin`, `challan-number`, `echallan-number`.
- `InputGroup` (`@/components/InputGroup`)
  - Props: `value?`, `onChange?`, `onValueChange?`, `label?`, `focus?`, `must?`, `half?`, `err?`, `category?` (`number|decimal|mobile`), `calcdata?` (readonly right-side value), `hood?`, `placeholder1?`, `topclass?`, plus native input attrs.
- `InputPasswordToggle` (`@/components/InputPasswordToggle`)
  - Props: `value?`, `onChange?`, `onValueChange?(value)?`, `label?`, `focus?`, `must?`, `err?`, `topclass?`, `id?`, `maxLength?`, plus native input attrs.
- `Select` (`@/components/Select`)
  - Props: `options?` (`{id?,title?,label?,value?,...}[]`), `value?`, `onChange?(value, option)`, `placeholder?` (default `Select...`), `label?`/`title?`, `must?`, `err?`, `parentclass?` (default `""`), `disabled?`, `name?`, `id?`.
  - Normalizes options (`value ?? id ?? title`, `label ?? title ?? id`).
- `Checkbox` (`@/components/Checkbox`)
  - Props: `id?`, `label?`, `topclass?`, `onCheckedChange?(checked)?`, plus native checkbox input attrs (`checked`, `disabled`, `onChange`, etc.).
- `Radio` (`@/components/Radio`)
  - Props: `id?`, `label?`, `topclass?`, plus native radio input attrs (`name`, `checked`, `onChange`, etc.).
- `Switch` (`@/components/Switch`)
  - Props: `vertical?`, `checked?` (boolean|number), `text?`, `blank?`, `topclass?`, plus native checkbox input attrs.
- `TextArea` (`@/components/TextArea`)
  - Props: `value?`, `onChange?`, `onValueChange?(value,e)?`, `label?`, `placeholder?`, `focus?`, `must?`, `err?`, `topclass?`, `id?`, `maxLength?`, `rows?`, plus native textarea attrs.
- `Datepicker` (`@/components/Datepicker`)
  - Props: `value?` (`string|number|Date|null`), `onChange?(date|null)`, `label?`, `placeholder?`, `topclass?`, `className?`, `must?`, `err?`, `hood?`, `mode?` (`date|datetime|month|year`, default `date`), `disabled?`, `readOnly?`, `id?`.
  - Uses `react-datepicker`; keep API/behavior parity with Vue Datepicker intent.
- `Modal` (`@/components/Modal`)
  - Props: `id` (required), `title?`, `size?` (default `md`), `headerExtra?`, `children?` (body), `footer?`, `ref?: Ref<ModalHandle>`.
  - Handle (`ModalHandle`): `open()`, `close()`. Portals to `#modal-show` when present.
- `Pagebar` (`@/components/Pagebar`)
  - Props: `title?`, `children?`. Portals into `#pagebar` (falls back to `title`).
- `Refresh` (`@/components/Refresh`)
  - Props: `children?`. Portals into `#refresh`.
- `Toast` (`@/components/Toast`)
  - Props: `ref?: Ref<ToastHandle>`.
  - Handle (`ToastHandle`): `toastme(msg, bg)`. Portals into `#toast-show`.
- `Spinner` (`@/components/Spinner`)
  - Props: `size?` (default `3rem`), `text?`, `textsize?`, plus native div attrs.
- `Href` (`@/components/Href`)
  - Props: `label?`, `icon?`, `to?`, `children?`, plus native anchor attrs. Use for styled anchor actions/links; use `preact-iso` router/links for internal SPA navigation when appropriate.

## DataTable
### DataTable (`@/components/datatable/index.tsx`)
- Props: `data` (required), `search?`, `loop?: Row[] | false`, `option?` (default `[]`), `removable/countable/searchable/optionable?` (default `true`), `disabled?`, `filters?: Record<string, unknown>`, `fetcher?: (params) => Promise<any> | any`, `skeletonRows?` (default `5`), `skeletonCols?` (default `4`), `emptyText?` (default `"No records found."`), `emptyColspan?`, `empty?` (ComponentChildren), `thead?`, `customhead?`, `tbody?(row,index)` / `renderRow?(row,index)`, `custombody?`, `extra?`, `extraTools?`, `onRemove?(ids)`.
- Behavior: when `data` is missing, renders `DataTableSkeleton`. When loaded with no rows, renders an empty-state row (`empty` or `emptyText`). `loop` overrides `data.data` rows when provided (array).
- Navigation: built-in search/page-size/pagination preserve URL query and merge `filters` last. With `fetcher`, calls fetcher via `gum.getWith` and syncs URL (do not also watch route query in page). Without `fetcher`, updates URL via `gum.get(..., { skipFetch: true })` and the page watches the query.

## Notes
- Follow `template/views/vue` as behavior/reference for component parity.
- If a component contract changes, update this file in the same change.
