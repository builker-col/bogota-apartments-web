"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { formatCop, formatMonth, formatNumber, marketPath, useOpenData, type Market } from "@/lib/bogota-apartments/open-data";

/** Cifras del último corte publicado, para la portada. */
export function CityNow() {
  const sale = useOpenData<Market>(marketPath({ level: "city", business_type: "sale", property_type: "all" }));
  const rent = useOpenData<Market>(marketPath({ level: "city", business_type: "rent", property_type: "all" }));
  const zones = useOpenData<Market>(marketPath({ level: "localidad", business_type: "sale", property_type: "all" }));

  const top = [...(zones.data?.data ?? [])]
    .sort((a, b) => (b.median_price_m2_cop ?? 0) - (a.median_price_m2_cop ?? 0))
    .slice(0, 5);
  const max = top[0]?.median_price_m2_cop ?? 1;
  const saleCity = sale.data?.data[0];
  const rentCity = rent.data?.data[0];

  const figures = [
    { label: "Venta, por m²", value: formatCop(saleCity?.median_price_m2_cop) },
    { label: "Arriendo mensual, por m²", value: formatCop(rentCity?.median_price_m2_cop) },
    { label: "Avisos de venta", value: saleCity ? formatNumber(saleCity.listings_count) : "—" },
    { label: "Avisos de arriendo", value: rentCity ? formatNumber(rentCity.listings_count) : "—" },
  ];
  const error = sale.error ?? rent.error ?? zones.error;

  return (
    <section className="border-t border-white/10" aria-labelledby="city-now">
      <div className="mx-auto max-w-[1480px] px-5 py-24 sm:px-8 lg:px-12 lg:py-32">
        <h2 id="city-now" className="text-3xl font-light tracking-[-.03em] sm:text-5xl">Bogotá hoy.</h2>
        <p className="mt-4 text-sm text-slate-500" role="status">
          {error ?? (sale.data ? `Medianas de ${formatMonth(sale.data.meta.month)}. Precios de oferta. Fuente: InmoData · CC BY 4.0.` : "Cargando cifras…")}
        </p>

        <dl className="mt-14 grid grid-cols-2 gap-y-10 border-y border-white/10 py-10 lg:grid-cols-4">
          {figures.map((figure) => (
            <div key={figure.label} className="flex flex-col-reverse gap-3">
              <dt className="text-sm text-slate-400">{figure.label}</dt>
              <dd className="text-4xl font-light tabular-nums tracking-[-.04em] sm:text-5xl">{figure.value}</dd>
            </div>
          ))}
        </dl>

        {top.length > 0 && (
          <div className="mt-16 grid gap-10 lg:grid-cols-[.6fr_1.4fr]">
            <div>
              <h3 className="text-lg font-light">Localidades con el m² de venta más alto</h3>
              <Link href="/mapa" className="mt-5 inline-flex items-center gap-2 text-sm text-slate-300 hover:text-white">Ver en el mapa <ArrowRight size={15} aria-hidden /></Link>
            </div>
            <ol>
              {top.map((zone) => (
                <li key={zone.zone_slug} className="grid grid-cols-[8.5rem_1fr_5rem] items-center gap-4 border-b border-white/10 py-4 text-sm">
                  <span>{zone.zone_name}</span>
                  <span className="h-px bg-white/10" aria-hidden><span className="block h-px bg-cyan-300" style={{ width: `${((zone.median_price_m2_cop ?? 0) / max) * 100}%` }} /></span>
                  <span className="text-right tabular-nums">{formatCop(zone.median_price_m2_cop)}</span>
                </li>
              ))}
            </ol>
          </div>
        )}
      </div>
    </section>
  );
}
