import Link from "next/link";
import { ChevronsUp } from "lucide-react";

export function SiteLogo() {
  return (
    <Link href="/" className="flex shrink-0 items-center gap-2.5" aria-label="Bogotá Real Estate Open Data — Inicio">
      <ChevronsUp size={22} strokeWidth={1.5} aria-hidden />
      <span className="text-[15px] tracking-tight text-white"><span className="font-semibold">Bogotá</span> <span className="font-light text-slate-400">Open Data</span></span>
    </Link>
  );
}
