# Dialog

Dialog is nexwire's lightweight, zero-dependency modal system. It provides `alert`, `confirm`, and `prompt` dialogs via DOM-injected Bootstrap-styled cards — no extra component imports needed.

In React, `dialog` is a plain client object imported from `@/plugins/dialog` (no Vue plugin registration, no `$dialog` global property). Dialogs are rendered as absolutely-positioned overlays appended to the `#modal-show` element, making them independent of your component tree.

```
Your Component
     │
     ├─▶ dialog.alert("Saved!")
     ├─▶ dialog.confirm("Delete?", callback)
     └─▶ dialog.prompt("Name?", options, callback)
     │
     ▼
DOM shell injected into #modal-show
     │
     ▼
User clicks OK / Cancel → callback fires → shell removed
```

## Setup

No plugin registration is required in React. Import and use `dialog` directly:

```ts
import { dialog } from "@/plugins/dialog";
```

### Host Element

Dialogs are appended to the `#modal-show` element in your HTML. This element is already present in the default template:

```html
<!-- src/resources/index.html -->
<div id="modal-show"></div>
```

If `#modal-show` is not found, the dialog falls back to `document.body`.

## Imports

```ts
import { dialog } from "@/plugins/dialog";
```

## TypeScript Types

```ts
type PromptOptions = {
  limit?: number;          // Max characters for the textarea
  placeholder?: string;    // Placeholder text (default: "Remarks...")
  defaultValue?: string;   // Pre-filled value
};

type DialogClient = {
  alert: (text?: string) => void;
  confirm: (text?: string, callback?: (ok: boolean) => void) => void;
  prompt: (
    text?: string,
    options?: PromptOptions,
    callback?: (result: { ok: boolean; value: string }) => void
  ) => void;
};
```

## API Reference

### `dialog.alert(text?)`

Displays a simple message with an **OK** button.

| Parameter | Type | Default | Description |
| --- | --- | --- | --- |
| `text` | `string` | `""` | The message to display in the dialog body |

```ts
import { dialog } from "@/plugins/dialog";

dialog.alert("Profile updated successfully");
```

### `dialog.confirm(text?, callback)`

Displays a message with **OK** and **Cancel** buttons. The callback receives `true` for OK, `false` for Cancel/close.

| Parameter | Type | Default | Description |
| --- | --- | --- | --- |
| `text` | `string` | `""` | The confirmation message |
| `callback` | `(ok: boolean) => void` | — | Called with the user's decision |

```ts
dialog.confirm("Delete this post?", (ok) => {
  if (ok) {
    // proceed with deletion
  }
});
```

### `dialog.prompt(text?, options?, callback)`

Displays a message with a textarea input, **OK**, and **Cancel** buttons.

| Parameter | Type | Default | Description |
| --- | --- | --- | --- |
| `text` | `string` | `""` | The prompt message |
| `options` | `PromptOptions` | `{}` | Configuration object |
| `callback` | `(result: { ok: boolean; value: string }) => void` | — | Called with the result |

**PromptOptions:**

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `limit` | `number` | `0` | Max character count (0 = unlimited) |
| `placeholder` | `string` | `"Remarks..."` | Placeholder text |
| `defaultValue` | `string` | `""` | Pre-filled value |

```ts
dialog.prompt("Enter your reason:", { limit: 200, placeholder: "Optional..." }, (result) => {
  if (result.ok) {
    console.log("User entered:", result.value);
  }
});
```

## Using `dialog` in React

```tsx
import { dialog } from "@/plugins/dialog";

export default function Example() {
  function handleDelete() {
    dialog.confirm("Delete this item?", (ok) => {
      if (ok) {
        // perform deletion
      }
    });
  }

  return <button className="btn btn-danger" onClick={handleDelete}>Delete</button>;
}
```

## Promise-based Wrapper (Recommended)

