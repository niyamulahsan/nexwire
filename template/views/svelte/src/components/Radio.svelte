<script lang="ts">
let { name = "", label = "", checked = false, onchange = undefined, id = "", class: className = "", ...rest }: any = $props();
const uid = Math.random().toString(36).slice(2, 9);
const inputId = $derived(id || `rad-${uid}`);
</script>
<div class={`form-check ${className}`.trim()}>
  <input class="form-check-input shadow-none" type="radio" id={inputId} {name} {checked} {onchange} {...rest}>
  {#if label}
    <label class="form-check-label" for={inputId}>{label}</label>
  {/if}
</div>
