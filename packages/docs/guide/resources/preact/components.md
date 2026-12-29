# Components

Reusable UI components live in `src/resources/src/components/`.

## Form Inputs

| Component | File | Purpose |
| --- | --- | --- |
| `Input` | `Input.tsx` | Text/number/date-like input with label, validation, formatting categories |
| `InputGroup` | `InputGroup.tsx` | Input with readonly/calculated right side |
| `InputPasswordToggle` | `InputPasswordToggle.tsx` | Password input with show/hide toggle |
| `Select` | `Select.tsx` | Select dropdown (array/object options) |
| `Checkbox` | `Checkbox.tsx` | Checkbox input |
| `Radio` | `Radio.tsx` | Radio input |
| `Switch` | `Switch.tsx` | Toggle switch |
| `TextArea` | `TextArea.tsx` | Multiline text input |
| `Datepicker` | `Datepicker.tsx` | Date/month/year/datetime picker (`react-datepicker`) |

## Action / Layout / Data / Feedback

| Component | File | Purpose |
| --- | --- | --- |
| `Button` | `Button.tsx` | Styled button (label/icon/children) |
| `Href` | `Href.tsx` | Styled anchor/link-like action |
| `Pagebar` | `Pagebar.tsx` | Portal title/actions into header page bar target |
| `Refresh` | `Refresh.tsx` | Portal refresh/action area into header target |
| `Modal` | `Modal.tsx` | Bootstrap modal with ref API (`open/close`) |
| `DataTable` | `datatable/index.tsx` | Table with search/pagination/select/remove/loading/empty states |
| `DataTableSkeleton` | `datatable/DataTableSkeleton.tsx` | Table loading skeleton |
| `Toast` | `Toast.tsx` | Toast notifications (ref API) |
| `Spinner` | `Spinner.tsx` | Loading spinner |

## Common prop conventions

- `err`: validation error string/boolean (shown under field)
- `must`: required marker
- `label`: field label
- `topclass` / `parentclass`: wrapper class (component-specific)
- controlled values use `value` + `onChange` / `onValueChange` (Preact pattern)

## Input

```tsx
<Input
  label="Email"
  type="email"
  value={form.data.email}
  onChange={(e) => form.set("email", e.target.value)}
  err={form.errors.email}
  must
/>
```

Key props: `value`, `onChange`, `onValueChange(value,e)`, `label`, `focus`, `must`, `err`, `category`, `hood`, `readonly`, `topclass`, native input attrs.

`category` formatting: `number`, `decimal`, `+decimal-`, `mobile`, `tax-period`, `bin`, `challan-number`, `echallan-number`.

## InputGroup

```tsx
<InputGroup label="Code" value={code} onChange={(e) => setCode(e.target.value)} calcdata={code.toUpperCase()} />
```

Key props: `value`, `onChange/onValueChange`, `calcdata`, `placeholder1`, `half`, `category`, `label`, `err`, `must`.

## InputPasswordToggle

```tsx
<InputPasswordToggle
  id="password"
  label="Password"
  topclass="mb-3"
  value={form.data.password}
  onChange={(e) => form.set("password", e.target.value)}
  err={form.errors?.password}
  must
  focus
/>
```

Key props: `id`, `label`, `topclass`, `value` (`string|number`), `onChange`, `onValueChange(value)`, `must`, `err`, `maxLength`, `focus`, plus normal input attributes (`placeholder`, `autoComplete`, etc.).

## Select

```tsx
<Select
  label="Role"
  options={[{ id: "admin", title: "Admin" }, { id: "user", title: "User" }]}
  value={role}
  onChange={(value) => setRole(value)}
  err={errors.role}
/>
```

Key props: `options`, `value`, `onChange(value, option)`, `placeholder`, `label/title`, `must`, `err`, `parentclass`, `disabled`.

## Checkbox / Radio / Switch

```tsx
<Checkbox id="agree" label="I agree" checked={agree} onChange={(e) => setAgree(e.target.checked)} />
<Radio id="male" name="gender" label="Male" checked={gender === "male"} onChange={() => setGender("male")} />
<Switch checked={enabled} onChange={(e) => setEnabled(e.target.checked)} text="Active" blank="Inactive" />
```

