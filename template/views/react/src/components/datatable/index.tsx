import { type ReactNode, useEffect, useMemo, useState } from "react";
import Button from "@/components/Button";
import Checkbox from "@/components/Checkbox";
import Input from "@/components/Input";
import DataTableSkeleton from "./DataTableSkeleton";
import Pagination from "./Pagination";
import SelectOpption from "./SelectOpption";

type Row = { id: string | number; [k: string]: any };
type Props = {
  data: any;
  search?: string;
  option?: Array<string | number>;
  removable?: boolean;
  countable?: boolean;
  searchable?: boolean;
  optionable?: boolean;
  disabled?: boolean;
  loading?: boolean;
  skeletonRows?: number | string;
  skeletonCols?: number | string;
  emptyText?: string;
  emptyColspan?: number | string;
  empty?: ReactNode;
  thead?: ReactNode;
  renderRow: (row: Row, index: number) => ReactNode;
  onRemove?: (ids: Array<string | number>) => void;
  fetcher?: (params: Record<string, unknown>) => Promise<any> | any;
  onNavigate?: (query: Record<string, unknown>) => void;
  extra?: ReactNode;
  extraTools?: ReactNode;
};

export default function DataTable({
  data,
  search = "",
  option = [10, 25, 50],
  removable = true,
  countable = true,
  searchable = true,
  optionable = true,
  disabled = false,
  loading = false,
  skeletonRows = 5,
  skeletonCols = 4,
  emptyText = "No records found.",
  emptyColspan,
  empty,
  thead,
  renderRow,
  onRemove,
  fetcher,
  onNavigate,
  extra,
  extraTools
}: Props) {
  const [checkedAll, setCheckedAll] = useState(false);
  const [checkedIds, setCheckedIds] = useState<Array<string | number>>([]);
  const [searchdata, setSearchdata] = useState(search || "");
  const rows: Row[] = data?.data || [];
  const selectedoption = option.find((x) => Number(x) === Number(data?.per_page)) ?? option[0];

  useEffect(() => {
    setSearchdata(search || "");
  }, [search]);
  useEffect(() => {
    setCheckedAll(checkedIds.length > 0 && checkedIds.length === rows.length);
  }, [checkedIds, rows.length]);

  const computedEmptyColspan = useMemo(() => {
    if (emptyColspan != null) return Number(emptyColspan);
    return (removable ? 1 : 0) + (countable ? 1 : 0) + Number(skeletonCols || 1);
  }, [emptyColspan, removable, countable, skeletonCols]);

  if (loading || !data) {
    return <DataTableSkeleton row={skeletonRows} col={skeletonCols} />;
  }

  const navigate = (overrides: { page?: number; size?: string | number; search?: string } = {}) => {
    const query = {
      page: overrides.page ?? data?.current_page ?? 1,
      size: overrides.size ?? selectedoption,
      search: overrides.search ?? searchdata
    };
    if (fetcher) return fetcher(query);
    onNavigate?.(query);
  };

  const toggleAll = () => {
    if (!checkedAll) setCheckedIds(rows.map((r) => r.id));
    else setCheckedIds([]);
    setCheckedAll(!checkedAll);
  };

  const toggleOne = (id: string | number) => {
    setCheckedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  return (
    <div className="card border">
      <div className={`card-header pb-0 border-bottom-0 bg-transparent ${!(removable || searchable || optionable) ? "d-none" : ""}`}>
        <div className="row align-items-center gx-1">
          <div className="col-12 col-md-3">
            <SelectOpption isOptions={optionable} option={option} selectedoption={selectedoption} navigate={navigate} />
          </div>
          <div className="col-12 col-md-9">
            <div className="gap-2 d-flex align-items-center justify-content-center justify-content-md-end flex-column flex-md-row">
              {extraTools}
              <div className="d-flex align-items-center flex-wrap">
                {checkedIds.length > 0 && removable && (
                  <div className="me-1 d-inline-block">
                    <Button
                      type="button"
                      className="btn btn-outline-danger"
                      onClick={() => {
                        onRemove?.(checkedIds);
                        setCheckedIds([]);
                        setCheckedAll(false);
                      }}
                    >
                      <i className="bi bi-trash"></i>
                    </Button>
                  </div>
                )}
                {searchable && (
                  <div className="d-flex align-items-center">
                    <Button
                      className="btn btn-outline-secondary rounded-0 rounded-start"
                      type="button"
                      onClick={() => navigate({ page: 1, search: searchdata })}
                    >
                      <i className="bi bi-search"></i>
                    </Button>
                    <Input
                      value={searchdata}
                      type="text"
                      className="w-auto rounded-0 rounded-end"
                      topclass="mb-0"
                      placeholder="Search..."
                      onChange={(e) => setSearchdata(e.target.value)}
                      onKeyUp={(e: any) => {
                        if (e.key === "Enter" || e.key === "Backspace" || e.key === "Delete") navigate({ page: 1, search: e.target.value });
                      }}
                    />
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="card-body">
        {extra}
        <div className="table-responsive">
          <table className="table table-bordered table-striped border-custom table-sm align-middle m-0 datatable no-shrink-table">
            <thead>
              <tr>
                <th className={`align-middle ${!removable || !data?.current_page ? "d-none" : ""}`}>
                  <Checkbox topclass="ms-2" checked={checkedAll} disabled={disabled} onChange={toggleAll} />
                </th>
                <th className={`text-center align-middle ${!countable ? "d-none" : ""}`}>#</th>
                {thead}
              </tr>
            </thead>
            <tbody>
              {rows.length > 0 ? (
                rows.map((dt, i) => (
                  <tr key={`${dt.id}-${i}`}>
                    <td className={`align-middle ${!removable || !data?.current_page ? "d-none" : ""}`}>
                      <Checkbox
                        topclass="ms-2"
                        checked={checkedIds.includes(dt.id)}
                        disabled={disabled}
                        onChange={() => toggleOne(dt.id)}
                      />
                    </td>
                    <td className={`text-center align-middle ${!countable ? "d-none" : ""}`}>
                      {data?.current_page ? data.per_page * (data.current_page - 1) + (i + 1) : i + 1}
                    </td>
                    {renderRow(dt, i)}
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={computedEmptyColspan} className="text-center text-muted py-3">
                    {empty ?? emptyText}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
      <div className={`card-footer pt-0 border-top-0 bg-transparent ${data?.total <= rows.length ? "d-none" : ""}`}>
        <Pagination data={data || { current_page: 1, last_page: 1 }} navigate={navigate} />
      </div>
    </div>
  );
}
