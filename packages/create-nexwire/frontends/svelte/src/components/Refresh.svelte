<script lang="ts">
import type { Snippet } from "svelte";
import { onMount } from "svelte";

let { children }: { children?: Snippet } = $props();
let ref: HTMLDivElement;
onMount(() => {
  const target = document.getElementById("refresh");
  if (target && ref) {
    target.innerHTML = "";
    target.appendChild(ref);
  }
  return () => {
    if (ref?.parentNode) ref.parentNode.removeChild(ref);
  };
});
</script>
<div bind:this={ref} style="display: contents;">{@render children?.()}</div>
