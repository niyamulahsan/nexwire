import type { ButtonHTMLAttributes, ReactNode } from "react";
type Props = ButtonHTMLAttributes<HTMLButtonElement> & { label?: string; icon?: string; children?: ReactNode };

export default function Button({ label, icon, className = "", children, ...rest }: Props) {
  return (
    <button className={`${className} shadow-none`} {...rest}>
      {icon ? <i className={icon + (label ? " me-1" : "")}></i> : null}
      {label ?? children}
    </button>
  );
}
