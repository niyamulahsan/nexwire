# Stores (React)

React view uses **Zustand** stores in `src/resources/src/stores/**`.

## Pattern

- Store holds state + actions.
- Actions call API via `@/plugins/axios` (`axios` for app API).
- Pages/components select only what they need.

## Example

```ts
import { create } from "zustand";
import { axios } from "@/plugins/axios";

type User = { id: number; name: string; email: string };

type UsersState = {
  users: User[];
  loading: boolean;
  fetchUsers: () => Promise<void>;
};

export const useUsersStore = create<UsersState>((set) => ({
  users: [],
  loading: false,
  fetchUsers: async () => {
    set({ loading: true });
    try {
      const res = await axios.get("/api/users");
      set({ users: res.data?.data ?? [] });
    } finally {
      set({ loading: false });
    }
  },
}));
```

## Usage

```tsx
import { useEffect } from "react";
import { useUsersStore } from "@/stores/users";

export default function UsersPage() {
  const users = useUsersStore((s) => s.users);
  const fetchUsers = useUsersStore((s) => s.fetchUsers);

  useEffect(() => { fetchUsers(); }, [fetchUsers]);
  return <pre>{JSON.stringify(users, null, 2)}</pre>;
}
```

::: tip
Keep API logic in stores/actions, not in generic components. Components should receive props/callbacks.
:::