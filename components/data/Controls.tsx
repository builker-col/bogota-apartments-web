export function Segmented<T extends string>({ label, value, options, onChange, disabled = [] }: {
  label: string;
  value: T;
  options: readonly { value: T; label: string }[];
  onChange: (value: T) => void;
  disabled?: T[];
}) {
  return (
    <div role="group" aria-label={label} className="flex shrink-0 rounded-full border border-white/10 p-1">
      {options.map((option) => (
        <button key={option.value} type="button" onClick={() => onChange(option.value)} aria-pressed={value === option.value} disabled={disabled.includes(option.value)} className={`rounded-full px-3.5 py-1.5 text-sm transition-colors disabled:cursor-not-allowed disabled:opacity-30 ${value === option.value ? "bg-white text-[#07111d]" : "text-slate-400 enabled:hover:text-white"}`}>
          {option.label}
        </button>
      ))}
    </div>
  );
}

export function Select({ label, value, options, onChange, disabled }: {
  label: string;
  value: string;
  options: { value: string; label: string }[];
  onChange: (value: string) => void;
  disabled?: boolean;
}) {
  return (
    <select aria-label={label} value={value} disabled={disabled} onChange={(event) => onChange(event.target.value)} className="shrink-0 rounded-full border border-white/10 bg-[#07111d] px-4 py-2.5 text-sm text-slate-300 disabled:opacity-30">
      {options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
    </select>
  );
}

export function Attribution({ month }: { month?: string }) {
  return (
    <p className="text-xs leading-relaxed text-slate-500">
      Fuente: InmoData · CC BY 4.0{month && ` · Corte: ${month}`}. Precios de oferta, no de cierre. Geometrías: IDECA.
    </p>
  );
}
