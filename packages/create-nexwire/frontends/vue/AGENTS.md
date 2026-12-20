# Frontend AGENTS (Vue / Nexwire UI)

Scope: `src/resources/` (Vue UI). Backend rules remain in the root project `AGENTS.md`.

## Rules
- Use `@/` imports for app code. Do not deep-import backend internals.
- Pages handle route/query concerns. Stores own API/state/business actions. Reusable components stay dumb (props/events/expose only; no store/axios/dialog/pulse inside generic components unless already designed that way).
- Submit data through stores/forms (`gum`/store actions), not ad-hoc axios in pages/components.
- Import HTTP clients only from `@/plugins/axios`: `import { axios, http } from "@/plugins/axios"`. Never import from `"axios"` package (Biome-enforced). `axios` = app client (baseURL/credentials/401 interceptor). `http` = clean/plain client for external APIs (no app baseURL/headers/interceptor).
- Use existing UI components from `@/components/**` before adding new ones.
- Keep behavior unchanged when refactoring; prefer typed props/emits/expose.

## Plugins (use as-is)
- `@/plugins/axios` — exports `{ axios, http }`. Use `axios` for app API (baseURL/credentials/401 redirect). Use `http` for external APIs (clean instance). Never import `"axios"` package directly.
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

### Radio (`@/components/Radio.vue`)
- Props: `id?: string|number`, `label?: string`, `name?: string`, `value?: string|number|boolean`, `disabled?: boolean`, `topclass?: string`.
- Model: `v-model` selected value (`string | number | boolean | null`, default `null`).
- Attrs forwarded to `<input type="radio">`.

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
- Props: `data` (required), `search?`, `loop?`, `option?` (default `[]`), `removable/countable/searchable/optionable?` (default `true`), `disabled?`, `filters?`, `fetcher?: (params) => Promise<unknown>`, `loading?: boolean` (default `false`), `skeletonRows?` (default `5`), `skeletonCols?` (default `4`), `emptyText?` (default `"No records found."`), `emptyColspan?`.
- Emits: `remove(ids)`.
- Slots: `thead`, `tbody` (slot prop `{ td }`), `customhead`, `custombody`, `extra`, `extra-tools`, `empty` (empty-state content when loaded and no rows).
- Behavior: when `loading` is true or `data` is missing, renders `DataTableSkeleton` (`skeletonRows`/`skeletonCols`). When loaded with no rows, renders an empty-state row (`emptyText` / `#empty`).
- Navigation: see **DataTable rules (important)** in "Passing data and handlers down (detailed)".

### Pagination (`@/components/datatable/Pagination.vue`)
- Props: `data` (required), `navigate` (required), `variant?` (default `"dark"`).

### DataTableSkeleton (`@/components/datatable/DataTableSkeleton.vue`)
- Props: `col?: number|string` (default `1`), `row?: number|string` (default `1`).
- Slot: `extra-option`.

### SelectOpption (`@/components/datatable/SelectOpption.vue`)
- Props: `navigate` (required), `isOptions?` (default `true`), `option?` (default `[]`), `selectedoption?`.


## Pages and components (detailed)

The UI is Vue 3 + Pinia + Vue Router under `src/resources/`. Here `@/` is
`src/resources/src/`.

Reuse the shipped kit ΓÇö never hand-roll a control it already provides:

| Need        | Component                                                                                                                        |
| ----------- | -------------------------------------------------------------------------------------------------------------------------------- |
| buttons     | `@/components/Button.vue`, `FeatureButton.vue`, `FloatButton.vue`, `Href.vue`                                                    |
| fields      | `@/components/Input.vue`, `InputPasswordToggle.vue`, `InputGroup.vue`, `TextArea.vue`, `Checkbox.vue`, `Radio.vue`, `Switch.vue` |
| dropdown    | `@/components/Select.vue`                                                                                                        |
| date        | `@/components/Datepicker.vue`                                                                                                    |
| table       | `@/components/datatable/index.vue` (+ `DataTableSkeleton.vue`)                                                                   |
| overlays    | `@/components/Modal.vue`, `Toast.vue`, `Spinner.vue`                                                                             |
| page chrome | `@/components/Pagebar.vue`, `Refresh.vue`, `FeatureButton.vue`                                                                   |

Props, slots and events: https://niyamulahsan.github.io/nexwire/guide/resources/components

A page is a single-file component at `src/resources/src/pages/<feature>/index.vue`.
Register it as a lazy child of the `dashlayout` route in
`src/resources/src/router/index.ts`:

```ts
{ path: "/posts", name: "posts", component: () => import("@/pages/posts/index.vue"), meta: { requiresAuth: true } }
```

