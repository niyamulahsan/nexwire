# `withTimeout` ? local timeout helper

Imported from the facade: `import { withTimeout, createTimeoutError } from "@/framework/facade.js"`.

## Signature

| Function | Signature | Description |
| --- | --- | --- |
| `withTimeout` | `<T>(promise: Promise<T>, ms: number, message?: string) => Promise<T>` | Rejects with a `TimeoutError` if `promise` does not settle within `ms` milliseconds. `ms <= 0` disables the timeout. |
| `createTimeoutError` | `(message?: string) => TimeoutError` | Creates a typed timeout `Error` (`code: "TIMEOUT"`, `status: 408`, `expose: true`). |

## Use cases

```ts
import { withTimeout } from "@/framework/facade.js";

const data = await withTimeout(fetch("https://api.example.com/data"), 5000, "Example API timed out");
```

Use it for special-case boundaries (external HTTP/SMTP/payment calls) where a hung call should fail fast.

## Notes

- This is a local helper, not a global request-timeout middleware.
- It does not cancel underlying work automatically; cancellation requires abort-signal-aware APIs.

## Related

- [logger](./logger) ? [mail](./mail)
