# Components

The framework ships a library of reusable Vue components under `src/resources/src/components/`.

## Component list

| Component             | Description                                                               |
| --------------------- | ------------------------------------------------------------------------- |
| `Button`              | Styled button with `label`/`icon` or custom slot content                  |
| `Checkbox`            | Checkbox with `v-model` (`boolean` or array)                              |
| `Datepicker`          | Date/datetime/month/year picker                                           |
| `Href`                | Styled anchor link with `label`/`icon` or slot                            |
| `Input`               | Text input with label, category formatting, maxlength counter, error/hint |
| `InputGroup`          | Two-part input (editable + readonly calculated/display value)             |
| `InputPasswordToggle` | Password input with show/hide toggle                                      |
| `Modal`               | Bootstrap modal (teleported to `#modal-show`)                             |
| `Pagebar`             | Teleports page title into layout header area (`#pagebar`)                 |
| `Radio`               | Radio input with `v-model` selected value                                 |
| `Refresh`             | Teleports refresh/action content into layout header area (`#refresh`)     |
| `Select`              | Searchable remote/static select with infinite-scroll pagination           |
| `Spinner`             | Loading spinner                                                           |
| `Switch`              | Toggle switch UI (checkbox-based)                                         |
| `TextArea`            | Textarea with floating label, maxlength counter, error display            |
| `Toast`               | Bootstrap toast (teleported to `#toast-show`)                             |
| `DataTable`           | Server-side paginated table with search/page-size/bulk actions            |

---

## Button

`src/resources/src/components/Button.vue`

```vue
<script setup lang="ts">
import Button from "@/components/Button.vue";
</script>

<template>
  <Button type="submit" label="Save" icon="bi bi-check2-circle" class="btn btn-primary" />
  <Button type="button" class="btn btn-outline-secondary">
    <span>Custom content</span>
  </Button>
</template>
```

### Props

| Prop    | Type                              | Default    | Description                             |
| ------- | --------------------------------- | ---------- | --------------------------------------- |
| `label` | `string`                          | -          | Button text                             |
| `icon`  | `string`                          | -          | Icon class (e.g. `bi bi-pencil-square`) |
| `type`  | `"button" \| "submit" \| "reset"` | `"button"` | Native button type                      |

If a default slot is provided, slot content is rendered instead of `label`/`icon`.

---

## Input

`src/resources/src/components/Input.vue`

Text input with label, required marker, hint (`hood`), validation error, maxlength counter, and optional input formatting by `category`.

```vue
<Input
  id="name"
  v-model="form.data.name"
  topclass="mb-3"
  label="Name"
  placeholder="Name"
  :err="form.errors.name"
  must
/>
```

### Props

| Prop         | Type                          | Default | Description                                                                                                             |
| ------------ | ----------------------------- | ------- | ----------------------------------------------------------------------------------------------------------------------- |
| `modelValue` | `string \| number`            | `""`    | Input value (`v-model`)                                                                                                 |
| `focus`      | `boolean`                     | -       | Focus on mount (when explicitly passed)                                                                                 |
| `must`       | `boolean`                     | -       | Show required marker                                                                                                    |
| `err`        | `string \| boolean`           | `false` | Error text                                                                                                              |
| `category`   | `string`                      | -       | Input formatting (`number`, `decimal`, `+decimal-`, `mobile`, `tax-period`, `bin`, `echallan-number`, `challan-number`) |
| `hood`       | `string \| boolean \| number` | -       | Right-side hint text                                                                                                    |
| `readonly`   | `boolean`                     | -       | Readonly input                                                                                                          |

Common attrs passed via `$attrs`: `id`, `label`, `type`, `placeholder`, `maxlength`, `autocomplete`, `topclass`.

---

## InputPasswordToggle

`src/resources/src/components/InputPasswordToggle.vue`

Password input with visibility toggle. Supports the same formatting categories as `Input` (except `+decimal-`).

```vue
<InputPasswordToggle
  id="password"
  v-model="form.data.password"
  topclass="mb-3"
  label="Password"
  placeholder="Password"
  :err="form.errors.password"
  must
/>
```