Guest pages go under `authlayout` with `meta: { guestOnly: true }`. Set the tab
title with `useHead({ title: "Posts" })` and the in-app header with
`<Pagebar title="Posts" />`.

Canonical form submit ΓÇö the page owns the form and submits it to a store action
through the matching `*With` helper:

```vue
<script setup lang="ts">
import Button from "@/components/Button.vue";
import Input from "@/components/Input.vue";
import { useGum } from "@/plugins/gum";
import { useAuthStore, type RegisterPayload } from "@/stores/auth";

const auth = useAuthStore();
const gum = useGum({ name: "", email: "", password: "", password_confirmation: "" });
const form = gum.form;

const onSubmit = () =>
  form.postWith({
    fetcher: (body) => auth.register(body as RegisterPayload),
    transform: (data) => ({ ...data, name: String(data.name).trim() }),
    onSuccess: () => form.reset(),
    onError: (_errors, error) => { /* surface the message */ }
  });
</script>
```

- `form.data` is the reactive model (`v-model="form.data.email"`), `form.errors`
  carries server validation errors (`:err="form.errors.email"`), `form.processing`
  disables submit, and `form.reset("password")` clears one field (no argument
  clears the form).
- `useGum()` with no defaults has no `form` ΓÇö use `gum.postWith({ fetcher })` /
  `gum.getWith(...)` for a request with no form.

Never:

- Hand-roll an `<input>`, `<select>`, `<textarea>`, checkbox, radio, switch, modal,
  table, button, datepicker, toast or spinner. The kit is the kit.
- Call axios from a page. A page calls a store action through
  `form.postWith` / `putWith` / `patchWith` / `deleteWith`, or
  `gum.postWith` / `getWith` for a visit with no form.
- Put a pure function in a component. Pure ΓåÆ `@/helpers/`; shared reactive state
  ΓåÆ `@/composables/`.
- Add a global plugin without registering it in `main.ts`.

Full Gum surface: https://niyamulahsan.github.io/nexwire/guide/resources/gum

## Stores (detailed)

One store per resource at `src/resources/src/stores/<name>.ts`, matching
`stores/example.ts`: one `index` / `show` / `store` / `update` / `destroy` action
per resource.

```ts
// ./src/resources/src/stores/collection.ts

import axios from "@/plugins/axios";
import { defineStore } from "pinia";
import { ref } from "vue";

export const useCollectionStore = defineStore("collection", () => {
  const collections = ref<any>(null);
  const collection = ref<any>(null);
  const loading = ref(false);

  const index = async (params: { search?: string; page?: number; size?: number } = {}) => {
    loading.value = true;
    try {
      const response = await axios.get("/api/collection", { params });
      collections.value = response.data?.data || null;
      return collections.value;
    } finally {
      loading.value = false;
    }
  };

  const store = async (payload: Record<string, any>) => {
    const response = await axios.post("/api/collection", payload);
    return String(response.data?.message || "Collection created");
  };

  return { collections, collection, loading, index, store };
});
```

Never:

- Call `fetch` from a store. Use the shared axios instance ΓÇö `@/plugins/axios`
  holds the app config (base URL, `withCredentials`, `X-Requested-With`, the 401
  redirect) and is loaded once in `main.ts`.
- Put request logic in a page.
- Return the raw axios response from an action. Return what the page consumes ΓÇö
  `response.data.data` for a list, `response.data.message` for a write.
- Skip the loading flag on a list fetch.

## Passing data and handlers down (detailed)

A page owns state and network calls. Child components (forms, tables, modals) are
dumb: they receive data and function references as props.

