import type { JSX } from "@solidjs/web";
import { Portal } from "@solidjs/web";
import { createEffect, createSignal, Show } from "solid-js";

type Props = { title?: string; children?: JSX.Element };

export default function Pagebar(props: Props) {
  const [target, setTarget] = createSignal<HTMLElement | null>(null);
  createEffect(
    () => null,
    () => {
      setTarget(document.getElementById("pagebar"));
    }
  );
  return (
    <Show when={target()}>
      {(el) => <Portal mount={el()}>{props.children ?? (props.title ? <p class="m-0">{props.title}</p> : null)}</Portal>}
    </Show>
  );
}
