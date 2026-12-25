type Option = { id?: string | number; title?: string; label?: string; value?: any; [k: string]: any };

type Props = {
  options?: Option[];
  value?: any;
  onChange?: (value: any, option?: Option | null) => void;
  placeholder?: string;
  label?: string;
  title?: string;
  must?: boolean;
  err?: string | boolean;
  parentclass?: string;
  disabled?: boolean;
  name?: string;
  id?: string;
};

export default function Select({
  options = [],
  value = "",
  onChange,
  placeholder = "Select...",
  label,
  title,
  must,
  err,
  parentclass = "",
  disabled,
  name,
  id
}: Props) {
  const normalized = options.map((o) => ({
    ...o,
    value: o.value ?? o.id ?? o.title,
    label: o.label ?? o.title ?? String(o.id ?? "")
  }));
  const selected = normalized.find((o) => String(o.value) === String(value)) ?? null;

  return (
    <div className={parentclass}>
      {label || title ? (
        <label htmlFor={id} className="text-capitalize d-flex align-items-center mb-1">
          <div className="position-relative">
            <span className="text-capitalize">{label || title}</span>
            <span className={`position-absolute text-danger rounded-circle bg-danger must ${must ? "" : "d-none"}`.trim()}></span>
          </div>
        </label>
      ) : null}

      <select
        id={id}
        name={name}
        className="form-select shadow-none"
        value={value ?? ""}
        disabled={disabled}
        onChange={(e) => {
          const val = (e.currentTarget as HTMLSelectElement).value;
          const opt = normalized.find((o) => String(o.value) === String(val)) ?? null;
          onChange?.(opt ? opt.value : val, opt);
        }}
      >
        <option value="">{placeholder}</option>
        {normalized.map((o, i) => (
          <option key={i} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>

      <div className={`form-text text-danger ${err ? "" : "d-none"}`} style={{ fontSize: "0.8rem" }}>
        {typeof err === "string" ? err : ""}
      </div>
    </div>
  );
}
