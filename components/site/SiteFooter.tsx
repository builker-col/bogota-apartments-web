import Link from "next/link";
import { ArrowUpRight, Mail } from "lucide-react";
import { CONTACT_EMAIL, inmodataUrl } from "@/lib/bogota-apartments/site";
import { SiteLogo } from "./SiteLogo";

const links = [
  ["Consultas", "/consultas"], ["Mapa", "/mapa"], ["Descargas", "/descargas"], ["API", "/api"], ["Bitácora", "/blog"],
] as const;

export function SiteFooter() {
  return (
    <footer className="bg-[#07111d] text-sm text-slate-400">
      <div className="mx-auto max-w-[1480px] px-5 sm:px-8 lg:px-12">
        <div className="flex flex-col gap-10 py-14 lg:flex-row lg:items-center lg:justify-between">
          <SiteLogo />
          <nav className="flex flex-wrap gap-x-8 gap-y-4" aria-label="Enlaces del proyecto">
            {links.map(([label, href]) => <Link key={href} href={href} className="transition-colors hover:text-white">{label}</Link>)}
          </nav>
          <a href={`mailto:${CONTACT_EMAIL}`} className="flex w-fit items-center gap-2 transition-colors hover:text-white"><Mail size={15} aria-hidden />{CONTACT_EMAIL}</a>
        </div>
        <div className="flex flex-col gap-4 border-t border-white/10 py-6 text-xs text-slate-500 sm:flex-row sm:justify-between">
          <p>© {new Date().getFullYear()} Builker S.A.S. · Bogotá, Colombia</p>
          <div className="flex gap-6">
            <a href="https://builker.com" target="_blank" rel="noreferrer" className="flex items-center gap-1 transition-colors hover:text-white">Builker <ArrowUpRight size={13} aria-hidden /></a>
            <a href={inmodataUrl("/", "footer")} target="_blank" rel="noopener" className="flex items-center gap-1 transition-colors hover:text-white">Inmodata <ArrowUpRight size={13} aria-hidden /></a>
          </div>
        </div>
      </div>
    </footer>
  );
}
