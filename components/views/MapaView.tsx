"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import mapboxgl from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";
import type { FeatureCollection, MultiPolygon, Polygon } from "geojson";
import { LoaderCircle, MapPinOff, X } from "lucide-react";
import { Attribution, Segmented, Select } from "@/components/data/Controls";
import { InmodataBanner } from "@/components/promo/InmodataBanner";
import {
  BUSINESS_OPTIONS, LEVEL_OPTIONS, PROPERTY_OPTIONS, formatCop, formatMonth, formatNumber, marketPath, useOpenData,
  type BusinessType, type Level, type Market, type MarketItem, type PropertyType,
} from "@/lib/bogota-apartments/open-data";

const TOKEN = process.env.NEXT_PUBLIC_MAPBOX_TOKEN;
const CENTER: [number, number] = [-74.1, 4.65];
const ZOOM = 10.4;
const COLORS = ["#123047", "#155e75", "#0e8fa8", "#22c3dd", "#a5f3fc"];
const EMPTY_COLOR = "#2a3441";

type Zones = FeatureCollection<Polygon | MultiPolygon, { zone_slug: string; zone_name: string }>;

function boundsOf(geometry: Polygon | MultiPolygon) {
  const bounds = new mapboxgl.LngLatBounds();
  const points = geometry.type === "Polygon" ? geometry.coordinates.flat() : geometry.coordinates.flat(2);
  for (const [lng, lat] of points) bounds.extend([lng, lat]);
  return bounds;
}

/** Cortes por quintiles, para que cada color agrupe un número parecido de zonas. */
function quantiles(values: number[]) {
  const sorted = [...values].sort((a, b) => a - b);
  return [0.2, 0.4, 0.6, 0.8].map((q) => sorted[Math.floor(q * (sorted.length - 1))]);
}

