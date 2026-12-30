# Frontend AGENTS (Svelte / Nexwire UI)

Scope: `template/views/svelte/src/` (Svelte 5 UI). Backend rules remain in the root project `AGENTS.md`.

## Rules
- Use `@/` imports for app code. Do not deep-import backend internals.
- Pages handle route/query concerns. Stores own API/state/business actions. Reusable components stay dumb (props/callbacks/snippets only; no store/axios/dialog/pulse inside generic components unless already designed that way).
- Submit data through stores/forms (`gum`/store actions), not ad-hoc axios in pages/components.
- Import HTTP clients only from `@/plugins/axios`: `import { axios, http } from "@/plugins/axios"`. Never import from `"axios"` package (Biome-enforced). `axios` = app client (baseURL/credentials/401 interceptor). `http` = clean/plain client for external APIs (no app baseURL/headers/interceptor).
- Use existing UI components from `@/components/**` before adding new ones.
- Keep behavior unchanged when refactoring; prefer typed props/snippets.

## Stack (Svelte 5, native)
- Svelte 5 with runes (`$state`, `$derived`, `$effect`, `$props`) and `.svelte.ts` stores. No Svelte 4 stores syntax for new code.
- Router: `sv-router` (`createRouter`, `navigate`, `route`, `isActive`, `p`, `searchParams`).
- State: Svelte rune stores in `@/stores/*.svelte.ts` (no Pinia/Zustand).
- Head/title: native (`document.title` / `<svelte:head>`), no `@unhead/svelte`.

## Plugins (same role as Vue)
- `@/plugins/axios` — exports `{ axios, http }`. Use `axios` for app API, `http` for clean external requests.
- `@/plugins/gum` — same core/pattern as Vue (`core.ts` + Svelte wrapper `index.svelte.ts`). Use `useGum()` for visit/reload and `useGum(defaults).form` for form submit/validation/errors/processing.
- `@/plugins/pulse` — same core/API as Vue (`core.ts` + wrapper; core is shared). Use `pulse.channel(name).listen(event, cb)` and cleanup with `stopListening` / `pulse.leave(...)`.
- `@/plugins/dialog` — `dialog.alert/confirm/prompt`.
- `@/plugins/routeProgress` — route progress bar hooks used by router.

## Svelte usage notes
- Gum form binding is explicit (no `v-model`). For custom inputs prefer `onValueChange={(v) => form.set("email", v)}` (or `oninput={(e) => form.set("email", e.currentTarget.value)}` for native inputs).
- Form is `$state`-backed: `form.data`, `form.set(field, value)`, `form.errors`, `form.processing`, `form.reset(...)`, `form.postWith/putWith/patchWith/deleteWith`.
- Use `sv-router` navigation: `navigate(path, { search, replace })` (do not append query strings manually to path).
- For checkbox/switch/radio, update via callbacks/events and `form.set(...)` (e.g. `onchange={(e) => form.set("remember", e.currentTarget.checked)}`).
- Page submits should use `form.postWith({ fetcher: (body) => store.action(body), transform, onSuccess, onError })` (same pattern as Vue).

## Component Contracts (exact)
Use these components as-is (do not replace with raw HTML/third-party widgets unless asked). Components are `.svelte` files.

- `Button` (`@/components/Button.svelte`)
  - Props: `label?`, `icon?`, `type?` (`button|submit|reset`, default `button`), `class?`, `children?` (snippet), plus native button attrs.
- `Input` (`@/components/Input.svelte`)
  - Props: `value?` (bindable), `onValueChange?(value,e)?`, `oninput?`, `label?`, `focus?`, `must?`, `err?`, `category?`, `hood?`, `readonly?`, `topclass?`, `id?`, `type?`, `maxlength?`, `autocomplete?`, `class?`, plus native input attrs.
  - `category` formats input: `number`, `decimal`, `+decimal-`, `mobile`, `tax-period`, `bin`, `challan-number`, `echallan-number`.
- `InputGroup` (`@/components/InputGroup.svelte`)
  - Props: `value?`, `onValueChange?(value,e)?`, `onchange?`, `label?`, `focus?`, `must?`, `half?`, `err?`, `category?` (`number|decimal|mobile`), `calcdata?`, `hood?`, `placeholder1?`, `topclass?`, `id?`, `maxlength?`, `class?`, plus native input attrs.
