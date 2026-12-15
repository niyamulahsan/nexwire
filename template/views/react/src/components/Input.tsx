import { useEffect, useRef, type InputHTMLAttributes } from "react";
type Props = InputHTMLAttributes<HTMLInputElement> & { focus?: boolean };

export default function Input({ className = "", focus, ...rest }: Props) {
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => { if (focus) ref.current?.focus(); }, [focus]);
  return <input ref={ref} className={className || "form-control"} {...rest} />;
}
