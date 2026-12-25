import type { InputHTMLAttributes, TargetedEvent } from "preact";
import { useEffect, useMemo, useRef } from "preact/hooks";
import { browserDetect } from "@/plugins/browserDetect";

type InputCategory = "number" | "decimal" | "+decimal-" | "mobile" | "tax-period" | "bin" | "challan-number" | "echallan-number" | string;

type Props = Omit<InputHTMLAttributes, "value" | "onChange"> & {
  value?: string | number;
  onChange?: (e: TargetedEvent<HTMLInputElement, Event>) => void;
  onValueChange?: (value: string, e: TargetedEvent<HTMLInputElement, Event>) => void;
  focus?: boolean;
  must?: boolean;
  err?: string | boolean;
  category?: InputCategory;
  hood?: string | boolean | number;
  readonly?: boolean;
  label?: string;
  topclass?: string;
};

export default function Input({
  value = "",
  onChange,
  onValueChange,
  focus,
  must,
  err = false,
  category,
  hood,
  readonly,
  label = "",
  topclass = "",
  id,
  type = "text",
  maxLength,
  autoComplete,
  className = "",
  ...rest
}: Props) {
  const ref = useRef<HTMLInputElement>(null);
  const inputId = id || "";
  const max = maxLength != null ? Number(maxLength) : null;

  const inputAutocomplete = useMemo(() => {
    if (autoComplete) return autoComplete;
    return ["number", "decimal"].includes(category ?? "") ? "off" : "on";
  }, [autoComplete, category]);

  const maxCounter = useMemo(() => {
    if (max == null) return "";
    if (!browserDetect.isFirefox && type === "month") return "";
    return String(max - String(value).length);
  }, [max, type, value]);

  useEffect(() => {
    const shouldFocus = focus !== false && focus !== undefined;
    if (!shouldFocus) return;
    ref.current?.focus({ preventScroll: true });
  }, [focus]);

  const format = (raw: string) => {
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
    <div className={`${topclass} w-100`.trim()}>
      <div className="position-relative">
        <label htmlFor={inputId} className={`d-flex align-items-center mb-1 ${label ? "" : "d-none"}`.trim()}>
          <div className="position-relative">
            <span className="text-capitalize">{label}</span>
            <span className={`position-absolute text-danger rounded-circle bg-danger must ${must ? "" : "d-none"}`.trim()}></span>
          </div>
          <div
            className={`text-end ms-auto text-primary fw-semibold ${hood ? "" : "d-none"}`.trim()}
            style={{ fontSize: "12px", marginTop: "0.15rem" }}
          >
            {hood === false || hood == null ? "" : String(hood)}
          </div>
        </label>
        <input
          ref={ref}
          id={inputId}
          className={`form-control ${className}`.trim()}
          type={type}
          value={value}
          maxLength={maxLength}
          readOnly={readonly}
          autoComplete={inputAutocomplete}
          onChange={(e) => {
            const formatted = format((e.currentTarget as HTMLInputElement).value);
            if ((e.currentTarget as HTMLInputElement).value !== formatted) (e.currentTarget as HTMLInputElement).value = formatted;
            onChange?.(e);
            onValueChange?.(formatted, e);
          }}
          {...(rest as any)}
        />
        <div className={`position-absolute bottom-0 end-0 pe-1 max text-muted ${max != null ? "" : "d-none"}`.trim()}>{maxCounter}</div>
      </div>
      <div id={`${inputId}Help`} className={`form-text mt-1 text-danger ${err ? "" : "d-none"}`.trim()}>
        {typeof err === "string" ? err : ""}
      </div>
    </div>
  );
}
