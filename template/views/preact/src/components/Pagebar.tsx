import type { ComponentChildren } from "preact";
import { createPortal } from "preact";
import { useEffect, useState } from "preact/hooks";

type Props = { title?: string; children?: ComponentChildren };

export default function Pagebar({ title, children }: Props) {
  const [target, setTarget] = useState<HTMLElement | null>(null);
  useEffect(() => {
    setTarget(document.getElementById("pagebar"));
  }, []);
  if (!target) return null;
  return createPortal(children ?? (title ? <p className="m-0">{title}</p> : null), target);
}
