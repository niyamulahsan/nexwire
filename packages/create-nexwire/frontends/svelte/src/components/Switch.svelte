<script lang="ts">
let { checked = false, vertical = false, text = "", blank = "", id = "", topclass = "", class: className = "", ...rest }: any = $props();
const uid = Math.random().toString(36).slice(2, 9);
const inputId = $derived(id || `sw-${uid}`);
const wrapperClass = $derived(vertical ? `text-center ${topclass}`.trim() : "");
const statusHtml = $derived(
  checked
    ? `<div class='d-flex justify-content-center'><span>${text}</span><div class='rounded-circle bg-success indicator'></div></div>`
    : `<div class='d-flex justify-content-center'><span>${blank}</span><div class='rounded-circle bg-danger indicator'></div></div>`
);
</script>

<div class={wrapperClass}>
  <label for={inputId} class={vertical ? "form-check-label d-block" : "d-none"}> {@html statusHtml} </label>
  <div class="form-check form-switch d-inline-block">
    <input
      id={inputId}
      class={`form-check-input shadow-none border-primary ${className}`.trim()}
      type="checkbox"
      checked={!!checked}
      {...rest}
    >
    <label for={inputId} class={vertical ? "d-none" : "form-check-label"}> {@html statusHtml} </label>
  </div>
</div>

<style>
.indicator {
  width: 4px;
  height: 4px;
  margin-left: 2px;
  margin-top: 5px;
}
label,
input {
  cursor: pointer;
}
</style>
