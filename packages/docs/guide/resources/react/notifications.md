# Notifications UI (React)

Frontend integration for the [Notifications](/guide/notification) backend module.

::: tip
The CLI only generates backend code. The React components below are copy-paste references. Adapt them to your layout, styling, or component library.
:::

## Step 1: Create the NotificationBell component

Create `src/resources/src/components/NotificationBell.tsx`:

```tsx
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { axios } from "@/plugins/axios";
import { pulse } from "@/plugins/pulse";
import { useAuthStore } from "@/stores/auth";
import "@/assets/scss/_notification-bell.scss";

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
  const user = useAuthStore((s) => s.user);
  const [unread, setUnread] = useState(0);
  const [items, setItems] = useState<NotificationItem[]>([]);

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

  useEffect(() => { void fetchRecent(); }, []);

  useEffect(() => {
    const userId = (user as any)?.id;
    if (!userId) return;
    const channel = pulse.channel(`user:${userId}`);
    channel.listen("notification.created", (payload: any) => {
      setItems((prev) => [payload as NotificationItem, ...prev]);
      setUnread((v) => v + 1);
    });
    return () => { channel.stopListening("notification.created"); };
  }, [(user as any)?.id]);

  return (
    <div className="btn-group order-3">
      <button type="button" className="nav-btn position-relative" data-bs-toggle="dropdown" data-bs-display="static" aria-expanded="false" aria-label="notifications">
        <i className="bi bi-bell"></i>
        {unread > 0 && <span className="badge bg-danger notification-badge position-absolute" style={{ top: "7.5%", right: "7.5%" }}>{unread > 99 ? "99+" : unread}</span>}
      </button>
      <div className="dropdown-menu notification-dropdown p-0">
        <div className="dropdown-header d-flex align-items-center justify-content-between px-3 py-2">
          <span className="fw-semibold">Notifications</span>
          {unread > 0 && <button className="btn btn-sm btn-link p-0 text-decoration-none" onClick={markAllRead}>Mark all read</button>}
        </div>
        <div className="notification-list">
          {items.length === 0 ? (
            <div className="text-center text-secondary py-4 px-3">No notifications</div>
          ) : items.map((item) => (
            <div key={item.id} className={`notification-item ${!item.readAt ? "unread" : ""}`} onClick={() => handleClick(item)}>
              <div className="d-flex align-items-start gap-2">
                <i className={`${iconClass(item.type)} mt-1`}></i>
                <div className="flex-grow-1 min-w-0">
                  <div className="notification-title">{item.title}</div>
                  {item.body ? <div className="notification-body">{item.body}</div> : null}
                  <div className="notification-time">{timeAgo(item.createdAt)}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
        <Link to="/notifications" className="dropdown-footer d-block text-center py-2 text-decoration-none">View all notifications</Link>
      </div>
    </div>
  );
}
```

### Styles

Create `src/resources/src/assets/scss/_notification-bell.scss`:

```scss
.notification-badge {
  font-size: 0.5rem;
  padding: 0.15rem 0.35rem;
  position: absolute;
  top: 4px;
  right: 2px;
  min-width: 16px;
  border-radius: 8px;
}

.notification-dropdown {
  width: 360px;
  max-height: 480px;
  right: -220% !important;
}

.notification-list {
  max-height: 360px;
  overflow-y: auto;
}

.notification-item {
  padding: 0.75rem 1rem;
  cursor: pointer;
  border-bottom: 1px solid var(--app-border);
  transition: background 0.15s;
}

.notification-item:hover {
  background: var(--app-surface);
}

.notification-item.unread {
  background: rgba(var(--bs-primary-rgb), 0.04);
}

.notification-title {
  font-size: 0.85rem;
  font-weight: 500;
  line-height: 1.3;
}

.notification-body {
  font-size: 0.8rem;
  color: var(--bs-secondary-color);
  margin-top: 0.15rem;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.notification-time {
  font-size: 0.7rem;
  color: var(--bs-secondary-color);
  margin-top: 0.2rem;
}

.dropdown-footer {
  font-size: 0.85rem;
  border-top: 1px solid var(--app-border);
}
```

## Step 2: Add NotificationBell to the header

In `src/resources/src/layouts/Layout/Header.tsx`:

```tsx
import NotificationBell from "@/components/NotificationBell";

// ...
<div className="d-flex align-items-center gap-1">
  <div id="refresh"></div>
  <NotificationBell />
  {/* user dropdown */}
</div>
```

## Step 3: Create the notifications page

Create `src/resources/src/pages/notifications/index.tsx`:

