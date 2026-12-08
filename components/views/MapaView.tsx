"use client";

import { useEffect, useRef, useState } from "react";
import mapboxgl from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";
import { Locate, MapPinOff } from "lucide-react";
import { InmodataBanner } from "@/components/promo/InmodataBanner";

const TOKEN = process.env.NEXT_PUBLIC_MAPBOX_TOKEN;
const CITY = { name: "Toda la ciudad", center: [-74.1, 4.65] as [number, number], zoom: 10.8 };

// Centros aproximados, solo para encuadrar el mapa.
const AREAS: (typeof CITY)[] = [
  CITY,
  { name: "Usaquén", center: [-74.032, 4.718], zoom: 12.6 },
  { name: "Suba", center: [-74.083, 4.741], zoom: 12.4 },
  { name: "Chapinero", center: [-74.055, 4.649], zoom: 13 },
  { name: "Teusaquillo", center: [-74.085, 4.637], zoom: 13.2 },
  { name: "Kennedy", center: [-74.153, 4.627], zoom: 12.6 },
];

export function MapaView() {
  const container = useRef<HTMLDivElement>(null);
  const map = useRef<mapboxgl.Map | null>(null);
  const [area, setArea] = useState(CITY.name);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!TOKEN || !container.current) return;
    const instance = new mapboxgl.Map({
      accessToken: TOKEN,
      container: container.current,
      style: "mapbox://styles/mapbox/dark-v11",
      center: CITY.center,
      zoom: CITY.zoom,
      cooperativeGestures: true,
    });
    instance.addControl(new mapboxgl.NavigationControl({ showCompass: false }), "top-right");
    // Solo se avisa si el mapa nunca llega a cargar (token inválido o sin red).
    instance.on("error", () => { if (!instance.isStyleLoaded()) setFailed(true); });
    instance.on("load", () => setFailed(false));
    map.current = instance;
    return () => {
      instance.remove();
      map.current = null;
    };
  }, []);

  const goTo = (next: typeof CITY) => {
    setArea(next.name);
    map.current?.flyTo({ center: next.center, zoom: next.zoom, essential: false });
  };

  const problem = !TOKEN
    ? "Falta NEXT_PUBLIC_MAPBOX_TOKEN en el archivo .env."
    : failed ? "No se pudo cargar el mapa. Revisa tu conexión e inténtalo de nuevo." : null;

  return (
    <div className="bg-[#07111d] text-white">
      <div className="mx-auto max-w-[1480px] px-5 pb-16 sm:px-8 lg:px-12">
        <header className="py-8 lg:py-10">
          <h1 className="text-4xl font-light tracking-[-.04em] sm:text-6xl">Mapa de Bogotá</h1>
          <p className="mt-4 text-slate-400">Explora el mercado inmobiliario zona por zona.</p>
        </header>

        <div className="mb-6"><InmodataBanner variant="mapa" /></div>

        <div className="flex gap-2 overflow-x-auto pb-4" role="group" aria-label="Ir a una zona">
          {AREAS.map((item) => (
            <button key={item.name} type="button" onClick={() => goTo(item)} aria-pressed={area === item.name} className={`flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-sm transition-colors ${area === item.name ? "bg-white text-[#07111d]" : "text-slate-400 hover:text-white"}`}>
              {item === CITY && <Locate size={14} aria-hidden />}
              {item.name}
            </button>
          ))}
        </div>

        <section className="relative h-[68dvh] min-h-[440px] overflow-hidden rounded-2xl border border-white/10 bg-[#0a1522]" aria-label="Mapa interactivo de Bogotá">
          <div ref={container} className="h-full w-full" />
          {problem && (
            <div role="alert" className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-[#0a1522] px-6 text-center text-sm text-slate-400">
              <MapPinOff size={28} strokeWidth={1.5} aria-hidden />
              <p>{problem}</p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