```ts
import { dialog } from "@/plugins/dialog";

function confirmAsync(message: string): Promise<boolean> {
  return new Promise((resolve) => {
    dialog.confirm(message, (ok) => resolve(ok));
  });
}

function promptAsync(
  message: string,
  options?: { limit?: number; placeholder?: string; defaultValue?: string }
): Promise<string | null> {
  return new Promise((resolve) => {
    dialog.prompt(message, options, (result) => {
      resolve(result.ok ? result.value : null);
    });
  });
}
```

## Complete Examples

### Delete Confirmation

```tsx
import { axios } from "@/plugins/axios";
import { dialog } from "@/plugins/dialog";

function deleteUser(userId: number) {
  dialog.confirm("Are you sure you want to delete this user?", async (ok) => {
    if (!ok) return;
    await axios.delete(`/api/users/${userId}`);
    dialog.alert("User deleted successfully");
  });
}
```

### Prompt for Input

```tsx
import { axios } from "@/plugins/axios";
import { dialog } from "@/plugins/dialog";

function renameItem() {
  dialog.prompt("Enter the new name:", { limit: 100, placeholder: "Item name..." }, async (result) => {
    if (result.ok && result.value.trim()) {
      await axios.put("/api/items/1", { name: result.value });
      dialog.alert("Item renamed");
    }
  });
}
```

### Form Save Confirmation with Gum

```tsx
import { dialog } from "@/plugins/dialog";
import { useGum } from "@/plugins/gum";

export default function SavePost() {
  const form = useGum({ title: "", body: "" }).form as any;

  function save(e: React.FormEvent) {
    e.preventDefault();
    dialog.confirm("Save this post?", async (ok) => {
      if (!ok) return;
      await form.post("/api/posts", undefined, {
        onSuccess: () => { form.reset(); dialog.alert("Post saved!"); },
        onError: (errors: any) => { dialog.alert(Object.values(errors).join("\n")); }
      });
    });
  }

  return <form onSubmit={save}>{/* inputs */}</form>;
}
```

## Styling

The dialog creates its own absolutely-positioned overlay. It uses framework CSS theme variables (`--app-backdrop`, `--app-text`) so it follows light/dark mode automatically.

| Element | Classes / Style | Description |
| --- | --- | --- |
| Overlay | `position-fixed w-100 h-100 top-0 start-0` + backdrop/text vars | Full-screen backdrop |
| Card | `card position-absolute top-50 start-50 translate-middle border` | Centered card |
| Header | `card-header d-flex justify-content-between align-items-center ...` | Title bar |
| Body | `card-body overflow-x-hidden overflow-y-scroll p-2 text-center` | Message area |
| Footer | `card-footer d-flex justify-content-end align-items-center ...` | Button row |

### Theming

The dialog reads theme variables from the app (`--app-backdrop`, `--app-text`), so it automatically follows the active light/dark theme. No extra dialog-specific theme setup is required.

## Edge Cases & Graceful Degradation

### Keyboard Shortcuts

| Key | Action |
| --- | --- |
| `Enter` | Triggers OK (when focus is not on a textarea/input) |
| `Escape` | Triggers Cancel (or closes the dialog) |

### Missing `#modal-show` Element

If `#modal-show` does not exist, the dialog falls back to `document.body`.

### Multiple Dialogs

Each call creates a new DOM shell. Multiple open dialogs stack and must be dismissed independently.

### Rapid Consecutive Calls

Each dialog call creates its own DOM node. If you trigger multiple dialogs rapidly, they will stack; dismiss them one by one (or avoid firing multiple dialogs from the same action).

## Modal Component

For complex dialog content (forms, tables, custom layouts), use the built-in `Modal` component instead of the programmatic dialog. See [Components](/guide/resources/react/components).

## Summary

| Method | Purpose | Callback |
| --- | --- | --- |
| `dialog.alert(text)` | Informational message with OK button | None |
| `dialog.confirm(text, callback)` | Yes/no decision with OK and Cancel | `(ok: boolean) => void` |
| `dialog.prompt(text, options, callback)` | Text input with OK and Cancel | `({ ok, value }) => void` |