```tsx
import { useEffect, useMemo, useState } from "react";
import { axios } from "@/plugins/axios";
import { pulse } from "@/plugins/pulse";
import { useAuthStore } from "@/stores/auth";
import Pagebar from "@/components/Pagebar";

type NotificationItem = {
  id: string; type: string; title: string; body: string | null;
  link: string | null; readAt: string | null; createdAt: string;
};

export default function NotificationsPage() {
  const user = useAuthStore((s) => s.user);
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [perPage] = useState(20);
  const [total, setTotal] = useState(0);
  const [unread, setUnread] = useState(0);
  const maxPage = useMemo(() => Math.max(1, Math.ceil(total / perPage)), [total, perPage]);

  function iconClass(type: string) {
    const map: Record<string, string> = { info: "bi bi-info-circle text-primary", success: "bi bi-check-circle text-success", warning: "bi bi-exclamation-triangle text-warning", error: "bi bi-x-circle text-danger" };
    return map[type] || "bi bi-bell text-secondary";
  }
  function formatDate(dateStr: string) { const d = new Date(dateStr); return `${d.toLocaleDateString()} ${d.toLocaleTimeString()}`; }

  async function fetchList(p = page) {
    setLoading(true);
    try {
      const res = await axios.get(`/api/notification?page=${p}&perPage=${perPage}`);
      setItems(res.data.data || []); setTotal(res.data.total || 0); setUnread(res.data.unread || 0);
    } catch {}
    setLoading(false);
  }

  async function markRead(item: NotificationItem) {
    try { await axios.patch(`/api/notification/${item.id}/read`); setItems((prev) => prev.map((n) => n.id === item.id ? { ...n, readAt: new Date().toISOString() } : n)); setUnread((v) => Math.max(0, v - 1)); } catch {}
  }
  async function markAllRead() {
    try { await axios.patch("/api/notification/read-all"); setItems((prev) => prev.map((n) => ({ ...n, readAt: n.readAt || new Date().toISOString() }))); setUnread(0); } catch {}
  }
  async function remove(item: NotificationItem) {
    try { await axios.delete(`/api/notification/${item.id}`); setItems((prev) => prev.filter((n) => n.id !== item.id)); if (!item.readAt) setUnread((v) => Math.max(0, v - 1)); } catch {}
  }
  function goPage(p: number) { const next = Math.max(1, Math.min(p, maxPage)); setPage(next); void fetchList(next); }

  useEffect(() => { void fetchList(1); }, []);
  useEffect(() => {
    const userId = (user as any)?.id;
    if (!userId) return;
    const channel = pulse.channel(`user:${userId}`);
    channel.listen("notification.created", (payload: any) => { setItems((prev) => [payload, ...prev]); setUnread((v) => v + 1); });
    return () => { channel.stopListening("notification.created"); };
  }, [(user as any)?.id]);

  return (
    <>
      <Pagebar title="Notifications" />
      <div className="notifications-page p-0">
        <div className="card">
          <div className="card-header d-flex align-items-center justify-content-between">
            <div className="d-flex align-items-center gap-2">
              <i className="bi bi-bell"></i>
              <span className="fw-semibold">All Notifications</span>
              {unread > 0 && <span className="badge bg-danger">{unread} unread</span>}
            </div>
            {unread > 0 && <button className="btn btn-sm btn-outline-primary" onClick={markAllRead}><i className="bi bi-check-all"></i> Mark all read</button>}
          </div>
          <div className="card-body p-0">
            {loading ? <div className="text-center py-5"><div className="spinner-border" role="status"></div></div>
              : items.length === 0 ? <div className="text-center text-secondary py-5"><i className="bi bi-bell-slash fs-1 d-block mb-2"></i>No notifications yet</div>
              : items.map((item) => (
                <div key={item.id} className={`notification-row ${!item.readAt ? "unread" : ""}`}>
                  <div className="d-flex align-items-start gap-3 px-3 py-3">
                    <i className={`${iconClass(item.type)} fs-5 mt-1`}></i>
                    <div className="flex-grow-1 min-w-0">
                      <div className="notification-title">{item.title}</div>
                      {item.body ? <div className="notification-body mt-1">{item.body}</div> : null}
                      <div className="notification-meta mt-1"><span className="notification-time">{formatDate(item.createdAt)}</span></div>
                    </div>
                    <div className="d-flex gap-1 flex-shrink-0">
                      {!item.readAt && <button className="btn btn-sm btn-outline-secondary" title="Mark as read" onClick={() => markRead(item)}><i className="bi bi-check"></i></button>}
                      <button className="btn btn-sm btn-outline-danger" title="Delete" onClick={() => remove(item)}><i className="bi bi-trash"></i></button>
                    </div>
                  </div>
                </div>
              ))}
          </div>
          {total > perPage && (
            <div className="card-footer d-flex justify-content-center">
              <nav><ul className="pagination pagination-sm mb-0">
                <li className={`page-item ${page <= 1 ? "disabled" : ""}`}><button className="page-link" onClick={() => goPage(page - 1)}>Previous</button></li>
                <li className={`page-item ${page >= maxPage ? "disabled" : ""}`}><button className="page-link" onClick={() => goPage(page + 1)}>Next</button></li>
              </ul></nav>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
```

### Page styles

```scss
.notifications-page { padding: 0.5rem; }
.notification-row { border-bottom: 1px solid var(--app-border); transition: background 0.15s; }
.notification-row:hover { background: var(--app-surface); }
.notification-row.unread { background: rgba(var(--bs-primary-rgb), 0.04); }
.notification-title { font-weight: 500; }
.notification-body { font-size: 0.9rem; color: var(--bs-secondary-color); }
.notification-time { font-size: 0.8rem; color: var(--bs-secondary-color); }
@media (max-width: 768px) { .notifications-page { padding: 0; } }
```

## Step 4: Add the route

```tsx
{
  path: "/notifications",
  element: <NotificationsPage />,
  // protect with your auth guard/layout as needed
}
```

## Real-time updates

```ts
const channel = pulse.channel(`user:${user.id}`);
channel.listen("notification.created", (payload) => {
  setItems((prev) => [payload, ...prev]);
  setUnread((v) => v + 1);
});
return () => { channel.stopListening("notification.created"); };
```

When `notify()` is called with `broadcast: true`, the `"notification.created"` event fires via Socket.IO and the listener updates the UI in real time.
