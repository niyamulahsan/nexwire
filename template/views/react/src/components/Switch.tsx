import type { InputHTMLAttributes } from "react";

type Props = Omit<InputHTMLAttributes<HTMLInputElement>, "type"> & {
  vertical?: boolean;
  checked?: boolean | number;
  text?: string;
  blank?: string;
  topclass?: string;
};

export default function Switch({ vertical = false, checked = false, text = "", blank = "", topclass = "", className = "", ...rest }: Props) {
  const isChecked = Boolean(checked);
  const wrapperClass = vertical ? `text-center ${topclass}`.trim() : "";
  const status = isChecked ? text : blank;
  const indicatorClass = isChecked ? "bg-success" : "bg-danger";

  return (
    <div className={wrapperClass}>
      <label className={vertical ? "form-check-label d-block" : "d-none"}>
        <div className="d-flex justify-content-center">
          <span>{status}</span>
          <div className={`rounded-circle ${indicatorClass} indicator`}></div>
        </div>
      </label>
      <div className="form-check form-switch d-inline-block">
        <input
          className={`form-check-input shadow-none border-primary ${className}`.trim()}
          type="checkbox"
          checked={isChecked}
          {...rest}
        />
        <label className={vertical ? "d-none" : "form-check-label"}>
          <div className="d-flex justify-content-center">
            <span>{status}</span>
            <div className={`rounded-circle ${indicatorClass} indicator`}></div>
          </div>
        </label>
      </div>
    </div>
  );
}
