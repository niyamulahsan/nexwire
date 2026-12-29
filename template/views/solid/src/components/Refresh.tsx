import type { JSX } from "@solidjs/web";
import { Portal } from "@solidjs/web";
import { createEffect, createSignal, Show } from "solid-js";

export default function Refresh(props: { children?: JSX.Element }) {
  const [target, setTarget] = createSignal<HTMLElement | null>(null);
  createEffect(
    () => null,
    () => {
      setTarget(document.getElementById("refresh"));
    }
  );
  return <Show when={target()}>{(el) => <Portal mount={el()}>{props.children ?? null}</Portal>}</Show>;
}
