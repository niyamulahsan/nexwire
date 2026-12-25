# Dialog

Dialog is Nexwire's lightweight modal system for `alert`, `confirm`, and `prompt`. It renders Bootstrap-styled DOM overlays (no component import required for basic usage).

```text
Component / page
  -> dialog.alert("Saved!")
  -> dialog.confirm("Delete?", cb)
  -> dialog.prompt("Name?", options, cb)

DOM shell injected into #modal-show (fallback: document.body)
  -> user clicks OK/Cancel
  -> callback fires
  -> shell removed
```

## Usage (Preact)

Import directly:

```ts
import { dialog } from "@/plugins/dialog";
```

No Vue plugin registration is needed in Preact.

## Host element

Dialogs append to `#modal-show` (present in the default template). If missing, dialog falls back to `document.body`.

## API

### `dialog.alert(text?)`

```ts
dialog.alert("Profile updated successfully");
```

### `dialog.confirm(text?, callback?)`

```ts
dialog.confirm("Delete this post?", (ok) => {
  if (ok) {
    // proceed
  }
});
```

### `dialog.prompt(text?, options?, callback?)`

```ts
dialog.prompt("Enter your reason:", { limit: 200, placeholder: "Optional..." }, (result) => {
  if (result.ok) {
    console.log(result.value);
  }
});
```

`PromptOptions`:

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `limit` | `number` | `0` | Max characters (`0` = unlimited) |
| `placeholder` | `string` | `"Remarks..."` | Textarea placeholder |
| `defaultValue` | `string` | `""` | Initial textarea value |

## Preact example

```tsx
import { dialog } from "@/plugins/dialog";
import { axios } from "@/plugins/axios";

export function DeleteUserButton({ id }: { id: number }) {
  function handleDelete() {
    dialog.confirm("Are you sure you want to delete this user?", async (ok) => {
      if (!ok) return;
      await axios.delete(`/api/users/${id}`);
      dialog.alert("User deleted successfully");
    });
  }

  return <button className="btn btn-danger btn-sm" onClick={handleDelete}>Delete</button>;
}
```

## Promise wrapper (recommended)

```ts
import { dialog } from "@/plugins/dialog";

export function confirmAsync(message: string): Promise<boolean> {
  return new Promise((resolve) => dialog.confirm(message, (ok) => resolve(ok)));
}

export function promptAsync(
  message: string,
  options?: { limit?: number; placeholder?: string; defaultValue?: string },
): Promise<string | null> {
  return new Promise((resolve) => {
    dialog.prompt(message, options, (result) => resolve(result.ok ? result.value : null));
  });
}
```

## Styling / behavior notes

- Uses app theme variables (`--app-backdrop`, `--app-text`) so it follows light/dark mode.
- Keyboard: `Enter` confirms (except when typing in input/textarea), `Escape` cancels/closes.
- If `#modal-show` is missing, it falls back to `document.body`.
- Multiple calls create multiple dialog shells (handle guarding in app code if needed).

## Modal component (complex content)

For forms/custom layouts, use the `Modal` component instead of programmatic dialog.

```tsx
import { useRef } from "react";
import Modal, { type ModalHandle } from "@/components/Modal";
import Button from "@/components/Button";

export function Example() {
  const modal = useRef<ModalHandle>(null);
  return (
    <>
      <Button className="btn btn-primary" label="Open" onClick={() => modal.current?.open()} />
      <Modal ref={modal} id="demo-modal" title="Edit User">
        <div>Custom content</div>
      </Modal>
    </>
  );
}
```

## Vue vs Preact

| Topic | Vue | Preact |
| --- | --- | --- |
| Import | `import { dialog } from "@/plugins/dialog"` | Same |
| Global access | `$dialog` via Vue plugin install | Direct import (no global plugin needed) |
| Usage in UI | Options API / Composition API | Event handlers/hooks/components |
| Modal component | `Modal.vue` ref (`open/close`) | `Modal.tsx` ref (`open/close`) |

## Summary

| Method | Purpose | Callback |
| --- | --- | --- |
| `dialog.alert(text)` | Informational message | none |
| `dialog.confirm(text, callback)` | Yes/no confirmation | `(ok: boolean) => void` |
| `dialog.prompt(text, options, callback)` | Text input prompt | `({ ok, value }) => void` |