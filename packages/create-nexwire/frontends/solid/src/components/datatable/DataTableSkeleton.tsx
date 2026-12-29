import type { JSX } from "@solidjs/web";
import { For } from "solid-js";

type Props = { col?: number | string; row?: number | string; extraOption?: JSX.Element };

export default function DataTableSkeleton(props: Props) {
  const colCount = () => Number(props.col || 1);
  const rowCount = () => Number(props.row || 1);
  return (
    <div class="skeleton card border">
      <div class="card-header pb-0 border-bottom-0 bg-transparent">
        <div class="row align-items-center">
          <div class="col-12 col-sm-6 col-lg-3 col-xl-3 mb-2 mb-lg-0 d-flex gap-1">
            <div class="p-3 rounded-1 border bg-custom"></div>
            <div class="form-control py-3 bg-custom"></div>
          </div>
          <div class="col-12 col-sm-6 col-lg-4 col-xl-5 mb-2 mb-lg-0">{props.extraOption}</div>
          <div class="col-12 col-lg-5 col-xl-4">
            <div class="row gx-1">
              <div class="col-2 col-sm-4 col-md-6 col-lg-2 text-start text-lg-end">
                <span class="form-control py-3 bg-custom"></span>
              </div>
              <div class="mb-2 mb-sm-0 text-start col-6 col-sm-6 col-md-4 col-lg-7">
                <span class="form-control py-3 bg-custom"></span>
              </div>
              <div class="col-4 col-sm-2 col-md-2 col-lg-3 text-end">
                <span class="bg-custom form-control py-3"></span>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div class="card-body py-3 px-2 px-sm-3">
        <div class="table-responsive rounded-1">
          <table class="table table-bordered table-striped table-sm align-middle m-0">
            <thead>
              <tr>
                <For each={Array.from({ length: colCount() })}>{() => <th class="bg-custom py-3"></th>}</For>
              </tr>
            </thead>
            <tbody>
              <For each={Array.from({ length: rowCount() })}>
                {() => (
                  <tr>
                    <For each={Array.from({ length: colCount() })}>{() => <td class="bg-custom py-3"></td>}</For>
                  </tr>
                )}
              </For>
            </tbody>
          </table>
        </div>
      </div>
      <div class="card-footer pt-0 border-top-0 bg-transparent">
        <div class="row align-items-center">
          <div class="col-12 col-md-5 mb-2 mb-md-0"></div>
          <div class="col-12 col-md-7 text-center text-md-end">
            <span class="form-control bg-custom py-3"></span>
          </div>
        </div>
      </div>
    </div>
  );
}
