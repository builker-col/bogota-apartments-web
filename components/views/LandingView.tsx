import Link from "next/link";
import { ArrowRight, ArrowUpRight, Code, Download, Map, Search } from "lucide-react";
import { CityNow } from "@/components/data/CityNow";
import { inmodataUrl } from "@/lib/bogota-apartments/site";

const paths = [
  { href: "/consultas", icon: Search, title: "Consultas", text: "Compara precios y avisos por localidad, barrio y estrato." },
  { href: "/mapa", icon: Map, title: "Mapa", text: "El precio por metro cuadrado de venta y arriendo, zona por zona." },
  { href: "/descargas", icon: Download, title: "Descargas", text: "Archivos CSV, Parquet y GeoJSON de cada corte mensual." },
  { href: "/api", icon: Code, title: "API", text: "Los mismos datos, sin llave, para tu propia aplicación." },
];

const layers = [
  { name: "Archivos abiertos", text: "Cada corte mensual queda publicado y no se modifica.", by: "Descargas" },
  { name: "Datos agregados", text: "Medianas y conteos, sin avisos individuales ni coordenadas.", by: "InmoData" },
  { name: "API pública", text: "Sin llave, con un límite de 30 peticiones por minuto.", by: "REST · JSON" },
  { name: "Geografía", text: "Polígonos de localidades y barrios con indicadores de transporte y estrato.", by: "IDECA" },
];

const datasets = [
  { name: "Mercado por localidad", text: "Serie mensual de precios y avisos de venta y arriendo.", formats: ["CSV", "Parquet"] },
  { name: "Mercado por barrio", text: "Ventana móvil de tres meses; solo se publican cifras con muestra suficiente.", formats: ["CSV", "Parquet"] },
  { name: "Mapas y metodología", text: "Polígonos con las cifras del corte, metadatos y licencia.", formats: ["GeoJSON", "JSON", "TXT"] },
];

const container = "mx-auto max-w-[1480px] px-5 sm:px-8 lg:px-12";
const heading = "text-3xl font-light tracking-[-.03em] sm:text-5xl";

