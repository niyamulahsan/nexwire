import { useEffect, useMemo, useRef, useState } from "react";
import { axios } from "@/plugins/axios";

type AnyRecord = Record<string, any>;
type Option = AnyRecord;
type FetchPack = {
  url?: string | null;
  data?: string | null;
  params?: AnyRecord;
  mapFn?: (x: AnyRecord) => AnyRecord;
  option?: ((value: unknown) => void | Promise<void>) | Array<(value: unknown) => void | Promise<void>>;
  reset?: boolean;
  reload?: boolean;
};

type Props = {
  fetched?: (payload: Record<string, any>) => any | Promise<any>;
  options?: Option[]; // local mode
  value?: any;
  onChange?: (value: any) => void;
  placeholder?: string;
  title?: string;
  label?: string;
  must?: boolean;
  err?: string | boolean;
  hood?: string | boolean;
  parentclass?: string;
  disabled?: boolean;
  defaultValue?: any;
  resetKey?: any;
};

function debounceFn<T extends (...args: any[]) => void>(fn: T, ms: number) {
  let t: any;
  return (...args: Parameters<T>) => { clearTimeout(t); t = setTimeout(() => fn(...args), ms); };
}

export default function Select({
  fetched,
  options,
  value,
  onChange,
  placeholder = "Search...",
  title,
  label,
  must,
  err,
  hood,
  parentclass = "mb-2",
  disabled,
  defaultValue = null,
  resetKey,
}: Props) {
  const localMode = Array.isArray(options);
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [all, setAll] = useState<Option[]>([]);
  const [page, setPage] = useState(0);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const loadRef = useRef<HTMLLIElement>(null);
  const observerRef = useRef<IntersectionObserver | null>(null);
  const lastPackRef = useRef<FetchPack | null>(null);
  const lastSearchRef = useRef("");
  const hooksRef = useRef<Array<(v: unknown) => void | Promise<void>>>([]);
  const skipNextEmptyRef = useRef(false);
  const size = 10;

  const source = localMode ? (options || []) : all;
  const filteredLocal = useMemo(() => {
    if (!localMode) return source;
    const s = search.trim().toLowerCase();
    if (!s) return source;
    return source.filter((o) => String(o?.title ?? o?.id ?? "").toLowerCase().includes(s));
  }, [localMode, source, search]);
  const list = localMode ? filteredLocal : all;
  const selected = useMemo(() => source.find((o) => (o?.id ?? o?.title) === value) ?? (defaultValue && (defaultValue?.id ?? defaultValue?.title) === value ? defaultValue : null), [source, value, defaultValue]);
  const hasNextPage = localMode ? false : all.length < total;

  const resetMe = () => { setAll([]); setPage(0); };

  const runHooks = async (val: unknown) => {
    for (const fn of hooksRef.current) await Promise.resolve(fn(val));
  };

  const fetchedDropdown = async (searchTerm: string, pack: FetchPack | null = null) => {
    const url = pack?.url ?? null;
    const dataKey = pack?.data ?? null;
    const params = pack?.params ?? {};
    const mapFn = pack?.mapFn ?? ((x: AnyRecord) => x);
    const reset = !!pack?.reset;
    const reload = !!pack?.reload;

    if (pack && "option" in pack) {
      const pOpt = pack.option;
      hooksRef.current = Array.isArray(pOpt) ? pOpt.filter((f) => typeof f === "function") as any : typeof pOpt === "function" ? [pOpt as any] : [];
    }

    lastPackRef.current = { url, dataKey: dataKey, params, mapFn } as any;
    // store full pack
    lastPackRef.current = { url, data: dataKey, params, mapFn, option: hooksRef.current as any };
    lastSearchRef.current = searchTerm ?? "";

    let nextPage = page;
    let base = all;
    if (reset) { nextPage = 0; base = []; setAll([]); }
    if (reload || (!searchTerm?.trim() && !reset && !reload && searchTerm !== "")) { /* noop */ }
    if (searchTerm?.trim() && !reset && !reload) { nextPage = 0; base = []; setAll([]); }
    nextPage = nextPage + 1;
    setPage(nextPage);

    if (!url || !dataKey) return;
    try {
      setLoading(true);
      const res = await axios.get(url, { params: params ? { ...params, page: nextPage, size, search: searchTerm } : { page: nextPage, size, search: searchTerm } });
      const payload = (res.data as any)[dataKey] as AnyRecord;
      const rows = Array.isArray(payload?.data) ? payload.data : [];
      setTotal(Number(payload?.total ?? 0));
      const options = rows.map((dt: any) => (dt == null ? null : mapFn(dt))).filter(Boolean);
      setAll((prev) => {
        const src = (reset || searchTerm?.trim()) ? base : prev;
        const merged = [...src];
        for (const opt of options) {
          const key = (opt as any)?.id ?? (opt as any)?.title ?? JSON.stringify(opt);
          if (!merged.some((o) => ((o as any)?.id ?? (o as any)?.title ?? JSON.stringify(o)) === key)) merged.push(opt);
        }
        return merged;
      });
    } finally {
      setLoading(false);
    }
  };

  const callParentFetched = async (searchTerm: string, opts: Partial<FetchPack> = {}) => {
    const maybePack = await fetched?.({ search: searchTerm, ...opts });
    if (maybePack && typeof maybePack === "object") await fetchedDropdown(searchTerm, { ...maybePack, ...opts });
  };

  const loadFirst = async () => {
    if (lastPackRef.current) await fetchedDropdown("", { ...lastPackRef.current, reset: true });
    else await callParentFetched("", { reset: true });
  };

  const debouncedSearch = useMemo(() => debounceFn(async (term: string) => {
    if (skipNextEmptyRef.current && !term.trim()) { skipNextEmptyRef.current = false; return; }
    if (term.trim()) {
      if (lastPackRef.current) await fetchedDropdown(term, { ...lastPackRef.current, reset: true });
      else await callParentFetched(term, { reset: true });
    } else {
      setPage(0);
      if (lastPackRef.current) await fetchedDropdown("", { ...lastPackRef.current, reset: true });
      else await callParentFetched("", { reset: true });
    }
  }, 400), [fetched, all, page]);

  useEffect(() => () => { debouncedSearch as any; }, []);

  useEffect(() => {
    const onDoc = (e: MouseEvent) => { if (!wrapRef.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);

  useEffect(() => {
    if (!open || !loadRef.current || !hasNextPage) return;
    observerRef.current?.disconnect();
    observerRef.current = new IntersectionObserver(async ([entry]) => {
      if (!entry.isIntersecting) return;
      if (lastPackRef.current) await fetchedDropdown(lastSearchRef.current, { ...lastPackRef.current });
      else await callParentFetched(lastSearchRef.current || "");
    });
    observerRef.current.observe(loadRef.current);
    return () => observerRef.current?.disconnect();
  }, [open, hasNextPage, all.length, total]);

  useEffect(() => { if (defaultValue) onChange?.(defaultValue?.id ?? defaultValue); }, []);

  useEffect(() => {
    if (resetKey === undefined) return;
    onChange?.("");
    runHooks(null);
    skipNextEmptyRef.current = true;
    if (resetKey == null) { lastPackRef.current = null; return; }
    callParentFetched("", { reload: true });
  }, [resetKey]);

  const onOpen = async () => {
    if (disabled) return;
    setOpen(true);
    if (!localMode && !all.length) await loadFirst();
  };

  const clear = async () => {
    resetMe();
    onChange?.("");
    setSearch("");
    skipNextEmptyRef.current = true;
    await runHooks(null);
  };

  return (
    <div className={parentclass}>
      {(label || title) ? (
        <label className="text-capitalize d-flex align-items-center mb-1">
          <div className="position-relative">
            <span className="text-capitalize">{label || title}</span>
            <span className={`position-absolute text-danger rounded-circle bg-danger must ${must ? "" : "d-none"}`.trim()}></span>
          </div>
          {hood ? <div className="text-uppercase w-100 text-end text-primary fw-semibold" style={{ fontSize: 12, marginTop: "0.15rem" }} dangerouslySetInnerHTML={{ __html: String(hood) }} /> : null}
        </label>
      ) : null}

      <div ref={wrapRef} className={`v-select vs--single ${open ? "vs--open vs--searching" : ""} ${disabled ? "vs--disabled" : ""}`}>
        <div className="vs__dropdown-toggle" onClick={onOpen}>
          <div className="vs__selected-options">
            {selected && !open ? <span className="vs__selected">{selected.title ?? String(selected.id ?? value)}</span> : null}
            <input
              className="vs__search"
              value={search}
              onChange={(e) => { setSearch(e.target.value); if (!open) setOpen(true); if (!localMode) debouncedSearch(e.target.value); }}
              onFocus={onOpen}
              placeholder={selected && !open ? "" : placeholder}
              readOnly={disabled}
            />
          </div>
          <div className="vs__actions">
            {(value !== "" && value != null) ? (
              <button type="button" className="vs__clear" title="Clear Selected" aria-label="Clear Selected" onClick={(e) => { e.stopPropagation(); clear(); }}>
                <svg xmlns="http://www.w3.org/2000/svg" width="10" height="10"><path d="M6.895455 5l2.842897-2.842898c.348864-.348863.348864-.914488 0-1.263636L9.106534.261648c-.348864-.348864-.914489-.348864-1.263636 0L5 3.104545 2.157102.261648c-.348863-.348864-.914488-.348864-1.263636 0L.261648.893466c-.348864.348864-.348864.914489 0 1.263636L3.104545 5 .261648 7.842898c-.348864.348863-.348864.914488 0 1.263636l.631818.631818c.348864.348864.914773.348864 1.263636 0L5 6.895455l2.842898 2.842897c.348863.348864.914772.348864 1.263636 0l.631818-.631818c.348864-.348864.348864-.914489 0-1.263636L6.895455 5z"></path></svg>
              </button>
            ) : null}
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="10" role="presentation" className="vs__open-indicator"><path d="M9.211364 7.59931l4.48338-4.867229c.407008-.441854.407008-1.158247 0-1.60046l-.73712-.80023c-.407008-.441854-1.066904-.441854-1.474243 0L7 5.198617 2.51662.33139c-.407008-.441853-1.066904-.441853-1.474243 0l-.737121.80023c-.407008.441854-.407008 1.158248 0 1.600461l4.48338 4.867228L7 10l2.211364-2.40069z"></path></svg>
          </div>
        </div>

        {open && (
          <ul className="vs__dropdown-menu" role="listbox" style={{ display: "block" }}>
            {list.map((o, i) => {
              const val = o?.id ?? o?.title;
              const active = val === value;
              return (
                <li key={i} role="option" className={`vs__dropdown-option ${active ? "vs__dropdown-option--selected" : ""}`}
                  onMouseDown={async (e) => { e.preventDefault(); onChange?.(val); setSearch(""); setOpen(false); await runHooks(o); }}>
                  {o?.title ?? String(val)}
                </li>
              );
            })}
            {loading ? <li className="vs__dropdown-option" style={{ opacity: .7 }}>Loading...</li> : null}
            {!loading && !list.length ? <li className="vs__no-options" style={{ padding: "6px 10px" }}>Sorry, no matching options.</li> : null}
            {!localMode && hasNextPage ? <li ref={loadRef} className="vs__dropdown-option" style={{ textAlign: "center", opacity: .7 }}>Loading more...</li> : null}
          </ul>
        )}
      </div>

      <div className={`form-text text-danger ${err ? "" : "d-none"}`} style={{ fontSize: "0.8rem" }}>{typeof err === "string" ? err : ""}</div>
    </div>
  );
}
