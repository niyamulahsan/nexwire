import { useState, type InputHTMLAttributes } from "react";
type Props = InputHTMLAttributes<HTMLInputElement>;

export default function InputPasswordToggle({ className = "", ...rest }: Props) {
  const [show, setShow] = useState(false);
  return (
    <div className="input-group">
      <input type={show ? "text" : "password"} className={className || "form-control"} {...rest} />
      <span className="input-group-text" id="basic-addon2" onClick={() => setShow((s) => !s)}>
        <i className={show ? "bi bi-eye" : "bi bi-eye-slash"}></i>
      </span>
    </div>
  );
}
