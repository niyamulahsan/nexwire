import { type ReactNode, useEffect, useState } from "react";
import { createPortal } from "react-dom";

export default function Refresh({ children }: { children?: ReactNode }) {
  const [target, setTarget] = useState<HTMLElement | null>(null);
  useEffect(() => {
    setTarget(document.getElementById("refresh"));
  }, []);
  if (!target) return null;
  return createPortal(children ?? null, target);
}
