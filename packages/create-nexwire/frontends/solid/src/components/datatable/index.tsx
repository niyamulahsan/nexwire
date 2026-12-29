import { useLocation } from "@solidjs/router";
import type { JSX } from "@solidjs/web";
import { debounce } from "lodash-es";
import { createEffect, createMemo, createSignal, For, Show } from "solid-js";
import Button from "@/components/Button";
import Checkbox from "@/components/Checkbox";
import Input from "@/components/Input";
import { useGum } from "@/plugins/gum";
import DataTableSkeleton from "./DataTableSkeleton";
import Pagination from "./Pagination";
import SelectOpption from "./SelectOpption";

type Row = { id: string | number; [k: string]: any };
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
  skeletonRows?: number | string;
  skeletonCols?: number | string;
  emptyText?: string;
  emptyColspan?: number | string;
  empty?: JSX.Element;
  thead?: JSX.Element;
  customhead?: JSX.Element;
  tbody?: (row: Row, index: number) => JSX.Element;
  custombody?: JSX.Element;
  renderRow?: (row: Row, index: number) => JSX.Element;
  onRemove?: (ids: Array<string | number>) => void;
  fetcher?: (params: Record<string, unknown>) => Promise<any> | any;
  extra?: JSX.Element;
  extraTools?: JSX.Element;
};

