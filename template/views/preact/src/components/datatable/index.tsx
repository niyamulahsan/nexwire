import type { ComponentChildren } from "preact";
import { useEffect, useMemo, useState } from "preact/hooks";
import { useLocation } from "preact-iso";
import Button from "@/components/Button";
import Checkbox from "@/components/Checkbox";
import Input from "@/components/Input";
import { debounce } from "lodash-es";
import { useGum } from "@/plugins/gum";
import DataTableSkeleton from "./DataTableSkeleton";
import Pagination from "./Pagination";
import SelectOpption from "./SelectOpption";

type Row = { id: string | number;[k: string]: any };
type Props = {
  data: any;
  search?: string;
  loop?: Row[] | false;
  option?: Array<string | number>;
  removable?: boolean;
  countable?: boolean;
  searchable?: boolean;
  optionable?: boolean;
  disabled?: boolean;
  filters?: Record<string, unknown>;
  loading?: boolean;
  skeletonRows?: number | string;
  skeletonCols?: number | string;
  emptyText?: string;
  emptyColspan?: number | string;
  empty?: ComponentChildren;
  thead?: ComponentChildren;
  customhead?: ComponentChildren;
  tbody?: (row: Row, index: number) => ComponentChildren;
  custombody?: ComponentChildren;
  renderRow?: (row: Row, index: number) => ComponentChildren;
  onRemove?: (ids: Array<string | number>) => void;
  fetcher?: (params: Record<string, unknown>) => Promise<any> | any;
  extra?: ComponentChildren;
  extraTools?: ComponentChildren;
};

export default function DataTable({
  data,
  search = "",
  loop = false,
  option = [],
  removable = true,
  countable = true,
  searchable = true,
  optionable = true,
  disabled = false,
  filters = {},
  loading = false,
  skeletonRows = 5,
  skeletonCols = 4,
  emptyText = "No records found.",
  emptyColspan,
  empty,
  thead,
  customhead,
  tbody,
  custombody,
  renderRow,
  onRemove,
  fetcher,
  extra,
  extraTools
}: Props) {
  const gum = useGum();
  const location = useLocation();
  const [checkedAll, setCheckedAll] = useState(false);
  const [checkedIds, setCheckedIds] = useState<Array<string | number>>([]);
  const [searchdata, setSearchdata] = useState(search || "");
  // Use loop if provided and not false, otherwise use data.data
  const rows: Row[] = loop ? loop : (data?.data ?? []);
  const selectedoption = option.find((x) => Number(x) === Number(data?.per_page));
  const renderRowFn = renderRow ?? tbody;

  useEffect(() => {
    setSearchdata(search || "");
  }, [search]);
  useEffect(() => {
    setCheckedAll(checkedIds.length > 0 && checkedIds.length === rows.length);
  }, [checkedIds, rows.length]);

  const computedEmptyColspan = useMemo(() => {
    if (emptyColspan != null) return Number(emptyColspan);
    const base = (removable ? 1 : 0) + (countable ? 1 : 0);
    return base + Number(skeletonCols || 1);
  }, [emptyColspan, removable, countable, skeletonCols]);

  if (loading || !data) {
    return <DataTableSkeleton row={skeletonRows} col={skeletonCols} />;
  }

  const navigate = (overrides: { page?: number; size?: string | number; search?: string } = {}) => {
    const routeQuery = (location.query || {}) as Record<string, unknown>;
    const query: Record<string, unknown> = {
      ...routeQuery,
      page: overrides.page ?? data?.current_page,
      size: overrides.size ?? selectedoption,
      search: overrides.search ?? searchdata,
      ...filters
    };

    if (fetcher) {
      return (gum as any).getWith({
        fetcher: () => fetcher(query),
        query,
        routePath: location.path,
        preserveState: true,
        preserveScroll: true
      });
    }

    return (gum as any).get(location.path, {
      query,
      routePath: location.path,
      preserveState: true,
      preserveScroll: true,
      skipFetch: true
    });
  };

  const searchMe = debounce(() => {
    const isSearching = !!searchdata && searchdata.trim() !== "";
    navigate({ page: isSearching ? 1 : data?.current_page, search: searchdata });
  }, 500);

  const toggleAll = () => {
    if (!checkedAll) {
      const next = [...checkedIds];
      rows.forEach((dt) => {
        if (!next.includes(dt.id)) next.push(dt.id);
      });
      setCheckedIds(next);
    } else {
      setCheckedIds([]);
    }
  };

  const toggleOne = (id: string | number) => {
    setCheckedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const remove = () => {
    onRemove?.(checkedIds);
    setCheckedAll(false);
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
                  <div className="me-1">
                    <Button type="button" className="btn btn-outline-danger" onClick={remove}>
                      <i className="bi bi-trash"></i>
                    </Button>
                  </div>
                )}
                <div className={searchable ? "d-flex align-items-center" : "d-none"}>
                  <Button className="btn btn-outline-secondary rounded-0 rounded-start" type="button" onClick={searchMe}>
                    <i className="bi bi-search"></i>
                  </Button>
                  <Input
                    value={searchdata}
                    type="text"
                    className="w-auto rounded-0 rounded-end"
                    topclass="mb-0"
                    placeholder="Search..."
                    onChange={(e: any) => setSearchdata((e.currentTarget as HTMLInputElement).value)}
                    onKeyUp={(e: any) => {
                      if (e.key === "Enter" || e.key === "Backspace" || e.key === "Delete") searchMe();
                    }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="card-body">
        {extra}
        <div className="table-responsive">
          <table className="table table-bordered table-striped border-custom table-sm align-middle m-0 datatable no-shrink-table">
            {customhead ? (
              customhead
            ) : (
              <thead>
                <tr>
                  <th className={`align-middle ${!removable || !data?.current_page ? "d-none" : ""}`}>
                    <Checkbox topclass="ms-2" checked={checkedAll} disabled={disabled} onChange={toggleAll} />
                  </th>
                  <th className={`text-center align-middle ${!countable ? "d-none" : ""}`}>#</th>
                  {thead}
                </tr>
              </thead>
            )}
            {custombody ? (
              custombody
            ) : (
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
                      {renderRowFn ? renderRowFn(dt, i) : null}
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
            )}
          </table>
        </div>
      </div>
      <div className={`card-footer pt-0 border-top-0 bg-transparent ${!data || data.total <= (data?.data?.length || 0) ? "d-none" : ""}`}>
        <Pagination data={data || { current_page: 1, last_page: 1 }} navigate={navigate} />
      </div>
    </div>
  );
}