export function MapaView() {
  const container = useRef<HTMLDivElement>(null);
  const map = useRef<mapboxgl.Map | null>(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [business, setBusiness] = useState<BusinessType>("sale");
  const [property, setProperty] = useState<PropertyType>("all");
  const [level, setLevel] = useState<Level>("localidad");
  const [localidad, setLocalidad] = useState("");
  const [selected, setSelected] = useState<string | null>(null);

  const localidades = useOpenData<Zones>("/bogota/zones?level=localidad");
  const zones = useOpenData<Zones>(`/bogota/zones?level=${level}`);
  const market = useOpenData<Market>(marketPath({ level, business_type: business, property_type: property }));
  const city = useOpenData<Market>(marketPath({ level: "city", business_type: business, property_type: property }));

  const rows = useMemo(() => new Map(market.data?.data.map((item) => [item.zone_slug, item])), [market.data]);
  const breaks = useMemo(() => {
    const values = market.data?.data.flatMap((item) => item.median_price_m2_cop ?? []) ?? [];
    return values.length ? quantiles(values) : null;
  }, [market.data]);

  useEffect(() => {
    if (!TOKEN || !container.current) return;
    const instance = new mapboxgl.Map({
      accessToken: TOKEN,
      container: container.current,
      style: "mapbox://styles/mapbox/dark-v11",
      center: CENTER,
      zoom: ZOOM,
      cooperativeGestures: true,
    });
    instance.addControl(new mapboxgl.NavigationControl({ showCompass: false }), "top-right");
    // Solo se avisa si el mapa nunca llega a cargar (token inválido o sin red).
    instance.on("error", () => { if (!instance.isStyleLoaded()) setFailed(true); });
    instance.on("load", () => {
      instance.addSource("zones", { type: "geojson", data: { type: "FeatureCollection", features: [] } });
      instance.addLayer({ id: "zones-fill", type: "fill", source: "zones", paint: { "fill-color": EMPTY_COLOR, "fill-opacity": 0.72 } });
      instance.addLayer({ id: "zones-line", type: "line", source: "zones", paint: { "line-color": "#07111d", "line-width": 0.8 } });
      instance.addLayer({ id: "zones-selected", type: "line", source: "zones", paint: { "line-color": "#ffffff", "line-width": 2 }, filter: ["==", ["get", "zone_slug"], ""] });
      instance.on("click", "zones-fill", (event) => setSelected(event.features?.[0]?.properties?.zone_slug ?? null));
      instance.on("mouseenter", "zones-fill", () => { instance.getCanvas().style.cursor = "pointer"; });
      instance.on("mouseleave", "zones-fill", () => { instance.getCanvas().style.cursor = ""; });
      setFailed(false);
      setReady(true);
    });
    map.current = instance;
    return () => {
      instance.remove();
      map.current = null;
      setReady(false);
    };
  }, []);

  useEffect(() => {
    if (!ready) return;
    map.current?.getSource<mapboxgl.GeoJSONSource>("zones")?.setData({
      type: "FeatureCollection",
      features: zones.data?.features.map((feature) => ({
        ...feature,
        properties: { ...feature.properties, price: rows.get(feature.properties.zone_slug)?.median_price_m2_cop ?? -1 },
      })) ?? [],
    });
    map.current?.setPaintProperty("zones-fill", "fill-color", breaks
      ? ["case", ["<", ["get", "price"], 0], EMPTY_COLOR,
        ["step", ["get", "price"], COLORS[0], ...breaks.flatMap((value, index) => [value + index * 0.001, COLORS[index + 1]])]]
      : EMPTY_COLOR);
  }, [ready, zones.data, rows, breaks]);

  useEffect(() => {
    if (ready) map.current?.setFilter("zones-selected", ["==", ["get", "zone_slug"], selected ?? ""]);
  }, [ready, selected]);

  const changeLevel = (next: Level) => {
    setLevel(next);
    setSelected(null);
    // Las casas no se publican por barrio.
    if (next === "barrio" && property === "house") setProperty("all");
  };

  const goToLocalidad = (slug: string) => {
    setLocalidad(slug);
    setSelected(level === "localidad" && slug ? slug : null);
    const feature = localidades.data?.features.find((item) => item.properties.zone_slug === slug);
    if (feature) map.current?.fitBounds(boundsOf(feature.geometry), { padding: 48, essential: false });
    else map.current?.flyTo({ center: CENTER, zoom: ZOOM, essential: false });
  };

  const problem = !TOKEN
    ? "Falta NEXT_PUBLIC_MAPBOX_TOKEN en el archivo .env."
    : failed ? "No se pudo cargar el mapa. Revisa tu conexión e inténtalo de nuevo." : null;
  const dataError = market.error ?? zones.error;
  const loading = !dataError && (!market.data || !zones.data);

  const zone = selected ? rows.get(selected) : city.data?.data[0];
  const month = market.data ? formatMonth(market.data.meta.month) : undefined;

  return (
    <div className="bg-[#07111d] text-white">
      <div className="mx-auto max-w-[1480px] px-5 pb-16 sm:px-8 lg:px-12">
        <header className="py-8 lg:py-10">
          <h1 className="text-4xl font-light tracking-[-.04em] sm:text-6xl">Mapa de Bogotá</h1>
          <p className="mt-4 text-slate-400">Precio por metro cuadrado, zona por zona.</p>
        </header>

        <div className="mb-6"><InmodataBanner variant="mapa" /></div>

        <div className="flex flex-wrap gap-2 pb-4">
          <Segmented label="Tipo de negocio" value={business} options={BUSINESS_OPTIONS} onChange={setBusiness} />
          <Segmented label="Tipo de inmueble" value={property} options={PROPERTY_OPTIONS} onChange={setProperty} disabled={level === "barrio" ? ["house"] : []} />
          <Segmented label="Nivel de detalle" value={level} options={LEVEL_OPTIONS} onChange={changeLevel} />
          <Select label="Ir a una localidad" value={localidad} onChange={goToLocalidad} options={[
            { value: "", label: "Toda la ciudad" },
            ...(localidades.data?.features.map((item) => ({ value: item.properties.zone_slug, label: item.properties.zone_name })) ?? []),
          ]} />
        </div>

        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
          <section className="relative h-[68dvh] min-h-[440px] overflow-hidden rounded-2xl border border-white/10 bg-[#0a1522]" aria-label="Mapa interactivo de Bogotá">
            <div ref={container} className="h-full w-full" />
            {!problem && (loading || dataError) && (
              <p role="status" className="absolute left-3 top-3 flex max-w-[75%] items-center gap-2 rounded-full bg-[#07111d]/90 px-4 py-2 text-xs text-slate-300">
                {loading && <LoaderCircle size={13} className="animate-spin" aria-hidden />}
                {dataError ?? "Cargando datos…"}
              </p>
            )}
            {problem && (
              <div role="alert" className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-[#0a1522] px-6 text-center text-sm text-slate-400">
                <MapPinOff size={28} strokeWidth={1.5} aria-hidden />
                <p>{problem}</p>
              </div>
            )}
          </section>

          <aside className="flex flex-col gap-8 rounded-2xl border border-white/10 p-6" aria-live="polite">
            <ZoneDetail zone={zone} business={business} onClose={selected ? () => setSelected(null) : undefined} />
            {breaks && (
              <div className="mt-auto">
                <p className="text-xs text-slate-400">Precio por m² (mediana)</p>
                <div className="mt-3 flex gap-0.5">{COLORS.map((color) => <span key={color} className="h-1.5 flex-1" style={{ background: color }} />)}</div>
                <div className="mt-2 flex justify-between text-xs text-slate-500"><span>&lt; {formatCop(breaks[0])}</span><span>&gt; {formatCop(breaks[3])}</span></div>
                <p className="mt-3 flex items-center gap-2 text-xs text-slate-500"><span className="h-2.5 w-2.5" style={{ background: EMPTY_COLOR }} />Muestra insuficiente (menos de {market.data?.meta.min_sample} avisos)</p>
              </div>
            )}
          </aside>
        </div>
        <div className="mt-4"><Attribution month={month} /></div>
      </div>
    </div>
  );
}

function ZoneDetail({ zone, business, onClose }: { zone?: MarketItem; business: BusinessType; onClose?: () => void }) {
  if (!zone) return <p className="text-sm text-slate-500">Sin datos para esta zona.</p>;

  const facts = [
    [business === "sale" ? "Precio mediano" : "Canon mediano", formatCop(zone.median_price_cop)],
    ["Área mediana", zone.median_area_m2 ? `${formatNumber(zone.median_area_m2)} m²` : null],
    ["Avisos", formatNumber(zone.listings_count)],
    ["Estrato predominante", zone.zone_stratum?.predominant ?? null],
    ["Estaciones TransMilenio", zone.transit?.transmilenio_stations ?? null],
    ["Estaciones Metro (en obra)", zone.transit?.metro_l1_stations ?? null],
  ].filter(([, value]) => value !== null);

  return (
    <div>
      <div className="flex items-start justify-between gap-3">
        <h2 className="text-xl font-light">{zone.zone_name}</h2>
        {onClose && <button type="button" onClick={onClose} aria-label="Ver toda la ciudad" className="text-slate-500 hover:text-white"><X size={18} aria-hidden /></button>}
      </div>
      <p className="mt-6 text-4xl font-light tracking-[-.03em]">{formatCop(zone.median_price_m2_cop)}</p>
      <p className="mt-1 text-xs text-slate-500">por m² {business === "rent" && "al mes"}</p>
      {zone.status !== "published" && (
        <p className="mt-3 text-sm text-slate-400">Muestra insuficiente.{zone.fallback?.median_price_m2_cop != null && ` En su localidad: ${formatCop(zone.fallback.median_price_m2_cop)} por m².`}</p>
      )}
      <dl className="mt-6 border-t border-white/10">
        {facts.map(([label, value]) => (
          <div key={label} className="flex justify-between gap-4 border-b border-white/10 py-3 text-sm">
            <dt className="text-slate-400">{label}</dt><dd>{value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
