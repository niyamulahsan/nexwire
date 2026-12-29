import { createEffect, createSignal, Show } from "solid-js";
import { Portal } from "@solidjs/web";
import type { JSX } from "@solidjs/web";

export default function Refresh(props: { children?: JSX.Element }) {
  const [target, setTarget] = createSignal<HTMLElement | null>(null);
  createEffect(() => null, () => {
    setTarget(document.getElementById("refresh"));
  });
  return (
    <Show when={target()}>
      {(el) => <Portal mount={el()}>{props.children ?? null}</Portal>}
    </Show>
  );
}
