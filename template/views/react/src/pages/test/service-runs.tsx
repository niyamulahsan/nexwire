import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { useGum, useGumRemember } from "@/plugins/gum";
import Pagebar from "@/components/Pagebar";
import DataTable from "@/components/datatable";
import DataTableSkeleton from "@/components/datatable/DataTableSkeleton";
import Button from "@/components/Button";

type RunRow = { id: string; status?: string; serviceId?: string; sourceId?: string; userId?: string | number; amountPaisa?: number; createdAt?: string;[k: string]: any };

export default function ServiceRunsTest() {
  const gum = useGum();
  const location = useLocation();
  const qs = new URLSearchParams(location.search);
  const [params, setParams] = useGumRemember<{ page: number; size: number; search: string }>("service-runs-params", {
    page: Number(qs.get("page") || 1),
    size: Number(qs.get("size") || 10),
    search: String(qs.get("search") || ""),
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [data, setData] = useState<any>(null);

  const load = async (p = params, opts?: { preserveScroll?: boolean }) => {
    setError("");
    setLoading(true);
    await gum.get("/api/service/runs", {
      query: { page: p.page, per_page: p.size, search: p.search },
      routePath: "/test/service-runs",
      replace: true,
      preserveState: true,
      preserveScroll: opts?.preserveScroll ?? false,
      onSuccess: (res: any) => {
        const payload = (res.data as any)?.data ?? (res.data as any);
        const normalized = Array.isArray(payload?.data)
          ? { ...payload, per_page: payload.per_page ?? payload.meta?.per_page ?? p.size, current_page: payload.current_page ?? payload.meta?.page ?? p.page, last_page: payload.last_page ?? payload.meta?.total_pages ?? 1, total: payload.total ?? payload.meta?.total ?? payload.data.length }
          : Array.isArray(payload)
            ? { data: payload, per_page: p.size, current_page: p.page, last_page: 1, total: payload.length }
            : payload;
        setData(normalized);
        setParams(p);
      },
      onError: (errors: any, err?: any) => {
        const msg = err?.response?.data?.message || (errors?.message as string) || (typeof errors === "string" ? errors : "") || "Failed to load service runs";
        setError(msg);
      },
      onFinish: () => setLoading(false),
    });
  };

  useEffect(() => { document.title = "Service Runs Test | nexwire"; load(params, { preserveScroll: true }); }, []);

  return (
    <div className="container-fluid p-0">
      <Pagebar title="Service Runs (API test)" />
      <div className="alert alert-info py-2 small">
        Tests React <b>DataTable + gum + axios</b> against wallet <code>GET /api/service/runs</code> (admin auth).
        Uses <code>useGumRemember</code> for params and <code>gum.get(..., preserveState/preserveScroll)</code>.
        {gum.processing ? <span className="ms-2 badge text-bg-warning">gum processing...</span> : null}
      </div>
      <div className="d-flex gap-2 mb-2">
        <Button className="btn btn-outline-primary btn-sm" label="Reload" onClick={() => load(params, { preserveScroll: true })} />
        <Button className="btn btn-outline-secondary btn-sm" label="Reset" onClick={() => load({ page: 1, size: 10, search: "" }, { preserveScroll: false })} />
      </div>
      {error ? <div className="alert alert-danger py-2">{error}</div> : null}
      {loading && !data ? (
        <DataTableSkeleton col={6} row={8} />
      ) : data ? (
        <DataTable
          data={data}
          option={[10, 25, 50, 100]}
          search={params.search}
          onNavigate={(q) => load({ page: Number(q.page || 1), size: Number(q.size || 10), search: String(q.search || "") }, { preserveScroll: true })}
          onRemove={(ids) => alert("selected ids: " + ids.join(", "))}
          thead={<><th>ID</th><th>Status</th><th>Service</th><th>Source</th><th>Amount</th><th>Created</th></>}
          renderRow={(row: any) => {
            const r = row as RunRow; return (
              <>
                <td className="text-truncate" style={{ maxWidth: 180 }} title={r.id}>{r.id}</td>
                <td><span className={`badge ${r.status === "completed" ? "text-bg-success" : r.status === "failed" ? "text-bg-danger" : r.status === "running" ? "text-bg-warning" : "text-bg-secondary"}`}>{r.status || "-"}</span></td>
                <td className="text-truncate" style={{ maxWidth: 160 }} title={String(r.serviceId || "")}>{r.serviceId || "-"}</td>
                <td className="text-truncate" style={{ maxWidth: 160 }} title={String(r.sourceId || "")}>{r.sourceId || "-"}</td>
                <td>{r.amountPaisa ?? "-"}</td>
                <td>{r.createdAt ? new Date(r.createdAt).toLocaleString() : "-"}</td>
              </>
            );
          }}
        />
      ) : null}
    </div>
  );
}
