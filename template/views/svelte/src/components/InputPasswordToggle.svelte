<script lang="ts">
let {
  value = $bindable(""),
  onValueChange,
  oninput,
  must = false,
  err = false as string | boolean,
  label = "",
  topclass = "",
  maxLength = undefined as number | string | undefined,
  id = "",
  focus = false,
  class: className = "",
  ...rest
}: any = $props();

let inputRef: HTMLInputElement;
const uid = Math.random().toString(36).slice(2, 9);
const inputId = $derived(id || `pw-${uid}`);
const toggleId = $derived(`${inputId}-toggle`);
const max = $derived(maxLength != null ? Number(maxLength) : null);
const maxCounter = $derived(max == null ? "" : String(max - String(value ?? "").length));
let showPassword = $state(false);

$effect(() => {
  if (focus) inputRef?.focus({ preventScroll: true });
});

function handleInput(e: Event) {
  const t = e.currentTarget as HTMLInputElement;
  value = t.value;
  onValueChange?.(t.value);
  oninput?.(e);
}
</script>

<div class={`${topclass} nex-input-password-toggle`.trim()}>
  <div class="position-relative">
    <label for={inputId} class={`d-flex align-items-center mb-1 ${label ? "" : "d-none"}`.trim()}>
      <div class="position-relative">
        <span class="text-capitalize">{label}</span>
        <span class={`position-absolute text-danger rounded-circle bg-danger must ${must ? "" : "d-none"}`.trim()}></span>
      </div>
    </label>
    <div class="position-relative flex-grow-1">
      <div class="input-group">
        <input
          bind:this={inputRef}
          id={inputId}
          class={`form-control rounded-end-0 ${className}`.trim()}
          type={showPassword ? "text" : "password"}
          value={value ?? ""}
          maxlength={max ?? undefined}
          aria-describedby={toggleId}
          oninput={handleInput}
          {...rest}
        >
        <button
          id={toggleId}
          class="input-group-text"
          type="button"
          onclick={() => (showPassword = !showPassword)}
          aria-label="Toggle password visibility"
        >
          <i class={showPassword ? "bi bi-eye" : "bi bi-eye-slash"}></i>
        </button>
      </div>
      <div class={`position-absolute bottom-0 end-0 max text-muted ${max != null ? "" : "d-none"}`.trim()}>{maxCounter}</div>
    </div>
    <div id={`${inputId}Help`} class={`form-text text-danger ${err ? "" : "d-none"}`.trim()}>
      {typeof err === "string" ? err : ""}
    </div>
  </div>
</div>
