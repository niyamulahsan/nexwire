# Frontend AGENTS (Vue / Nexwire UI)

Scope: `src/resources/` (Vue UI). Backend rules remain in the root project `AGENTS.md`.

## Rules
- Use `@/` imports for app code. Do not deep-import backend internals.
- Pages handle route/query concerns. Stores own API/state/business actions. Reusable components stay dumb (props/events/expose only; no store/axios/dialog/pulse inside generic components unless already designed that way).
- Submit data through stores/forms (`gum`/store actions), not ad-hoc axios in pages/components.
- Use existing UI components from `@/components/**` before adding new ones.
- Keep behavior unchanged when refactoring; prefer typed props/emits/expose.

## Plugins (use as-is)
- `@/plugins/axios` — base axios setup (baseURL, credentials, 401 redirect for non-auth pages).
- `@/plugins/gum` — `useGum()` for visit/reload and `useGum(defaults).form` for form submit/validation/errors/processing.
- `@/plugins/dialog` — `dialog.alert/confirm/prompt`.
- `@/plugins/pulse` — socket channel wrapper (`pulse.channel(name).listen(event, cb)`, cleanup with `stopListening`).

## Component Contracts (exact)

### Button (`@/components/Button.vue`)
- Props: `label?: string`, `icon?: string`, `type?: "button"|"submit"|"reset"` (default `"button"`).
- Slot: default (overrides label/icon content).
- Attrs forwarded to `<button>`.

### Input (`@/components/Input.vue`)
- Props: `modelValue?: string|number`, `focus?: boolean`, `must?: boolean`, `err?: string|boolean`, `category?: "number"|"decimal"|"+decimal-"|"mobile"|"tax-period"|"bin"|"challan-number"|"echallan-number"|string`, `hood?: string|boolean|number`, `readonly?: boolean`.
- Attrs used: `id`, `label`, `topclass`, `maxlength`, `type`, `autocomplete`, placeholder/etc forwarded to `<input>`.
- Emits: `update:modelValue`.
- Behavior: category-based formatting/masking.

### InputPasswordToggle (`@/components/InputPasswordToggle.vue`)
- Props: `modelValue?: string|number`, `focus?: boolean`, `must?: boolean`, `err?: string|boolean`, `category?: string`, `hood?: string|boolean|number`, `readonly?: boolean`.
- Attrs used: `id`, `label`, `topclass`, `maxlength`, `type`, etc.
- Emits: `update:modelValue`.

### InputGroup (`@/components/InputGroup.vue`)
- Props: `modelValue?: string|number`, `calcdata?: string|number`, `focus?: boolean`, `must?: boolean`, `half?: boolean`, `err?: string|boolean`, `category?: "number"|"decimal"|"mobile"|string`, `hood?: string|number|boolean`.
- Attrs used: `id`, `label`, `topclass`, `placeholder1`, `maxlength`, etc.
- Emits: `update:modelValue`.

### TextArea (`@/components/TextArea.vue`)
- Props: `modelValue?: string|number`, `focus?: boolean`, `must?: boolean`, `err?: string|boolean`.
- Attrs used: `id`, `label`, `placeholder`, `topclass`, `maxlength`, etc.
- Emits: `update:modelValue`.

### Checkbox (`@/components/Checkbox.vue`)
- Props: `id?: string|number`, `label?: string`, `topclass?: string`.
- Model: `v-model` (`boolean | Array<string|number>`, default `false`).
- Attrs forwarded to `<input type="checkbox">`.

### Switch (`@/components/Switch.vue`)
- Props: `modelValue?: string|number|boolean`, `value?: unknown[]|Record<string,unknown>|string|number|boolean`, `vertical?: boolean`, `checked?: boolean|number`.
- Attrs used: `text`, `blank`, `topclass`; others forwarded to checkbox input.

### Select (`@/components/Select.vue`)
- Props: `fetched?: (payload) => any` (returns pack), `must?: boolean`, `err?: string|boolean`, `hood?: string|boolean`, `defaultValue?: any`, `resetKey?: any`.
- Model: `v-model` selected value.
- Emits: `fetched`, `clear`.
- Expose: `field`, `fieldData`, `fetchedDropdown(search, pack?)`, `reload()`.
- Pack shape: `{ url, data, params, mapFn, option, reset, reload }`.
- Behavior: remote search (debounced), infinite scroll, clear/reset handling.

### Datepicker (`@/components/Datepicker.vue`)
- Props: `must?: boolean`, `err?: string|boolean`, `hood?: string|boolean`, `mode?: "date"|"datetime"|"month"|"year"` (default `"date"`).
- Model: `v-model` (`string|number|Date|null`).
- Attrs forwarded to picker; `label`/`parentclass` used for wrapper.

### Modal (`@/components/Modal.vue`)
- Props: `id: string` (required), `title?: string`, `size?: string` (`md` default).
- Slots: `modal-header-extra`, `modalbody`, `modalfooter`.
- Expose: `open()`, `close()`.

### Toast (`@/components/Toast.vue`)
- Props: `icon?: string`.
- Expose: `toastme(msg: string, bg: string)`.

### Pagebar (`@/components/Pagebar.vue`)
- Props: `title?: string`.
- Teleports to `#pagebar` when present.

### Refresh (`@/components/Refresh.vue`)
- Teleports slot to `#refresh` when present.

### Spinner (`@/components/Spinner.vue`)
- Props: `size?: string` (default `"3rem"`), `text?: string`, `textsize?: string`.

### Href (`@/components/Href.vue`)
- Props: `label?: string`, `icon?: string`, `to?: string|number` (default `#`).
- Slot: default overrides label/icon.

## DataTable
### DataTable (`@/components/datatable/index.vue`)
- Props: `data` (required), `search?`, `loop?`, `option?` (default `[]`), `removable/countable/searchable/optionable?` (default `true`), `disabled?`, `filters?`, `fetcher?: (params) => Promise<unknown>`.
- Emits: `remove(ids)`.
- Slots: `thead`, `tbody` (slot prop `{ td }`), `customhead`, `custombody`, `extra`, `extra-tools`.
- Navigation: uses `gum` to update query/fetch (`:fetcher` mode calls fetcher; URL mode updates query).

### Pagination (`@/components/datatable/Pagination.vue`)
- Props: `data` (required), `navigate` (required), `variant?` (default `"dark"`).

### DataTableSkeleton (`@/components/datatable/DataTableSkeleton.vue`)
- Props: `col?: number|string` (default `1`), `row?: number|string` (default `1`).
- Slot: `extra-option`.

### SelectOpption (`@/components/datatable/SelectOpption.vue`)
- Props: `navigate` (required), `isOptions?` (default `true`), `option?` (default `[]`), `selectedoption?`.

## Notes
- Keep this file short and exact. If a component contract changes, update this file in the same change.
- For backend/framework rules, see root `AGENTS.md`.