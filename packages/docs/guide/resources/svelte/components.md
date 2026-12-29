# Components

All reusable UI components live in `src/resources/src/components/`.

## Component list

| Component | File | Description |
| --- | --- | --- |
| `Button` | `Button.svelte` | Styled button with label and optional icon |
| `Input` | `Input.svelte` | Text/number input with label, focus, formatting, validation |
| `InputPasswordToggle` | `InputPasswordToggle.svelte` | Password input with show/hide toggle |
| `InputGroup` | `InputGroup.svelte` | Two-part input (prefix + value) |
| `Checkbox` | `Checkbox.svelte` | Checkbox input |
| `Radio` | `Radio.svelte` | Radio input |
| `Switch` | `Switch.svelte` | Toggle switch with status indicator |
| `Select` | `Select.svelte` | Select dropdown |
| `Datepicker` | `Datepicker.svelte` | Date picker (mode-based) |
| `TextArea` | `TextArea.svelte` | Textarea with label and max-length counter |
| `Modal` | `Modal.svelte` | Bootstrap modal (exports `open()` / `close()`) |
| `Toast` | `Toast.svelte` | Bootstrap toast (exports `toastme()`) |
| `Spinner` | `Spinner.svelte` | Loading spinner |
| `Pagebar` | `Pagebar.svelte` | Header title bar (portal target `#pagebar`) |
| `Refresh` | `Refresh.svelte` | Header refresh slot (portal target `#refresh`) |
| `Href` | `Href.svelte` | Styled anchor/link |
| `DataTable` | `datatable/index.svelte` | Paginated table with search/sort/selection |

## Svelte 5 conventions

- Svelte 5 runes are used (`$props()`, `$state()`, `$derived()`, `$effect()`).
- Use `class` (not `className`).
- Many components forward extra attributes via `...rest`.
- Inputs commonly use `value` + `onValueChange(...)` (and may also accept native input handlers).

## Button

```svelte
<script lang="ts">
  import Button from "@/components/Button.svelte";
</script>

<Button type="submit" class="btn btn-primary" label="Save" icon="bi bi-check" />
<Button class="btn btn-outline-secondary" onclick={onCancel}>Cancel</Button>
```

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `string` | `""` | Button text |
| `icon` | `string` | `""` | Bootstrap icon class |
| `type` | `string` | `"button"` | Native button type |
| `class` | `string` | `""` | CSS classes |
| `children` | `Snippet` | - | Custom content (overrides label/icon) |
| ...rest | native attrs | - | forwarded to `<button>` |

## Input

```svelte
<Input
  id="email"
  label="Email"
  value={form.data.email}
  onValueChange={(v: string) => form.set("email", v)}
  err={form.errors.email}
  must={true}
/>
```

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `value` | `string \| number` | `""` | Value (`$bindable`) |
| `onValueChange` | `(value, e?) => void` | - | Formatted value callback |
| `oninput` | `(e) => void` | - | Native input handler |
| `label` | `string` | `""` | Label text |
| `focus` | `boolean` | `false` | Auto-focus on mount |
| `must` | `boolean` | `false` | Required indicator |
| `err` | `string \| boolean` | `false` | Error message/state |
| `category` | `string` | `""` | Formatter (`number`, `decimal`, `+decimal-`, `mobile`, `tax-period`, `bin`, `challan-number`, `echallan-number`) |
| `hood` | `string \| boolean \| number` | `""` | Right-side hint |
| `readonly` | `boolean` | `false` | Read-only |
| `topclass` | `string` | `""` | Wrapper class |
| `maxlength` | `number` | - | Max length |
| `autocomplete` | `string` | auto | Autocomplete |
| `class` | `string` | `""` | Input class |
| ...rest | native attrs | - | forwarded to `<input>` |

## InputPasswordToggle

