<script lang="ts">
import Input from "@/components/Input.svelte";
import { formatCompactNumber } from "@/helpers/nformatter";

type Page = { from?: number; to?: number; total?: number; current_page: number; last_page: number; per_page?: number; path?: string };
let {
  data,
  navigate,
  variant = "dark"
}: { data: Page; navigate: (overrides?: { page?: number; size?: string | number; search?: string }) => void; variant?: string } = $props();

const pageData = $derived(data || ({ current_page: 1, last_page: 1, per_page: 0, total: 0 } as Page));
let pageInput = $state<string | number>(1);

const from = $derived.by(() => {
  const p = pageData;
  return p.per_page ? ((p.current_page || 1) - 1) * p.per_page + 1 : 0;
});
const to = $derived.by(() => {
  const p = pageData;
  return p.per_page ? Math.min((p.current_page || 1) * p.per_page, p.total || 0) : 0;
});
const total = $derived(pageData.total || 0);
const noPreviousPage = $derived((pageData.current_page || 1) - 1 <= 0);
const noNextPage = $derived((pageData.current_page || 1) + 1 > (pageData.last_page || 1));

$effect(() => {
  pageInput = pageData.current_page || 1;
});

function loadPage(pageNo: string | number) {
  let p = parseInt(String(pageNo), 10);
  if (Number.isNaN(p)) p = pageData.current_page || 1;
  const last = Number(pageData.last_page) || 1;
  if (p < 1) p = 1;
  if (p > last) p = last;
  navigate({ page: p });
}
</script>

<div class="row">
  <div class="col-12 col-md-6 mb-3 mb-md-0">
    <div class="py-2 text-center text-md-start">Showing {from} to {to} of {formatCompactNumber(total)} entries</div>
  </div>
  <div class="col-12 col-md-6">
    <nav class={`datatable-pagination pagination-${variant || "dark"}`} aria-label="Page navigation">
      <ul class="pagination justify-content-center justify-content-md-end">
        <li class={`page-item ${noPreviousPage ? "disabled" : ""}`}>
          <button
            type="button"
            class="page-link"
            aria-disabled={noPreviousPage ? "true" : "false"}
            tabindex={noPreviousPage ? -1 : 0}
            onclick={() => !noPreviousPage && loadPage(1)}
          >
            <i class="bi bi-chevron-double-left"></i>
          </button>
        </li>
        <li class={`page-item ${noPreviousPage ? "disabled" : ""}`}>
          <button
            type="button"
            class="page-link"
            aria-disabled={noPreviousPage ? "true" : "false"}
            tabindex={noPreviousPage ? -1 : 0}
            onclick={() => !noPreviousPage && loadPage((pageData.current_page || 1) - 1)}
          >
            <i class="bi bi-chevron-left"></i>
          </button>
        </li>
        <li class="page-item">
          <div class="input-group input-group-sm">
            <Input
              value={pageInput}
              type="text"
              category="number"
              topclass="m-0"
              class="text-center"
              style="width:100px"
              onValueChange={(v: string) => (pageInput = v)}
              onkeyup={(e: any) => {
                if (e.key === "Enter") loadPage(e.target.value);
              }}
            />
          </div>
        </li>
        <li class="page-item"><span class="page-link text-nowrap"> of {formatCompactNumber(pageData.last_page || 1)} </span></li>
        <li class={`page-item ${noNextPage ? "disabled" : ""}`}>
          <button
            type="button"
            class="page-link"
            aria-disabled={noNextPage ? "true" : "false"}
            tabindex={noNextPage ? -1 : 0}
            onclick={() => !noNextPage && loadPage((pageData.current_page || 1) + 1)}
          >
            <i class="bi bi-chevron-right"></i>
          </button>
        </li>
        <li class={`page-item ${noNextPage ? "disabled" : ""}`}>
          <button
            type="button"
            class="page-link"
            aria-disabled={noNextPage ? "true" : "false"}
            tabindex={noNextPage ? -1 : 0}
            onclick={() => !noNextPage && loadPage(pageData.last_page || 1)}
          >
            <i class="bi bi-chevron-double-right"></i>
          </button>
        </li>
      </ul>
    </nav>
  </div>
</div>
