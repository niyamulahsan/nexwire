type Props = {
  value?: string;
  onChange?: (value: string) => void;
  label?: string;
  placeholder?: string;
  topclass?: string;
  must?: boolean;
  err?: string | boolean;
  mode?: "date" | "datetime" | "month" | "year";
  disabled?: boolean;
};

export default function Datepicker({
  value = "",
  onChange,
  label = "",
  placeholder = "",
  topclass = "",
  must,
  err,
  mode = "date",
  disabled,
}: Props) {
  const type = mode === "datetime" ? "datetime-local" : mode === "month" ? "month" : mode === "year" ? "number" : "date";
  return (
    <div className={topclass}>
      {label ? (
        <label className="d-flex align-items-center mb-1">
          <div className="position-relative">
            <span className="text-capitalize">{label}</span>
            <span className={`position-absolute text-danger rounded-circle bg-danger must ${must ? "" : "d-none"}`.trim()}></span>
          </div>
        </label>
      ) : null}
      <input
        type={type}
        className="form-control shadow-none"
        value={value}
        placeholder={placeholder || (mode === "year" ? "YYYY" : "")}
        disabled={disabled}
        min={mode === "year" ? 1900 : undefined}
        max={mode === "year" ? 2100 : undefined}
        onChange={(e) => onChange?.(e.target.value)}
      />
      <div className={`form-text text-danger ${err ? "" : "d-none"}`.trim()}>{typeof err === "string" ? err : ""}</div>
    </div>
  );
}
