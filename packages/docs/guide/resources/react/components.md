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
| `Modal` | `Modal.tsx` | Bootstrap modal (`forwardRef` handle with `open()` / `close()`) |
| `Toast` | `Toast.tsx` | Bootstrap toast (`forwardRef` handle with `toastme()`) |
| `Spinner` | `Spinner.tsx` | Loading spinner |
| `Pagebar` | `Pagebar.tsx` | Header title bar (portal target `#pagebar`) |
| `Refresh` | `Refresh.tsx` | Header refresh slot (portal target `#refresh`) |
| `Href` | `Href.tsx` | Styled anchor/link |
| `DataTable` | `datatable/index.tsx` | Paginated table with search/sort/selection |

## React conventions

- Components are React function components (`.tsx`).
- Use `className` (not `class`).
- Inputs commonly use `value` + `onValueChange(...)` (and may also accept native handlers).
- `Modal`/`Toast` expose imperative handles via `ref` (`useRef<ModalHandle>(null)`).

## Button

```tsx
import Button from "@/components/Button";

<Button type="submit" className="btn btn-primary" label="Save" icon="bi bi-check" />
<Button className="btn btn-outline-secondary" onClick={onCancel}>Cancel</Button>
```

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `string` | `""` | Button text |
| `icon` | `string` | `""` | Bootstrap icon class |
| `type` | `string` | `"button"` | Native button type |
| `className` | `string` | `""` | CSS classes |
| `children` | `ReactNode` | - | Custom content (overrides label/icon) |
| ...rest | native button attrs | - | forwarded to `<button>` |

## Input

```tsx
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
| `onValueChange` | `(value, e?) => void` | - | Formatted value callback (preferred for Gum/forms) |
| `onChange` / `onInput` | native handler | - | Native input handler |
| `label` | `string` | `""` | Label text |
| `focus` | `boolean` | `false` | Auto-focus on mount |
| `must` | `boolean` | `false` | Required indicator |
| `err` | `string \| boolean` | `false` | Error message/state |
| `category` | `string` | `""` | Formatter (`number`, `decimal`, `+decimal-`, `mobile`, `tax-period`, `bin`, `challan-number`, `echallan-number`) |
| `hood` | `string \| boolean \| number` | `""` | Right-side hint |
| `readonly` | `boolean` | `false` | Read-only |
| `topclass` | `string` | `""` | Wrapper class |
| `maxLength` / `maxlength` | `number` | - | Max length (also shows counter) |
| `autoComplete` | `string` | auto | Autocomplete |
| `className` | `string` | `""` | Input class |
| ...rest | native input attrs | - | forwarded to `<input>` |

## InputPasswordToggle

```tsx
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
| `onValueChange` | `(value) => void` | - | Value callback |
| `label` | `string` | `""` | Label text |
| `focus` | `boolean` | `false` | Auto-focus |
| `must` | `boolean` | `false` | Required indicator |
| `err` | `string \| boolean` | `false` | Error message/state |
| `topclass` | `string` | `""` | Wrapper class |
| `maxLength` | `number \| string` | - | Max length |
| `id` | `string` | auto | Input id |
| `className` | `string` | `""` | Input class |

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

```tsx
<Checkbox
  id="remember"
  label="Remember me"
  checked={!!form.data.remember}
  onChange={(e) => form.set("remember", e.currentTarget.checked)}
/>
```

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `checked` | `boolean` | `false` | Checked state |
| `label` | `string` | `""` | Label text |
| `id` | `string` | auto | Input id |
| `topclass` | `string` | `""` | Wrapper class |
| `className` | `string` | `""` | Input class |
| `onChange` | `(e) => void` | - | Native change handler |

## Radio

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `name` | `string` | `""` | Radio group name |
| `label` | `string` | `""` | Label text |
| `checked` | `boolean` | `false` | Checked state |
| `id` | `string \| number` | auto | Input id |
| `onChange` | `(e) => void` | - | Native change handler |

## Switch

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `checked` | `boolean` | `false` | Checked state |
| `vertical` | `boolean` | `false` | Vertical layout |
| `text` | `string` | `""` | Text when checked |
| `blank` | `string` | `""` | Text when unchecked |
| `topclass` | `string` | `""` | Wrapper class |
| `className` | `string` | `""` | Input class |

## Select

```tsx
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
| `onChange` / `onValueChange` | `(value, e) => void` | - | Change callback |
| `topclass` / `className` | `string` | `""` | Wrapper/input class |

## Datepicker

```tsx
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
| `topclass` / `parentclass` / `className` | `string` | `""` | Classes |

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
| `maxLength` | `number` | - | Max length |
| `rows` | `number` | `3` | Rows |
| `topclass` / `className` | `string` | `""` | Classes |

## Modal

`Modal.tsx` uses `forwardRef` and exposes `open()` / `close()`.

```tsx
import { useRef } from "react";
import Modal, { type ModalHandle } from "@/components/Modal";

const modal = useRef<ModalHandle>(null);

<button className="btn btn-primary" onClick={() => modal.current?.open()}>Open</button>
<Modal ref={modal} id="example" title="Example">
  <div>Body</div>
  <div className="modal-footer">
    <button className="btn btn-secondary" onClick={() => modal.current?.close()}>Close</button>
  </div>
</Modal>
```

### Props / API

| Prop / API | Type | Description |
| --- | --- | --- |
| `id` | `string` | Required modal id |
| `title` | `string` | Header title |
| `size` | `string` | Bootstrap modal size (`md` default) |
| `children` | `ReactNode` | Modal body/content |
| `footer` | `ReactNode` | Footer content |
| `headerExtra` | `ReactNode` | Extra header content |
| `ref` | `Ref<ModalHandle>` | Receives `{ open, close }` |
| `open()` | function | Opens modal |
| `close()` | function | Closes modal |

## Toast

`Toast.tsx` uses `forwardRef` and exposes `toastme(msg, bg)`.

```tsx
import { useRef } from "react";
import Toast, { type ToastHandle } from "@/components/Toast";

const toast = useRef<ToastHandle>(null);
<button onClick={() => toast.current?.toastme("Saved", "success")}>Toast</button>
<Toast ref={toast} />
```

## Spinner

```tsx
<Spinner size="3rem" text="Loading..." />
```

## Pagebar

```tsx
<Pagebar title="Dashboard" />
```

Portals content into the header `#pagebar` target.

## Refresh

Portals content into the header `#refresh` target.

```tsx
<Refresh>
  <button className="btn btn-sm btn-outline-secondary" onClick={reload}>Refresh</button>
</Refresh>
```

## Href

```tsx
<Href href="/users" label="Users" icon="bi bi-people" />
```

## DataTable

React DataTable uses function props for rows/headers.

```tsx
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
| `tbody` / `renderRow` | Row renderer (`(row, index) => ReactNode`) |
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
