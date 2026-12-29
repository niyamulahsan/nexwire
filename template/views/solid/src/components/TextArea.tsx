import type { JSX } from "@solidjs/web";
import { createEffect, omit } from "solid-js";

type Props = Omit<JSX.TextareaHTMLAttributes<HTMLTextAreaElement>, "value" | "onChange"> & {
  value?: string | number;
  onChange?: (e: any) => void;
  onValueChange?: (value: string, e: any) => void;
  focus?: boolean;
  must?: boolean;
  err?: string | boolean;
  label?: string;
  placeholder?: string;
  topclass?: string;
};

export default function TextArea(all: Props) {
  const props = all;
  const rest = omit(
    all,
    "value",
    "onChange",
    "onValueChange",
    "focus",
    "must",
    "err",
    "label",
    "placeholder",
    "topclass",
    "id",
    "maxlength",
    "class",
    "rows"
  );
  let ref: HTMLTextAreaElement | undefined;
  const inputId = () => props.id || "";
  const max = () => (props.maxlength != null ? Number(props.maxlength) : null);
  createEffect(
    () => props.focus,
    (focus) => {
      if (focus) ref?.focus();
    }
  );
  return (
    <div class={props.topclass ? `${props.topclass} position-relative` : ""}>
      <div class="position-relative">
        <div class="position-relative mb-1">
          <span class="text-capitalize">{props.label}</span>
          <span class={`position-absolute text-danger rounded-circle bg-danger must ${props.must ? "" : "d-none"}`.trim()}></span>
        </div>
        <div class="form-floating h-100">
          <textarea
            ref={ref}
            id={inputId()}
            value={props.value ?? ""}
            class={`form-control mb-0 h-100 ${props.class || ""}`.trim()}
            maxlength={props.maxlength as any}
            aria-describedby={`${inputId()}Help`}
            placeholder={props.placeholder || " "}
            rows={props.rows ?? 3}
            onInput={(e: any) => {
              props.onChange?.(e);
              props.onValueChange?.(e.currentTarget.value, e);
            }}
            {...rest}
          />
          <label for={inputId()} class={`d-block placeholder-label border-0 ${props.placeholder ? "" : "d-none"}`.trim()}>
            {props.placeholder}
          </label>
        </div>
        <label class={`position-absolute end-0 pe-1 text-secondary max ${max() != null ? "" : "d-none"}`.trim()} style={{ top: "28px" }}>
          {max() != null ? max()! - String(props.value ?? "").length : ""}
        </label>
      </div>
      <div id={`${inputId()}Help`} class={`form-text text-danger ${props.err ? "" : "d-none"}`.trim()}>
        {typeof props.err === "string" ? props.err : ""}
      </div>
    </div>
  );
}
