# Dialog

Dialog is nexwire's lightweight, zero-dependency modal system. It provides `alert`, `confirm`, and `prompt` dialogs via DOM-injected Bootstrap-styled cards — no extra component imports needed.

Dialogs are rendered as absolutely-positioned card overlays appended to the `#modal-show` element, making them independent of your component tree.

```
Your Component
     │
     ├─ dialog.alert("Saved!")
     ├─ dialog.confirm("Delete?", callback)
     └─ dialog.prompt("Name?", options, callback)
     │
     ▼
DOM shell injected into #modal-show
     │
     ▼
User clicks OK / Cancel → callback fires → shell removed
```

## Setup

No plugin registration is required in Svelte. Import and use `dialog` directly:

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

The Svelte template uses the same `DialogClient` shape.

## API Reference

### `dialog.alert(text?)`

Displays a simple message with an **OK** button. The dialog closes on OK or close (X) click.

| Parameter | Type     | Default | Description                               |
| --------- | -------- | ------- | ----------------------------------------- |
| `text`    | `string` | `""`    | The message to display in the dialog body |

Returns `void`. This is a fire-and-forget notification — no callback needed.

```ts
import { dialog } from "@/plugins/dialog";

dialog.alert("Profile updated successfully");
dialog.alert(); // empty dialog (useful as a minimal loading indicator)
```

### `dialog.confirm(text?, callback)`

Displays a message with **OK** and **Cancel** buttons. The callback receives `true` if the user clicked OK, or `false` if Cancel/close was clicked.

| Parameter  | Type                    | Default | Description                     |
| ---------- | ----------------------- | ------- | ------------------------------- |
| `text`     | `string`                | `""`    | The confirmation message        |
| `callback` | `(ok: boolean) => void` | —       | Called with the user's decision |

```ts
import { dialog } from "@/plugins/dialog";

dialog.confirm("Delete this post?", (ok) => {
  if (ok) {
    // proceed with deletion
  }
});
```

### `dialog.prompt(text?, options?, callback)`

Displays a message with a textarea input, **OK**, and **Cancel** buttons. The callback receives an object with the user's input and decision.

| Parameter  | Type                                               | Default | Description                      |
| ---------- | -------------------------------------------------- | ------- | -------------------------------- |
| `text`     | `string`                                           | `""`    | The prompt message               |
| `options`  | `PromptOptions`                                    | `{}`    | Configuration object (see below) |
| `callback` | `(result: { ok: boolean; value: string }) => void` | —       | Called with the result           |

**PromptOptions:**

| Option         | Type     | Default        | Description                                                                                                                               |
| -------------- | -------- | -------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| `limit`        | `number` | `0`            | Max character count (0 = unlimited). When set, a character counter is shown next to the label and `maxlength` is applied to the textarea. |
| `placeholder`  | `string` | `"Remarks..."` | Placeholder text for the textarea                                                                                                         |
| `defaultValue` | `string` | `""`           | Pre-filled value for the textarea                                                                                                         |

```ts
import { dialog } from "@/plugins/dialog";

dialog.prompt("Enter your reason:", { limit: 200, placeholder: "Optional..." }, (result) => {
  if (result.ok) {
    console.log("User entered:", result.value);
  }
});
```

## Using `dialog` in Svelte

Import `dialog` directly in your component script:

```svelte
<script lang="ts">
  import { dialog } from "@/plugins/dialog";

  function handleDelete() {
    dialog.confirm("Delete this item?", (ok) => {
      if (ok) {
        // perform deletion
      }
    });
  }
</script>

<button class="btn btn-danger" onclick={handleDelete}>Delete</button>
```

## Promise-based Wrapper (Recommended)

While the dialog API is callback-based, you can easily wrap it in a Promise for use with `async/await`:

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

// Usage
const confirmed = await confirmAsync("Are you sure?");
if (confirmed) {
  // proceed
}

const name = await promptAsync("What is your name?", {
  placeholder: "Enter name..."
});
if (name !== null) {
  console.log("Hello,", name);
}
```

For convenience, you can create a `useDialog` composable that returns these Promise-based wrappers:

```ts
// composables/useDialog.ts
import { dialog } from "@/plugins/dialog";

export function useDialog() {
  function alert(message?: string): Promise<void> {
    return new Promise((resolve) => {
      dialog.alert(message);
      resolve();
    });
  }

  function confirm(message?: string): Promise<boolean> {
    return new Promise((resolve) => {
      dialog.confirm(message, (ok) => resolve(ok));
    });
  }

  function prompt(
    message?: string,
    options?: { limit?: number; placeholder?: string; defaultValue?: string }
  ): Promise<string | null> {
    return new Promise((resolve) => {
      dialog.prompt(message, options, (result) => {
        resolve(result.ok ? result.value : null);
      });
    });
  }

  return { alert, confirm, prompt };
}
```

## Complete Examples

### Delete Confirmation

```svelte
<script lang="ts">
  import { axios } from "@/plugins/axios";
  import { dialog } from "@/plugins/dialog";

  function deleteUser(userId: number) {
    dialog.confirm("Are you sure you want to delete this user?", async (ok) => {
      if (!ok) return;
      await axios.delete(`/api/users/${userId}`);
      dialog.alert("User deleted successfully");
    });
  }
</script>

<button class="btn btn-danger btn-sm" onclick={() => deleteUser(42)}>Delete User</button>
```

### Prompt for Input

```svelte
<script lang="ts">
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
</script>

