import { For, omit } from "solid-js";

type Option = { id?: string | number; title?: string; label?: string; value?: any; [k: string]: any };
type Props = {
  options?: Option[];
  value?: any;
  onChange?: (value: any, option?: Option | null) => void;
  placeholder?: string;
  label?: string;
  title?: string;
  must?: boolean;
  err?: string | boolean;
  parentclass?: string;
  disabled?: boolean;
  name?: string;
  id?: string;
};

export default function Select(all: Props) {
  const props = all;
  const normalized = () =>
    (props.options || []).map((o: Option) => ({
      ...o,
      value: o.value ?? o.id ?? o.title,
      label: o.label ?? o.title ?? String(o.id ?? "")
    }));
  return (
    <div class={props.parentclass || ""}>
      {props.label || props.title ? (
        <label for={props.id} class="text-capitalize d-flex align-items-center mb-1">
          <div class="position-relative">
            <span class="text-capitalize">{props.label || props.title}</span>
            <span class={`position-absolute text-danger rounded-circle bg-danger must ${props.must ? "" : "d-none"}`.trim()}></span>
          </div>
        </label>
      ) : null}
      <select
        id={props.id}
        name={props.name}
        class="form-select shadow-none"
        value={props.value ?? ""}
        disabled={props.disabled}
        onChange={(e: any) => {
          const val = e.currentTarget.value;
          const opt = normalized().find((o: any) => String(o.value) === String(val)) ?? null;
          props.onChange?.(opt ? opt.value : val, opt);
        }}
      >
        <option value="">{props.placeholder ?? "Select..."}</option>
        <For each={normalized()}>{(o) => <option value={o.value}>{o.label}</option>}</For>
      </select>
      <div class={`form-text text-danger ${props.err ? "" : "d-none"}`} style={{ "font-size": "0.8rem" }}>
        {typeof props.err === "string" ? props.err : ""}
      </div>
    </div>
  );
}
