import type { JSX } from "@solidjs/web";
import { createEffect, createMemo, createSignal, omit } from "solid-js";

type Props = Omit<JSX.InputHTMLAttributes<HTMLInputElement>, "value" | "onChange" | "type" | "maxLength"> & {
  must?: boolean;
  err?: string | boolean;
  value?: string | number;
  onChange?: (e: any) => void;
  onValueChange?: (value: string | number) => void;
  label?: string;
  topclass?: string;
  maxLength?: number | string;
  id?: string;
  focus?: boolean;
};

export default function InputPasswordToggle(all: Props) {
  const props = all;
  const rest = omit(all, "must", "err", "value", "onChange", "onValueChange", "label", "topclass", "maxLength", "id", "focus");
  let inputRef: HTMLInputElement | undefined;
  const uid = createMemo(() => Math.random().toString(36).slice(2, 9));
  const inputId = () => props.id || `pw-${uid()}`;
  const toggleId = () => `${inputId()}-toggle`;
  const max = () => (props.maxLength != null ? Number(props.maxLength) : null);
  const maxCounter = () => (max() == null ? "" : String(max()! - String(props.value ?? "").length));
  const [showPassword, setShowPassword] = createSignal(false);

  createEffect(
    () => props.focus,
    (focus) => {
      if (focus) inputRef?.focus({ preventScroll: true });
    }
  );

  return (
    <div class={`${props.topclass || ""} nex-input-password-toggle`.trim()}>
      <div class="position-relative">
        <label for={inputId()} class={`d-flex align-items-center mb-1 ${props.label ? "" : "d-none"}`.trim()}>
          <div class="position-relative">
            <span class="text-capitalize">{props.label}</span>
            <span class={`position-absolute text-danger rounded-circle bg-danger must ${props.must ? "" : "d-none"}`.trim()}></span>
          </div>
        </label>
        <div class="position-relative flex-grow-1">
          <div class="input-group">
            <input
              ref={inputRef}
              id={inputId()}
              class="form-control rounded-end-0"
              type={showPassword() ? "text" : "password"}
              value={props.value ?? ""}
              maxlength={max() ?? undefined}
              aria-describedby={toggleId()}
              onInput={(e: any) => {
                props.onChange?.(e);
                props.onValueChange?.(e.currentTarget.value);
              }}
              {...rest}
            />
            <button
              id={toggleId()}
              class="input-group-text"
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              aria-label="Toggle password visibility"
            >
              <i class={showPassword() ? "bi bi-eye" : "bi bi-eye-slash"}></i>
            </button>
          </div>
          <div class={`position-absolute bottom-0 end-0 max text-muted ${max() != null ? "" : "d-none"}`.trim()}>{maxCounter()}</div>
        </div>
        <div id={`${inputId()}Help`} class={`form-text text-danger ${props.err ? "" : "d-none"}`.trim()}>
          {typeof props.err === "string" ? props.err : ""}
        </div>
      </div>
    </div>
  );
}
