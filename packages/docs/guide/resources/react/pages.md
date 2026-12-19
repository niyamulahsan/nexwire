# Pages (React)

Pages live under `src/resources/src/pages/**` (usually `index.tsx` per feature).

## Guidelines

- Keep pages focused on route/query/UI composition.
- Put API calls and business state in Zustand stores (`src/stores/**`) or page actions.
- Reuse `@/components/**` (DataTable, Button, Input, Modal, Toast, etc.).
- Keep reusable components dumb (props/callbacks), not store/axios-coupled.

## Example (list page shape)

```tsx
import { useEffect, useState } from "react";
import { axios } from "@/plugins/axios";
import Pagebar from "@/components/Pagebar";
import DataTable from "@/components/datatable";

export default function UsersPage() {
  const [data, setData] = useState<any>(null);
  const [params, setParams] = useState({ page: 1, size: 10, search: "" });

  const load = async (p = params) => {
    const res = await axios.get("/api/users", { params: { page: p.page, per_page: p.size, search: p.search } });
    setData(res.data?.data ?? res.data);
    setParams(p);
  };

  useEffect(() => { load(params); }, []);

  return (
    <div className="container-fluid p-0">
      <Pagebar title="Users" />
      {data && (
        <DataTable
          data={data}
          option={[10, 25, 50]}
          search={params.search}
          onNavigate={(q) => load({ page: Number(q.page || 1), size: Number(q.size || 10), search: String(q.search || "") })}
          thead={<><th>Name</th><th>Email</th></>}
          renderRow={(row: any) => (<><td>{row.name}</td><td>{row.email}</td></>)}
        />
      )}
    </div>
  );
}
```

## Gum + DataTable

For URL/query sync and scroll/state preservation, prefer `gum.get()` + `useGumRemember()` (see [Gum](/guide/resources/react/gum)).