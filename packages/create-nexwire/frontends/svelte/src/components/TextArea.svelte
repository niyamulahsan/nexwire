<script lang="ts">
let {
  value = "",
  onValueChange = undefined,
  must = false,
  err = false,
  label = "",
  placeholder = "",
  topclass = "",
  id = "",
  maxlength = undefined,
  class: className = "",
  rows = 3,
  ...rest
}: any = $props();
let ref: HTMLTextAreaElement;
const inputId = $derived(id || "");
const max = $derived(maxlength != null ? Number(maxlength) : null);
function handleInput(e: Event) {
  const t = e.currentTarget as HTMLTextAreaElement;
  value = t.value;
  onValueChange?.(t.value, e);
}
</script>

<div class={topclass ? `${topclass} position-relative` : ""}>
  <div class="position-relative">
    <div class="position-relative mb-1">
      <span class="text-capitalize">{label}</span>
      <span class={`position-absolute text-danger rounded-circle bg-danger must ${must ? "" : "d-none"}`.trim()}></span>
    </div>
    <div class="form-floating h-100">
      <textarea
        bind:this={ref}
        id={inputId}
        value={value ?? ""}
        class={`form-control mb-0 h-100 ${className}`.trim()}
        {maxlength}
        aria-describedby={`${inputId}Help`}
        placeholder={placeholder || " "}
        {rows}
        oninput={handleInput}
        {...rest}
      ></textarea>
      <label for={inputId} class={`d-block placeholder-label border-0 ${placeholder ? "" : "d-none"}`.trim()}>{placeholder}</label>
    </div>
    <label class={`position-absolute end-0 pe-1 text-secondary max ${max != null ? "" : "d-none"}`.trim()} style="top: 28px;"
      >{max != null ? max - String(value ?? "").length : ""}</label
    >
  </div>
  <div id={`${inputId}Help`} class={`form-text text-danger ${err ? "" : "d-none"}`.trim()}>{typeof err === "string" ? err : ""}</div>
</div>