```svelte
<InputPasswordToggle
  id="password"
  label="Password"
  value={form.data.password}
  onValueChange={(v: string) => form.set("password", v)}
  err={form.errors.password}
/>
```

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `value` | `string` | `""` | Value (`$bindable`) |
| `onValueChange` | `(value) => void` | - | Value callback |
| `oninput` | `(e) => void` | - | Native input handler |
| `label` | `string` | `""` | Label text |
| `focus` | `boolean` | `false` | Auto-focus |
| `must` | `boolean` | `false` | Required indicator |
| `err` | `string \| boolean` | `false` | Error message/state |
| `topclass` | `string` | `""` | Wrapper class |
| `maxLength` | `number \| string` | - | Max length |
| `id` | `string` | auto | Input id |
| `class` | `string` | `""` | Input class |
| ...rest | native attrs | - | forwarded to `<input>` |

## InputGroup

Two-part input (editable left value + readonly/calculated right side).

### Props (common)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `value` | `string \| number` | `""` | Left input value |
| `onValueChange` | `(value, e?) => void` | - | Value callback |
| `calcdata` | `string \| number` | `""` | Right-side readonly value |
| `label` | `string` | `""` | Label |
| `category` | `string` | `""` | Formatter |
| `half` | `boolean` | `false` | 50/50 split |
| `must` | `boolean` | `false` | Required indicator |
| `err` | `string \| boolean` | `false` | Error state/message |
| `hood` | `string \| number \| boolean` | - | Right-side label hint |
| `topclass` | `string` | `""` | Wrapper class |

## Checkbox

```svelte
<Checkbox
  id="remember"
  label="Remember me"
  checked={!!form.data.remember}
  onchange={(e: any) => form.set("remember", e.currentTarget.checked)}
/>
```

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `checked` | `boolean` | `false` | Checked state |
| `label` | `string` | `""` | Label text |
| `id` | `string` | auto | Input id |
| `topclass` | `string` | `""` | Wrapper class |
| `class` | `string` | `""` | Wrapper class |
| `onchange` | `(e) => void` | - | Native change handler |
| ...rest | native attrs | - | forwarded to `<input>` |

## Radio

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `name` | `string` | `""` | Radio group name |
| `label` | `string` | `""` | Label text |
| `checked` | `boolean` | `false` | Checked state |
| `id` | `string` | auto | Input id |
| `onchange` | `(e) => void` | - | Native change handler |
| ...rest | native attrs | - | forwarded to `<input>` |

## Switch

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `checked` | `boolean` | `false` | Checked state |
| `vertical` | `boolean` | `false` | Vertical layout |
| `text` | `string` | `""` | Text when checked |
| `blank` | `string` | `""` | Text when unchecked |
| `topclass` | `string` | `""` | Wrapper class |
| `class` | `string` | `""` | Input class |
| ...rest | native attrs | - | forwarded to `<input>` |

## Select

```svelte
<Select
  label="Status"
  value={form.data.status}
  options={[{ id: "active", title: "Active" }, { id: "inactive", title: "Inactive" }]}
  onValueChange={(v: string) => form.set("status", v)}
/>
```

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `value` | `any` | `""` | Selected value |
| `options` | `any[]` | `[]` | Option list (`id/value/title/name/label`) |
| `label` | `string` | `""` | Label |
| `placeholder` | `string` | `"Select..."` | Placeholder option |
| `onChange` | `(value, e) => void` | - | Change callback |
| `onValueChange` | `(value, e) => void` | - | Value callback |
| `topclass` / `class` | `string` | `""` | Wrapper/input class |
| ...rest | native attrs | - | forwarded to `<select>` |

## Datepicker

```svelte
<Datepicker label="Date" value={form.data.date} onChange={(date) => form.set("date", date)} mode="date" />
```

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `value` | `Date \| string \| null` | `null` | Selected value |
| `onChange` | `(value, e?) => void` | - | Change callback |
| `mode` | `"date" \| "datetime" \| "month" \| "year"` | `"date"` | Picker mode |
| `label` | `string` | `""` | Label |
| `must` | `boolean` | `false` | Required indicator |
| `err` | `string \| boolean` | `false` | Error state/message |
| `hood` | `string \| boolean` | - | Right-side hint |
| `topclass` / `parentclass` / `class` | `string` | `""` | Classes |
| ...rest | native attrs | - | forwarded to input |

## TextArea

