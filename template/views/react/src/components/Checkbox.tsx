type Props = { id: string; label?: string; checked?: boolean; onChange?: (v: boolean) => void };
export default function Checkbox({ id, label, checked, onChange }: Props) {
  return (
    <div className="form-check">
      <input className="form-check-input" type="checkbox" id={id} checked={!!checked} onChange={(e) => onChange?.(e.target.checked)} />
      {label ? <label className="form-check-label" htmlFor={id}>{label}</label> : null}
    </div>
  );
}