- `InputPasswordToggle` (`@/components/InputPasswordToggle.svelte`)
  - Props: `value?` (bindable), `onValueChange?(value)?`, `oninput?`, `label?`, `focus?`, `must?`, `err?`, `topclass?`, `maxLength?`, `id?`, `class?`, plus native input attrs.
- `Select` (`@/components/Select.svelte`)
  - Props: `value?`, `onChange?(value,e)?`, `onValueChange?(value,e)?`, `options?`, `label?`, `topclass?`, `class?`, `placeholder?`, plus native select attrs.
- `Checkbox` (`@/components/Checkbox.svelte`)
  - Props: `checked?`, `label?`, `id?`, `class?`, `topclass?`, `disabled?`, `onchange?`, plus native input attrs.
- `Radio` (`@/components/Radio.svelte`)
  - Props: `name?`, `label?`, `checked?`, `id?`, `class?`, `onchange?`, plus native input attrs.
- `Switch` (`@/components/Switch.svelte`)
  - Props: `checked?`, `vertical?`, `text?`, `blank?`, `id?`, `topclass?`, `class?`, plus native checkbox attrs (including `onchange`).
- `TextArea` (`@/components/TextArea.svelte`)
  - Props: `value?`, `onValueChange?(value,e)?`, `label?`, `placeholder?`, `focus?`, `must?`, `err?`, `topclass?`, `id?`, `maxlength?`, `rows?` (default `3`), `class?`, plus native textarea attrs.
- `Datepicker` (`@/components/Datepicker.svelte`)
  - Props: `value?` (`Date|string|null`), `onChange?(value, e)?` (`Date|null` for date/datetime, `string` for month/year), `mode?` (`date|datetime|month|year`), `label?`, `must?`, `err?`, `hood?`, `topclass?`, `parentclass?`, `class?`, `id?`, plus native attrs.
- `Modal` (`@/components/Modal.svelte`)
  - Props: `id` (required), `title?`, `size?` (default `md`), `children?` (snippet), `footer?` (snippet).
  - Exposed methods: `open()`, `close()` (component instance). Portals to `#modal-show` when present.
- `Pagebar` / `Refresh`
  - `Pagebar`: `title?`, `children?` (snippet). Portals into `#pagebar`.
  - `Refresh`: `children?` (snippet). Portals into `#refresh`.
- `Toast` (`@/components/Toast.svelte`)
  - Exposed method: `toastme(msg, bg)`. Portals into `#toast-show`.
- `Spinner` (`@/components/Spinner.svelte`)
  - Props: `size?` (default `3rem`), `text?`, `textsize?`, `class?`, plus native attrs.
- `Href` (`@/components/Href.svelte`)
  - Props: `label?`, `icon?`, `to?`, `class?`, `children?` (snippet), plus native anchor attrs.

## DataTable
### DataTable (`@/components/datatable/index.svelte`)
- Props: `data` (required), `search?`, `loop?: Row[] | false`, `option?` (default `[]`), `removable/countable/searchable/optionable?` (default `true`), `disabled?`, `filters?: Record<string, unknown>`, `fetcher?: (params) => Promise<any> | any`, `skeletonRows?` (default `5`), `skeletonCols?` (default `4`), `emptyText?` (default `"No records found."`), `emptyColspan?`.
- Snippets: `thead?`, `row?(row,index)`, `customhead?`, `custombody?`, `extra?`, `extraTools?`, `empty?`.
- Callback: `onRemove?(ids)`.
- Behavior: when `data` is missing, renders `DataTableSkeleton`. When loaded with no rows, renders an empty-state row (`empty` snippet or `emptyText`). `loop` overrides `data.data` rows when provided (array).
- Navigation: built-in search/page-size/pagination preserve URL query and merge `filters` last. With `fetcher`, calls fetcher via `gum.getWith` and syncs URL (do not also watch route query in page). Without `fetcher`, updates URL via `gum.get(..., { skipFetch: true })` and the page watches the query.

## Notes
- Follow `template/views/vue` as behavior/reference for component parity.
- If a component contract changes, update this file in the same change.
