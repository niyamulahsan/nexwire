type Props = {
  navigate: (overrides?: { page?: number; size?: string | number; search?: string }) => void;
  isOptions?: boolean;
  option?: Array<string | number>;
  selectedoption?: string | number;
};

export default function SelectOpption({ navigate, isOptions = true, option = [], selectedoption }: Props) {
  return (
    <div
      className={`d-flex align-items-center justify-content-center justify-content-md-start mb-2 mb-md-0 ${isOptions ? "" : "d-none"}`.trim()}
    >
      Show
      <select
        value={selectedoption ?? ""}
        className="form-select shadow-none w-auto mx-2"
        onChange={(e) => {
          const target = e.target as HTMLSelectElement;
          const val = target.options[target.selectedIndex]?.value;
          navigate({ page: 1, size: val });
        }}
      >
        {option.map((val, i) => (
          <option key={i} value={val}>
            {val}
          </option>
        ))}
      </select>
      entries
    </div>
  );
}
