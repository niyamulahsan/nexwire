# Helpers

Utility functions live in `src/resources/src/helpers/`.

## `nformatter.ts`

Compact number formatting (e.g. `1200` -> `"1.2K"`):

```ts
import { formatCompactNumber } from "@/helpers/nformatter";

formatCompactNumber(999);     // 999
formatCompactNumber(1200);    // "1.2K"
formatCompactNumber(1500000); // "1.5M"
```

## `assets.ts`

Resolves an image path to the URL Vite produced for it (works in dev and production build):

```ts
import asset from "@/helpers/assets";

asset("@/assets/images/logo.png");
asset("/assets/images/logo.png");
asset("../assets/images/logo.png");
asset("https://cdn.example.com/logo.png"); // returned unchanged
```

Use it when an image path is only known at runtime:

```tsx
import asset from "@/helpers/assets";

<img src={asset("@/assets/images/logo.png")} alt="nexwire" />
```

## `utils.ts`

General-purpose utilities:

- `inArray(value, arr, strict?)`
- `empty(value)` (PHP-style empty check)
- `downloadFile(url, filename)` / `downloadExcel(...)`
- `formatTaxPeriod("2025-04")` -> `"Apr 2025"`
- `formatDate("2025-04-02T10:30:00Z")` -> `"02 Apr 2025"`

```ts
import { empty, formatDate, formatTaxPeriod } from "@/helpers/utils";

empty("");          // true
formatTaxPeriod("2025-04"); // "Apr 2025"
formatDate("2025-04-02T10:30:00Z"); // "02 Apr 2025"
```

## Vue vs Preact

Helpers are framework-agnostic. The same helper modules and usage patterns apply in Vue, React, and Preact; only template syntax differs (`:src="..."` vs `src={...}`).