export function LandingView() {
  return (
    <div>
      <section className="bg-[#07111d] text-white">
        <div className="mx-auto flex min-h-[calc(100dvh-76px)] max-w-[1480px] flex-col px-5 sm:px-8 lg:px-12">
          <div className="flex flex-1 flex-col items-center justify-center py-20 text-center">
            <p className="text-xs uppercase tracking-[.32em] text-slate-400">Datos abiertos · Bogotá</p>
            <h1 className="mt-8 text-[clamp(3.25rem,8vw,7.5rem)] font-light leading-[.98] tracking-[-.05em]">La ciudad, <br className="sm:hidden" />en datos.</h1>
            <p className="mt-8 max-w-lg text-base leading-relaxed text-slate-400 sm:text-lg">Descarga, consulta y explora información del mercado inmobiliario de Bogotá.</p>
            <div className="mt-12 flex flex-col items-center gap-6 sm:flex-row sm:gap-10">
              <Link href="/consultas" className="inline-flex items-center gap-3 rounded-full bg-white px-8 py-4 text-sm font-medium text-[#07111d] transition-colors hover:bg-cyan-300">Explorar los datos <ArrowRight size={16} aria-hidden /></Link>
              <Link href="/descargas" className="inline-flex items-center gap-2 text-sm font-medium text-slate-300 transition-colors hover:text-white">Ver datasets <Download size={16} aria-hidden /></Link>
            </div>
          </div>
          <p className="border-t border-white/10 py-6 text-center text-xs text-slate-500">Un proyecto abierto de Builker.</p>
        </div>
      </section>

      <div className="bg-[#07111d] text-white">
        <CityNow />

        <section className="border-t border-white/10">
          <p className={`${container} py-20 text-2xl font-light leading-snug tracking-[-.02em] sm:text-4xl lg:py-28`}>
            <span className="block max-w-5xl">Convertimos datos complejos en infraestructura abierta para entender Bogotá. <span className="text-slate-500">Builker diseña y construye la experiencia; Inmodata aporta los datos y la tecnología inmobiliaria.</span></span>
          </p>
        </section>

        <section className="border-t border-white/10">
          <div className={`${container} grid gap-12 py-24 lg:grid-cols-[.6fr_1.4fr] lg:py-32`}>
            <h2 className={heading}>Cuatro formas de entrar a los datos.</h2>
            <div className="border-t border-white/10">
              {paths.map(({ href, icon: Icon, title, text }) => (
                <Link href={href} key={href} className="group grid grid-cols-[2.5rem_1fr_1.5rem] items-center gap-y-2 border-b border-white/10 py-8 sm:grid-cols-[3.5rem_1fr_1.4fr_1.5rem]">
                  <Icon size={20} strokeWidth={1.5} className="text-cyan-300" aria-hidden />
                  <h3 className="text-xl font-light">{title}</h3>
                  <p className="order-last col-start-2 text-sm leading-relaxed text-slate-400 sm:order-none sm:col-start-auto">{text}</p>
                  <ArrowRight size={17} className="justify-self-end text-slate-500 transition-transform group-hover:translate-x-1 group-hover:text-white" aria-hidden />
                </Link>
              ))}
            </div>
          </div>
        </section>

        <section className="border-t border-white/10">
          <div className={`${container} py-24 lg:py-32`}>
            <div className="grid gap-8 lg:grid-cols-2 lg:items-end">
              <h2 className={heading}>Abierto por diseño.<br />Conectado con criterio.</h2>
              <p className="max-w-xl text-sm leading-relaxed text-slate-400">Los datos salen de avisos residenciales que InmoData procesa y deduplica. Aquí se publican agregados, con una separación clara entre este proyecto abierto y su plataforma comercial.</p>
            </div>
            <div className="mt-16 grid gap-x-8 sm:grid-cols-2 lg:grid-cols-4">
              {layers.map((item) => (
                <div key={item.name} className="flex flex-col border-t border-white/15 py-7">
                  <h3 className="text-lg font-light">{item.name}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-slate-400">{item.text}</p>
                  <p className="mt-auto pt-8 text-xs uppercase tracking-[.2em] text-slate-600">{item.by}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="border-t border-white/10">
          <div className={`${container} py-24 lg:py-32`}>
            <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
              <h2 className={heading}>Qué publicamos.</h2>
              <Link href="/descargas" className="inline-flex items-center gap-2 text-sm text-slate-300 hover:text-white">Abrir catálogo <ArrowRight size={15} aria-hidden /></Link>
            </div>
            <div className="mt-14 grid gap-4 lg:grid-cols-3">
              {datasets.map((dataset) => (
                <article key={dataset.name} className="flex flex-col rounded-2xl border border-white/10 p-8">
                  <h3 className="text-xl font-light">{dataset.name}</h3>
                  <p className="mt-4 text-sm leading-relaxed text-slate-400">{dataset.text}</p>
                  <p className="mt-auto pt-10 text-xs uppercase tracking-[.2em] text-slate-500">{dataset.formats.join(" · ")}</p>
                </article>
              ))}
            </div>
          </div>
        </section>
      </div>

      <aside className="border-t border-[#07111d]/15" aria-label="Inmodata">
        <div className="mx-auto flex max-w-[1480px] flex-col gap-5 px-5 py-10 sm:px-8 md:flex-row md:items-center md:justify-between lg:px-12">
          <p className="max-w-2xl text-sm leading-relaxed text-slate-600"><span className="font-semibold text-[#07111d]">¿Necesitas ir más allá de Bogotá?</span> Inmodata, la plataforma comercial de Builker, cubre ciudades de toda Colombia, con plan gratuito y planes de pago.</p>
          <a href={inmodataUrl("/", "home-footnote")} target="_blank" rel="noopener" className="inline-flex shrink-0 items-center gap-2 text-sm font-bold">Conocer Inmodata <ArrowUpRight size={16} /></a>
        </div>
      </aside>
    </div>
  );
}
