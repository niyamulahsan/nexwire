import type { JSX } from "@solidjs/web";
import { createMemo, omit } from "solid-js";

type DateMode = "date" | "datetime" | "month" | "year";
type DateValue = string | number | Date | null | undefined;

type Props = {
  value?: DateValue;
  onChange?: (value: Date | null) => void;
  label?: string;
  placeholder?: string;
  topclass?: string;
  class?: string;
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

function pad(n: number) {
  return String(n).padStart(2, "0");
}

function toInputValue(value: DateValue, mode: DateMode): string {
  const d = toDate(value);
  if (!d) return "";
  if (mode === "year") return String(d.getFullYear());
  if (mode === "month") return `${d.getFullYear()}-${pad(d.getMonth() + 1)}`;
  if (mode === "datetime")
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function fromInputValue(raw: string, mode: DateMode): Date | null {
  if (!raw) return null;
  if (mode === "year") return new Date(Number(raw), 0, 1);
  if (mode === "month") {
    const [y, m] = raw.split("-").map(Number);
    return new Date(y, (m || 1) - 1, 1);
  }
  const d = new Date(raw);
  return Number.isNaN(d.getTime()) ? null : d;
}

export default function Datepicker(all: Props) {
  const props = all;
  const mode = () => props.mode ?? "date";
  const inputType = () => {
    const m = mode();
    if (m === "datetime") return "datetime-local";
    if (m === "month") return "month";
    return "date";
  };
  const val = createMemo(() => toInputValue(props.value, mode()));
  return (
    <div class={props.topclass}>
      {props.label ? (
        <label class="text-capitalize d-flex align-items-center mb-1" for={props.id}>
          <div class="position-relative">
            <span class="text-capitalize">{props.label}</span>
            <span
              class={`position-absolute text-danger rounded-circle bg-danger must ${props.must ? "" : "d-none"}`.trim()}
              style={{ width: "4px", height: "4px", top: "0", "margin-top": "5px", "margin-left": "2px" }}
            ></span>
          </div>
          <div
            class={`text-uppercase w-100 text-end text-primary fw-semibold ${props.hood ? "" : "d-none"}`.trim()}
            style={{ "font-size": "12px", "margin-top": "0.15rem" }}
          >
            {props.hood === false || props.hood == null ? "" : String(props.hood)}
          </div>
        </label>
      ) : null}
      {mode() === "year" ? (
        <input
          id={props.id}
          type="number"
          class={props.class || "form-control"}
          placeholder={props.placeholder}
          value={val()}
          disabled={props.disabled}
          readonly={props.readOnly}
          onInput={(e: any) => props.onChange?.(fromInputValue(e.currentTarget.value, "year"))}
        />
      ) : (
        <input
          id={props.id}
          type={inputType()}
          class={props.class || "form-control"}
          placeholder={props.placeholder}
          value={val()}
          disabled={props.disabled}
          readonly={props.readOnly}
          onInput={(e: any) => props.onChange?.(fromInputValue(e.currentTarget.value, mode()))}
        />
      )}
      <div class={`form-text text-danger ${props.err ? "" : "d-none"}`.trim()} style={{ "font-size": "0.8rem" }}>
        {typeof props.err === "string" ? props.err : ""}
      </div>
    </div>
  );
}
