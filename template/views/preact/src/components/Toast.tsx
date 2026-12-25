import { Toast as BsToast } from "bootstrap";
import type { Ref } from "preact";
import { createPortal } from "preact";
import { useImperativeHandle, useRef, useState } from "preact/hooks";

export type ToastHandle = { toastme: (msg: string, bg: string) => void };

type Props = { ref?: Ref<ToastHandle> };

export default function Toast({ ref }: Props) {
  const elRef = useRef<HTMLDivElement | null>(null);
  const [message, setMessage] = useState("");
  const [bgcolor, setBgcolor] = useState("primary");

  useImperativeHandle(ref, () => ({
    toastme: (msg: string, bg: string) => {
      setMessage(msg);
      setBgcolor(bg);
      setTimeout(() => {
        if (!elRef.current) return;
        BsToast.getOrCreateInstance(elRef.current).show();
      }, 0);
    }
  }));

  const target = typeof document !== "undefined" ? document.getElementById("toast-show") : null;
  const node = (
    <div
      ref={elRef}
      className="toast position-fixed"
      role="alert"
      aria-live="assertive"
      aria-atomic="true"
      style={{ zIndex: 1000000, top: 10, right: 23 }}
      data-bs-delay="2000"
    >
      <div className={`text-bg-${bgcolor} align-items-center rounded-1 shadow-sm`}>
        <div className="d-flex">
          <div className="toast-body">{message}</div>
          <button type="button" className="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast" aria-label="Close"></button>
        </div>
      </div>
    </div>
  );

  return target ? createPortal(node, target) : node;
}