### Props

| Prop         | Type                          | Default | Description               |
| ------------ | ----------------------------- | ------- | ------------------------- |
| `modelValue` | `string \| number`            | `""`    | Input value (`v-model`)   |
| `focus`      | `boolean`                     | -       | Focus on mount            |
| `must`       | `boolean`                     | -       | Required marker           |
| `err`        | `string \| boolean`           | `false` | Error text                |
| `category`   | `string`                      | -       | Input formatting category |
| `hood`       | `string \| boolean \| number` | -       | Hint text                 |
| `readonly`   | `boolean`                     | -       | Readonly input            |

---

## InputGroup

`src/resources/src/components/InputGroup.vue`

Two-part input: left side editable (`v-model`), right side readonly (`calcdata`) for calculated/display text.

```vue
<InputGroup
  id="amount"
  v-model="form.data.amount"
  :calcdata="form.data.amount_words"
  topclass="mb-3"
  label="Amount"
  placeholder1="Calculated"
  :err="form.errors.amount"
  must
/>
```

### Props

| Prop         | Type                          | Default | Description                                |
| ------------ | ----------------------------- | ------- | ------------------------------------------ |
| `modelValue` | `string \| number`            | `""`    | Left input value (`v-model`)               |
| `calcdata`   | `string \| number`            | `""`    | Right readonly value                       |
| `focus`      | `boolean`                     | -       | Focus left input on mount                  |
| `must`       | `boolean`                     | -       | Required marker                            |
| `half`       | `boolean`                     | -       | Use 50/50 width split (default is 35/62)   |
| `err`        | `string \| boolean`           | `false` | Error text                                 |
| `category`   | `string`                      | -       | Formatting (`number`, `decimal`, `mobile`) |
| `hood`       | `string \| number \| boolean` | -       | Hint text                                  |

Common attrs: `id`, `label`, `placeholder1`, `maxlength`, `topclass`.

---

## Checkbox

`src/resources/src/components/Checkbox.vue`

```vue
<Checkbox id="agree" v-model="form.data.agree" label="I agree" />
```

### Props

| Prop       | Type               | Default | Description            |
| ---------- | ------------------ | ------- | ---------------------- |
| `id`       | `string \| number` | -       | Input id / label `for` |
| `label`    | `string`           | -       | Label text             |
| `topclass` | `string`           | -       | Wrapper class          |

`v-model` type: `boolean | Array<string | number>`.

---

## Radio

`Radio` is a Bootstrap radio input with `v-model` bound to the selected value.

```vue
<script setup lang="ts">
import { ref } from "vue";
import Radio from "@/components/Radio.vue";

const gender = ref("male");
</script>

<template>
  <Radio id="male" name="gender" label="Male" value="male" v-model="gender" />
  <Radio id="female" name="gender" label="Female" value="female" v-model="gender" />
</template>
```

### Props

| Prop       | Type                          | Description            |
| ---------- | ----------------------------- | ---------------------- |
| `id`       | `string \| number`            | Input id / label `for` |
| `label`    | `string`                      | Label text             |
| `name`     | `string`                      | Radio group name       |
| `value`    | `string \| number \| boolean` | Value when selected    |
| `disabled` | `boolean`                     | Disable input          |
| `topclass` | `string`                      | Wrapper class          |

`v-model` holds the selected value (`string | number | boolean | null`).

---

## Switch

`src/resources/src/components/Switch.vue`

Checkbox-based switch UI. Useful for status toggles.

```vue
<Switch
  text="Alive"
  blank="Dead"
  :checked="Number(td.status)"
  @change="statusUpdate(td.id, td.status)"
/>
```

### Props / attrs

| Prop/Attr  | Type                | Description                                     |
| ---------- | ------------------- | ----------------------------------------------- |
| `checked`  | `boolean \| number` | Current checked state (controls UI state/label) |
| `vertical` | `boolean`           | Vertical label layout                           |
| `text`     | `string` (attr)     | Label when checked                              |
| `blank`    | `string` (attr)     | Label when unchecked                            |
| `topclass` | `string` (attr)     | Wrapper class (used in vertical mode)           |

