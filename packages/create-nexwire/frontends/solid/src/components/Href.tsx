import type { JSX } from "@solidjs/web";
import { omit } from "solid-js";

type Props = JSX.AnchorHTMLAttributes<HTMLAnchorElement> & {
  label?: string;
  icon?: string;
  to?: string | number;
};

export default function Href(all: Props) {
  const props = all;
  const rest = omit(all, "label", "icon", "to", "class", "children");
  const to = () => String(props.to ?? "#");
  return (
    <a href={to()} class={`d-flex align-items-center ${props.class || ""}`.trim()} {...rest}>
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
    </a>
  );
}
