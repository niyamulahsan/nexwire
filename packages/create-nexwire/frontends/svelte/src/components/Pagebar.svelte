<script lang="ts">
import type { Snippet } from "svelte";
import { onMount } from "svelte";

let { title = "", children }: { title?: string; children?: Snippet } = $props();
let ref: HTMLDivElement;
let target: HTMLElement | null = null;

onMount(() => {
  target = document.getElementById("pagebar");
  if (target && ref) {
    target.innerHTML = "";
    target.appendChild(ref);
  }
  return () => {
    if (ref?.parentNode) ref.parentNode.removeChild(ref);
  };
});
</script>

<div bind:this={ref} style="display: contents;">
  {#if children}
    {@render children()}
  {:else if title}
    <p class="m-0">{title}</p>
  {/if}
</div>
