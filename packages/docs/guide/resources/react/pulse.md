# Pulse (React)

Pulse is the Socket.IO realtime client.

```ts
import { pulse } from "@/plugins/pulse";
```

Common API (current React view):

- `pulse.connect()`
- `pulse.disconnect()`
- `pulse.setToken(tokenOrGetter)`
- `pulse.channel(name).listen(event, cb)`
- `pulse.private(room).listen(event, cb)`
- `pulse.leave(room)`

Use it for realtime UI updates; do not use raw WebSocket/EventSource/polling loops for the same purpose.