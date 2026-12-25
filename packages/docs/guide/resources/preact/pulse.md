# Pulse

Pulse is Nexwire's realtime event system. It pairs backend `dispatchEvent()` broadcasts with a Socket.IO client for live UI updates.

```text
Backend                              UI (Preact)
  │                                      │
  ├─ dispatchEvent("order.placed",       │
  │    payload, { broadcast: ... })      │
  └─────────────────────────────────────►│ pulse.channel("orders")
                                         │   .listen("order.placed", fn)
```

## Architecture

| Layer | Technology | Role |
| --- | --- | --- |
| Server | Socket.IO (Node.js) | Room-based event fan-out |
| Transport | WebSocket (polling fallback) | Bidirectional realtime communication |
| Backend API | `dispatchEvent()` + `BroadcastOptions` | Emit events from controllers/jobs |
| UI client | `@/plugins/pulse` | Subscribe to rooms and listen for events |
| Auth | JWT cookie/handshake token | Authenticate sockets and assign rooms |

## Backend: Broadcasting Events

Broadcasting is framework-agnostic (same for Vue/Preact). Use `dispatchEvent()` with `broadcast` options.

```ts
import { dispatchEvent } from "@/framework/facade.js";

dispatchEvent("system.announcement", { message: "Maintenance in 5min" }, { broadcast: { all: true } });
dispatchEvent("admin.alert", { severity: "critical" }, { broadcast: { roles: ["admin"] } });
dispatchEvent("notification.created", { title: "New message" }, { broadcast: { users: [42] } });
dispatchEvent("chat.message", { text: "Hello" }, { broadcast: { rooms: ["chat:room:general"] } });
```

### Broadcast + queue

```ts
dispatchEvent("post.published", { postId: 1 }, {
  queue: "mail",
  broadcast: { roles: ["admin"] },
});
```

### BroadcastOptions reference

| Option | Type | Description | Room |
| --- | --- | --- | --- |
| `all` | `boolean` | Every connected client | global emit |
| `auth` | `boolean` | All authenticated users | `"auth"` |
| `roles` | `string[]` | Users with a specific role | `"role:{name}"` |
| `users` | `(number \| string)[]` | Specific users by ID | `"user:{id}"` |
| `rooms` | `string[]` | Arbitrary custom rooms | `"{name}"` |

## UI: Pulse client (Preact)

Import Pulse from any Preact component/hook:

```ts
import { pulse } from "@/plugins/pulse";
```

### `pulse` API

| Method | Purpose |
| --- | --- |
| `pulse.channel(name)` | Join a Socket.IO room and create a channel for listening (auto-connects) |
| `pulse.private(name)` | Shorthand for `pulse.channel("private:{name}")` (auth/private rules apply) |
| `pulse.leave(name)` | Leave room and remove tracked listeners for that room |
| `pulse.connect()` | Manually connect (usually not needed) |
| `pulse.disconnect()` | Disconnect socket |
| `pulse.setToken(tok)` | Set token string / `null` / getter for handshake auth (useful for native clients) |

### Channel API

```ts
const ch = pulse.channel("orders");
ch.listen("order.placed", (payload) => { /* ... */ });
ch.stopListening("order.placed");
```

## Preact usage pattern

Use `useEffect` and clean up listeners on unmount.

```tsx
import { useEffect } from "react";
import { pulse } from "@/plugins/pulse";
import { useAuthStore } from "@/stores/auth";

export default function DashboardRealtime() {
  const user = useAuthStore((s) => s.user);

  useEffect(() => {
    if (!user?.id) return;
    const channel = pulse.channel(`user:${user.id}`);
    channel.listen("notification.created", (payload: any) => {
      console.log("notification", payload);
    });
    return () => {
      channel.stopListening("notification.created");
    };
  }, [user?.id]);

  return null;
}
```

## Auto-joined rooms vs custom rooms

The server auto-joins authenticated sockets to rooms like `auth`, `user:{id}`, and `role:{name}`. Custom rooms (e.g. `orders`, `chat:room:1`) must be joined explicitly via `pulse.channel()`.

| Scenario | Room type | Approach |
| --- | --- | --- |
| User-specific notifications | `user:{id}` (auto-joined) | `channel()` works; room is already assigned server-side |
| Role-wide announcements | `role:{name}` (auto-joined) | same |
| Custom feature rooms | `orders` (not auto-joined) | must use `pulse.channel("orders")` |
| Private user rooms | `private:user:{id}` | use `pulse.private("user:{id}")` (self-only) |

## Authentication

Browsers authenticate sockets with the JWT access cookie (`withCredentials: true`). Native/desktop clients can pass a token via handshake:

```ts
pulse.setToken(() => getAccessToken());
```

## Lifecycle / cleanup

- Pulse auto-connects on first `channel()`
- Socket.IO reconnects automatically
- Always clean up listeners in `useEffect` cleanup
- Use `pulse.leave(room)` when you want to leave the room and remove tracked listeners

## Graceful degradation

When `SOCKET=false`, Pulse returns a no-op implementation. UI code does not need `if (SOCKET)` checks.

Pulse reads `import.meta.env.VITE_SOCKET_ENABLED` (inlined by Vite). If you flip `SOCKET` while dev server is running, restart dev and hard-refresh the browser.

## Vue vs Preact

| Topic | Vue | Preact |
| --- | --- | --- |
| Import | `import { pulse } from "@/plugins/pulse"` | Same |
| Listen lifecycle | `onMounted` / `onUnmounted` | `useEffect` + cleanup return |
| User source | Pinia auth store / `useAuth()` | Preact Signals auth store / `useAuth()` |
| Cleanup | `stopListening(...)` in `onUnmounted` | `stopListening(...)` in effect cleanup |
| Backend contract | same | same |

## Env variables

| Variable | Default | Description |
| --- | --- | --- |
| `SOCKET` | `false` | Enable/disable Socket.IO on backend and UI |
| `APP_URL` | (required) | CORS origin for Socket.IO |
| `FRONTEND_URL` | optional | Additional CORS origin |
| `REDIS` | `false` | Enable Redis adapter for multi-process broadcasting |
| `REDIS_URL` | `redis://127.0.0.1:6379` | Redis connection |
| `REDIS_PREFIX` | `nexwire` | Prefix for Redis pub/sub broadcast channel |