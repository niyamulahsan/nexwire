<script lang="ts">
let {
  value = "",
  onChange = undefined,
  onValueChange = undefined,
  options = [],
  label = "",
  topclass = "",
  class: className = "",
  placeholder = "Select...",
  ...rest
}: any = $props();
function handleChange(e: Event) {
  const t = e.currentTarget as HTMLSelectElement;
  const v = t.value;
  onChange?.(v, e);
  onValueChange?.(v, e);
}
</script>
<div class={topclass || ""}>
  {#if label}
    <label class="form-label mb-1">{label}</label>
  {/if}
  <select class={`form-select ${className}`.trim()} value={value ?? ""} onchange={handleChange} {...rest}>
    <option value="">{placeholder}</option>
    {#each options as opt}
      <option value={opt.id ?? opt.value ?? opt}>{opt.title ?? opt.name ?? opt.label ?? opt}</option>
    {/each}
  </select>
</div>