The component binds native attrs/events (e.g. `@change`) to the underlying `<input>`.

---

## Select

A searchable select with infinite-scroll pagination and API data fetching. Built on `vue-select`. Handles everything from simple static option lists to server-side paginated searches with dependent (cascade) dropdowns.

**Import:**

```vue
<script setup lang="ts">
import Select from "@/components/Select.vue";
</script>
```

### Props

| Prop           | Type                     | Default | Description                                                                                            |
| -------------- | ------------------------ | ------- | ------------------------------------------------------------------------------------------------------ |
| `fetched`      | `(payload) => FetchPack` | -       | Function returning `{ url, data, mapFn, params?, option? }`. Called internally for search/reset/reload |
| `must`         | `boolean`                | -       | Show a required-field indicator (red dot next to label)                                                |
| `err`          | `string \| boolean`      | -       | Validation error text displayed below the select                                                       |
| `hood`         | `string \| boolean`      | -       | Right-aligned hint/helper text next to the label                                                       |
| `defaultValue` | `SelectValue`            | `null`  | Pre-select a value on mount                                                                            |
| `resetKey`     | `any`                    | `null`  | **Cascade key.** When this changes, the select clears + reloads automatically                          |

**Inherited via `v-bind="$attrs"`:**

| Attr          | Type      | Description                                                |
| ------------- | --------- | ---------------------------------------------------------- |
| `title`       | `string`  | Label text                                                 |
| `label`       | `string`  | Key to use as display label in options (default `"title"`) |
| `placeholder` | `string`  | Placeholder text in the search input                       |
| `id`          | `string`  | Sets `for` on the label                                    |
| `parentclass` | `string`  | CSS class on the wrapper div (default `"mb-2"`)            |
| `multiple`    | `boolean` | Enable multi-select                                        |
| `options`     | `array`   | Static options array (for non-API mode)                    |
| `disabled`    | `boolean` | Disable the select                                         |

### Events

| Event     | Payload | Description                                                 |
| --------- | ------- | ----------------------------------------------------------- |
| `fetched` | -       | Emitted after options are fetched                           |
| `clear`   | -       | Emitted when the selection is cleared (via A- or backspace) |

### Exposed methods

| Method     | Description                             |
| ---------- | --------------------------------------- |
| `reload()` | Reset selection and re-fetch first page |

### `FetchPack` interface

```ts
interface FetchPack {
  url: string; // API endpoint
  data: string; // key in response that holds the paginated data
  params?: Record<string, any>; // extra query params (e.g. filter by parent)
  mapFn?: (item) => Record<string, any>; // transform API row ?+' { id, title, ... }
  option?: (value) => void; // callback fired when selection changes
}
```

The component adds `page`, `size`, and `search` params automatically. Your `mapFn` receives the raw API row -> transform it to the shape your app needs (usually `{ id, title }`).

### Basic usage - API-fetched

```vue
<script setup lang="ts">
import { ref } from "vue";
import Select from "@/components/Select.vue";

const user = ref(null);

const fetchUsers = () => ({
  url: "/api/auth/user/dropdown",
  data: "data",
  mapFn: (row: any) => ({
    id: Number(row.id),
    title: String(row.name || ""),
  }),
});
</script>

<template>
  <Select
    v-model="user"
    title="Select User"
    label="title"
    placeholder="Select..."
    :fetched="fetchUsers" />
</template>
```

### Dependent (cascade) dropdown with `resetKey`

```vue
<template>
  <Select
    v-model="form.data.commissionerate"
    title="commissionerate"
    label="title"
    placeholder="Select..."
    :fetched="commStore.commDD"
    must />

  <Select
    v-model="form.data.division"
    title="division"
    label="title"
    placeholder="Select..."
    :fetched="() => divStore.divDDByCommissionerate({ commissionerateId: form.data.commissionerate?.id })"
    :reset-key="form.data.commissionerate?.id"
    must />
</template>
```