<button class="btn btn-outline-secondary btn-sm" onclick={renameItem}>Rename</button>
```

### Form Save Confirmation with Gum

```svelte
<script lang="ts">
  import { dialog } from "@/plugins/dialog";
  import { useGum } from "@/plugins/gum";
  import Input from "@/components/Input.svelte";
  import TextArea from "@/components/TextArea.svelte";
  import Button from "@/components/Button.svelte";

  const form = useGum({ title: "", body: "" }).form as any;

  function save(e: Event) {
    e.preventDefault();
    dialog.confirm("Save this post?", async (ok) => {
      if (!ok) return;
      await form.post("/api/posts", undefined, {
        onSuccess: () => {
          form.reset();
          dialog.alert("Post saved!");
        },
        onError: (errors: any) => {
          dialog.alert(Object.values(errors).join("\n"));
        }
      });
    });
  }
</script>

<form onsubmit={save}>
  <Input label="Title" value={form.data.title} onValueChange={(v: string) => form.set("title", v)} err={form.errors.title} />
  <TextArea label="Body" value={form.data.body} onValueChange={(v: string) => form.set("body", v)} err={form.errors.body} />
  <Button type="submit" label="Save" disabled={form.processing} />
</form>
```

## Styling

The dialog creates its own absolutely-positioned overlay. It uses the framework's CSS theme variables (`--app-backdrop`, `--app-text`) so it follows light/dark mode automatically:

| Element       | Classes / Style                                                                                         | Description                                 |
| ------------- | ------------------------------------------------------------------------------------------------------- | ------------------------------------------- |
| Overlay       | `position-fixed w-100 h-100 top-0 start-0`, `background: var(--app-backdrop)`, `color: var(--app-text)` | Full-screen backdrop                        |
| Card          | `card position-absolute top-50 start-50 translate-middle border`                                        | Centered card (300px width)                 |
| Header        | `card-header d-flex justify-content-between align-items-center px-2 py-1 border-0`                      | Title bar with site label and close button  |
| Body          | `card-body overflow-x-hidden overflow-y-scroll p-2 text-center`                                         | Message area (max 200px height with scroll) |
| Footer        | `card-footer d-flex justify-content-end align-items-center px-2 py-1 border-0`                          | Button row                                  |
| OK button     | `btn btn-primary btn-sm`                                                                                | Primary action                              |
| Cancel button | `btn btn-secondary btn-sm ms-1`                                                                         | Secondary action                            |

You can customize the dialog appearance by overriding these classes in your own stylesheet:

```scss
// Override the dialog card
.card[style*="position: absolute"][style*="z-index: 100000"] {
  border-radius: 12px !important;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.2);
}

// Style the overlay
div[style*="z-index: 100000"] {
  backdrop-filter: blur(4px);
}
```

### Theming

Dialogs automatically inherit the framework theme variables. Because the overlay and card use `--app-backdrop`/`--app-text` and no longer hard-code `bg-white`, dialogs follow light and dark mode out of the box.

## Edge Cases & Graceful Degradation

### Keyboard Shortcuts

Dialogs support keyboard interaction out of the box:

| Key      | Action                                              |
| -------- | --------------------------------------------------- |
| `Enter`  | Triggers OK (when focus is not on a textarea/input) |
| `Escape` | Triggers Cancel (or closes the dialog)              |

### Missing `#modal-show` Element

If the `#modal-show` element does not exist in the DOM, the dialog falls back to appending to `document.body`. This ensures dialogs always appear, even on pages that omit the host element.

### Multiple Dialogs

The dialog implementation appends a new shell element for each call. Calling `dialog.alert()` while another dialog is open will stack both overlays. Each dialog must be dismissed independently.

### Rapid Consecutive Calls

Since each call creates a new DOM shell, calling `dialog.alert()` rapidly in succession will create multiple overlapping dialogs. Use a guard in your application code:

```ts
let dialogOpen = false;

function showAlert(message: string) {
  if (dialogOpen) return;
  dialogOpen = true;
  dialog.alert(message);
}
```

## Modal Component

For complex dialog content (forms, tables, custom layouts), use the built-in `Modal.svelte` component instead of the programmatic dialog:

```svelte
<script lang="ts">
  import Modal from "@/components/Modal.svelte";
  let modal: any;
</script>

<button onclick={() => modal?.open()}>Open Modal</button>

<Modal bind:this={modal} id="my-modal" title="Edit User" size="lg">
  <!-- body content -->
  {#snippet footer()}
    <button class="btn btn-secondary btn-sm" onclick={() => modal?.close()}>Close</button>
    <button class="btn btn-primary btn-sm">Save</button>
  {/snippet}
</Modal>
```

The `Modal` component mounts into the `#modal-show` element and wraps Bootstrap's modal JavaScript. See the [Components](/guide/resources/svelte/components) page for component contracts.

## Summary

| Method                                   | Purpose                              | Callback                     |
| ---------------------------------------- | ------------------------------------ | ---------------------------- |
| `dialog.alert(text)`                     | Informational message with OK button | None (auto-dismiss on click) |
| `dialog.confirm(text, callback)`         | Yes/no decision with OK and Cancel   | `(ok: boolean) => void`      |
| `dialog.prompt(text, options, callback)` | Text input with OK and Cancel        | `({ ok, value }) => void`    |

Use the programmatic dialog for quick notifications, confirmations, and simple text prompts. For rich custom content, use the `Modal` component with named slots.
