import type { JSX } from "@solidjs/web";
import { createUniqueId, omit } from "solid-js";

type Props = Omit<JSX.InputHTMLAttributes<HTMLInputElement>, "type" | "id"> & {
  id?: string | number;
  label?: string;
  topclass?: string;
  onCheckedChange?: (checked: boolean) => void;
};

export default function Checkbox(all: Props) {
  const props = all;
  const autoId = createUniqueId();
  const rest = omit(all, "id", "label", "topclass", "class", "onChange", "onCheckedChange");
  const inputId = () => (props.id !== undefined ? String(props.id) : autoId);
  return (
    <div class={`form-check ${props.topclass || ""}`.trim()}>
      <input
        id={inputId()}
        class={`form-check-input shadow-none ${props.class || ""}`.trim()}
        type="checkbox"
        onChange={(e: any) => {
          (props.onChange as any)?.(e);
          props.onCheckedChange?.(e.currentTarget.checked);
        }}
        {...rest}
      />
      {props.label ? (
        <label class="form-check-label" for={inputId()}>
          {props.label}
        </label>
      ) : null}
    </div>
  );
}