When `resetKey` changes, the child select clears and reloads. Use `nextTick()` only when programmatically restoring cascade values in edit mode.

### Static options (no API)

```vue
<Select v-model="role" title="Role" :options="roles" label="title" />
```

---

## Datepicker

A date/time picker wrapping `@vuepic/vue-datepicker`. Supports `date`, `datetime`, `month`, and `year` modes with locale-friendly input formats. Falls back to a native `<input type="month">` for month mode on Firefox.

**Import:**

```vue
<script setup lang="ts">
import Datepicker from "@/components/Datepicker.vue";
</script>
```

### Props

| Prop   | Type                                        | Default  | Description                           |
| ------ | ------------------------------------------- | -------- | ------------------------------------- |
| `mode` | `"date" \| "datetime" \| "month" \| "year"` | `"date"` | Picker mode                           |
| `err`  | `string \| boolean`                         | `false`  | Error message shown below the picker  |
| `must` | `boolean`                                   | -        | Show the required indicator dot       |
| `hood` | `string \| boolean`                         | -        | Right-aligned caption above the input |

All additional `@vuepic/vue-datepicker` props (like `model-type`, `placeholder`, `disabled`, `readonly`) are passed through via `v-bind="$attrs"`.

### Usage

```vue
<Datepicker v-model="form.data.taxPeriod" mode="month" model-type="yyyy-MM" label="Tax Period" placeholder="mm/yyyy" :err="form.errors.taxPeriod" must />
```

For month/year mode, set `model-type` to control emitted value format.

---

## TextArea

`src/resources/src/components/TextArea.vue`

```vue
<TextArea
  id="note"
  v-model="form.data.note"
  label="Note"
  placeholder="Write note..."
  :err="form.errors.note"
  maxlength="500"
/>
```

### Props

| Prop         | Type                | Default | Description                |
| ------------ | ------------------- | ------- | -------------------------- |
| `modelValue` | `string \| number`  | `""`    | Textarea value (`v-model`) |
| `focus`      | `boolean`           | -       | Focus on mount             |
| `must`       | `boolean`           | -       | Required marker            |
| `err`        | `string \| boolean` | -       | Error text                 |

Common attrs: `id`, `label`, `placeholder`, `maxlength`, `topclass`, `rows` (native attrs passed through).

---

## Modal

`src/resources/src/components/Modal.vue`

Bootstrap modal teleported to `#modal-show`.

```vue
<template>
  <Modal ref="viewModal" id="user" title="User Info" size="md">
    <template #modalbody>...</template>
    <template #modalfooter>
      <Button type="button" label="Close" class="btn btn-secondary" data-bs-dismiss="modal" />
    </template>
  </Modal>
</template>
```

### Props

| Prop    | Type     | Default  | Description                                         |
| ------- | -------- | -------- | --------------------------------------------------- |
| `id`    | `string` | required | Modal element id                                    |
| `title` | `string` | `""`     | Modal title                                         |
| `size`  | `string` | `"md"`   | Bootstrap modal size (`sm`, `md`, `lg`, `xl`, etc.) |

### Slots

- `modal-header-extra`
- `modalbody`
- `modalfooter`

### Exposed methods

- `open()`
- `close()`

---

## Toast

`src/resources/src/components/Toast.vue`

Bootstrap toast teleported to `#toast-show`. Exposes `toastme(message, bg)`.

```vue
<script setup lang="ts">
import { ref } from "vue";
import Toast from "@/components/Toast.vue";

const toastRef = ref<InstanceType<typeof Toast> | null>(null);
const notify = (msg: string) => toastRef.value?.toastme(msg, "success");
</script>

<template>
  <Toast ref="toastRef" />
</template>
```

---

## Spinner

`src/resources/src/components/Spinner.vue`

```vue
<Spinner />
<Spinner size="2rem" text="Loading data..." textsize="14px" />
```

### Props

