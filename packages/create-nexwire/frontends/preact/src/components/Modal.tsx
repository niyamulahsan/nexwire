import { Modal as BsModal } from "bootstrap";
import type { ComponentChildren, Ref } from "preact";
import { createPortal } from "preact";
import { useEffect, useImperativeHandle, useRef } from "preact/hooks";

export type ModalHandle = { open: () => void; close: () => void };

type Props = {
  id: string;
  title?: string;
  size?: string;
  headerExtra?: ComponentChildren;
  children?: ComponentChildren; // body
  footer?: ComponentChildren;
  ref?: Ref<ModalHandle>;
};

export default function Modal({ id, title = "", size = "md", headerExtra, children, footer, ref }: Props) {
  const elRef = useRef<HTMLDivElement | null>(null);
  const modalRef = useRef<BsModal | null>(null);

  useEffect(() => {
    if (elRef.current) modalRef.current = new BsModal(elRef.current);
    return () => {
      modalRef.current?.dispose();
      modalRef.current = null;
    };
  }, []);

  useImperativeHandle(
    ref,
    () => ({
      open: () => modalRef.current?.show(),
      close: () => modalRef.current?.hide()
    }),
    []
  );

  const target = typeof document !== "undefined" ? document.getElementById("modal-show") : null;
  const node = (
    <div
      id={id}
      ref={elRef}
      className="modal fade"
      data-bs-backdrop="static"
      data-bs-keyboard="false"
      tabIndex={-1}
      role="dialog"
      aria-modal="true"
      aria-labelledby={`${id}Label`}
    >
      <div className={`modal-dialog modal-dialog-centered modal-dialog-scrollable modal-${size}`}>
        <div className="modal-content border">
          <div className="modal-header">
            <div className="d-flex w-100 justify-content-between align-items-center">
              <h5 id={`${id}Label`} className="modal-title me-3">
                {title}
              </h5>
              <button type="button" className="btn-close shadow-none" data-bs-dismiss="modal" aria-label="Close"></button>
              {headerExtra}
            </div>
          </div>
          <div className="modal-body">{children}</div>
          <div className="modal-footer py-2">{footer}</div>
        </div>
      </div>
    </div>
  );

  return target ? createPortal(node, target) : node;
}
