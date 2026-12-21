import { type ReactNode, useEffect, useState } from "react";
import { createPortal } from "react-dom";

type Props = { title?: string; children?: ReactNode };

export default function Pagebar({ title, children }: Props) {
  const [target, setTarget] = useState<HTMLElement | null>(null);
  useEffect(() => {
    setTarget(document.getElementById("pagebar"));
  }, []);
  if (!target) return null;
  return createPortal(children ?? (title ? <p className="m-0">{title}</p> : null), target);
}
