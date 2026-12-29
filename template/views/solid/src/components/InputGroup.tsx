import type { JSX } from "@solidjs/web";
import { createEffect, createMemo, omit } from "solid-js";

type InputGroupCategory = "number" | "decimal" | "mobile" | string;
type Props = Omit<JSX.InputHTMLAttributes<HTMLInputElement>, "value" | "onChange"> & {
  value?: string | number;
  onChange?: (e: any) => void;
  onValueChange?: (value: string, e: any) => void;
  focus?: boolean;
  must?: boolean;
  half?: boolean;
  err?: string | boolean;
  category?: InputGroupCategory;
  calcdata?: string | number;
  hood?: string | number | boolean;
  label?: string;
  topclass?: string;
  placeholder1?: string;
};

export default function InputGroup(all: Props) {
  const props = all;
  const rest = omit(
    all,
    "value",
    "onChange",
    "onValueChange",
    "focus",
    "must",
    "half",
    "err",
    "category",
    "calcdata",
    "hood",
    "label",
    "topclass",
    "placeholder1",
    "id",
    "maxlength",
    "class"
  );
  let ref: HTMLInputElement | undefined;
  const inputId = () => props.id || "";
  const max = () => (props.maxlength != null ? Number(props.maxlength) : null);
  const maxCounter = () => (max() == null ? "" : String(max()! - String(props.value ?? "").length));
  createEffect(
    () => props.focus,
    (focus) => {
      if (focus) ref?.focus({ preventScroll: true });
    }
  );
  const format = (raw: string) => {
    const category = props.category;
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
  };
  const hoodClass = () =>
    ["text-uppercase w-50 text-end text-primary fw-semibold", props.half ? "w-50" : "w-100", !props.hood && "d-none"]
      .filter(Boolean)
      .join(" ");

  return (
    <div class={props.topclass}>
      <div class="position-relative">
        <label for={inputId()} class={`text-capitalize d-flex align-items-center mb-1 ${props.label ? "" : "d-none"}`.trim()}>
          <div class="position-relative">
            <span class="text-capitalize">{props.label}</span>
            <span class={`position-absolute text-danger rounded-circle bg-danger must ${props.must ? "" : "d-none"}`.trim()}></span>
          </div>
          <div class={hoodClass()} style={{ "font-size": "12px", "margin-top": "0.15rem" }}>
            {props.hood === false || props.hood == null ? "" : String(props.hood)}
          </div>
        </label>
        <div class="input-group">
          <div class="position-relative" style={{ width: props.half ? "50%" : "35%" }}>
            <input
              ref={ref}
              id={inputId()}
              type="text"
              class={`form-control flex-grow-0 px-1 text-center rounded-0 rounded-start ${props.class || ""}`.trim()}
              maxlength={props.maxlength as any}
              value={props.value ?? ""}
              onInput={(e: any) => {
                const formatted = format(e.currentTarget.value);
                if (e.currentTarget.value !== formatted) e.currentTarget.value = formatted;
                props.onChange?.(e);
                props.onValueChange?.(formatted, e);
              }}
              {...rest}
            />
            <div class={`position-absolute bottom-0 end-0 pe-1 text-secondary max ${max() != null ? "" : "d-none"}`.trim()}>
              {maxCounter()}
            </div>
          </div>
          <input
            type="text"
            class="form-control text-center border-start second-input"
            style={{ width: props.half ? "50%" : "62%" }}
            placeholder={props.placeholder1 || ""}
            value={props.calcdata ?? ""}
            readonly
          />
        </div>
      </div>
      <div id={`${inputId()}Help`} class={`form-text text-danger ${props.err ? "" : "d-none"}`.trim()}>
        {typeof props.err === "string" ? props.err : ""}
      </div>
    </div>
  );
}