export default function DataTable(props: Props) {
  const gum = useGum();
  const location = useLocation();
  const [checkedAll, setCheckedAll] = createSignal(false);
  const [checkedIds, setCheckedIds] = createSignal<Array<string | number>>([]);
  const [searchdata, setSearchdata] = createSignal("");

  const rows = () => (props.loop ? props.loop : (props.data?.data ?? [])) as Row[];
  const selectedoption = () => (props.option || []).find((x) => Number(x) === Number(props.data?.per_page));
  const renderRowFn = () => props.renderRow ?? props.tbody;

  createEffect(
    () => props.search || "",
    (v) => {
      setSearchdata(v);
    }
  );
  createEffect(
    () => ({ len: rows().length, checked: checkedIds().length }),
    ({ len, checked }) => {
      setCheckedAll(checked > 0 && checked === len);
    }
  );

  const computedEmptyColspan = createMemo(() => {
    if (props.emptyColspan != null) return Number(props.emptyColspan);
    const base = ((props.removable ?? true) ? 1 : 0) + ((props.countable ?? true) ? 1 : 0);
    return base + Number(props.skeletonCols || 1);
  });

  const navigate = (overrides: { page?: number; size?: string | number; search?: string } = {}) => {
    const routeQuery = { ...(location.query || {}) } as Record<string, unknown>;
    const query: Record<string, unknown> = {
      ...routeQuery,
      page: overrides.page ?? props.data?.current_page,
      size: overrides.size ?? selectedoption(),
      search: overrides.search ?? searchdata(),
      ...(props.filters || {})
    };

    if (props.fetcher) {
      return (gum as any).getWith({
        fetcher: () => props.fetcher!(query),
        query,
        routePath: location.pathname,
        preserveState: true,
        preserveScroll: true
      });
    }

    return (gum as any).get(location.pathname, {
      query,
      routePath: location.pathname,
      preserveState: true,
      preserveScroll: true,
      skipFetch: true
    });
  };

  const searchMe = debounce(() => {
    const isSearching = !!searchdata() && searchdata().trim() !== "";
    navigate({ page: isSearching ? 1 : props.data?.current_page, search: searchdata() });
  }, 500);

  const toggleAll = () => {
    if (!checkedAll()) {
      const next = [...checkedIds()];
      rows().forEach((dt) => {
        if (!next.includes(dt.id)) next.push(dt.id);
      });
      setCheckedIds(next);
    } else {
      setCheckedIds([]);
    }
  };
  const toggleOne = (id: string | number) => setCheckedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  const remove = () => {
    props.onRemove?.(checkedIds());
    setCheckedAll(false);
  };

  return (
    <Show when={!!props.data} fallback={<DataTableSkeleton row={props.skeletonRows ?? 5} col={props.skeletonCols ?? 4} />}>
      <div class="card border">
        <div
          class={`card-header pb-0 border-bottom-0 bg-transparent ${!((props.removable ?? true) || (props.searchable ?? true) || (props.optionable ?? true)) ? "d-none" : ""}`}
        >
          <div class="row align-items-center gx-1">
            <div class="col-12 col-md-3">
              <SelectOpption
                isOptions={props.optionable ?? true}
                option={props.option || []}
                selectedoption={selectedoption()}
                navigate={navigate}
              />
            </div>
            <div class="col-12 col-md-9">
              <div class="gap-2 d-flex align-items-center justify-content-center justify-content-md-end flex-column flex-md-row">
                {props.extraTools}
                <div class="d-flex align-items-center flex-wrap">
                  <Show when={checkedIds().length > 0 && (props.removable ?? true)}>
                    <div class="me-1">
                      <Button type="button" class="btn btn-outline-danger" onClick={remove}>
                        <i class="bi bi-trash"></i>
                      </Button>
                    </div>
                  </Show>
                  <div class={(props.searchable ?? true) ? "d-flex align-items-center" : "d-none"}>
                    <Button class="btn btn-outline-secondary rounded-0 rounded-start" type="button" onClick={searchMe}>
                      <i class="bi bi-search"></i>
                    </Button>
                    <Input
                      value={searchdata()}
                      type="text"
                      class="w-auto rounded-0 rounded-end"
                      topclass="mb-0"
                      placeholder="Search..."
                      onChange={(e: any) => setSearchdata(e.target.value)}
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
        <div class="card-body">
          {props.extra}
          <div class="table-responsive">
            <table class="table table-bordered table-striped border-custom table-sm align-middle m-0 datatable no-shrink-table">
              {props.customhead ? (
                props.customhead
              ) : (
                <thead>
                  <tr>
                    <th class={`align-middle ${!(props.removable ?? true) || !props.data?.current_page ? "d-none" : ""}`}>
                      <Checkbox topclass="ms-2" checked={checkedAll()} disabled={props.disabled} onChange={toggleAll} />
                    </th>
                    <th class={`text-center align-middle ${(props.countable ?? true) ? "" : "d-none"}`}>#</th>
                    {props.thead}
                  </tr>
                </thead>
              )}
              {props.custombody ? (
                props.custombody
              ) : (
                <tbody>
                  <Show
                    when={rows().length > 0}
                    fallback={
                      <tr>
                        <td colspan={computedEmptyColspan()} class="text-center text-muted py-3">
                          {props.empty ?? props.emptyText ?? "No records found."}
                        </td>
                      </tr>
                    }
                  >
                    <For each={rows()}>
                      {(dt, i) => (
                        <tr>
                          <td class={`align-middle ${!(props.removable ?? true) || !props.data?.current_page ? "d-none" : ""}`}>
                            <Checkbox
                              topclass="ms-2"
                              checked={checkedIds().includes(dt.id)}
                              disabled={props.disabled}
                              onChange={() => toggleOne(dt.id)}
                            />
                          </td>
                          <td class={`text-center align-middle ${(props.countable ?? true) ? "" : "d-none"}`}>
                            {props.data?.current_page ? props.data.per_page * (props.data.current_page - 1) + (i() + 1) : i() + 1}
                          </td>
                          {renderRowFn() ? renderRowFn()!(dt, i()) : null}
                        </tr>
                      )}
                    </For>
                  </Show>
                </tbody>
              )}
            </table>
          </div>
        </div>
        <div
          class={`card-footer pt-0 border-top-0 bg-transparent ${!props.data || props.data.total <= (props.data?.data?.length || 0) ? "d-none" : ""}`}
        >
          <Pagination data={props.data || { current_page: 1, last_page: 1 }} navigate={navigate} />
        </div>
      </div>
    </Show>
  );
}
