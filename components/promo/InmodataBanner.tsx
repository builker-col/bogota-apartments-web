import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { INMODATA_DOCS_URL, inmodataUrl } from "@/lib/bogota-apartments/site";

const VARIANTS = {
  mapa: {
    title: "Decide con datos, no con intuición.",
    text: "Valora un inmueble, compara zonas y analiza venta, arriendo y preventa en toda Colombia.",
    docs: false,
  },
  api: {
    title: "Lleva el mercado inmobiliario de Colombia a tu producto.",
    text: "Una API REST para valorar inmuebles, enriquecer ubicaciones y consultar venta, arriendo, rentas cortas y preventa.",
    docs: true,
  },
};

export function InmodataBanner({ variant }: { variant: keyof typeof VARIANTS }) {
  const { title, text, docs } = VARIANTS[variant];

  return (
    <aside className="rounded-2xl bg-[#f4f6f5] p-6 text-[#07111d] md:px-8" aria-label="Publicidad de Inmodata">
      <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:gap-8">
        <div className="flex items-center justify-between lg:block">
          <Image src="/img/logos/inmodata.png" alt="Inmodata" width={160} height={42} className="h-8 w-auto" />
          <span className="text-[10px] uppercase tracking-[.24em] text-slate-500 lg:hidden">Publicidad</span>
        </div>
        <div className="flex-1 lg:border-l lg:border-black/10 lg:pl-8">
          <p className="text-xl tracking-[-.02em]">{title}</p>
          <p className="mt-1 text-sm leading-relaxed text-slate-600">{text}</p>
        </div>
        <div className="flex shrink-0 flex-col items-start gap-2 lg:items-end">
          <span className="hidden text-[10px] uppercase tracking-[.24em] text-slate-500 lg:block">Publicidad</span>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
            {docs && (
              <a href={INMODATA_DOCS_URL} target="_blank" rel="noopener" className="inline-flex items-center gap-1.5 text-sm font-medium hover:text-cyan-800">Documentación <ArrowUpRight size={15} aria-hidden /></a>
            )}
            <a href={inmodataUrl("/home", `${variant}-banner`)} target="_blank" rel="noopener" className="inline-flex items-center gap-2 rounded-full bg-[#07111d] px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-cyan-900">Empezar gratis <ArrowUpRight size={15} aria-hidden /></a>
          </div>
        </div>
      </div>
    </aside>
  );
}
