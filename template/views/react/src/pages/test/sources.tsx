import { useEffect, useState } from "react";
import { axios } from "@/plugins/axios";
import Pagebar from "@/components/Pagebar";
import DataTable from "@/components/datatable";
import DataTableSkeleton from "@/components/datatable/DataTableSkeleton";
import Button from "@/components/Button";

type SourceRow = { id: string; name: string; slug: string; status: string; tenantId: number };

export default function SourcesTest() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [data, setData] = useState<any>(null);
  const [params, setParams] = useState({ page: 1, size: 10, search: "" });

  const load = async (p = params) => {
    try {
      setLoading(true);
      setError("");
      const res = await axios.get("/api/source", { params: { page: p.page, per_page: p.size, search: p.search } });
      const payload = res.data?.data ?? res.data;
      // normalize: support Laravel-style paginator or {data, meta}
      const normalized = Array.isArray(payload?.data)
        ? { ...payload, per_page: payload.per_page ?? payload.meta?.per_page ?? p.size, current_page: payload.current_page ?? payload.meta?.page ?? p.page, last_page: payload.last_page ?? payload.meta?.total_pages ?? 1, total: payload.total ?? payload.meta?.total ?? payload.data.length }
        : Array.isArray(payload)
          ? { data: payload, per_page: p.size, current_page: p.page, last_page: 1, total: payload.length }
          : payload;
      setData(normalized);
      setParams(p);
    } catch (e: any) {
      setError(e?.response?.data?.message || e?.message || "Failed to load sources");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { document.title = "Sources Test | nexwire"; load(params); }, []);

  return (
    <div className="container-fluid p-0">
      <Pagebar title="Sources (API test)" />
      <div className="alert alert-info py-2 small">
        Tests React <b>DataTable + axios</b> against wallet <code>GET /api/source</code> (admin auth required). Login first via <code>/login</code> or Plugins Test page.
      </div>
      <div className="d-flex gap-2 mb-2">
        <Button className="btn btn-outline-primary btn-sm" label="Reload" onClick={() => load(params)} />
      </div>
      {error ? <div className="alert alert-danger py-2">{error}</div> : null}
      {loading && !data ? (
        <DataTableSkeleton col={5} row={5} />
      ) : data ? (
        <DataTable
          data={data}
          option={[10, 25, 50]}
          search={params.search}
          onNavigate={(q) => load({ page: Number(q.page || 1), size: Number(q.size || 10), search: String(q.search || "") })}
          onRemove={(ids) => alert("selected ids: " + ids.join(", "))}
          thead={<><th>Name</th><th>Slug</th><th>Status</th><th>Tenant</th></>}
          renderRow={(row: any) => {
            const r = row as SourceRow; return (
              <>
                <td>{r.name}</td>
                <td>{r.slug}</td>
                <td><span className={`badge ${r.status === "active" ? "text-bg-success" : "text-bg-secondary"}`}>{r.status}</span></td>
                <td>{r.tenantId}</td>
              </>
            );
          }}
        />
      ) : null}
    </div>
  );
}
