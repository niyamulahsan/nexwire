import type { HTMLAttributes } from "preact";

type Props = HTMLAttributes<HTMLDivElement> & {
  size?: string;
  text?: string;
  textsize?: string;
};

export default function Spinner({ size = "3rem", text = "", textsize = "", className = "", ...rest }: Props) {
  return (
    <div className={`h-100 ${className}`.trim()} {...rest}>
      <div className="h-100 d-flex align-items-center justify-content-center">
        <div className="spinner-grow" style={{ width: size, height: size }} role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
        <div className="fw-bold ms-2">
          {text ? (
            <span className={textsize} style={{ fontSize: textsize || undefined }}>
              {text}
            </span>
          ) : (
            <span>Loading...</span>
          )}
        </div>
      </div>
    </div>
  );
}
