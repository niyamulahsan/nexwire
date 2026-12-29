<script lang="ts">
import type { Snippet } from "svelte";
import { onMount } from "svelte";

let {
  id = "",
  title = "",
  size = "md",
  children,
  footer = undefined
}: {
  id: string;
  title?: string;
  size?: string;
  children?: Snippet;
  footer?: Snippet;
} = $props();

let el: HTMLDivElement;
let modal: any;
let host: HTMLElement | null = null;

onMount(() => {
  let disposed = false;
  void import("bootstrap").then(({ Modal }) => {
    if (disposed || !el) return;
    host = document.getElementById("modal-show");
    if (host && el.parentElement !== host) host.appendChild(el);
    modal = Modal.getOrCreateInstance(el, { backdrop: "static", keyboard: false });
  });
  return () => {
    disposed = true;
    try {
      modal?.dispose?.();
    } catch {}
    if (el?.parentNode) el.parentNode.removeChild(el);
  };
});

export function open() {
  if (el && !modal) {
    import("bootstrap").then(({ Modal }) => {
      modal = Modal.getOrCreateInstance(el, { backdrop: "static", keyboard: false });
      modal.show();
    });
    return;
  }
  modal?.show();
}
export function close() {
  modal?.hide();
}
</script>

<div bind:this={el} class="modal fade" {id} data-bs-backdrop="static" data-bs-keyboard="false" tabindex="-1">
  <div class={`modal-dialog modal-dialog-centered modal-dialog-scrollable modal-${size}`}>
    <div class="modal-content border">
      <div class="modal-header">
        <div class="d-flex w-100 justify-content-between align-items-center">
          <h5 id="modalScrollableTitle" class="modal-title me-3">{title}</h5>
          <button type="button" class="btn-close shadow-none" data-bs-dismiss="modal" aria-label="Close"></button>
        </div>
      </div>
      <div class="modal-body">
        {@render children?.()}
      </div>
      <div class="modal-footer py-2">
        {@render footer?.()}
      </div>
    </div>
  </div>
</div>
