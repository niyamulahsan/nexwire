import type { AnchorHTMLAttributes, ComponentChildren } from "preact";

type Props = AnchorHTMLAttributes & {
  label?: string;
  icon?: string;
  to?: string | number;
  children?: ComponentChildren;
};

export default function Href({ label, icon, to = "#", className = "", children, ...rest }: Props) {
  const hasChildren = children !== undefined && children !== null && children !== false;
  return (
    <a href={String(to)} className={`d-flex align-items-center ${className}`.trim()} {...(rest as any)}>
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
    </a>
  );
}
