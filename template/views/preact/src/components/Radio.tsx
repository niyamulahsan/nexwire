import type { InputHTMLAttributes } from "preact";

type Props = Omit<InputHTMLAttributes, "type" | "id"> & {
  id?: string | number;
  label?: string;
  topclass?: string;
};

export default function Radio({ id, label, topclass = "", className = "", ...rest }: Props) {
  const inputId = id !== undefined ? String(id) : undefined;
  return (
    <div className={`form-check ${topclass}`.trim()}>
      <input id={inputId} className={`form-check-input shadow-none ${className}`.trim()} type="radio" {...(rest as any)} />
      {label ? (
        <label className="form-check-label" htmlFor={inputId}>
          {label}
        </label>
      ) : null}
    </div>
  );
}
