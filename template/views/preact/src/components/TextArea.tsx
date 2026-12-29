import type { TargetedEvent, TextareaHTMLAttributes } from "preact";
import { useEffect, useRef } from "preact/hooks";

type Props = Omit<TextareaHTMLAttributes, "value" | "onChange"> & {
  value?: string | number;
  onChange?: (e: TargetedEvent<HTMLTextAreaElement, Event>) => void;
  onValueChange?: (value: string, e: TargetedEvent<HTMLTextAreaElement, Event>) => void;
  focus?: boolean;
  must?: boolean;
  err?: string | boolean;
  label?: string;
  placeholder?: string;
  topclass?: string;
};

export default function TextArea({
  value = "",
  onChange,
  onValueChange,
  focus,
  must,
  err,
  label = "",
  placeholder = "",
  topclass = "",
  id,
  maxLength,
  className = "",
  rows = 3,
  ...rest
}: Props) {
  const ref = useRef<HTMLTextAreaElement>(null);
  const inputId = id || "";
  const max = maxLength != null ? Number(maxLength) : null;

  useEffect(() => {
    if (!focus || !ref.current) return;
    ref.current.focus();
  }, [focus]);

  return (
    <div className={topclass ? `${topclass} position-relative` : ""}>
      <div className="position-relative">
        <div className="position-relative mb-1">
          <span className="text-capitalize">{label}</span>
          <span className={`position-absolute text-danger rounded-circle bg-danger must ${must ? "" : "d-none"}`.trim()}></span>
        </div>
        <div className="form-floating h-100">
          <textarea
            ref={ref}
            id={inputId}
            value={value}
            className={`form-control mb-0 h-100 ${className}`.trim()}
            maxLength={maxLength}
            aria-describedby={`${inputId}Help`}
            placeholder={placeholder || " "}
            rows={rows}
            onChange={(e) => {
              onChange?.(e);
              onValueChange?.((e.currentTarget as HTMLTextAreaElement).value, e);
            }}
            {...(rest as any)}
          />
          <label htmlFor={inputId} className={`d-block placeholder-label border-0 ${placeholder ? "" : "d-none"}`.trim()}>
            {placeholder}
          </label>
        </div>
        <label className={`position-absolute end-0 pe-1 text-secondary max ${max != null ? "" : "d-none"}`.trim()} style={{ top: 28 }}>
          {max != null ? max - String(value).length : ""}
        </label>
      </div>
      <div id={`${inputId}Help`} className={`form-text text-danger ${err ? "" : "d-none"}`.trim()}>
        {typeof err === "string" ? err : ""}
      </div>
    </div>
  );
}