| Prop       | Type     | Default  | Description                             |
| ---------- | -------- | -------- | --------------------------------------- |
| `size`     | `string` | `"3rem"` | Spinner width/height                    |
| `text`     | `string` | `""`     | Loading text (defaults to `Loading...`) |
| `textsize` | `string` | `""`     | Text font size                          |

---

## Pagebar

`src/resources/src/components/Pagebar.vue`

Teleports page title into the layout header target element `#pagebar`.

```vue
<Pagebar title="Dashboard" />
```

### Props

| Prop    | Type     | Description                                                |
| ------- | -------- | ---------------------------------------------------------- |
| `title` | `string` | Title text (used when no default slot content is provided) |

---

## Refresh

`src/resources/src/components/Refresh.vue`

Teleports content into layout header refresh area (`#refresh`).

```vue
<template>
  <Refresh>
    <button class="btn btn-sm btn-outline-secondary" @click="reload">Refresh</button>
  </Refresh>
</template>
```

---

## Href

`src/resources/src/components/Href.vue`

Anchor component with `label`/`icon` or custom slot.

```vue
<Href to="/docs" label="Docs" icon="bi bi-box-arrow-up-right" target="_blank" />
```

### Props

| Prop    | Type               | Default | Description |
| ------- | ------------------ | ------- | ----------- |
| `label` | `string`           | -       | Link text   |
| `icon`  | `string`           | -       | Icon class  |
| `to`    | `string \| number` | `"#"`   | Href value  |

---

## DataTable

A fully-featured data table with server-side pagination, search, bulk delete, and configurable page size. Works with any paginated API response via the `PaginatedData` interface.

**Import:**

```vue
<script setup lang="ts">
import DataTable from "@/components/datatable/index.vue";
</script>
```

`DataTableSkeleton` is built in (can still be imported separately if needed).

### Props

| Prop         | Type                   | Default  | Description                                                                            |
| ------------ | ---------------------- | -------- | -------------------------------------------------------------------------------------- |
| `data`       | `PaginatedData`        | required | Server response - must have `{ data, current_page, last_page, per_page, total, path }` |
| `search`     | `string`               | `""`     | Initial search query (typically from `route.query.search`)                             |
| `loop`       | `DataRow[] \| false`   | -        | Override rows (useful for local data). Falls back to `data.data`                       |
| `option`     | `(string \| number)[]` | `[]`     | Per-page size options for the "Show X entries" dropdown                                |
| `removable`  | `boolean`              | `true`   | Show checkboxes and trash button for bulk delete                                       |
| `countable`  | `boolean`              | `true`   | Show row number column                                                                 |
| `searchable` | `boolean`              | `true`   | Show search input in header                                                            |
| `optionable` | `boolean`              | `true`   | Show "Show X entries" dropdown                                                         |
| `disabled`   | `boolean`              | `false`  | Disable all interactive elements                                                       |
| `filters`    | `Record<string, unknown>` | `{}`  | Extra query params merged into every navigation (win over `page`/`size`/`search`)       |
| `fetcher`    | `(params) => Promise<unknown>` | - | Store-owned fetch. When set, the controls call it and keep the URL in sync              |
| `loading`    | `boolean`              | `false`  | Show built-in skeleton while data is loading                                           |
| `skeletonRows` | `number \| string`   | `5`      | Skeleton row count (when `loading=true`)                                               |
| `skeletonCols` | `number \| string`   | `4`      | Skeleton column count (when `loading=true`)                                            |
| `emptyText`  | `string`               | `"No records found."` | Empty-state text when loaded but no rows                                  |
| `emptyColspan` | `number \| string`   | auto     | Colspan for empty row (`removable + countable + skeletonCols` by default)              |

### Slots

