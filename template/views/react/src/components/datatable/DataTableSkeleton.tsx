import type { ReactNode } from "react";

type Props = { col?: number | string; row?: number | string; extraOption?: ReactNode };

export default function DataTableSkeleton({ col = 1, row = 1, extraOption }: Props) {
  const colCount = Number(col || 1);
  const rowCount = Number(row || 1);
  return (
    <div className="skeleton card border">
      <div className="card-header border-bottom-0 pb-0 px-2 px-sm-3">
        <div className="row align-items-center">
          <div className="col-12 col-sm-6 col-lg-3 col-xl-3 mb-2 mb-lg-0 d-flex">
            <div className="py-2 rounded-1 border bg-custom ps-3 me-2"></div>
            <div className="form-control py-2 bg-custom"></div>
          </div>
          <div className="col-12 col-sm-6 col-lg-4 col-xl-5 mb-2 mb-lg-0">{extraOption}</div>
          <div className="col-12 col-lg-5 col-xl-4">
            <div className="row gx-1">
              <div className="col-2 col-sm-4 col-md-6 col-lg-2 text-start text-lg-end"><span className="form-control py-2 bg-custom"></span></div>
              <div className="mb-2 mb-sm-0 text-start col-6 col-sm-6 col-md-4 col-lg-7"><span className="form-control py-2 bg-custom"></span></div>
              <div className="col-4 col-sm-2 col-md-2 col-lg-3 text-end"><span className="bg-custom form-control py-2"></span></div>
            </div>
          </div>
        </div>
      </div>
      <div className="card-body py-3 px-2 px-sm-3">
        <div className="table-responsive rounded-1">
          <table className="table table-bordered table-striped table-sm align-middle m-0">
            <thead><tr>{Array.from({length:colCount}).map((_,i)=><th key={`h-${i}`} className="bg-custom py-2"></th>)}</tr></thead>
            <tbody>
              {Array.from({length:rowCount}).map((_,r)=>(
                <tr key={`r-${r}`}>{Array.from({length:colCount}).map((__,c)=><td key={`c-${r}-${c}`} className="bg-custom py-2"></td>)}</tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <div className="card-footer border-top-0 pt-0 px-2 px-sm-3">
        <div className="row align-items-center">
          <div className="col-12 col-md-5 mb-2 mb-md-0"></div>
          <div className="col-12 col-md-7 text-center text-md-end"><span className="form-control bg-custom py-2"></span></div>
        </div>
      </div>
    </div>
  );
}