Switch supports `id`/`htmlFor` label toggling and `vertical` layout.

## TextArea

```tsx
<TextArea label="Note" value={note} onChange={(e) => setNote(e.target.value)} maxLength={120} />
```

## Datepicker

```tsx
<Datepicker label="Date" value={date} onChange={setDate} />
<Datepicker label="Month" mode="month" value={month} onChange={setMonth} />
<Datepicker label="Year" mode="year" value={year} onChange={setYear} />
<Datepicker label="Date & Time" mode="datetime" value={dateTime} onChange={setDateTime} />
```

Key props: `value` (`string|number|Date|null`), `onChange(date|null)`, `mode` (`date|datetime|month|year`), `label`, `placeholder`, `must`, `err`, `hood`, `topclass`.

## Button / Href

```tsx
<Button className="btn btn-primary" label="Save" icon="bi bi-check2" type="submit" />
<Href className="btn btn-outline-primary" to="/users" label="Users" icon="bi bi-link-45deg" />
```

## Modal

```tsx
const modal = useRef<ModalHandle>(null);
<Modal ref={modal} id="demo" title="Demo" size="md" footer={<Button label="Close" onClick={() => modal.current?.close()} />}>
  Content
</Modal>
```

Ref API: `open()`, `close()`.

## Pagebar / Refresh

```tsx
<Pagebar title="Dashboard" />
<Refresh><Button className="btn btn-sm btn-outline-secondary" icon="bi bi-arrow-clockwise" /></Refresh>
```

Both portal into layout targets (`#pagebar`, `#refresh`).

## Toast

```tsx
const toast = useRef<ToastHandle>(null);
toast.current?.toastme("Saved", "success");
<Toast ref={toast} />
```

## DataTable

```tsx
<DataTable
  data={users}
  search={params.search}
  option={[10, 25, 50]}
  filters={{ status: "active" }}
  loading={loading}
  fetcher={userStore.index}
  onRemove={(ids) => remove(ids)}
  thead={<><th>Name</th><th>Email</th></>}
  renderRow={(row) => (<><td>{row.name}</td><td>{row.email}</td></>)}
/>
```

Key props: `data`, `search`, `loop`, `option` (default `[]`), `removable/countable/searchable/optionable`, `disabled`, `filters`, `fetcher`, `skeletonRows`, `skeletonCols`, `emptyText`, `emptyColspan`, `empty`, `thead`, `customhead`, `tbody(row,index)` / `renderRow(row,index)`, `custombody`, `extra`, `extraTools`, `onRemove(ids)`.

Behavior:
- missing `data` (initial load) => skeleton table
- loaded but empty rows => empty-state row (`empty` or `emptyText`)
- `loop` overrides `data.data` rows when provided
- built-in search/page-size/pagination preserve URL query and merge `filters` last
- with `fetcher`, DataTable calls the fetcher via `gum.getWith` and syncs the URL (don't also `watch` the route query in the page)
- without `fetcher`, DataTable updates the URL via `gum.get(..., { skipFetch: true })` and the page watches the query

**Fetcher rule:** when using DataTable, `fetcher(params)` should do the actual data request (e.g. `axios.get(...)` / store method) and return the data. Do **not** call `gum.get/getWith` inside the fetcher — DataTable already handles gum navigation/query sync.

## Vue vs Preact

| Topic | Vue | Preact |
| --- | --- | --- |
| Value binding | `v-model` | `value` + `onChange` / `onValueChange` |
| Slots | named/scoped slots (`#thead`, `#tbody`) | props/children (`thead`, `tbody`/`renderRow`, `children`) |
| Modal/Toast control | template refs / exposed methods | `useRef<ModalHandle/ToastHandle>()` |
| Datepicker lib | `@vuepic/vue-datepicker` | `react-datepicker` (same mode/prop intent) |
| DataTable row render | slot (`#tbody="{ td }"`) | `renderRow(row, index)` / `tbody(row, index)` function |
