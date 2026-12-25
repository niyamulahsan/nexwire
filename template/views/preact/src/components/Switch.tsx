import type { InputHTMLAttributes } from "preact";
import { useId } from "preact/hooks";

type Props = Omit<InputHTMLAttributes, "type"> & {
  vertical?: boolean;
  checked?: boolean | number;
  text?: string;
  blank?: string;
  topclass?: string;
};

export default function Switch({
  vertical = false,
  checked = false,
  text = "",
  blank = "",
  topclass = "",
  className = "",
  id,
  ...rest
}: Props) {
  const autoId = useId();
  const inputId = id ?? autoId;
  const isChecked = Boolean(checked);
  const wrapperClass = vertical ? `text-center ${topclass}`.trim() : "";
  const status = isChecked ? text : blank;
  const indicatorClass = isChecked ? "bg-success" : "bg-danger";

  return (
    <div className={wrapperClass}>
      <label htmlFor={inputId} className={vertical ? "form-check-label d-block" : "d-none"}>
        <div className="d-flex justify-content-center">
          <span>{status}</span>
          <div className={`rounded-circle ${indicatorClass} indicator`}></div>
        </div>
      </label>
      <div className="form-check form-switch d-inline-block">
        <input
          id={inputId}
          className={`form-check-input shadow-none border-primary ${className}`.trim()}
          type="checkbox"
          checked={isChecked}
          {...(rest as any)}
        />
        <label htmlFor={inputId} className={vertical ? "d-none" : "form-check-label"}>
          <div className="d-flex justify-content-center">
            <span>{status}</span>
            <div className={`rounded-circle ${indicatorClass} indicator`}></div>
          </div>
        </label>
      </div>
    </div>
  );
}
