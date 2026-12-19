type Page = { from?: number; to?: number; total?: number; current_page: number; last_page: number };

type Props = { data: Page; navigate: (overrides?: { page?: number }) => void; variant?: string };

function nFormatter(num: number, digits = 1) {
  if (!num || num <= 0) return "0";
  const lookup = [
    { value: 1, symbol: "" }, { value: 1e3, symbol: "K" }, { value: 1e6, symbol: "M" },
    { value: 1e9, symbol: "B" }, { value: 1e12, symbol: "T" }, { value: 1e15, symbol: "P" }, { value: 1e18, symbol: "E" }
  ];
  const item = [...lookup].reverse().find((it) => num >= it.value);
  return item ? (num / item.value).toFixed(digits).replace(/\.0+$|(\.[0-9]*[1-9])0+$/, "$1") + item.symbol : "0";
}

export default function Pagination({ data, navigate, variant = "dark" }: Props) {
  const page = data || ({ current_page: 1, last_page: 1 } as Page);
  const noPreviousPage = page.current_page === 1;
  const noNextPage = page.current_page === page.last_page;
  const links = (p: Page) => {
    const pages = [] as Array<{ label: string|number; active: boolean }>;
    const total = p.last_page || 1; const cur = p.current_page || 1;
    const start = Math.max(1, cur - 2); const end = Math.min(total, cur + 2);
    for (let i=start;i<=end;i++) pages.push({label:i, active:i===cur});
    return pages;
  };
  const pageItems = links(page);

  return (
    <div className="row">
      <div className="col-12 col-md-6 mb-3 mb-md-0">
        <div className="py-2 text-black-50 text-center text-md-start">
          Showing {page.from} to {page.to} of {nFormatter(page.total || 0)} entries
        </div>
      </div>
      <div className="col-12 col-md-6">
        <nav className={`datatable-pagination pagination-${variant}`} aria-label="Page navigation">
          <ul className="pagination justify-content-center justify-content-md-end">
            <li className={`page-item ${noPreviousPage ? "disabled" : ""}`}>
              <button type="button" className="page-link" aria-disabled={noPreviousPage} tabIndex={noPreviousPage ? -1 : 0} onClick={() => !noPreviousPage && navigate({ page: 1 })}>
                <i className="bi bi-chevron-double-left"></i>
              </button>
            </li>
            <li className={`page-item ${noPreviousPage ? "disabled" : ""}`}>
              <button type="button" className="page-link" aria-disabled={noPreviousPage} tabIndex={noPreviousPage ? -1 : 0} onClick={() => !noPreviousPage && navigate({ page: page.current_page - 1 })}>
                <i className="bi bi-chevron-left"></i>
              </button>
            </li>
            {pageItems.map((link, key) => (
              <li key={key} className={`page-item ${link.active ? "active" : ""}`}>
                <button type="button" className="page-link" onClick={() => !link.active && navigate({ page: Number(link.label) })}>{link.label}</button>
              </li>
            ))}
            <li className={`page-item ${noNextPage ? "disabled" : ""}`}>
              <button type="button" className="page-link" aria-disabled={noNextPage} tabIndex={noNextPage ? -1 : 0} onClick={() => !noNextPage && navigate({ page: page.current_page + 1 })}>
                <i className="bi bi-chevron-right"></i>
              </button>
            </li>
            <li className={`page-item ${noNextPage ? "disabled" : ""}`}>
              <button type="button" className="page-link" aria-disabled={noNextPage} tabIndex={noNextPage ? -1 : 0} onClick={() => !noNextPage && navigate({ page: page.last_page })}>
                <i className="bi bi-chevron-double-right"></i>
              </button>
            </li>
          </ul>
        </nav>
      </div>
    </div>
  );
}
