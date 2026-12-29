import type { JSX } from "@solidjs/web";
import { createUniqueId, omit } from "solid-js";

type Props = Omit<JSX.InputHTMLAttributes<HTMLInputElement>, "type"> & {
  vertical?: boolean;
  checked?: boolean | number;
  text?: string;
  blank?: string;
  topclass?: string;
};

export default function Switch(all: Props) {
  const props = all;
  const rest = omit(all, "vertical", "checked", "text", "blank", "topclass", "class", "id");
  const autoId = createUniqueId();
  const inputId = () => props.id ?? autoId;
  const isChecked = () => Boolean(props.checked);
  const wrapperClass = () => (props.vertical ? `text-center ${props.topclass || ""}`.trim() : "");
  const status = () => (isChecked() ? props.text || "" : props.blank || "");
  const indicatorClass = () => (isChecked() ? "bg-success" : "bg-danger");
  return (
    <div class={wrapperClass()}>
      <label for={inputId()} class={props.vertical ? "form-check-label d-block" : "d-none"}>
        <div class="d-flex justify-content-center">
          <span>{status()}</span>
          <div class={`rounded-circle ${indicatorClass()} indicator`}></div>
        </div>
      </label>
      <div class="form-check form-switch d-inline-block">
        <input
          id={inputId()}
          class={`form-check-input shadow-none border-primary ${props.class || ""}`.trim()}
          type="checkbox"
          checked={isChecked()}
          {...rest}
        />
        <label for={inputId()} class={props.vertical ? "d-none" : "form-check-label"}>
          <div class="d-flex justify-content-center">
            <span>{status()}</span>
            <div class={`rounded-circle ${indicatorClass()} indicator`}></div>
          </div>
        </label>
      </div>
    </div>
  );
}
