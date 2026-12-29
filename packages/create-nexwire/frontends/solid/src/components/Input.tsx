import type { JSX } from "@solidjs/web";
import { createEffect, createMemo, omit } from "solid-js";
import { browserDetect } from "@/plugins/browserDetect";

type InputCategory = "number" | "decimal" | "+decimal-" | "mobile" | "tax-period" | "bin" | "challan-number" | "echallan-number" | string;

type Props = Omit<JSX.InputHTMLAttributes<HTMLInputElement>, "value" | "onChange"> & {
  value?: string | number;
  onChange?: (e: any) => void;
  onValueChange?: (value: string, e: any) => void;
  focus?: boolean;
  must?: boolean;
  err?: string | boolean;
  category?: InputCategory;
  hood?: string | boolean | number;
  readonly?: boolean;
  label?: string;
  topclass?: string;
};

export default function Input(all: Props) {
  const props = all;
  const rest = omit(
    all,
    "value",
    "onChange",
    "onValueChange",
    "focus",
    "must",
    "err",
    "category",
    "hood",
    "readonly",
    "label",
    "topclass",
    "id",
    "type",
    "maxlength",
    "autocomplete",
    "class"
  );
  let ref: HTMLInputElement | undefined;
  const inputId = () => props.id || "";
  const max = () => (props.maxlength != null ? Number(props.maxlength) : null);
  const inputAutocomplete = () => props.autocomplete || (["number", "decimal"].includes(props.category ?? "") ? "off" : "on");
  const maxCounter = () => {
    const m = max();
    if (m == null) return "";
    if (!browserDetect.isFirefox && (props.type ?? "text") === "month") return "";
    return String(m - String(props.value ?? "").length);
  };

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
  };

  return (
    <div class={`${props.topclass || ""} w-100`.trim()}>
      <div class="position-relative">
        <label for={inputId()} class={`d-flex align-items-center mb-1 ${props.label ? "" : "d-none"}`.trim()}>
          <div class="position-relative">
            <span class="text-capitalize">{props.label}</span>
            <span class={`position-absolute text-danger rounded-circle bg-danger must ${props.must ? "" : "d-none"}`.trim()}></span>
          </div>
          <div
            class={`text-end ms-auto text-primary fw-semibold ${props.hood ? "" : "d-none"}`.trim()}
            style={{ "font-size": "12px", "margin-top": "0.15rem" }}
          >
            {props.hood === false || props.hood == null ? "" : String(props.hood)}
          </div>
        </label>
        <input
          ref={ref}
          id={inputId()}
          class={`form-control ${props.class || ""}`.trim()}
          type={props.type ?? "text"}
          value={props.value ?? ""}
          maxlength={props.maxlength as any}
          readonly={props.readonly}
          autocomplete={inputAutocomplete()}
          onInput={(e: any) => {
            const formatted = format(e.currentTarget.value);
            if (e.currentTarget.value !== formatted) e.currentTarget.value = formatted;
            props.onChange?.(e);
            props.onValueChange?.(formatted, e);
          }}
          {...rest}
        />
        <div class={`position-absolute bottom-0 end-0 pe-1 max text-muted ${max() != null ? "" : "d-none"}`.trim()}>{maxCounter()}</div>
      </div>
      <div id={`${inputId()}Help`} class={`form-text mt-1 text-danger ${props.err ? "" : "d-none"}`.trim()}>
        {typeof props.err === "string" ? props.err : ""}
      </div>
    </div>
  );
}
