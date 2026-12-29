# Components

All reusable UI components live in `src/resources/src/components/`.

## Component list

| Component | File | Description |
| --- | --- | --- |
| `Button` | `Button.tsx` | Styled button with label and optional icon |
| `Input` | `Input.tsx` | Text/number input with label, focus, formatting, validation |
| `InputPasswordToggle` | `InputPasswordToggle.tsx` | Password input with show/hide toggle |
| `InputGroup` | `InputGroup.tsx` | Two-part input (prefix + value) |
| `Checkbox` | `Checkbox.tsx` | Checkbox input |
| `Radio` | `Radio.tsx` | Radio input |
| `Switch` | `Switch.tsx` | Toggle switch with status indicator |
| `Select` | `Select.tsx` | Select dropdown |
| `Datepicker` | `Datepicker.tsx` | Date picker (mode-based) |
| `TextArea` | `TextArea.tsx` | Textarea with label and max-length counter |
| `Modal` | `Modal.tsx` | Bootstrap modal (callback ref handle with `open()` / `close()`) |
| `Toast` | `Toast.tsx` | Bootstrap toast (callback ref handle with `toastme()`) |
| `Spinner` | `Spinner.tsx` | Loading spinner |
| `Pagebar` | `Pagebar.tsx` | Header title bar (portal target `#pagebar`) |
| `Refresh` | `Refresh.tsx` | Header refresh slot (portal target `#refresh`) |
| `Href` | `Href.tsx` | Styled anchor/link |
| `DataTable` | `datatable/index.tsx` | Paginated table with search/sort/selection |

## Solid 2 conventions

- Components are plain Solid functions (`.tsx`).
- Use `class` (not `className`).
- Many components forward extra attributes via rest props.
- Inputs commonly use `value` + `onValueChange(...)` (and may also accept native `onChange`).
- `Modal`/`Toast` expose imperative handles via callback ref: `ref={(h) => (modal = h)}`.

## Button

```tsx
import Button from "@/components/Button";

<Button type="submit" class="btn btn-primary" label="Save" icon="bi bi-check" />
<Button class="btn btn-outline-secondary" onClick={onCancel}>Cancel</Button>
```

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `string` | `""` | Button text |
| `icon` | `string` | `""` | Bootstrap icon class |
| `type` | `string` | `"button"` | Native button type |
| `class` | `string` | `""` | CSS classes |
| `children` | `JSX.Element` | - | Custom content (overrides label/icon) |
| ...rest | native button attrs | - | forwarded to `<button>` |

## Input

```tsx
import Input from "@/components/Input";

<Input
  id="email"
  label="Email"
  value={form.data.email}
  onValueChange={(v) => form.set("email", v)}
  err={form.errors.email}
  must={true}
/>
```

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `value` | `string \| number` | `""` | Current value |
| `onValueChange` | `(value: string, e) => void` | - | Formatted value callback (preferred for Gum/forms) |
| `onChange` | `(e) => void` | - | Native input handler |
| `label` | `string` | `""` | Label text |
| `focus` | `boolean` | `false` | Auto-focus on mount |
| `must` | `boolean` | `false` | Required indicator |
| `err` | `string \| boolean` | `false` | Error message/state |
| `category` | `string` | `""` | Formatter (`number`, `decimal`, `+decimal-`, `mobile`, `tax-period`, `bin`, `challan-number`, `echallan-number`) |
| `hood` | `string \| boolean \| number` | `""` | Right-side hint |
| `readonly` | `boolean` | `false` | Read-only |
| `topclass` | `string` | `""` | Wrapper class |
| `maxlength` | `number` | - | Max length (also shows counter) |
| `autocomplete` | `string` | auto | Autocomplete (`off` for numeric categories by default) |
| `class` | `string` | `""` | Input class |
| ...rest | native input attrs | - | forwarded to `<input>` |

## InputPasswordToggle

```tsx
import InputPasswordToggle from "@/components/InputPasswordToggle";

<InputPasswordToggle
  id="password"
  label="Password"
  value={form.data.password}
  onValueChange={(v) => form.set("password", v)}
  err={form.errors.password}
/>
```

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `value` | `string` | `""` | Value |
| `onValueChange` | `(value: string) => void` | - | Value callback |
| `onChange` | `(e) => void` | - | Native input handler |
| `label` | `string` | `""` | Label text |
| `focus` | `boolean` | `false` | Auto-focus |
| `must` | `boolean` | `false` | Required indicator |
| `err` | `string \| boolean` | `false` | Error message/state |
| `topclass` | `string` | `""` | Wrapper class |
| `maxLength` | `number \| string` | - | Max length |
| `id` | `string` | auto | Input id |
| `class` | `string` | `""` | Input class |
| ...rest | native input attrs | - | forwarded to `<input>` |

## InputGroup

Two-part input (editable left value + readonly/calculated right side).

