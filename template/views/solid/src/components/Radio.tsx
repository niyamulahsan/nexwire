import type { JSX } from "@solidjs/web";
import { createUniqueId, omit } from "solid-js";

type Props = Omit<JSX.InputHTMLAttributes<HTMLInputElement>, "type" | "id"> & { id?: string | number; label?: string; topclass?: string };

export default function Radio(all: Props) {
  const props = all;
  const autoId = createUniqueId();
  const rest = omit(all, "id", "label", "topclass", "class");
  const inputId = () => (props.id !== undefined ? String(props.id) : autoId);
  return (
    <div class={`form-check ${props.topclass || ""}`.trim()}>
      <input id={inputId()} class={`form-check-input shadow-none ${props.class || ""}`.trim()} type="radio" {...rest} />
      {props.label ? (
        <label class="form-check-label" for={inputId()}>
          {props.label}
        </label>
      ) : null}
    </div>
  );
}
