<script lang="ts">
import { browserDetect } from "@/plugins/browserDetect";

let {
  value = $bindable(""),
  onValueChange,
  oninput,
  focus = false,
  must = false,
  err = false as string | boolean,
  category = "",
  hood = "" as string | boolean | number,
  readonly = false,
  label = "",
  topclass = "",
  id = "",
  type = "text",
  maxlength = undefined as number | undefined,
  autocomplete = undefined as string | undefined,
  class: className = "",
  ...rest
}: any = $props();

let inputEl: HTMLInputElement;
const inputId = $derived(id || "");
const max = $derived(maxlength != null ? Number(maxlength) : null);
const inputAutocomplete = $derived(autocomplete || (["number", "decimal"].includes(category ?? "") ? "off" : "on"));
const maxCounter = $derived(() => {
  const m = max;
  if (m == null) return "";
  if (!browserDetect.isFirefox && (type ?? "text") === "month") return "";
  return String(m - String(value ?? "").length);
});

$effect(() => {
  if (focus) inputEl?.focus({ preventScroll: true });
});

function format(raw: string) {
  if (category === "number") return raw.replace(/[^d]/gi, "");
  if (category === "decimal") {
    let val = raw.replace(/[^0-9.]/g, "");
    const parts = val.split(".");
    if (parts.length > 2) val = `${parts[0]}.${parts.slice(1).join("")}`;
    return val;
  }
  if (category === "+decimal-") {
    let val = raw.replace(/[^0-9.-]/g, "");
    const isNegative = val.includes("-");
    val = val.replace(/-/g, "");
    if (isNegative) val = `-${val}`;
    const parts = val.split(".");
    if (parts.length > 2) val = `${parts[0]}.${parts.slice(1).join("")}`;
    return val;
  }
  if (category === "mobile") {
    const digits = raw.replace(/[^d]/g, "");
    return raw.includes("+") ? `+${digits}` : digits;
  }
  if (category === "tax-period") {
    let val = raw.replace(/[^d-]/g, "").replace(/-/g, "").slice(0, 6);
    if (val.length > 4) {
      const year = val.slice(0, 4);
      let month = val.slice(4, 6);
      if (month.length === 2) {
        let m = parseInt(month, 10);
        if (m < 1) m = 1;
        if (m > 12) m = 12;
        month = m.toString().padStart(2, "0");
      }
      val = `${year}-${month}`;
    }
    return val;
  }
  if (category === "bin") {
    const digits = raw.replace(/[^d]/g, "").slice(0, 14);
    return digits.length > 9 ? `${digits.slice(0, 9)}-${digits.slice(9, 14)}` : digits;
  }
  if (category === "echallan-number") {
    const digits = (raw || "").toUpperCase().replace(/[^d]/g, "").slice(0, 9);
    return `V${digits}`;
  }
  if (category === "challan-number") {
    const digits = raw.replace(/[^d]/g, "").slice(0, 16);
    return digits.length > 4 ? `${digits.slice(0, 4)}-${digits.slice(4, 16)}` : digits;
  }
  return raw;
}

function handleInput(e: Event) {
  const t = e.currentTarget as HTMLInputElement;
  const formatted = format(t.value);
  if (t.value !== formatted) t.value = formatted;
  value = formatted;
  onValueChange?.(formatted, e);
  oninput?.(e);
}
</script>

<div class={`${topclass} w-100`.trim()}>
  <div class="position-relative">
    <label for={inputId} class={`d-flex align-items-center mb-1 ${label ? "" : "d-none"}`.trim()}>
      <div class="position-relative">
        <span class="text-capitalize">{label}</span>
        <span class={`position-absolute text-danger rounded-circle bg-danger must ${must ? "" : "d-none"}`.trim()}></span>
      </div>
      <div class={`text-end ms-auto text-primary fw-semibold ${hood ? "" : "d-none"}`.trim()} style="font-size: 12px; margin-top: 0.15rem;">
        {hood === false || hood == null ? "" : String(hood)}
      </div>
    </label>
    <input
      bind:this={inputEl}
      id={inputId}
      class={`form-control ${className}`.trim()}
      {type}
      value={value ?? ""}
      {maxlength}
      {readonly}
      autocomplete={inputAutocomplete}
      oninput={handleInput}
      {...rest}
    >
    <div class={`position-absolute bottom-0 end-0 pe-1 max text-muted ${max != null ? "" : "d-none"}`.trim()}>{maxCounter()}</div>
  </div>
  <div id={`${inputId}Help`} class={`form-text mt-1 text-danger ${err ? "" : "d-none"}`.trim()}>
    {typeof err === "string" ? err : ""}
  </div>
</div>
