"use client";

import { useEffect, useState } from "react";
import { API_BASE_URL } from "./site";

/** Tipos y acceso a la API abierta (/open/v1) de Inmodata. */
export type Level = "localidad" | "barrio";
export type BusinessType = "sale" | "rent";
export type PropertyType = "all" | "apartment" | "house";

export type MarketItem = {
  zone_slug: string;
  zone_name: string;
  parent_zone?: string;
  status: "published" | "insufficient_sample" | string;
  listings_count: number;
  median_price_cop: number | null;
  median_price_m2_cop: number | null;
  median_area_m2?: number | null;
  window: { from: string; to: string; months: number };
  fallback?: { zone_slug: string; median_price_m2_cop: number | null };
  transit?: { transmilenio_stations: number; metro_l1_stations: number };
  zone_stratum?: { predominant: number | null };
};

export type Market = {
  data: MarketItem[];
  meta: { month: string; min_sample: number; coverage?: { zones_published: number; zones_total: number } };
};

export type Releases = {
  data: {
    release: string;
    month: string;
    min_sample: number;
    files: { name: string; sha256: string; bytes: number; url: string }[];
  }[];
};

export const BUSINESS_OPTIONS = [
  { value: "sale", label: "Venta" },
  { value: "rent", label: "Arriendo" },
] as const;

export const PROPERTY_OPTIONS = [
  { value: "all", label: "Todos" },
  { value: "apartment", label: "Apartamentos" },
  { value: "house", label: "Casas" },
] as const;

export const LEVEL_OPTIONS = [
  { value: "localidad", label: "Localidades" },
  { value: "barrio", label: "Barrios" },
] as const;

export function marketPath(query: {
  level: Level | "city";
  business_type: BusinessType;
  property_type: PropertyType;
  stratum?: string;
  localidad?: string;
}) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value && value !== "all") params.set(key, value);
  }
  return `/bogota/market?${params.toString()}`;
}

// La API limita las peticiones por IP: cada ruta se pide una sola vez por visita.
const cache = new Map<string, Promise<unknown>>();

function load<T>(path: string): Promise<T> {
  let request = cache.get(path);
  if (!request) {
    request = fetch(`${API_BASE_URL}${path}`).then((response) => {
      if (!response.ok) {
        throw new Error(response.status === 429
          ? "Hiciste muchas consultas seguidas. Espera un minuto e inténtalo de nuevo."
          : "No pudimos cargar los datos. Inténtalo de nuevo en un momento.");
      }
      return response.json();
    });
    request.catch(() => cache.delete(path));
    cache.set(path, request);
  }
  return request as Promise<T>;
}

export function useOpenData<T>(path: string) {
  const [result, setResult] = useState<{ path: string; data?: T; error?: string }>({ path: "" });

  useEffect(() => {
    let active = true;
    load<T>(path).then(
      (data) => active && setResult({ path, data }),
      (error: Error) => active && setResult({
        path,
        error: error instanceof TypeError ? "No hay conexión con la API de datos." : error.message,
      }),
    );
    return () => { active = false; };
  }, [path]);

  const current = result.path === path;
  return { data: current ? result.data : undefined, error: current ? result.error : undefined };
}

const number = new Intl.NumberFormat("es-CO", { maximumFractionDigits: 0 });
const compact = new Intl.NumberFormat("es-CO", { maximumFractionDigits: 1 });

export const formatNumber = (value: number) => number.format(value);

/** $9,3 M · $48.148 */
export function formatCop(value: number | null | undefined) {
  if (value == null) return "—";
  return value >= 1_000_000 ? `$${compact.format(value / 1_000_000)} M` : `$${number.format(value)}`;
}

/** "2026-11" → "noviembre de 2026" */
export function formatMonth(month: string) {
  const [year, index] = month.split("-").map(Number);
  return new Intl.DateTimeFormat("es-CO", { month: "long", year: "numeric", timeZone: "UTC" })
    .format(Date.UTC(year, index - 1, 1));
}
