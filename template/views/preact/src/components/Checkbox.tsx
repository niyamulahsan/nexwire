import type { InputHTMLAttributes } from "preact";

type Props = Omit<InputHTMLAttributes, "type" | "id"> & {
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
          onCheckedChange?.((e.currentTarget as HTMLInputElement).checked);
        }}
        {...(rest as any)}
      />
      {label ? (
        <label className="form-check-label" htmlFor={inputId}>
          {label}
        </label>
      ) : null}
    </div>
  );
}
