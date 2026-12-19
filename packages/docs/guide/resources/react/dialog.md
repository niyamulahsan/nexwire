# Dialog (React)

Dialog provides simple browser-style confirm/alert/prompt helpers.

```ts
import { dialog } from "@/plugins/dialog";

dialog.confirm("Delete this?", (ok) => {
  if (!ok) return;
  // ...
});
```

Current API:
- `dialog.alert(text?)`
- `dialog.confirm(text?, callback?)`
- `dialog.prompt(text?, options?, callback?)`