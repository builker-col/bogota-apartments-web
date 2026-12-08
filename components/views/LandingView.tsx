import Link from "next/link";
import { ArrowRight, ArrowUpRight, Bot, Database, Download, Map, Search } from "lucide-react";
import { DATASETS, INTEGRATIONS } from "@/lib/bogota-apartments/data";
import { inmodataUrl } from "@/lib/bogota-apartments/site";

const paths = [
  { href: "/consultas", icon: Search, number: "01", title: "Consulta el mercado", text: "Combina zona, periodo, inmueble y variables en una experiencia reproducible." },
  { href: "/mapa", icon: Map, number: "02", title: "Lee el territorio", text: "Explora capas y patrones espaciales sobre una representación de Bogotá." },
  { href: "/descargas", icon: Download, number: "03", title: "Trabaja con los archivos", text: "Descarga datasets versionados, su diccionario y las notas metodológicas." },
  { href: "/api", icon: Bot, number: "04", title: "Construye sobre los datos", text: "Conoce la API de datos, consultas, mapas e inteligencia artificial." },
];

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

      <section className="border-b border-[#07111d]/15 bg-[#d9ff48] text-[#07111d]">
        <div className="mx-auto grid max-w-[1480px] gap-5 px-5 py-8 sm:px-8 lg:grid-cols-[.4fr_1fr] lg:px-12">
          <p className="font-mono text-[10px] uppercase tracking-[.2em]">Construido por Builker</p>
          <p className="text-xl font-medium leading-snug sm:text-3xl">Convertimos datos complejos en infraestructura abierta para entender Bogotá. Builker diseña y construye la experiencia; Inmodata aporta la tecnología inmobiliaria que la hará crecer.</p>
        </div>
      </section>

      <section className="mx-auto max-w-[1480px] px-5 py-20 sm:px-8 lg:px-12 lg:py-32">
        <div className="grid gap-12 lg:grid-cols-[.62fr_1.38fr]">
          <div><p className="font-mono text-[10px] uppercase tracking-[.22em] text-violet-700">Cómo se usa</p><h2 className="mt-5 text-4xl font-medium leading-[.98] tracking-[-.04em] sm:text-6xl">Cuatro formas de entrar a los datos.</h2></div>
          <div className="border-t border-[#07111d]/20">
            {paths.map(({ href, icon: Icon, number, title, text }) => (
              <Link href={href} key={href} className="group grid gap-5 border-b border-[#07111d]/20 py-7 sm:grid-cols-[3rem_1fr_1fr_2rem] sm:items-center">
                <span className="font-mono text-[10px] text-violet-700">{number}</span><span className="flex items-center gap-3 text-xl font-semibold"><Icon size={19} />{title}</span><span className="text-sm leading-relaxed text-slate-600">{text}</span><ArrowRight className="transition-transform group-hover:translate-x-1" size={18} />
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-[#07111d] text-white">
        <div className="mx-auto max-w-[1480px] px-5 py-20 sm:px-8 lg:px-12 lg:py-28">
          <div className="grid gap-10 lg:grid-cols-2 lg:items-end"><div><p className="font-mono text-[10px] uppercase tracking-[.22em] text-cyan-300">Arquitectura</p><h2 className="mt-5 text-4xl font-medium leading-none tracking-[-.04em] sm:text-6xl">Abierto por diseño.<br />Conectado con criterio.</h2></div><p className="max-w-xl text-slate-400">Los archivos públicos viven en un bucket versionado. Inmodata aporta capacidades de consulta, geografía e IA desde su tecnología propietaria, manteniendo una separación clara entre este proyecto abierto y su plataforma comercial.</p></div>
          <div className="mt-14 grid border-l border-t border-white/15 sm:grid-cols-2 lg:grid-cols-5">
            {INTEGRATIONS.map((item) => <div key={item.id} className="min-h-56 border-b border-r border-white/15 p-5"><Database size={17} className="text-cyan-300" /><h3 className="mt-10 text-lg font-semibold">{item.name}</h3><p className="mt-3 text-xs leading-relaxed text-slate-400">{item.description}</p><p className="mt-6 font-mono text-[9px] uppercase tracking-[.16em] text-slate-600">{item.provider}</p></div>)}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1480px] px-5 py-20 sm:px-8 lg:px-12 lg:py-28">
        <div className="flex flex-col gap-5 border-b border-[#07111d]/20 pb-8 sm:flex-row sm:items-end sm:justify-between"><div><p className="font-mono text-[10px] uppercase tracking-[.22em] text-violet-700">Catálogo inicial</p><h2 className="mt-4 text-4xl font-medium tracking-[-.04em] sm:text-6xl">Qué publicamos.</h2></div><Link href="/descargas" className="flex items-center gap-2 text-sm font-bold">Abrir catálogo <ArrowRight size={16} /></Link></div>
        <div className="grid lg:grid-cols-3">{DATASETS.map((dataset, i) => <article key={dataset.id} className="border-b border-[#07111d]/20 py-8 lg:border-r lg:px-7 first:pl-0 last:border-r-0"><span className="font-mono text-[10px] text-violet-700">0{i + 1}</span><h3 className="mt-8 text-2xl font-semibold">{dataset.name}</h3><p className="mt-4 text-sm leading-relaxed text-slate-600">{dataset.description}</p><div className="mt-8 flex flex-wrap gap-2">{dataset.formats.map(format => <span key={format} className="border border-[#07111d]/25 px-2 py-1 font-mono text-[9px]">{format}</span>)}</div></article>)}</div>
      </section>

      <aside className="border-t border-[#07111d]/15" aria-label="Inmodata">
        <div className="mx-auto flex max-w-[1480px] flex-col gap-5 px-5 py-10 sm:px-8 md:flex-row md:items-center md:justify-between lg:px-12">
          <p className="max-w-2xl text-sm leading-relaxed text-slate-600"><span className="font-semibold text-[#07111d]">¿Necesitas ir más allá de Bogotá?</span> Inmodata, la plataforma comercial de Builker, cubre ciudades de toda Colombia, con plan gratuito y planes de pago.</p>
          <a href={inmodataUrl("/", "home-footnote")} target="_blank" rel="noopener" className="inline-flex shrink-0 items-center gap-2 text-sm font-bold">Conocer Inmodata <ArrowUpRight size={16} /></a>
        </div>
      </aside>
    </div>
  );
}
