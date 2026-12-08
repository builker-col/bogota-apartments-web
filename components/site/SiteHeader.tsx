"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Code, Download, House, Map, Menu, Newspaper, Search, X } from "lucide-react";
import { inmodataUrl } from "@/lib/bogota-apartments/site";
import { SiteLogo } from "./SiteLogo";

const NAV_ITEMS = [
  { href: "/", label: "Inicio", icon: House, exact: true },
  { href: "/consultas", label: "Consultas", icon: Search },
  { href: "/mapa", label: "Mapa", icon: Map },
  { href: "/descargas", label: "Descargas", icon: Download },
  { href: "/api", label: "API", icon: Code },
  { href: "/blog", label: "Bitácora", icon: Newspaper },
] as const;

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => { if (event.key === "Escape") setOpen(false); };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const active = (href: string, exact?: boolean) => exact ? pathname === href : pathname.startsWith(href);

  return (
    <header className="sticky top-0 z-50 bg-[#07111d] text-white">
      <div className="mx-auto flex h-[76px] max-w-[1480px] items-center justify-between gap-4 px-5 sm:px-8 lg:px-12">
        <SiteLogo />
        <nav className="hidden items-center gap-6 text-sm lg:flex xl:gap-10" aria-label="Navegación principal">
          {NAV_ITEMS.map((item) => {
            const current = active(item.href, "exact" in item ? item.exact : false);
            return (
              <Link key={item.href} href={item.href} aria-current={current ? "page" : undefined} className={`py-2 transition-colors hover:text-white ${current ? "text-white" : "text-slate-400"}`}>
                {item.label}
              </Link>
            );
          })}
        </nav>
        <div className="hidden items-center gap-6 text-sm text-slate-400 lg:flex">
          <a href={inmodataUrl("/", "header")} target="_blank" rel="noopener" className="flex items-center gap-1 transition-colors hover:text-white">Inmodata <ArrowUpRight size={14} aria-hidden /></a>
          <a href="https://builker.com" target="_blank" rel="noreferrer" className="flex items-center gap-1 transition-colors hover:text-white">Builker <ArrowUpRight size={14} aria-hidden /></a>
        </div>
        <button type="button" onClick={() => setOpen(!open)} className="grid h-11 w-11 place-items-center lg:hidden" aria-expanded={open} aria-controls="mobile-nav" aria-label={open ? "Cerrar menú" : "Abrir menú"}>{open ? <X size={20} /> : <Menu size={20} />}</button>
      </div>
      {open && (
        <nav id="mobile-nav" className="absolute inset-x-0 top-full h-[calc(100dvh-76px)] overflow-y-auto bg-[#07111d] px-5 py-6 lg:hidden" aria-label="Navegación móvil">
          <div className="grid gap-1">
            {NAV_ITEMS.map((item) => {
              const current = active(item.href, "exact" in item ? item.exact : false);
              return <Link key={item.href} href={item.href} onClick={() => setOpen(false)} aria-current={current ? "page" : undefined} className={`flex items-center gap-4 rounded-2xl px-5 py-4 text-2xl font-medium ${current ? "bg-white text-[#07111d]" : "hover:bg-white/10"}`}><item.icon size={22} aria-hidden />{item.label}</Link>;
            })}
          </div>
          <div className="mt-6 flex gap-6 border-t border-white/10 px-5 pt-6 text-sm text-slate-400">
            <a href={inmodataUrl("/", "menu")} target="_blank" rel="noopener" className="flex items-center gap-1">Inmodata <ArrowUpRight size={15} aria-hidden /></a>
            <a href="https://builker.com" target="_blank" rel="noreferrer" className="flex items-center gap-1">Builker <ArrowUpRight size={15} aria-hidden /></a>
          </div>
        </nav>
      )}
    </header>
  );
}
