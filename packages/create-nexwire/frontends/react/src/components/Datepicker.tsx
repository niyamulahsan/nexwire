import { useMemo } from "react";
import ReactDatePickerModule from "react-datepicker";

const ReactDatePicker: any = (ReactDatePickerModule as any).default ?? (ReactDatePickerModule as any);
import "react-datepicker/dist/react-datepicker.css";

type DateMode = "date" | "datetime" | "month" | "year";
type DateValue = string | number | Date | null | undefined;

type Props = {
  value?: DateValue;
  onChange?: (value: Date | null) => void;
  label?: string;
  placeholder?: string;
  topclass?: string;
  className?: string;
  must?: boolean;
  err?: string | boolean;
  hood?: string | boolean;
  mode?: DateMode;
  disabled?: boolean;
  readOnly?: boolean;
  id?: string;
};

function toDate(value: DateValue): Date | null {
  if (value == null || value === "") return null;
  if (value instanceof Date) return Number.isNaN(value.getTime()) ? null : value;
  if (typeof value === "number") {
    const d = new Date(value);
    return Number.isNaN(d.getTime()) ? null : d;
  }
  if (typeof value === "string") {
    // support YYYY-MM (month), YYYY, ISO/date strings
    if (/^\d{4}-\d{2}$/.test(value)) {
      const [y, m] = value.split("-").map(Number);
      return new Date(y, (m || 1) - 1, 1);
    }
    if (/^\d{4}$/.test(value)) return new Date(Number(value), 0, 1);
    const d = new Date(value);
    return Number.isNaN(d.getTime()) ? null : d;
  }
  return null;
}

function formatForMode(mode: DateMode) {
  switch (mode) {
    case "year":
      return "yyyy";
    case "month":
      return "MM/yyyy";
    case "datetime":
      return "dd/MM/yyyy hh:mm aa";
    default:
      return "dd/MM/yyyy";
  }
}

export default function Datepicker({
  value = null,
  onChange,
  label = "",
  placeholder = "",
  topclass = "",
  className = "form-control",
  must,
  err,
  hood,
  mode = "date",
  disabled,
  readOnly,
  id,
}: Props) {
  const selected = useMemo(() => toDate(value), [value]);
  const dateFormat = formatForMode(mode);
  const showTimeSelect = mode === "datetime";
  const showMonthYearPicker = mode === "month";
  const showYearPicker = mode === "year";

  return (
    <div className={topclass}>
      {label ? (
        <label className="text-capitalize d-flex align-items-center mb-1" htmlFor={id} style={{ display: label ? undefined : "none" }}>
          <div className="position-relative">
            <span className="text-capitalize" dangerouslySetInnerHTML={{ __html: label }} />
            <span className={`position-absolute text-danger rounded-circle bg-danger must ${must ? "" : "d-none"}`.trim()} style={{ width: 4, height: 4, top: 0, marginTop: 5, marginLeft: 2 }}></span>
          </div>
          <div
            className={`text-uppercase w-100 text-end text-primary fw-semibold ${hood ? "" : "d-none"}`.trim()}
            style={{ fontSize: "12px", marginTop: "0.15rem" }}
            dangerouslySetInnerHTML={{ __html: hood === false || hood == null ? "" : String(hood) }}
          />
        </label>
      ) : null}
      <ReactDatePicker
        id={id}
        selected={selected}
        onChange={(date: Date | null) => onChange?.(date)}
        className={className}
        placeholderText={placeholder}
        dateFormat={dateFormat}
        showTimeSelect={showTimeSelect}
        showMonthYearPicker={showMonthYearPicker}
        showYearPicker={showYearPicker}
        timeIntervals={15}
        disabled={disabled}
        readOnly={readOnly}
        autoComplete="off"
      />
      <div className={`form-text text-danger ${err ? "" : "d-none"}`.trim()} style={{ fontSize: "0.8rem" }}>
        {typeof err === "string" ? err : ""}
      </div>
    </div>
  );
}