```vue
<!-- ./src/resources/src/pages/circle/index.vue -->
<script setup lang="ts">
import { storeToRefs } from "pinia";
import { onMounted, onUnmounted, ref } from "vue";
import { useRoute } from "vue-router";
import { pulse } from "@/plugins/pulse";
import { useCircleStore } from "@/stores/circle";
import CircleForm from "./CircleForm.vue";
import CircleTable from "./CircleTable.vue";

const circleStore = useCircleStore();
const { circles } = storeToRefs(circleStore);
const route = useRoute();
const formRef = ref<InstanceType<typeof CircleForm> | null>(null);

const fetchCircles = async () =>
  await circleStore.index({
    search: String(route.query.search || ""),
    page: Number(route.query.page || 1),
    size: Number(route.query.size || 10)
  });

const edit = async (id: number) => {
  const item = await circleStore.show(id);
  formRef.value?.setForm(item || {});
};

const del = async (ids: (string | number)[]) => {
  if (!ids.length) return;
  await circleStore.destroy(ids);
  await fetchCircles();
};

// Fetcher mode: the table runs its own search / page / size fetches through
// `:fetcher`, so load once here and do NOT also watch `route.query`.
onMounted(() => {
  fetchCircles();

  const ch = pulse.channel("circle");
  const handler = () => fetchCircles();
  ch.listen("circle.changed", handler);
  onUnmounted(() => ch.stopListening("circle.changed", handler));
});
</script>

<template>
  <Pagebar title="Circle" />
  <div class="row gx-2">
    <div class="col-12 col-lg-4 mb-3 mb-lg-0">
      <CircleForm ref="formRef" @saved="fetchCircles" />
    </div>
    <div class="col-12 col-lg-8">
      <CircleTable
        :data="circles"
        :search="String(route.query.search || '')"
        :option="[10, 25, 50]"
        :edit="edit"
        :del="del"
        :fetcher="circleStore.index"
      />
    </div>
  </div>
</template>
```

```vue
<!-- ./src/resources/src/pages/circle/CircleTable.vue -->
<script setup lang="ts">
import Button from "@/components/Button.vue";
import DataTable from "@/components/datatable/index.vue";

const props = defineProps<{
  data: Record<string, any> | null;
  search: string;
  option: (string | number)[];
  fetcher: (params: Record<string, unknown>) => Promise<unknown>;
  edit: (value: number) => void;
  del: (value: (string | number)[]) => void;
}>();
</script>

<template>
  <DataTable :data="props.data" :search="props.search" :option="props.option" :fetcher="props.fetcher" @remove="props.del">
    <template #thead>
      <th>Name</th>
      <th class="text-end">Actions</th>
    </template>
    <template #tbody="{ td }">
      <td>{{ td.name }}</td>
      <td class="text-end">
        <Button icon="bi bi-pencil-square" @click="props.edit(td.id)" />
      </td>
    </template>
  </DataTable>
</template>
```

Rules:

- Data goes down as a prop (`:data="circles"`); a handler goes down as a prop
  (`:edit="edit"`, `:del="del"`), not as an emit.
- Type every handler: `edit: (id: number) => void`,
  `del: (ids: (string | number)[]) => void`, `fetch: () => Promise<void>`. Never
  `Function` or `any`.
- A child that must trigger a re-fetch receives a `fetch` / `onSaved` prop. It
  never imports the store.
- Bulk selection lives in the child (the `DataTable`'s `remove` event hands the
  array to the `del` prop). The page owns the confirm dialog, the toast and the
  store call.
- `DataTable` needs all three of `data`, `search` and `option`, and renders its
  slots. `data` must be the paginator's object
  (`{ data, current_page, last_page, per_page, total, path }`) ΓÇö never a bare
  array ΓÇö because the component reads `data.path`, `data.current_page` and
  `data.per_page` to drive its search, page-size select and pagination. `option`
  is the page-size list. The page never builds rows.
- The `DataTable`'s built-in search, page-size select and pagination **preserve
  the URL query**: they override only `page`/`size`/`search` and merge an optional
  `:filters` prop last, so filters in the URL survive a search or a page change.
  **Prefer fetcher mode** whenever the page has a store action:
  `:fetcher="store.index"` calls the store through `gum.getWith` and still pushes
  the URL, so the table owns its own fetches ΓÇö give the page a single `onMounted`
  load and do **not** also `watch(route.query)`, or each navigation fetches twice.
  Fall back to **URL mode** (the default, no `:fetcher`) only when there is no
  store action: it calls `gum.get(..., { skipFetch: true })` to rewrite the query
  and relies on the page's `watch(() => route.query, ...)` to re-fetch ΓÇö pass
  `search` down so the footer reuses it.
- Both modes keep the reader in place on a page click (`preserveScroll: true`),
  and the router does not scroll to the top on a same-path query change. Do not
  re-implement this per page.
- A dumb child never imports a Pinia store, `@/plugins/axios`, a service, or
  `useGum`, and never calls `dialog` / `toast` / `pulse`. Those belong to the page.

Never:

- Import a store inside a table/form/modal child.
- Pass an entire store object (`:store="store"`) into a child.
- Type a handler prop as `Function` or `any`.
- Re-emit an event the page handles unchanged ΓÇö that is what a function prop is for.
- Pass `:fetcher` to `DataTable` and keep a `watch(route.query)` on the page ΓÇö both
  fetch, so each navigation fires twice.


## Notes
- Keep this file short and exact. If a component contract changes, update this file in the same change.
- For backend/framework rules, see root `AGENTS.md`.