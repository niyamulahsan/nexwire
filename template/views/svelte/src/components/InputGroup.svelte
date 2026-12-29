<script lang="ts">
let {
  value = "",
  onValueChange = undefined,
  onchange = undefined,
  focus = undefined,
  must = false,
  half = false,
  err = false as string | boolean,
  category = "",
  calcdata = "",
  hood = undefined as string | number | boolean | undefined,
  label = "",
  topclass = "",
  placeholder1 = "",
  id = "",
  maxlength = undefined as number | undefined,
  class: className = "",
  ...rest
}: any = $props();

let ref: HTMLInputElement;
const inputId = $derived(id || "");
const max = $derived(maxlength != null ? Number(maxlength) : null);
const maxCounter = $derived(max == null ? "" : String(max - String(value ?? "").length));
const hoodClass = $derived(
  ["text-uppercase w-50 text-end text-primary fw-semibold", half ? "w-50" : "w-100", !hood && "d-none"].filter(Boolean).join(" ")
);

$effect(() => {
  const shouldFocus = focus !== false && focus !== undefined;
  if (!shouldFocus) return;
  ref?.focus({ preventScroll: true });
});

function format(raw: string) {
  if (category === "number") return raw.replace(/[^d]/gi, "");
  if (category === "decimal") {
    let val = raw.replace(/[^0-9.]/g, "");
    const parts = val.split(".");
    if (parts.length > 2) val = `${parts[0]}.${parts.slice(1).join("")}`;
    return val;
  }
  if (category === "mobile") {
    const digits = raw.replace(/[^d]/g, "");
    return raw.includes("+") ? `+${digits}` : digits;
  }
  return raw;
}

function handleInput(e: Event) {
  const t = e.currentTarget as HTMLInputElement;
  const formatted = format(t.value);
  if (t.value !== formatted) t.value = formatted;
  value = formatted;
  onchange?.(e);
  onValueChange?.(formatted, e);
}
</script>

<div class={topclass}>
  <div class="position-relative">
    <label for={inputId} class={`text-capitalize d-flex align-items-center mb-1 ${label ? "" : "d-none"}`.trim()}>
      <div class="position-relative">
        <span class="text-capitalize">{label}</span>
        <span class={`position-absolute text-danger rounded-circle bg-danger must ${must ? "" : "d-none"}`.trim()}></span>
      </div>
      <div class={hoodClass} style="font-size: 12px; margin-top: 0.15rem;">
        {hood === false || hood == null ? "" : String(hood)}
      </div>
    </label>
    <div class="input-group">
      <div class="position-relative" style={`width:${half ? "50%" : "35%"}`}>
        <input
          bind:this={ref}
          id={inputId}
          type="text"
          class={`form-control flex-grow-0 px-1 text-center rounded-0 rounded-start ${className}`.trim()}
          {maxlength}
          value={value ?? ""}
          oninput={handleInput}
          {...rest}
        >
        <div class={`position-absolute bottom-0 end-0 pe-1 text-secondary max ${max != null ? "" : "d-none"}`.trim()}>
          {maxCounter}
        </div>
      </div>
      <input
        type="text"
        class="form-control text-center border-start second-input"
        style={`width:${half ? "50%" : "62%"}`}
        placeholder={placeholder1}
        value={calcdata ?? ""}
        readonly
      >
    </div>
  </div>
  <div id={`${inputId}Help`} class={`form-text text-danger ${err ? "" : "d-none"}`.trim()}>
    {typeof err === "string" ? err : ""}
  </div>
</div>
