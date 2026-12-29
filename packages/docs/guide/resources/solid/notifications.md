# Notifications UI (Solid)

Frontend integration for the [Notifications](/guide/notification) backend module.

::: tip
The CLI only generates backend code. The Solid components below are copy-paste references. Adapt them to your layout, styling, or component library.
:::

## Step 1: Create the NotificationBell component

Create `src/resources/src/components/NotificationBell.tsx`:

```tsx
import { A } from "@solidjs/router";
import { For, Show, createEffect, createSignal, on, onCleanup } from "solid-js";
import { axios } from "@/plugins/axios";
import { pulse } from "@/plugins/pulse";
import { useAuthStore } from "@/stores/auth";

type NotificationItem = {
  id: string;
  type: string;
  title: string;
  body: string | null;
  link: string | null;
  readAt: string | null;
  createdAt: string;
};

export default function NotificationBell() {
  const auth = useAuthStore();
  const [unread, setUnread] = createSignal(0);
  const [items, setItems] = createSignal<NotificationItem[]>([]);

  function iconClass(type: string) {
    const map: Record<string, string> = {
      info: "bi bi-info-circle text-primary",
      success: "bi bi-check-circle text-success",
      warning: "bi bi-exclamation-triangle text-warning",
      error: "bi bi-x-circle text-danger",
    };
    return map[type] || "bi bi-bell text-secondary";
  }

  function timeAgo(dateStr: string) {
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return "Just now";
    if (mins < 60) return `${mins}m ago`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    return `${days}d ago`;
  }

  async function fetchRecent() {
    try {
      const res = await axios.get("/api/notification?perPage=5");
      setItems(res.data.data || []);
      setUnread(res.data.unread || 0);
    } catch {}
  }

  async function markAllRead() {
    try {
      await axios.patch("/api/notification/read-all");
      setItems((prev) => prev.map((n) => ({ ...n, readAt: n.readAt || new Date().toISOString() })));
      setUnread(0);
    } catch {}
  }

  function handleClick(item: NotificationItem) {
    if (!item.readAt) {
      axios.patch(`/api/notification/${item.id}/read`).catch(() => {});
      setItems((prev) => prev.map((n) => (n.id === item.id ? { ...n, readAt: new Date().toISOString() } : n)));
      setUnread((v) => Math.max(0, v - 1));
    }
  }

  createEffect(() => { void fetchRecent(); });

  createEffect(on(() => (auth.user?.() as any)?.id ?? (auth.user as any)?.id, (userId) => {
    if (!userId) return;
    const channel = pulse.channel(`user:${userId}`);
    channel.listen("notification.created", (payload: any) => {
      setItems((prev) => [payload as NotificationItem, ...prev]);
      setUnread((v) => v + 1);
    });
    onCleanup(() => { channel.stopListening("notification.created"); pulse.leave(`user:${userId}`); });
  }));

  return (
    <div class="btn-group order-3">
      <button type="button" class="nav-btn position-relative" data-bs-toggle="dropdown" data-bs-display="static" aria-expanded="false" aria-label="notifications">
        <i class="bi bi-bell"></i>
        <Show when={unread() > 0}>
          <span class="badge bg-danger notification-badge position-absolute top-0 right-0">{unread() > 99 ? "99+" : unread()}</span>
        </Show>
      </button>
      <div class="dropdown-menu notification-dropdown p-0" style={{ "min-width": "320px" }}>
        <div class="dropdown-header d-flex justify-content-between align-items-center">
          <strong>Notifications</strong>
          <button type="button" class="btn btn-link btn-sm p-0" onClick={markAllRead}>Mark all read</button>
        </div>
        <Show when={items().length > 0} fallback={<div class="px-3 py-4 text-muted small text-center">No notifications</div>}>
          <For each={items()}>
            {(item) => (
              <A href={item.link || "/notifications"} class={`dropdown-item py-2 ${item.readAt ? "" : "fw-semibold"}`} onClick={() => handleClick(item)}>
                <div class="d-flex gap-2">
                  <i class={iconClass(item.type)}></i>
                  <div class="flex-grow-1">
                    <div class="small">{item.title}</div>
                    <Show when={item.body}><div class="text-muted small">{item.body}</div></Show>
                    <div class="text-muted small">{timeAgo(item.createdAt)}</div>
                  </div>
                </div>
              </A>
            )}
          </For>
        </Show>
        <div class="dropdown-divider m-0"></div>
        <A class="dropdown-item text-center small py-2" href="/notifications">View all notifications</A>
      </div>
    </div>
  );
}
```

### Styles

Create `src/resources/src/assets/scss/_notification-bell.scss` (or inline styles) as needed.

## Step 2: Add NotificationBell to the header

```tsx
import NotificationBell from "@/components/NotificationBell";

// inside header JSX
<NotificationBell />
```

## Step 3: Create the notifications page

Create `src/resources/src/pages/notifications/index.tsx` (route as needed):

```tsx
import { For, Show, createSignal, createEffect } from "solid-js";
import Pagebar from "@/components/Pagebar";
import { axios } from "@/plugins/axios";

export default function NotificationsPage() {
  const [items, setItems] = createSignal<any[]>([]);

  async function load() {
    const res = await axios.get("/api/notification?perPage=20");
    setItems(res.data.data || []);
  }

  createEffect(() => { void load(); });

  return (
    <>
      <Pagebar title="Notifications" />
      <div class="card shadow-sm">
        <div class="list-group list-group-flush">
          <Show when={items().length > 0} fallback={<div class="p-4 text-muted">No notifications</div>}>
            <For each={items()}>{(n) => <div class="list-group-item">{n.title}</div>}</For>
          </Show>
        </div>
      </div>
    </>
  );
}
```

## Step 4: Add the route

```tsx
import NotificationsPage from "@/pages/notifications/index";

// in router routes
{ path: "/notifications", component: NotificationsPage }
```

### Real-time updates

Use Pulse channel `user:{id}` and listen for `notification.created` (as shown in Step 1). Clean up listeners with `onCleanup` / `pulse.leave(...)`.
