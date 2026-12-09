"use client";

import { Download } from "lucide-react";
import { Attribution } from "@/components/data/Controls";
import { formatMonth, useOpenData, type Releases } from "@/lib/bogota-apartments/open-data";
import { OPEN_API_ORIGIN } from "@/lib/bogota-apartments/site";

const GROUPS: { name: string; description: string; match: RegExp }[] = [
  { name: "Mercado por localidad", description: "Serie mensual de precios y avisos de venta y arriendo.", match: /^market_locality/ },
  { name: "Mercado por barrio", description: "Ventana móvil de tres meses.", match: /^market_neighborhood/ },
  { name: "Mapa de localidades", description: "Polígonos con las cifras del corte.", match: /^zones_localidades/ },
  { name: "Mapa de barrios", description: "Polígonos con las cifras del corte.", match: /^zones_barrios/ },
  { name: "Metadatos y licencia", description: "Cómo se construyó el corte y cómo citarlo.", match: /^(metadata|LICENSE)/ },
];

const formatBytes = (bytes: number) =>
  bytes >= 1_000_000 ? `${(bytes / 1_000_000).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1000))} KB`;

export function DescargasView() {
  const { data, error } = useOpenData<Releases>("/bogota/releases");
  const release = data?.data[0];

  return (
    <div className="bg-[#07111d] text-white">
      <div className="mx-auto min-h-[calc(100dvh-76px)] max-w-[1100px] px-5 pb-24 sm:px-8">
        <header className="py-10 lg:py-16">
          <h1 className="text-4xl font-light tracking-[-.04em] sm:text-6xl">Descargas</h1>
          <p className="mt-4 max-w-xl text-slate-400">{release ? `Archivos del corte de ${formatMonth(release.month)}.` : "Archivos abiertos, versionados y documentados."}</p>
        </header>

        {!release ? (
          <p role="status" className="border-t border-white/10 py-24 text-center text-sm text-slate-400">{error ?? (data ? "Todavía no hay archivos publicados." : "Cargando archivos…")}</p>
        ) : (
          <div className="border-t border-white/10">
            {GROUPS.map((group) => {
              const files = release.files.filter((file) => group.match.test(file.name));
              if (!files.length) return null;
              return (
                <section key={group.name} className="flex flex-col gap-5 border-b border-white/10 py-8 md:flex-row md:items-center md:justify-between">
                  <div>
                    <h2 className="text-xl font-light">{group.name}</h2>
                    <p className="mt-2 text-sm text-slate-400">{group.description}</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {files.map((file) => (
                      <a key={file.name} href={`${OPEN_API_ORIGIN}${file.url}`} download title={`${file.name}\nSHA-256: ${file.sha256}`} aria-label={`Descargar ${file.name}`} className="inline-flex items-center gap-3 rounded-full border border-white/10 px-4 py-2.5 text-sm transition-colors hover:border-white/40">
                        <span className="uppercase">{file.name.split(".").pop()}</span>
                        <span className="text-xs text-slate-500">{formatBytes(file.bytes)}</span>
                        <Download size={14} aria-hidden />
                      </a>
                    ))}
                  </div>
                </section>
              );
            })}
          </div>
        )}
        <div className="mt-8"><Attribution /></div>
      </div>
    </div>
  );
}
