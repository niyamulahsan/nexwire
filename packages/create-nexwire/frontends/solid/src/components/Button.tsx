import type { JSX } from "@solidjs/web";
import { omit } from "solid-js";

type Props = JSX.ButtonHTMLAttributes<HTMLButtonElement> & {
  label?: string;
  icon?: string;
  type?: "button" | "submit" | "reset";
};

export default function Button(all: Props) {
  const props = all;
  const rest = omit(all, "label", "icon", "class", "children", "type");
  const type = () => props.type ?? "button";
  return (
    <button type={type()} class={`${props.class || ""} shadow-none`.trim()} {...rest}>
      {props.children ?? (
        <>
          {props.label ? <span class={`text-capitalize${props.icon ? " me-1" : ""}`}>{props.label}</span> : null}
          {props.icon ? (
            <span>
              <i class={props.icon}></i>
            </span>
          ) : null}
        </>
      )}
    </button>
  );
}
