import { useEffect, useState } from "preact/hooks";
import Input from "@/components/Input";
import { formatCompactNumber } from "@/helpers/nformatter";

type Page = { from?: number; to?: number; total?: number; current_page: number; last_page: number; per_page?: number; path?: string };
type Props = { data: Page; navigate: (overrides?: { page?: number; size?: string | number; search?: string }) => void; variant?: string };

export default function Pagination({ data, navigate, variant = "dark" }: Props) {
  const pageData = data || ({ current_page: 1, last_page: 1, per_page: 0, total: 0 } as Page);
  const [pageInput, setPageInput] = useState<string | number>(pageData.current_page || 1);
  const [from, setFrom] = useState(0);
  const [to, setTo] = useState(0);
  const [total, setTotal] = useState(0);

  const noPreviousPage = (pageData.current_page || 1) - 1 <= 0;
  const noNextPage = (pageData.current_page || 1) + 1 > (pageData.last_page || 1);

  useEffect(() => {
    const current = pageData.current_page || 1;
    const perPage = pageData.per_page || 0;
    const totalRows = pageData.total || 0;
    setPageInput(current);
    setFrom(perPage ? (current - 1) * perPage + 1 : 0);
    setTo(perPage ? Math.min(current * perPage, totalRows) : 0);
    setTotal(totalRows);
  }, [pageData.current_page, pageData.per_page, pageData.total]);

  const loadPage = (pageNo: string | number) => {
    let p = parseInt(String(pageNo), 10);
    if (Number.isNaN(p)) p = pageData.current_page || 1;
    const last = Number(pageData.last_page) || 1;
    if (p < 1) p = 1;
    if (p > last) p = last;
    navigate({ page: p });
  };

  return (
    <div className="row">
      <div className="col-12 col-md-6 mb-3 mb-md-0">
        <div className="py-2 text-center text-md-start">
          Showing {from} to {to} of {formatCompactNumber(total)} entries
        </div>
      </div>
      <div className="col-12 col-md-6">
        <nav className={`datatable-pagination pagination-${variant}`} aria-label="Page navigation">
          <ul className="pagination justify-content-center justify-content-md-end">
            <li className={`page-item ${noPreviousPage ? "disabled" : ""}`}>
              <button
                type="button"
                className="page-link"
                aria-disabled={noPreviousPage}
                tabIndex={noPreviousPage ? -1 : 0}
                onClick={() => !noPreviousPage && loadPage(1)}
              >
                <i className="bi bi-chevron-double-left"></i>
              </button>
            </li>
            <li className={`page-item ${noPreviousPage ? "disabled" : ""}`}>
              <button
                type="button"
                className="page-link"
                aria-disabled={noPreviousPage}
                tabIndex={noPreviousPage ? -1 : 0}
                onClick={() => !noPreviousPage && loadPage((pageData.current_page || 1) - 1)}
              >
                <i className="bi bi-chevron-left"></i>
              </button>
            </li>
            <li className="page-item">
              <div className="input-group input-group-sm">
                <Input
                  value={pageInput}
                  type="text"
                  category="number"
                  topclass="m-0"
                  className="text-center"
                  style={{ width: "100px" }}
                  onChange={(e: any) => setPageInput(e.target.value)}
                  onKeyUp={(e: any) => {
                    if (e.key === "Enter") loadPage(e.target.value);
                  }}
                />
              </div>
            </li>
            <li className="page-item">
              <span className="page-link text-nowrap"> of {formatCompactNumber(pageData.last_page || 1)} </span>
            </li>
            <li className={`page-item ${noNextPage ? "disabled" : ""}`}>
              <button
                type="button"
                className="page-link"
                aria-disabled={noNextPage}
                tabIndex={noNextPage ? -1 : 0}
                onClick={() => !noNextPage && loadPage((pageData.current_page || 1) + 1)}
              >
                <i className="bi bi-chevron-right"></i>
              </button>
            </li>
            <li className={`page-item ${noNextPage ? "disabled" : ""}`}>
              <button
                type="button"
                className="page-link"
                aria-disabled={noNextPage}
                tabIndex={noNextPage ? -1 : 0}
                onClick={() => !noNextPage && loadPage(pageData.last_page || 1)}
              >
                <i className="bi bi-chevron-double-right"></i>
              </button>
            </li>
          </ul>
        </nav>
      </div>
    </div>
  );
}
