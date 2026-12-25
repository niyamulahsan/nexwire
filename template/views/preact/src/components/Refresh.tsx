import type { ComponentChildren } from "preact";
import { createPortal } from "preact";
import { useEffect, useState } from "preact/hooks";

export default function Refresh({ children }: { children?: ComponentChildren }) {
  const [target, setTarget] = useState<HTMLElement | null>(null);
  useEffect(() => {
    setTarget(document.getElementById("refresh"));
  }, []);
  if (!target) return null;
  return createPortal(children ?? null, target);
}
