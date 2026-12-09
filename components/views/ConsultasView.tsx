"use client";

import { useMemo, useState } from "react";
import { ArrowDown, ArrowUp, Check, Copy, Download, Search } from "lucide-react";
import { Attribution, Segmented, Select } from "@/components/data/Controls";
import {
  BUSINESS_OPTIONS, LEVEL_OPTIONS, PROPERTY_OPTIONS, formatCop, formatMonth, formatNumber, marketPath, useOpenData,
  type BusinessType, type Level, type Market, type MarketItem, type PropertyType,
} from "@/lib/bogota-apartments/open-data";
import { copyToClipboard } from "@/lib/bogota-apartments/copy-to-clipboard";
import { API_BASE_URL } from "@/lib/bogota-apartments/site";

const COLUMNS = [
  { key: "zone_name", label: "Zona" },
  { key: "median_price_m2_cop", label: "Precio / m²" },
  { key: "median_price_cop", label: "Precio mediano" },
  { key: "listings_count", label: "Avisos" },
] as const;
type SortKey = (typeof COLUMNS)[number]["key"];

function downloadCsv(rows: MarketItem[], name: string) {
  const keys = ["zone_slug", "zone_name", "parent_zone", "status", "listings_count", "median_price_cop", "median_price_m2_cop"] as const;
  const csv = [keys.join(","), ...rows.map((row) => keys.map((key) => `"${String(row[key] ?? "").replace(/"/g, '""')}"`).join(","))].join("\n");
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  const link = Object.assign(document.createElement("a"), { href: url, download: `${name}.csv` });
  link.click();
  URL.revokeObjectURL(url);
}

export function ConsultasView() {
  const [business, setBusiness] = useState<BusinessType>("sale");
  const [property, setProperty] = useState<PropertyType>("all");
  const [level, setLevel] = useState<Level>("localidad");
  const [stratum, setStratum] = useState("all");
  const [localidad, setLocalidad] = useState("");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<{ key: SortKey; ascending: boolean }>({ key: "median_price_m2_cop", ascending: false });
  const [copied, setCopied] = useState(false);

  const path = marketPath({ level, business_type: business, property_type: property, stratum, localidad });
  const { data, error } = useOpenData<Market>(path);
  const localidades = useOpenData<Market>(marketPath({ level: "localidad", business_type: "sale", property_type: "all" }));

  const rows = useMemo(() => {
    const term = search.trim().toLocaleLowerCase("es");
    return (data?.data ?? [])
      .filter((row) => row.zone_name.toLocaleLowerCase("es").includes(term))
      .sort((a, b) => {
        const x = a[sort.key], y = b[sort.key];
        // Las zonas sin cifra van siempre al final.
        if (x === null || y === null) return x === y ? 0 : x === null ? 1 : -1;
        const order = typeof x === "string" ? x.localeCompare(String(y), "es") : x - Number(y);
        return sort.ascending ? order : -order;
      });
  }, [data, search, sort]);

  const changeLevel = (next: Level) => {
    setLevel(next);
    // Por barrio no se publican casas ni estrato.
    if (next === "barrio") {
      setStratum("all");
      if (property === "house") setProperty("all");
    }
  };

  const copy = async () => {
    if (await copyToClipboard(`${API_BASE_URL}${path}`)) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  const action = "inline-flex items-center gap-2 rounded-full border border-white/10 px-4 py-2.5 text-sm text-slate-300 transition-colors enabled:hover:border-white/30 enabled:hover:text-white disabled:opacity-30";

  return (
    <div className="bg-[#07111d] text-white">
      <div className="mx-auto max-w-[1480px] px-5 pb-24 sm:px-8 lg:px-12">
        <header className="py-10 lg:py-16">
          <h1 className="text-4xl font-light tracking-[-.04em] sm:text-6xl">Consultas</h1>
          <p className="mt-4 max-w-xl text-slate-400">Compara precios y avisos por localidad o barrio.</p>
        </header>

        <div className="flex flex-wrap gap-2 border-t border-white/10 pt-8">
          <Segmented label="Tipo de negocio" value={business} options={BUSINESS_OPTIONS} onChange={setBusiness} />
          <Segmented label="Tipo de inmueble" value={property} options={PROPERTY_OPTIONS} onChange={setProperty} disabled={level === "barrio" ? ["house"] : []} />
          <Segmented label="Nivel de detalle" value={level} options={LEVEL_OPTIONS} onChange={changeLevel} />
          <Select label="Estrato" value={stratum} onChange={setStratum} disabled={level === "barrio"} options={[
            { value: "all", label: "Todos los estratos" },
            ...["1", "2", "3", "4", "5", "6"].map((value) => ({ value, label: `Estrato ${value}` })),
          ]} />
          <Select label="Localidad" value={localidad} onChange={setLocalidad} options={[
            { value: "", label: "Todas las localidades" },
            ...(localidades.data?.data.map((item) => ({ value: item.zone_slug, label: item.zone_name })) ?? []),
          ]} />
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
          <label className="flex min-w-0 items-center gap-3 border-b border-white/15 py-2 focus-within:border-white/50">
            <Search size={15} className="text-slate-500" aria-hidden />
            <input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Buscar zona" aria-label="Buscar zona" className="w-52 bg-transparent text-sm outline-none placeholder:text-slate-500" />
          </label>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={copy} className={action}>{copied ? <Check size={14} aria-hidden /> : <Copy size={14} aria-hidden />}{copied ? "Copiado" : "Copiar URL de la API"}</button>
            <button type="button" disabled={!rows.length} onClick={() => downloadCsv(rows, `bogota_${level}_${business}_${data?.meta.month}`)} className={action}><Download size={14} aria-hidden />Descargar CSV</button>
          </div>
        </div>

        {!data || !rows.length ? (
          <p role="status" className="py-24 text-center text-sm text-slate-400">{error ?? (data ? "No hay zonas que coincidan." : "Cargando datos…")}</p>
        ) : (
          <div className="mt-6 max-h-[70dvh] overflow-auto">
            <table className="w-full min-w-[640px] text-sm">
              <thead className="sticky top-0 bg-[#07111d] text-xs text-slate-400">
                <tr>
                  {COLUMNS.map((column, index) => {
                    const active = sort.key === column.key;
                    const Arrow = sort.ascending ? ArrowUp : ArrowDown;
                    return (
                      <th key={column.key} aria-sort={active ? (sort.ascending ? "ascending" : "descending") : "none"} className={`border-b border-white/15 py-4 font-normal ${index ? "text-right" : "text-left"}`}>
                        <button type="button" onClick={() => setSort({ key: column.key, ascending: active ? !sort.ascending : column.key === "zone_name" })} className={`inline-flex items-center gap-1.5 hover:text-white ${active ? "text-white" : ""}`}>
                          {column.label}{active && <Arrow size={12} aria-hidden />}
                        </button>
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody className="tabular-nums">
                {rows.map((row) => (
                  <tr key={row.zone_slug} className="border-b border-white/[.07] hover:bg-white/[.03]">
                    <td className="py-4">{row.zone_name}{row.status !== "published" && <span className="ml-3 text-xs text-slate-500">Muestra insuficiente</span>}</td>
                    <td className="text-right">{formatCop(row.median_price_m2_cop)}</td>
                    <td className="text-right text-slate-300">{formatCop(row.median_price_cop)}</td>
                    <td className="text-right text-slate-400">{formatNumber(row.listings_count)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <div className="mt-6"><Attribution month={data && formatMonth(data.meta.month)} /></div>
      </div>
    </div>
  );
}
