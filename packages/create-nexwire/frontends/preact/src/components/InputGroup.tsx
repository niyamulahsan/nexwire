import type { InputHTMLAttributes, TargetedEvent } from "preact";
import { useEffect, useMemo, useRef } from "preact/hooks";

type InputGroupCategory = "number" | "decimal" | "mobile" | string;

type Props = Omit<InputHTMLAttributes, "value" | "onChange"> & {
  value?: string | number;
  onChange?: (e: TargetedEvent<HTMLInputElement, Event>) => void;
  onValueChange?: (value: string, e: TargetedEvent<HTMLInputElement, Event>) => void;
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

export default function InputGroup({
  value = "",
  onChange,
  onValueChange,
  focus,
  must,
  half,
  err = false,
  category,
  calcdata = "",
  hood,
  label = "",
  topclass = "",
  placeholder1 = "",
  id,
  maxLength,
  className = "",
  ...rest
}: Props) {
  const ref = useRef<HTMLInputElement>(null);
  const inputId = id || "";
  const max = maxLength != null ? Number(maxLength) : null;

  const maxCounter = useMemo(() => (max == null ? "" : String(max - String(value).length)), [max, value]);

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
    if (category === "mobile") {
      const digits = raw.replace(/[^d]/g, "");
      return raw.includes("+") ? `+${digits}` : digits;
    }
    return raw;
  };

  const hoodClass = ["text-uppercase w-50 text-end text-primary fw-semibold", half ? "w-50" : "w-100", !hood && "d-none"]
    .filter(Boolean)
    .join(" ");

  return (
    <div className={topclass}>
      <div className="position-relative">
        <label htmlFor={inputId} className={`text-capitalize d-flex align-items-center mb-1 ${label ? "" : "d-none"}`.trim()}>
          <div className="position-relative">
            <span className="text-capitalize">{label}</span>
            <span className={`position-absolute text-danger rounded-circle bg-danger must ${must ? "" : "d-none"}`.trim()}></span>
          </div>
          <div className={hoodClass} style={{ fontSize: "12px", marginTop: "0.15rem" }}>
            {hood === false || hood == null ? "" : String(hood)}
          </div>
        </label>
        <div className="input-group">
          <div className="position-relative" style={{ width: half ? "50%" : "35%" }}>
            <input
              ref={ref}
              id={inputId}
              type="text"
              className={`form-control flex-grow-0 px-1 text-center rounded-0 rounded-start ${className}`.trim()}
              maxLength={maxLength}
              value={value}
              onChange={(e) => {
                const formatted = format((e.currentTarget as HTMLInputElement).value);
                if ((e.currentTarget as HTMLInputElement).value !== formatted) (e.currentTarget as HTMLInputElement).value = formatted;
                onChange?.(e);
                onValueChange?.(formatted, e);
              }}
              {...(rest as any)}
            />
            <div className={`position-absolute bottom-0 end-0 pe-1 text-secondary max ${max != null ? "" : "d-none"}`.trim()}>
              {maxCounter}
            </div>
          </div>
          <input
            type="text"
            className="form-control text-center border-start second-input"
            style={{ width: half ? "50%" : "62%" }}
            placeholder={placeholder1}
            value={calcdata}
            readOnly
          />
        </div>
      </div>
      <div id={`${inputId}Help`} className={`form-text text-danger ${err ? "" : "d-none"}`.trim()}>
        {typeof err === "string" ? err : ""}
      </div>
    </div>
  );
}
