<script lang="ts">
import { Toast as BsToast } from "bootstrap";
import { onMount } from "svelte";

let el: HTMLDivElement;
let message = $state("");
let bgcolor = $state("primary");

onMount(() => {
  const host = document.getElementById("toast-show");
  if (host && el && el.parentElement !== host) host.appendChild(el);
  return () => {
    if (el?.parentNode) el.parentNode.removeChild(el);
  };
});

export function toastme(msg: string, bg: string) {
  message = msg;
  bgcolor = bg;
  setTimeout(() => {
    if (el) BsToast.getOrCreateInstance(el).show();
  }, 0);
}
</script>

<div
  bind:this={el}
  class="toast position-fixed"
  role="alert"
  aria-live="assertive"
  aria-atomic="true"
  style="z-index: 1000000; top: 10px; right: 23px;"
  data-bs-delay="2000"
>
  <div class={`text-bg-${bgcolor} align-items-center rounded-1 shadow-sm`}>
    <div class="d-flex">
      <div class="toast-body">{message}</div>
      <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast" aria-label="Close"></button>
    </div>
  </div>
</div>
