import { Portal } from "@solidjs/web";
import { Toast as BsToast } from "bootstrap";
import { createSignal } from "solid-js";

export type ToastHandle = { toastme: (msg: string, bg: string) => void };

type Props = { ref?: (handle: ToastHandle) => void };

export default function Toast(props: Props) {
  let elRef: HTMLDivElement | undefined;
  const [message, setMessage] = createSignal("");
  const [bgcolor, setBgcolor] = createSignal("primary");

  props.ref?.({
    toastme: (msg: string, bg: string) => {
      setMessage(msg);
      setBgcolor(bg);
      setTimeout(() => {
        if (elRef) BsToast.getOrCreateInstance(elRef).show();
      }, 0);
    }
  });

  const target = typeof document !== "undefined" ? document.getElementById("toast-show") : null;
  const node = (
    <div
      ref={elRef}
      class="toast position-fixed"
      role="alert"
      aria-live="assertive"
      aria-atomic="true"
      style={{ "z-index": "1000000", top: "10px", right: "23px" }}
      data-bs-delay="2000"
    >
      <div class={`text-bg-${bgcolor()} align-items-center rounded-1 shadow-sm`}>
        <div class="d-flex">
          <div class="toast-body">{message()}</div>
          <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast" aria-label="Close"></button>
        </div>
      </div>
    </div>
  );

  return target ? <Portal mount={target}>{node}</Portal> : node;
}
