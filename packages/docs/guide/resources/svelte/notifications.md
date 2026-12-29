# Notifications UI (Svelte)

Frontend integration for the [Notifications](/guide/notification) backend module.

::: tip
The CLI only generates backend code. The Svelte components below are copy-paste references. Adapt them to your layout, styling, or component library.
:::

### Step 1: Create the NotificationBell component

Create `src/resources/src/components/NotificationBell.svelte`:

```svelte
<script lang="ts">
  import { onDestroy } from "svelte";
  import { axios } from "@/plugins/axios";
  import { pulse } from "@/plugins/pulse";
  import { authUserOrNull } from "@/stores/auth.svelte";

  type NotificationItem = {
    id: string;
    type: string;
    title: string;
    body: string | null;
    link: string | null;
    readAt: string | null;
    createdAt: string;
  };

  let unread = $state(0);
  let items = $state<NotificationItem[]>([]);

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

  async function fetchUnread() {
    try {
      const res = await axios.get("/api/notification/unread-count");
      unread = res.data.count;
    } catch {}
  }

  async function fetchRecent() {
    try {
      const res = await axios.get("/api/notification?perPage=5");
      items = res.data.data || [];
      unread = res.data.unread ?? unread;
    } catch {}
  }

  async function markAllRead() {
    try {
      await axios.patch("/api/notification/read-all");
      items = items.map((n) => ({ ...n, readAt: n.readAt || new Date().toISOString() }));
      unread = 0;
    } catch {}
  }

  function handleClick(item: NotificationItem) {
    if (!item.readAt) {
      axios.patch(`/api/notification/${item.id}/read`).catch(() => {});
      items = items.map((n) => (n.id === item.id ? { ...n, readAt: new Date().toISOString() } : n));
      unread = Math.max(0, unread - 1);
    }
  }

  void fetchRecent();
  void fetchUnread();

  const user = authUserOrNull();
  let cleanup: (() => void) | null = null;
  if ((user as any)?.id) {
    const channel = pulse.channel(`user:${(user as any).id}`);
    channel.listen("notification.created", (payload: any) => {
      items = [payload as NotificationItem, ...items];
      unread++;
    });
    cleanup = () => {
      channel.stopListening("notification.created");
      pulse.leave(`user:${(user as any).id}`);
    };
  }

  onDestroy(() => cleanup?.());
</script>

<div class="dropdown">
  <button
    type="button"
    class="btn btn-outline-secondary position-relative"
    data-bs-toggle="dropdown"
    data-bs-display="static"
    aria-expanded="false"
    aria-label="notifications">
    <i class="bi bi-bell"></i>
    {#if unread > 0}
      <span class="badge bg-danger notification-badge position-absolute top-0 right-0">{unread > 99 ? "99+" : unread}</span>
    {/if}
  </button>
  <div class="dropdown-menu notification-dropdown dropdown-menu-end p-0">
    <div class="dropdown-header d-flex align-items-center justify-content-between px-3 py-2">
      <span class="fw-semibold">Notifications</span>
      {#if unread > 0}
        <button class="btn btn-sm btn-link p-0 text-decoration-none" onclick={markAllRead}>Mark all read</button>
      {/if}
    </div>
    <div class="notification-list">
      {#if items.length === 0}
        <div class="text-center text-secondary py-4 px-3">No notifications</div>
      {:else}
        {#each items as item (item.id)}
          <div class={`notification-item ${!item.readAt ? "unread" : ""}`} onclick={() => handleClick(item)} role="button" tabindex="0">
            <div class="d-flex align-items-start gap-2">
              <i class={`${iconClass(item.type)} mt-1`}></i>
              <div class="flex-grow-1 min-w-0">
                <div class="notification-title">{item.title}</div>
                {#if item.body}<div class="notification-body">{item.body}</div>{/if}
                <div class="notification-time">{timeAgo(item.createdAt)}</div>
              </div>
            </div>
          </div>
        {/each}
      {/if}
    </div>
    <a href="/notifications" class="dropdown-footer d-block text-center py-2 text-decoration-none">View all notifications</a>
  </div>
</div>

<style>
.notification-badge { font-size: 0.5rem; padding: 0.15rem 0.35rem; position: absolute; top: 4px; right: 2px; min-width: 16px; border-radius: 8px; }
.notification-dropdown { width: 360px; max-height: 480px; }
.notification-list { max-height: 360px; overflow-y: auto; }
.notification-item { padding: 0.75rem 1rem; cursor: pointer; border-bottom: 1px solid var(--app-border); transition: background 0.15s; }
.notification-item:hover { background: var(--app-surface); }
.notification-item.unread { background: rgba(var(--bs-primary-rgb), 0.04); }
.notification-title { font-size: 0.85rem; font-weight: 500; line-height: 1.3; }
.notification-body { font-size: 0.8rem; color: var(--bs-secondary-color); margin-top: 0.15rem; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.notification-time { font-size: 0.7rem; color: var(--bs-secondary-color); margin-top: 0.2rem; }
.dropdown-footer { font-size: 0.85rem; border-top: 1px solid var(--app-border); }
</style>
```