```svelte
<TextArea label="Notes" value={form.data.notes} onValueChange={(v: string) => form.set("notes", v)} rows={4} />
```

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `value` | `string` | `""` | Value |
| `onValueChange` | `(value, e) => void` | - | Value callback |
| `label` | `string` | `""` | Label |
| `placeholder` | `string` | `""` | Placeholder |
| `must` | `boolean` | `false` | Required indicator |
| `err` | `string \| boolean` | `false` | Error state/message |
| `maxlength` | `number` | - | Max length |
| `rows` | `number` | `3` | Rows |
| `topclass` / `class` | `string` | `""` | Classes |
| ...rest | native attrs | - | forwarded to `<textarea>` |

## Modal

`Modal.svelte` exports `open()` and `close()`.

```svelte
<script lang="ts">
  import Modal from "@/components/Modal.svelte";
  let modal: any;
</script>

<button class="btn btn-primary" onclick={() => modal.open()}>Open</button>
<Modal bind:this={modal} id="example" title="Example">
  <div>Body</div>
  {#snippet footer()}
    <button class="btn btn-secondary" onclick={() => modal.close()}>Close</button>
  {/snippet}
</Modal>
```

### Props / API

| Prop / API | Type | Description |
| --- | --- | --- |
| `id` | `string` | Required modal id |
| `title` | `string` | Header title |
| `size` | `string` | Bootstrap modal size (`md` default) |
| `children` | `Snippet` | Modal body |
| `footer` | `Snippet` | Modal footer |
| `open()` | function | Opens modal (exported) |
| `close()` | function | Closes modal (exported) |

## Toast

`Toast.svelte` exports `toastme(msg, bg)`.

```svelte
<script lang="ts">
  import Toast from "@/components/Toast.svelte";
  let toast: any;
</script>

<button onclick={() => toast.toastme('Saved', 'success')}>Toast</button>
<Toast bind:this={toast} />
```

## Spinner

```svelte
<Spinner size="3rem" text="Loading..." />
```

## Pagebar

```svelte
<Pagebar title="Dashboard" />
```

Portals content into the header `#pagebar` target.

## Refresh

Portals content into the header `#refresh` target.

## Href

```svelte
<Href to="/users" label="Users" icon="bi bi-people" />
```

## DataTable

Svelte DataTable uses snippets for table sections.

```svelte
<DataTable data={users} option={[10,25,50]} fetcher={(q) => store.fetchUsers(q)}>
  {#snippet thead()}
    <th>Name</th><th>Email</th>
  {/snippet}
  {#snippet row(td, i)}
    <td>{td.name}</td><td>{td.email}</td>
  {/snippet}
</DataTable>
```

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `data` | paginator-like object | - | Table data |
| `search` | `string` | `""` | Initial search text |
| `loop` | `Row[] \| false` | `false` | Override rows (`data.data`) |
| `option` | `Array<string\|number>` | `[]` | Page-size options |
| `removable` | `boolean` | `true` | Show row selection/remove UI |
| `countable` | `boolean` | `true` | Show row index column |
| `searchable` | `boolean` | `true` | Show search box |
| `optionable` | `boolean` | `true` | Show page-size select |
| `disabled` | `boolean` | `false` | Disable selection controls |
| `filters` | `Record<string, unknown>` | `{}` | Extra query filters (merged last) |
| `fetcher` | `(params) => Promise<any> \| any` | - | Fetch mode (calls `gum.getWith(...)`) |
| `skeletonRows` / `skeletonCols` | `number \| string` | `5` / `4` | Skeleton shape |
| `emptyText` | `string` | `"No records found."` | Empty-state text |
| `emptyColspan` | `number \| string` | auto | Empty row colspan |
| `onRemove` | `(ids) => void` | - | Remove selected ids |

### Snippets

| Snippet | Purpose |
| --- | --- |
| `thead` | Header cells |
| `row` | Row renderer (`row(td, index)`) |
| `customhead` | Full custom `<thead>` |
| `custombody` | Full custom `<tbody>` |
| `empty` | Custom empty content |
| `extra` | Extra content above table |
| `extraTools` | Extra toolbar content |

### Behavior

- Shows skeleton when `data` is missing.
- Shows empty-state row when loaded with no rows.
- `loop` overrides `data.data` when provided as an array.
- `fetcher` mode uses `gum.getWith(...)` and syncs URL query.
- Without `fetcher`, it updates URL via `gum.get(..., { skipFetch: true })`.
