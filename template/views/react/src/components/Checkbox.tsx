import type { InputHTMLAttributes } from "react";

type Props = Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "id"> & {
  id?: string | number;
  label?: string;
  topclass?: string;
  onCheckedChange?: (checked: boolean) => void;
};

export default function Checkbox({ id, label, topclass = "", className = "", onChange, onCheckedChange, ...rest }: Props) {
  const inputId = id !== undefined ? String(id) : undefined;
  return (
    <div className={`form-check ${topclass}`.trim()}>
      <input
        id={inputId}
        className={`form-check-input shadow-none ${className}`.trim()}
        type="checkbox"
        onChange={(e) => {
          onChange?.(e);
          onCheckedChange?.(e.target.checked);
        }}
        {...rest}
      />
      {label ? (
        <label className="form-check-label" htmlFor={inputId}>
          {label}
        </label>
      ) : null}
    </div>
  );
}
