import type { ButtonHTMLAttributes, ReactNode } from "react";

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  label?: string;
  icon?: string;
  children?: ReactNode;
  type?: "button" | "submit" | "reset";
};

export default function Button({ label, icon, className = "", children, type = "button", ...rest }: Props) {
  const hasChildren = children !== undefined && children !== null && children !== false;
  return (
    <button type={type} className={`${className} shadow-none`.trim()} {...rest}>
      {hasChildren ? (
        children
      ) : (
        <>
          {label ? <span className={`text-capitalize${icon ? " me-1" : ""}`}>{label}</span> : null}
          {icon ? (
            <span>
              <i className={icon}></i>
            </span>
          ) : null}
        </>
      )}
    </button>
  );
}
