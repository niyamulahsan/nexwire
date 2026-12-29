<script lang="ts">
let { checked = false, label = "", id = "", class: className = "", onchange, disabled = false, topclass = "", ...rest }: any = $props();
const uid = Math.random().toString(36).slice(2, 9);
const inputId = $derived(id || `chk-${uid}`);
</script>

<div class={`form-check ${topclass} ${className}`.trim()}>
  <input class="form-check-input shadow-none" type="checkbox" id={inputId} {checked} {disabled} {onchange} {...rest}>
  {#if label}
    <label class="form-check-label" for={inputId}>{label}</label>
  {/if}
</div>
