import type { JSX } from "@solidjs/web";
import { omit } from "solid-js";

type Props = JSX.HTMLAttributes<HTMLDivElement> & { size?: string; text?: string; textsize?: string };

export default function Spinner(all: Props) {
  const props = all;
  const rest = omit(all, "size", "text", "textsize", "class");
  const size = () => props.size ?? "3rem";
  return (
    <div class={`h-100 ${props.class || ""}`.trim()} {...rest}>
      <div class="h-100 d-flex align-items-center justify-content-center">
        <div class="spinner-grow" style={{ width: size(), height: size() }} role="status">
          <span class="visually-hidden">Loading...</span>
        </div>
        <div class="fw-bold ms-2">
          {props.text ? (
            <span class={props.textsize || ""} style={{ "font-size": props.textsize || undefined }}>
              {props.text}
            </span>
          ) : (
            <span>Loading...</span>
          )}
        </div>
      </div>
    </div>
  );
}
