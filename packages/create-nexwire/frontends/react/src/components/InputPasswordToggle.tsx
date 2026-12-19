import { useEffect, useMemo, useRef, useState, type InputHTMLAttributes } from "react";

type InputPasswordCategory = "number" | "decimal" | "mobile" | "tax-period" | "bin" | "challan-number" | string;

type Props = Omit<InputHTMLAttributes<HTMLInputElement>, "value" | "onChange" | "type"> & {
  value?: string | number;
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onValueChange?: (value: string, e: React.ChangeEvent<HTMLInputElement>) => void;
  focus?: boolean;
  must?: boolean;
  err?: string | boolean;
  category?: InputPasswordCategory;
  hood?: string | boolean | number;
  readonly?: boolean;
  label?: string;
  topclass?: string;
};

function isFirefox() {
  if (typeof navigator === "undefined") return false;
  return navigator.userAgent.toLowerCase().includes("firefox");
}

export default function InputPasswordToggle({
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
  maxLength,
  className = "",
  ...rest
}: Props) {
  const ref = useRef<HTMLInputElement>(null);
  const [showPassword, setShowPassword] = useState(false);
  const inputId = id || "";
  const max = maxLength != null ? Number(maxLength) : null;

  const maxCounter = useMemo(() => {
    if (max == null) return "";
    if (!isFirefox()) return String(max - String(value).length);
    return String(max - String(value).length);
  }, [max, value]);

  useEffect(() => {
    const shouldFocus = focus !== false && focus !== undefined;
    if (!shouldFocus) return;
    ref.current?.focus({ preventScroll: true });
  }, [focus]);

  const format = (raw: string) => {
    if (category === "number") return raw.replace(/[^d]/gi, "");
    if (category === "decimal") {
      let val = raw.replace(/[^d.]/g, "");
      const parts = val.split(".");
      val = parts[0];
      if (parts.length > 1) val += `.${parts.slice(1).join("")}`;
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
    if (category === "challan-number") {
      const digits = raw.replace(/[^d]/g, "").slice(0, 16);
      return digits.length > 4 ? `${digits.slice(0, 4)}-${digits.slice(4, 16)}` : digits;
    }
    return raw;
  };

  return (
    <div className={topclass}>
      <div className="position-relative">
        <label htmlFor={inputId} className={`d-flex align-items-center ${label ? "" : "d-none"}`.trim()}>
          <div className="position-relative">
            <span className="text-capitalize mb-1">{label}</span>
            <span className={`position-absolute text-danger rounded-circle bg-danger must ${must ? "" : "d-none"}`.trim()}></span>
          </div>
          <div
            className={`text-end ms-auto text-primary align-self-center ${hood ? "" : "d-none"}`.trim()}
            style={{ fontSize: "12px", marginTop: "0.15rem" }}
            dangerouslySetInnerHTML={{ __html: hood === false || hood == null ? "" : String(hood) }}
          />
        </label>

        <div className="input-group">
          <input
            ref={ref}
            id={inputId}
            className={`form-control ${className}`.trim()}
            type={showPassword ? "text" : "password"}
            value={value}
            maxLength={maxLength}
            readOnly={readonly}
            aria-describedby="basic-addon2"
            onChange={(e) => {
              const formatted = format(e.target.value);
              if (e.target.value !== formatted) e.target.value = formatted;
              onChange?.(e);
              onValueChange?.(formatted, e);
            }}
            {...rest}
          />
          <span className="input-group-text" id="basic-addon2" onClick={() => setShowPassword((v) => !v)} style={{ cursor: "pointer" }}>
            <i className={showPassword ? "bi bi-eye" : "bi bi-eye-slash"}></i>
          </span>
        </div>
        <div className={`position-absolute bottom-0 end-0 pe-1 text-secondary max ${max != null ? "" : "d-none"}`.trim()}>
          {maxCounter}
        </div>
      </div>
      <div id={`${inputId}Help`} className={`form-text mt-1 text-danger ${err ? "" : "d-none"}`.trim()}>
        {typeof err === "string" ? err : ""}
      </div>
    </div>
  );
}
