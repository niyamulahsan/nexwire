import { For } from "solid-js";

type Props = {
  navigate: (overrides?: { page?: number; size?: string | number; search?: string }) => void;
  isOptions?: boolean;
  option?: Array<string | number>;
  selectedoption?: string | number;
};

export default function SelectOpption(props: Props) {
  return (
    <div
      class={`d-flex align-items-center justify-content-center justify-content-md-start mb-2 mb-md-0 ${(props.isOptions ?? true) ? "" : "d-none"}`.trim()}
    >
      Show
      <select
        value={props.selectedoption ?? ""}
        class="form-select shadow-none w-auto mx-2"
        onChange={(e: any) => {
          const target = e.currentTarget as HTMLSelectElement;
          const val = target.options[target.selectedIndex]?.value;
          props.navigate({ size: val });
        }}
      >
        <For each={props.option || []}>{(val) => <option value={val}>{val}</option>}</For>
      </select>
      entries
    </div>
  );
}
