import type { JSX } from "@solidjs/web";
import { Portal } from "@solidjs/web";
import { Modal as BsModal } from "bootstrap";
import { createEffect, onCleanup } from "solid-js";

export type ModalHandle = { open: () => void; close: () => void };

type Props = {
  id: string;
  title?: string;
  size?: string;
  headerExtra?: JSX.Element;
  children?: JSX.Element;
  footer?: JSX.Element;
  ref?: (handle: ModalHandle) => void;
};

export default function Modal(props: Props) {
  let elRef: HTMLDivElement | undefined;
  let modal: BsModal | null = null;

  createEffect(
    () => {
      if (elRef && !modal) {
        modal = new BsModal(elRef);
        props.ref?.({ open: () => modal?.show(), close: () => modal?.hide() });
      }
    },
    () => {}
  );
  onCleanup(() => {
    modal?.dispose();
    modal = null;
  });

  const target = typeof document !== "undefined" ? document.getElementById("modal-show") : null;
  const node = (
    <div
      id={props.id}
      ref={elRef}
      class="modal fade"
      data-bs-backdrop="static"
      data-bs-keyboard="false"
      tabindex={-1}
      role="dialog"
      aria-modal="true"
      aria-labelledby={`${props.id}Label`}
    >
      <div class={`modal-dialog modal-dialog-centered modal-dialog-scrollable modal-${props.size || "md"}`}>
        <div class="modal-content border">
          <div class="modal-header">
            <div class="d-flex w-100 justify-content-between align-items-center">
              <h5 id={`${props.id}Label`} class="modal-title me-3">
                {props.title || ""}
              </h5>
              <button type="button" class="btn-close shadow-none" data-bs-dismiss="modal" aria-label="Close"></button>
              {props.headerExtra}
            </div>
          </div>
          <div class="modal-body">{props.children}</div>
          <div class="modal-footer py-2">{props.footer}</div>
        </div>
      </div>
    </div>
  );

  return target ? <Portal mount={target}>{node}</Portal> : node;
}
