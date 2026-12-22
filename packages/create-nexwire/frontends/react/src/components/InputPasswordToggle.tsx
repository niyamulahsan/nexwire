import { type InputHTMLAttributes, useEffect, useMemo, useRef, useState } from "react";

type Props = Omit<InputHTMLAttributes<HTMLInputElement>, "value" | "onChange" | "type" | "maxLength"> & {
  must?: boolean;
  err?: string | boolean;
  value?: string | number;
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onValueChange?: (value: string | number) => void;
  label?: string;
  topclass?: string;
  maxLength?: number | string;
  id?: string;
  focus?: boolean;
};

export default function InputPasswordToggle({
  must,
  err = false,
  value = "",
  onChange,
  onValueChange,
  label = "",
  topclass = "",
  maxLength,
  id,
  focus,
  ...rest
}: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const uid = useMemo(() => Math.random().toString(36).slice(2, 9), []);
  const inputId = id || `pw-${uid}`;
  const toggleId = `${inputId}-toggle`;

  const max = maxLength != null ? Number(maxLength) : null;
  const maxCounter = max == null ? "" : String(max - String(value).length);

  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    if (!focus) return;
    inputRef.current?.focus({ preventScroll: true });
  }, [focus]);

  return (
    <div className={topclass}>
      <div className="position-relative">
        <label htmlFor={inputId} className={`d-flex align-items-center mb-1 ${label ? "" : "d-none"}`.trim()}>
          <div className="position-relative">
            <span className="text-capitalize">{label}</span>
            <span
              className={`position-absolute text-danger rounded-circle bg-danger must ${must ? "" : "d-none"}`.trim()}
              style={{ width: 4, height: 4, marginLeft: 2, marginTop: 5 }}
            ></span>
          </div>
        </label>

        <div className="position-relative flex-grow-1">
          <div className="input-group">
            <input
              ref={inputRef}
              id={inputId}
              className="form-control rounded-end-0"
              type={showPassword ? "text" : "password"}
              value={value}
              maxLength={max ?? undefined}
              aria-describedby={toggleId}
              onChange={(e) => {
                onChange?.(e);
                onValueChange?.(e.target.value);
              }}
              {...rest}
            />
            <button
              id={toggleId}
              className="input-group-text"
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              aria-label="Toggle password visibility"
            >
              <i className={showPassword ? "bi bi-eye" : "bi bi-eye-slash"}></i>
            </button>
          </div>
          <div
            className={`position-absolute bottom-0 end-0 max text-muted ${max != null ? "" : "d-none"}`.trim()}
            style={{ fontSize: "0.6rem", zIndex: 5, paddingRight: "2.75rem" }}
          >
            {maxCounter}
          </div>
        </div>

        <div id={`${inputId}Help`} className={`form-text text-danger ${err ? "" : "d-none"}`.trim()}>
          {typeof err === "string" ? err : ""}
        </div>
      </div>
    </div>
  );
}