### Step 2: Add NotificationBell to the header

In `src/resources/src/layouts/Layout/Header.svelte`, import and place the bell before the user dropdown:

```svelte
<script lang="ts">
  import NotificationBell from "@/components/NotificationBell.svelte";
</script>

<div class="d-flex align-items-center gap-1">
  <div id="refresh"></div>
  <NotificationBell />
  <!-- user dropdown -->
</div>
```

### Step 3: Create the notifications page

Create `src/resources/src/pages/notifications/index.svelte`:

```svelte
<script lang="ts">
  import { onMount } from "svelte";
  import Pagebar from "@/components/Pagebar.svelte";
  import Refresh from "@/components/Refresh.svelte";
  import { axios } from "@/plugins/axios";

  let items = $state<any[]>([]);
  let unread = $state(0);
  let loading = $state(false);

  async function fetchList() {
    loading = true;
    try {
      const res = await axios.get("/api/notification?perPage=20");
      items = res.data.data || [];
      unread = res.data.unread || 0;
    } finally {
      loading = false;
    }
  }

  async function markAllRead() {
    await axios.patch("/api/notification/read-all");
    items = items.map((n) => ({ ...n, readAt: n.readAt || new Date().toISOString() }));
    unread = 0;
  }

  onMount(() => { void fetchList(); });
</script>

<Pagebar title="Notifications" />
<Refresh onclick={fetchList} />

<div class="notifications-page p-0">
  <div class="card">
    <div class="card-header d-flex align-items-center justify-content-between">
      <div class="d-flex align-items-center gap-2">
        <i class="bi bi-bell"></i>
        <span class="fw-semibold">All Notifications</span>
        {#if unread > 0}<span class="badge bg-danger">{unread} unread</span>{/if}
      </div>
      {#if unread > 0}
        <button class="btn btn-sm btn-outline-primary" onclick={markAllRead}>
          <i class="bi bi-check-all"></i> Mark all read
        </button>
      {/if}
    </div>
    <div class="card-body p-0">
      {#if loading}
        <div class="text-center py-5"><div class="spinner-border" role="status"></div></div>
      {:else if items.length === 0}
        <div class="text-center text-secondary py-5"><i class="bi bi-bell-slash fs-1 d-block mb-2"></i>No notifications yet</div>
      {:else}
        {#each items as item (item.id)}
          <div class={`notification-row ${!item.readAt ? "unread" : ""}`}>
            <div class="d-flex align-items-start gap-3 px-3 py-3">
              <i class={`${iconClass?.(item.type) || "bi bi-bell"} fs-5 mt-1`}></i>
              <div class="flex-grow-1 min-w-0">
                <div class="notification-title">{item.title}</div>
                {#if item.body}<div class="notification-body mt-1">{item.body}</div>{/if}
              </div>
            </div>
          </div>
        {/each}
      {/if}
    </div>
  </div>
</div>
```

> Note: add an `iconClass` helper in the page (same as the bell component) if you use it there.

### Step 4: Add the route

In `src/resources/src/router/index.ts`, import the page and add a protected route (same pattern as the dashboard route):

```ts
import { createRouter } from "sv-router";
import Notifications from "@/pages/notifications/index.svelte";
import DashboardLayout from "@/layouts/Layout/index.svelte";
// ...existing imports (routeProgress/auth hooks)

export const { p, navigate, isActive, route } = createRouter({
  // ...existing routes
  "/notifications": {
    "/": Notifications,
    layout: DashboardLayout,
    hooks: { beforeLoad: requireAuth, afterLoad: done, onError: done }
  }
});
```

### Real-time updates

The `NotificationBell.svelte` uses Pulse (Socket.IO) to listen for real-time notifications:

```ts
import { pulse } from "@/plugins/pulse";

const channel = pulse.channel(`user:${(user as any).id}`);
channel.listen("notification.created", (payload: any) => {
  items = [payload as NotificationItem, ...items]; // prepend to dropdown
  unread++; // increment badge
});
```

When `notify()` is called with `broadcast: true`, the `"notification.created"` event fires via Socket.IO. The Pulse channel listener picks it up and updates the bell badge and dropdown in real-time — no polling, no page refresh.

---

## Other Frontends

For React, Vue, Solid, Astro, or any other frontend framework, create equivalent components using the same API endpoints (`/api/notification/*`). The backend is framework-agnostic — all you need is:

- `GET /api/notification` — paginated list
- `GET /api/notification/unread-count` — badge count
- `PATCH /api/notification/{id}/read` — mark as read
- `PATCH /api/notification/read-all` — mark all as read
- `DELETE /api/notification/{id}` — delete

For real-time updates, connect to Socket.IO and listen for the `"notification.created"` event on the `user:{id}` room.