### Props (common)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `value` | `string \| number` | `""` | Left input value |
| `onValueChange` | `(value: string, e?) => void` | - | Value callback |
| `calcdata` | `string \| number` | `""` | Right-side readonly value |
| `label` | `string` | `""` | Label |
| `category` | `string` | `""` | Formatter |
| `half` | `boolean` | `false` | 50/50 split |
| `must` | `boolean` | `false` | Required indicator |
| `err` | `string \| boolean` | `false` | Error state/message |
| `hood` | `string \| number \| boolean` | - | Right-side label hint |
| `topclass` | `string` | `""` | Wrapper class |

## Checkbox

```tsx
import Checkbox from "@/components/Checkbox";

<Checkbox
  id="remember"
  label="Remember me"
  checked={!!form.data.remember}
  onChange={(e: any) => form.set("remember", e.currentTarget.checked)}
/>
```

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `checked` | `boolean` | `false` | Checked state |
| `label` | `string` | `""` | Label text |
| `id` | `string` | auto | Input id |
| `topclass` | `string` | `""` | Wrapper class |
| `class` | `string` | `""` | Input class |
| `onChange` | `(e) => void` | - | Native change handler |
| ...rest | native input attrs | - | forwarded to `<input>` |

## Radio

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `name` | `string` | `""` | Radio group name |
| `label` | `string` | `""` | Label text |
| `checked` | `boolean` | `false` | Checked state |
| `id` | `string \| number` | auto | Input id |
| `onChange` | `(e) => void` | - | Native change handler |
| ...rest | native input attrs | - | forwarded to `<input>` |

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
| ...rest | native input attrs | - | forwarded to `<input>` |

## Select

```tsx
import Select from "@/components/Select";

<Select
  label="Status"
  value={form.data.status}
  options={[{ id: "active", title: "Active" }, { id: "inactive", title: "Inactive" }]}
  onValueChange={(v) => form.set("status", v)}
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
| ...rest | native select attrs | - | forwarded to `<select>` |

## Datepicker

```tsx
import Datepicker from "@/components/Datepicker";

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

```tsx
<TextArea label="Notes" value={form.data.notes} onValueChange={(v) => form.set("notes", v)} rows={4} />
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
| ...rest | native textarea attrs | - | forwarded to `<textarea>` |

## Modal

`Modal.tsx` exposes `open()` and `close()` via callback ref.

```tsx
import Modal, { type ModalHandle } from "@/components/Modal";

let modal: ModalHandle | undefined;

<button class="btn btn-primary" onClick={() => modal?.open()}>Open</button>
<Modal ref={(h) => (modal = h)} id="example" title="Example">
  <div>Body</div>
  <div class="modal-footer">
    <button class="btn btn-secondary" onClick={() => modal?.close()}>Close</button>
  </div>
</Modal>
```

### Props / API

| Prop / API | Type | Description |
| --- | --- | --- |
| `id` | `string` | Required modal id |
| `title` | `string` | Header title |
| `size` | `string` | Bootstrap modal size (`md` default) |
| `children` | `JSX.Element` | Modal body/content |
| `ref` | `(handle: ModalHandle) => void` | Receives `{ open, close }` |
| `open()` | function | Opens modal |
| `close()` | function | Closes modal |

## Toast

`Toast.tsx` exposes `toastme(msg, bg)` via callback ref.

```tsx
import Toast, { type ToastHandle } from "@/components/Toast";

let toast: ToastHandle | undefined;
<button onClick={() => toast?.toastme("Saved", "success")}>Toast</button>
<Toast ref={(h) => (toast = h)} />
```

## Spinner

```tsx
import Spinner from "@/components/Spinner";

<Spinner size="3rem" text="Loading..." />
```

## Pagebar

```tsx
import Pagebar from "@/components/Pagebar";

<Pagebar title="Dashboard" />
```

Portals content into the header `#pagebar` target.

## Refresh

Portals content into the header `#refresh` target.

```tsx
import Refresh from "@/components/Refresh";

<Refresh>
  <button class="btn btn-sm btn-outline-secondary" onClick={reload}>Refresh</button>
</Refresh>
```

## Href

```tsx
import Href from "@/components/Href";

<Href href="/users" label="Users" icon="bi bi-people" />
```

## DataTable

Solid DataTable uses function props for rows/headers.

```tsx
import DataTable from "@/components/datatable";

<DataTable
  data={users}
  option={[10, 25, 50]}
  fetcher={(q) => store.fetchUsers(q)}
  thead={<><th>Name</th><th>Email</th></>}
  tbody={(td, i) => <><td>{td.name}</td><td>{td.email}</td></>}
/>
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
| `fetcher` | `(params) => Promise<any> \| any` | - | Fetch mode (`gum.getWith(...)`) |
| `skeletonRows` / `skeletonCols` | `number \| string` | `5` / `4` | Skeleton shape |
| `emptyText` | `string` | `"No records found."` | Empty-state text |
| `emptyColspan` | `number \| string` | auto | Empty row colspan |
| `onRemove` | `(ids) => void` | - | Remove selected ids |

### Slots/props for content

| Prop | Purpose |
| --- | --- |
| `thead` | Header cells |
| `tbody` / `renderRow` | Row renderer (`(row, index) => JSX`) |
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