| Slot          | Bindings          | Description                                                          |
| ------------- | ----------------- | -------------------------------------------------------------------- |
| `extra-tools` | -                 | Additional buttons/controls in the card header (right side)          |
| `extra`       | -                 | Content inserted before the table (inside card body)                 |
| `customhead`  | -                 | Replace the entire `<thead>` (hides default thead)                   |
| `thead`       | -                 | Extra `<th>` columns appended after checkbox + `#` columns           |
| `custombody`  | -                 | Replace the entire `<tbody>` (hides default tbody)                   |
| `tbody`       | `{ td: DataRow }` | Per-row `<td>` columns. Use `<slot name="tbody" :td="dt">` in parent |
| `empty`       | -                 | Custom empty-state content (shown when loaded and rows are empty)    |

### Events

| Event    | Payload                | Description                                                     |
| -------- | ---------------------- | --------------------------------------------------------------- |
| `remove` | `(string \| number)[]` | Emitted when the trash button is clicked, with selected row IDs |

### `PaginatedData` interface

```ts
interface PaginatedData {
  data: DataRow[];
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
  path: string;
}
```

### Usage (recommended: built-in loading + empty state)

```vue
<script setup lang="ts">
import DataTable from "@/components/datatable/index.vue";
</script>

<template>
  <DataTable
    :data="props.data"
    :loading="!props.data"
    :skeleton-rows="5"
    :skeleton-cols="6"
    :search="props.search"
    :option="[10, 25, 50]"
    :fetcher="store.index"
    :removable="false"
    empty-text="No admins found."
  >
    <template #thead>
      <th>ID</th>
      <th>Name</th>
      <th>Email</th>
      <th class="text-end">Actions</th>
    </template>

    <template #tbody="{ td }">
      <td>{{ td.id }}</td>
      <td>{{ td.name || "-" }}</td>
      <td>{{ td.email || "-" }}</td>
      <td class="text-end">...</td>
    </template>
  </DataTable>
</template>
```

You can also use `#empty` slot for custom empty UI.

### Usage with server-side pagination (URL mode)

```vue
<script setup lang="ts">
import { computed, watch } from "vue";
import { storeToRefs } from "pinia";
import { useRoute } from "vue-router";
import DataTable from "@/components/datatable/index.vue";
import { usePostsStore } from "@/stores/posts";

const route = useRoute();
const store = usePostsStore();
const { posts } = storeToRefs(store);
const search = computed(() => String(route.query.search || ""));

watch(
  () => route.query,
  async () => {
    await store.fetchPosts({
      page: Number(route.query.page || 1),
      size: Number(route.query.size || 10),
      search: String(route.query.search || ""),
    });
  },
  { immediate: true },
);
</script>

<template>
  <DataTable
    :data="posts"
    :loading="!posts"
    :skeleton-rows="5"
    :skeleton-cols="4"
    :search="search"
    :option="[10, 25, 50, 100]"
    :removable="true"
    @remove="(ids) => console.log('Delete', ids)">
    <template #thead>
      <th>Title</th>
      <th>Author</th>
      <th>Created</th>
    </template>
    <template #tbody="{ td }">
      <td>{{ td.title }}</td>
      <td>{{ td.author }}</td>
      <td>{{ td.created_at }}</td>
    </template>
  </DataTable>
</template>
```

### Filters and fetcher mode

**Fetcher mode (preferred).** When the page has a store action, hand it to the table - `:fetcher="store.index"`. The controls call the store directly and keep the URL in sync.

```vue
<DataTable :data="posts" :fetcher="store.index" :option="[10, 25, 50]" />
```

> Do **not** combine `:fetcher` with `watch(route.query)` - both fetch, so every click fires two requests. With `:fetcher`, drop the watcher and load the first page once (`onMounted`).

**URL mode** is the fallback when the page has no store action: the controls rewrite the URL and your `watch(() => route.query, ...)` does the fetching.

### Key points

- **Pass all three: `data`, `search` and `option`.**
- **Use `loading` for skeleton state** (`:loading="!data"` is the common pattern).
- **Empty state is built in** when loaded but `data.data` is empty (`emptyText` / `#empty` slot).
- **Search, page size and pagination preserve the URL query.**
- **No sort functionality.** Sort server-side if needed.
- **`removable` controls checkboxes/bulk delete**.
