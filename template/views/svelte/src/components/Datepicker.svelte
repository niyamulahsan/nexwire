<script lang="ts">
let {
  value = null as Date | string | null,
  onChange = undefined,
  mode = "date",
  must = false,
  err = false as string | boolean,
  hood = undefined as string | boolean | undefined,
  label = "",
  topclass = "",
  parentclass = "",
  class: className = "",
  id = "",
  ...rest
}: any = $props();

const inputId = $derived(id || "");
const hoodHtml = $derived(hood === false || hood == null ? "" : String(hood));

function toInputValue(v: any) {
  if (!v) return "";

  if (mode === "year") {
    const d = v instanceof Date ? v : new Date(String(v));
    return Number.isNaN(d.getTime()) ? String(v).slice(0, 4) : String(d.getFullYear());
  }

  if (mode === "month") {
    if (typeof v === "string") return v.slice(0, 7);
    const d = v instanceof Date ? v : new Date(v);
    if (Number.isNaN(d.getTime())) return "";
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
  }

  const d = v instanceof Date ? v : new Date(v);
  if (Number.isNaN(d.getTime())) return "";
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");

  if (mode === "datetime") {
    const hh = String(d.getHours()).padStart(2, "0");
    const mi = String(d.getMinutes()).padStart(2, "0");
    return `${yyyy}-${mm}-${dd}T${hh}:${mi}`;
  }

  return `${yyyy}-${mm}-${dd}`;
}

function handleChange(e: Event) {
  const t = e.currentTarget as HTMLInputElement;
  const raw = t.value;
  let v: any = null;
  if (!raw) v = null;
  else if (mode === "year") v = raw;
  else if (mode === "month") v = raw;
  else if (mode === "datetime") v = new Date(raw);
  else v = new Date(`${raw} "T00:00:00"`);
  onChange?.(v, e);
}

const inputType = $derived(mode === "datetime" ? "datetime-local" : mode === "month" ? "month" : mode === "year" ? "number" : "date");
</script>

<div class={parentclass || topclass || ""}>
  <label for={inputId} class={`text-capitalize d-flex align-items-center mb-1 ${label ? "" : "d-none"}`.trim()}>
    <div class="position-relative">
      <span class="text-capitalize">{label}</span>
      <span class={`position-absolute text-danger rounded-circle bg-danger must ${must ? "" : "d-none"}`.trim()}></span>
    </div>
    <div
      class={`text-uppercase w-100 text-end text-primary fw-semibold ${hood ? "" : "d-none"}`.trim()}
      style="font-size: 12px; margin-top: 0.15rem;"
    >
      {hoodHtml}
    </div>
  </label>
  <input
    id={inputId}
    type={inputType}
    class={`form-control ${className}`.trim()}
    value={toInputValue(value)}
    onchange={handleChange}
    min={mode === "year" ? "1900" : undefined}
    max={mode === "year" ? "2100" : undefined}
    {...rest}
  >
  <div class={`form-text text-danger ${err ? "" : "d-none"}`.trim()} style="font-size: 0.8rem;">{err}</div>
</div>

<style>
.must {
  width: 4px;
  height: 4px;
  top: 0;
  margin-top: 5px;
  margin-left: 2px;
}
</style>
