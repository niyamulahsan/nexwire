<script lang="ts">
import { debounce } from "lodash-es";
import type { Snippet } from "svelte";
import Button from "@/components/Button.svelte";
import Checkbox from "@/components/Checkbox.svelte";
import Input from "@/components/Input.svelte";
import { useGum } from "@/plugins/gum";
import { route } from "@/router";
import DataTableSkeleton from "./DataTableSkeleton.svelte";
import Pagination from "./Pagination.svelte";
import SelectOpption from "./SelectOpption.svelte";

type Row = { id: string | number; [k: string]: any };

let {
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
  skeletonRows = 5,
  skeletonCols = 4,
  emptyText = "No records found.",
  emptyColspan = undefined,
  empty = undefined,
  thead = undefined,
  row = undefined,
  customhead = undefined,
  custombody = undefined,
  extra = undefined,
  extraTools = undefined,
  onRemove = undefined,
  fetcher = undefined
}: {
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
  empty?: Snippet;
  thead?: Snippet;
  row?: Snippet<[Row, number]>;
  customhead?: Snippet;
  custombody?: Snippet;
  extra?: Snippet;
  extraTools?: Snippet;
  onRemove?: (ids: Array<string | number>) => void;
  fetcher?: (params: Record<string, unknown>) => Promise<any> | any;
} = $props();

const gum = useGum() as any;
let checkedAll = $state(false);
let checkedIds = $state<Array<string | number>>([]);
let searchdata = $state("");
// synced from `search` prop below

const rows = $derived((loop ? loop : (data?.data ?? [])) as Row[]);
const selectedoption = $derived((option || []).find((x) => Number(x) === Number(data?.per_page)));

$effect(() => {
  searchdata = search || "";
});
$effect(() => {
  checkedAll = checkedIds.length > 0 && checkedIds.length === rows.length;
});

const computedEmptyColspan = $derived.by(() => {
  if (emptyColspan != null) return Number(emptyColspan);
  const base = (removable ? 1 : 0) + (countable ? 1 : 0);
  return base + Number(skeletonCols || 1);
});

function navigate(overrides: { page?: number; size?: string | number; search?: string } = {}) {
  const routeQuery = { ...(((route as any).search as any) || {}) } as Record<string, unknown>;
  const query: Record<string, unknown> = {
    ...routeQuery,
    page: overrides.page ?? data?.current_page,
    size: overrides.size ?? selectedoption,
    search: overrides.search ?? searchdata,
    ...(filters || {})
  };

  if (fetcher) {
    return gum.getWith({
      fetcher: () => fetcher(query),
      query,
      routePath: (route as any).pathname,
      preserveState: true,
      preserveScroll: true
    });
  }

  return gum.get((route as any).pathname, {
    query,
    routePath: (route as any).pathname,
    preserveState: true,
    preserveScroll: true,
    skipFetch: true
  });
}

const searchMe = debounce(() => {
  const isSearching = !!searchdata && searchdata.trim() !== "";
  navigate({ page: isSearching ? 1 : data?.current_page, search: searchdata });
}, 500);

function toggleAll() {
  if (!checkedAll) {
    const next = [...checkedIds];
    rows.forEach((dt) => {
      if (!next.includes(dt.id)) next.push(dt.id);
    });
    checkedIds = next;
  } else {
    checkedIds = [];
  }
}
function toggleOne(id: string | number) {
  checkedIds = checkedIds.includes(id) ? checkedIds.filter((x) => x !== id) : [...checkedIds, id];
}
function remove() {
  onRemove?.(checkedIds);
  checkedAll = false;
}
</script>

{#if !data}
  <DataTableSkeleton row={skeletonRows} col={skeletonCols} />
{:else}
  <div class="card border">
    <div class={`card-header pb-0 border-bottom-0 bg-transparent ${!(removable || searchable || optionable) ? "d-none" : ""}`}>
      <div class="row align-items-center gx-1">
        <div class="col-12 col-md-3">
          <SelectOpption isOptions={optionable} {option} {selectedoption} {navigate} />
        </div>
        <div class="col-12 col-md-9">
          <div class="gap-2 d-flex align-items-center justify-content-center justify-content-md-end flex-column flex-md-row">
            {@render extraTools?.()}
            <div class="d-flex align-items-center flex-wrap">
              {#if checkedIds.length > 0 && removable}
                <div class="me-1">
                  <Button type="button" class="btn btn-outline-danger" onclick={remove}><i class="bi bi-trash"></i></Button>
                </div>
              {/if}
              <div class={searchable ? "d-flex align-items-center" : "d-none"}>
                <Button class="btn btn-outline-secondary rounded-0 rounded-start" type="button" onclick={searchMe}
                  ><i class="bi bi-search"></i></Button
                >
                <Input
                  value={searchdata}
                  type="text"
                  class="w-auto rounded-0 rounded-end"
                  topclass="mb-0"
                  placeholder="Search..."
                  onValueChange={(v: string) => (searchdata = v)}
                  onkeyup={(e: any) => {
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
      {@render extra?.()}
      <div class="table-responsive">
        <table class="table table-bordered table-striped border-custom table-sm align-middle m-0 datatable no-shrink-table">
          {#if customhead}
            {@render customhead()}
          {:else}
            <thead>
              <tr>
                <th class={`align-middle ${!removable || !data?.current_page ? "d-none" : ""}`}>
                  <Checkbox topclass="ms-2" checked={checkedAll} {disabled} onchange={toggleAll} />
                </th>
                <th class={`text-center align-middle ${countable ? "" : "d-none"}`}>#</th>
                {@render thead?.()}
              </tr>
            </thead>
          {/if}
          {#if custombody}
            {@render custombody()}
          {:else}
            <tbody>
              {#if rows.length > 0}
                {#each rows as dt, i (dt.id ?? i)}
                  <tr>
                    <td class={`align-middle ${!removable || !data?.current_page ? "d-none" : ""}`}>
                      <Checkbox topclass="ms-2" checked={checkedIds.includes(dt.id)} {disabled} onchange={() => toggleOne(dt.id)} />
                    </td>
                    <td class={`text-center align-middle ${countable ? "" : "d-none"}`}>
                      {data?.current_page ? data.per_page * (data.current_page - 1) + (i + 1) : i + 1}
                    </td>
                    {@render row?.(dt, i)}
                  </tr>
                {/each}
              {:else}
                <tr>
                  <td colspan={computedEmptyColspan} class="text-center text-muted py-3">
                    {#if empty}
                      {@render empty()}
                    {:else}
                      {emptyText}
                    {/if}
                  </td>
                </tr>
              {/if}
            </tbody>
          {/if}
        </table>
      </div>
    </div>
    <div class={`card-footer pt-0 border-top-0 bg-transparent ${!data || data.total <= (data?.data?.length || 0) ? "d-none" : ""}`}>
      <Pagination data={data || { current_page: 1, last_page: 1 }} {navigate} />
    </div>
  </div>
{/if}
