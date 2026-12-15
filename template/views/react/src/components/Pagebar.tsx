import { useEffect, useState } from "react";
import { createPortal } from "react-dom";

export default function Pagebar({ title, children }: { title?: string; children?: React.ReactNode }) {
  const [target, setTarget] = useState<HTMLElement | null>(null);
  useEffect(() => { setTarget(document.getElementById("pagebar")); }, []);
  if (!target) return null;
  return createPortal(children ?? <span>{title}</span>, target);
}
