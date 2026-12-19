# Components (React)

Reusable UI components live in `src/resources/src/components/**`.

## Guidelines

- Reuse existing components before creating new ones.
- Keep components dumb (props/callbacks). No store/axios/dialog/pulse inside generic components unless intentionally designed.
- Keep Bootstrap-compatible markup/classes for theme consistency.

## Common components (current React view)

| Component | Purpose |
| --- | --- |
| `Button` | Bootstrap button (`label`, `icon`, native props) |
| `Href` | React Router link wrapper |
| `Input` | Text input with label/must/error |
| `InputGroup` | Input with left/right slot |
| `InputPasswordToggle` | Password show/hide input |
| `TextArea` | Textarea field |
| `Checkbox` / `Radio` / `Switch` | Form toggles (Radio supports `name/value/checked/onChange`) |
| `Select` | Bootstrap `form-select` (simple options) |
| `DataTable` | Paginated table UI (`data`, `thead`, `renderRow`, `onNavigate`/`fetcher`) |
| `DataTableSkeleton` | Loading skeleton |
| `Modal` | Bootstrap modal wrapper |
| `Toast` | Bootstrap toast (ref API) |
| `Pagebar` / `Spinner` / `Refresh` | Page/header/loading helpers |

## Notes

- React component set is still being aligned with Vue.
- For Select, current React version uses normal Bootstrap select (not vue-select style remote combo).
- When adding a component, follow existing prop/style patterns and keep it reusable.

## Radio

```tsx
import { useState } from "react";
import Radio from "@/components/Radio";

export function GenderField() {
  const [gender, setGender] = useState("male");
  return (
    <div className="d-flex gap-3">
      <Radio id="male" name="gender" label="Male" value="male" checked={gender === "male"} onChange={() => setGender("male")} />
      <Radio id="female" name="gender" label="Female" value="female" checked={gender === "female"} onChange={() => setGender("female")} />
    </div>
  );
}
```
