# Hooks (Composables equivalent)

Vue uses composables; React uses **custom hooks** for the same purpose.

In the React view, shared logic can live as hooks (for example in `src/hooks/` or feature folders) when it is reusable and stateful.

## When to use a hook

- Reusable stateful UI logic (toggle, debounce, media query, form helpers)
- Shared data-loading logic (when not better placed in a Zustand store)
- Encapsulating browser APIs

## Example

```tsx
import { useEffect, useState } from "react";

export function useDebouncedValue<T>(value: T, delay = 300) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return debounced;
}
```

::: tip
Use hooks for reusable UI logic. Use Zustand stores for shared app/business state and API actions.
:::