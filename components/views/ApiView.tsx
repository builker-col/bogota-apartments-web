"use client";

import { useState } from "react";
import {
  ArrowUpRight,
  BookOpen,
  Check,
  Copy,
  ExternalLink,
  KeyRound,
  Loader2,
  Play,
  Scale,
  ShieldCheck,
  Terminal,
  Zap,
} from "lucide-react";
import { InmodataBanner } from "@/components/promo/InmodataBanner";
import { copyToClipboard } from "@/lib/bogota-apartments/copy-to-clipboard";
import { API_BASE_URL, API_DOCS_URL } from "@/lib/bogota-apartments/site";

type ParamDef = {
  name: string;
  values: string;
  required?: boolean;
  description: string;
};

type Endpoint = {
  path: string;
  query: string;
  purpose: string;
  format: "JSON" | "GeoJSON";
  params: ParamDef[];
};

const ENDPOINTS: Endpoint[] = [
  {
    path: "/bogota/market",
    query: "?level=localidad&business_type=sale",
    purpose: "Precios y avisos de todas las zonas de un nivel",
    format: "JSON",
    params: [
      {
        name: "level",
        values: "city | localidad | barrio",
        required: true,
        description: "Nivel geográfico de agregación",
      },
      {
        name: "business_type",
        values: "sale | rent",
        required: true,
        description: "Tipo de negocio inmobiliario",
      },
      {
        name: "release",
        values: "YYYY-MM",
        description: "Corte específico (por defecto el más reciente)",
      },
    ],
  },
  {
    path: "/bogota/market/series",
    query: "?level=localidad&zone=chapinero&business_type=sale",
    purpose: "Serie histórica de una zona entre cortes publicados",
    format: "JSON",
    params: [
      {
        name: "level",
        values: "city | localidad | barrio",
        required: true,
        description: "Nivel geográfico de la zona",
      },
      {
        name: "zone",
        values: "slug (ej. chapinero)",
        required: true,
        description: "Identificador de la zona a consultar",
      },
      {
        name: "business_type",
        values: "sale | rent",
        required: true,
        description: "Tipo de negocio inmobiliario",
      },
    ],
  },
  {
    path: "/bogota/market/by-stratum",
    query: "?level=city&business_type=rent",
    purpose: "Métricas desagregadas por estratos 1 a 6",
    format: "JSON",
    params: [
      {
        name: "level",
        values: "city | localidad",
        required: true,
        description: "Nivel geográfico",
      },
      {
        name: "business_type",
        values: "sale | rent",
        required: true,
        description: "Tipo de negocio inmobiliario",
      },
      {
        name: "zone",
        values: "slug",
        description: "Requerido cuando level=localidad",
      },
    ],
  },
  {
    path: "/bogota/zones",
    query: "?level=localidad",
    purpose: "Polígonos geográficos de localidades y barrios",
    format: "GeoJSON",
    params: [
      {
        name: "level",
        values: "localidad | barrio",
        required: true,
        description: "Nivel de geometría a descargar",
      },
    ],
  },
  {
    path: "/bogota/releases",
    query: "",
    purpose: "Cortes publicados y archivos descargables",
    format: "JSON",
    params: [],
  },
  {
    path: "/bogota/layers",
    query: "",
    purpose: "Catálogo de capas geográficas disponibles",
    format: "JSON",
    params: [],
  },
  {
    path: "/bogota/methodology",
    query: "",
    purpose: "Metodología, definiciones y reglas de publicación",
    format: "JSON",
    params: [],
  },
  {
    path: "/cities",
    query: "",
    purpose: "Listado de ciudades con datos abiertos",
    format: "JSON",
    params: [],
  },
];

const LANGUAGES = ["cURL", "JavaScript", "Python"] as const;
type Language = (typeof LANGUAGES)[number];

const SPECS = [
  {
    icon: KeyRound,
    label: "Autenticación",
    value: "Sin API key",
  },
  {
    icon: Zap,
    label: "Límite",
    value: "30 req / min",
  },
  {
    icon: Terminal,
    label: "Formato",
    value: "JSON & GeoJSON",
  },
  {
    icon: Scale,
    label: "Licencia",
    value: "CC BY 4.0",
  },
];

type LiveResponse = {
  status: number;
  ok: boolean;
  durationMs: number;
  body: string;
  truncated: boolean;
};

function buildSnippet({ path, query }: Endpoint, language: Language) {
  const url = `${API_BASE_URL}${path}${query}`;
  if (language === "cURL") return `curl -s "${url}" | jq .`;
  if (language === "JavaScript") {
    return `const response = await fetch("${url}");\nif (!response.ok) throw new Error(\`HTTP \${response.status}\`);\nconst data = await response.json();\nconsole.log(data);`;
  }
  return `import requests\n\nresponse = requests.get("${url}", timeout=10)\nresponse.raise_for_status()\ndata = response.json()\nprint(data)`;
}

function CopyButton({
  text,
  label,
  className = "",
}: {
  text: string;
  label: string;
  className?: string;
}) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    if (await copyToClipboard(text)) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <button
      type="button"
      onClick={copy}
      aria-label={copied ? "Copiado" : label}
      title={copied ? "Copiado" : label}
      className={`grid h-8 w-8 shrink-0 place-items-center rounded-full text-slate-400 transition-colors hover:bg-white/10 hover:text-white ${className}`}
    >
      {copied ? (
        <Check size={14} className="text-cyan-300" aria-hidden />
      ) : (
        <Copy size={14} aria-hidden />
      )}
    </button>
  );
}

/** Resalta únicamente las cadenas de texto del ejemplo. */
function highlight(code: string) {
  return code.split(/("[^"\n]*"|'[^']*')/g).map((part, index) =>
    index % 2 ? (
      <span key={index} className="text-cyan-200">
        {part}
      </span>
    ) : (
      part
    ),
  );
}

const MAX_RESPONSE_CHARS = 12000;

export function ApiView() {
  const [endpoint, setEndpoint] = useState<Endpoint>(ENDPOINTS[0]);
  const [language, setLanguage] = useState<Language>("cURL");
  const [loading, setLoading] = useState(false);
  const [liveResponse, setLiveResponse] = useState<LiveResponse | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const fullUrl = `${API_BASE_URL}${endpoint.path}${endpoint.query}`;
  const snippet = buildSnippet(endpoint, language);

  const handleSelectEndpoint = (next: Endpoint) => {
    setEndpoint(next);
    setLiveResponse(null);
    setErrorMessage(null);
  };

  const handleTryEndpoint = async () => {
    setLoading(true);
    setErrorMessage(null);
    const start = performance.now();

    try {
      const res = await fetch(fullUrl);
      const durationMs = Math.round(performance.now() - start);
      const text = await res.text();
      let formatted = text;

      try {
        formatted = JSON.stringify(JSON.parse(text), null, 2);
      } catch {
        // Keep raw text if response is not JSON
      }

      const truncated = formatted.length > MAX_RESPONSE_CHARS;
      setLiveResponse({
        status: res.status,
        ok: res.ok,
        durationMs,
        body: truncated
          ? `${formatted.slice(0, MAX_RESPONSE_CHARS)}\n\n… respuesta truncada (${formatted.length.toLocaleString("es-CO")} caracteres en total)`
          : formatted,
        truncated,
      });
    } catch {
      setErrorMessage(
        "No se pudo conectar con la API desde el navegador. Puedes probar el comando cURL o abrir la URL directamente.",
      );
      setLiveResponse(null);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-[#07111d] text-white">
      <div className="mx-auto max-w-[1480px] px-5 pb-24 sm:px-8 lg:px-12">
        {/* Header */}
        <header className="flex flex-col gap-8 py-10 lg:flex-row lg:items-end lg:justify-between lg:py-16">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-cyan-400/20 bg-cyan-400/10 px-3 py-1 font-mono text-[11px] uppercase tracking-[.16em] text-cyan-200">
              REST API · Open Data
            </span>
            <h1 className="mt-4 text-4xl font-light tracking-[-.04em] sm:text-6xl">
              API de Datos Abiertos
            </h1>
            <p className="mt-4 text-base leading-relaxed text-slate-400 sm:text-lg">
              Integra precios por m², series históricas y geometrías de Bogotá
              directamente en tus aplicaciones, análisis o modelos.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="flex max-w-full items-center gap-3 rounded-full border border-white/10 bg-white/[.03] py-1.5 pl-5 pr-1.5">
              <code className="truncate text-xs text-slate-300 sm:text-sm">
                {API_BASE_URL}
              </code>
              <CopyButton text={API_BASE_URL} label="Copiar URL base" />
            </div>
            <a
              href={API_DOCS_URL}
              target="_blank"
              rel="noopener"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-medium text-[#07111d] transition-colors hover:bg-cyan-100"
            >
              <BookOpen size={15} aria-hidden />
              Documentación
              <ArrowUpRight size={15} aria-hidden />
            </a>
          </div>
        </header>

        {/* Quick Specs */}
        <section
          aria-label="Características principales de la API"
          className="mb-8 grid grid-cols-2 gap-3 lg:grid-cols-4"
        >
          {SPECS.map(({ icon: Icon, label, value }) => (
            <div
              key={label}
              className="flex items-center gap-3.5 rounded-2xl border border-white/10 bg-white/[.02] px-4 py-3.5"
            >
              <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-cyan-400/10 text-cyan-300">
                <Icon size={16} aria-hidden />
              </div>
              <div className="min-w-0">
                <p className="text-[11px] uppercase tracking-[.12em] text-slate-400">
                  {label}
                </p>
                <p className="truncate text-sm font-medium text-white">
                  {value}
                </p>
              </div>
            </div>
          ))}
        </section>

        <div className="mb-10">
          <InmodataBanner variant="api" />
        </div>

        {/* Interactive Explorer */}
        <section
          className="grid gap-8 border-t border-white/10 pt-10 lg:grid-cols-[minmax(0,.75fr)_minmax(0,1.25fr)] lg:gap-10"
          aria-label="Referencia interactiva de endpoints"
        >
          {/* Endpoint list */}
          <div className="flex flex-col gap-2">
            <div className="mb-2 flex items-center justify-between px-1">
              <h2 className="text-xs font-medium uppercase tracking-[.18em] text-slate-400">
                Endpoints ({ENDPOINTS.length})
              </h2>
              <span className="font-mono text-[11px] text-slate-500">
                Solo lectura
              </span>
            </div>
            <div
              role="group"
              aria-label="Endpoints"
              className="grid content-start gap-1.5"
            >
              {ENDPOINTS.map((item) => {
                const active = item.path === endpoint.path;
                return (
                  <button
                    key={item.path}
                    type="button"
                    onClick={() => handleSelectEndpoint(item)}
                    aria-pressed={active}
                    className={`rounded-xl border px-4 py-3.5 text-left transition-colors ${
                      active
                        ? "border-cyan-400/30 bg-white/[.06]"
                        : "border-transparent bg-white/[.01] hover:border-white/10 hover:bg-white/[.03]"
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <span className="rounded bg-cyan-400/15 px-1.5 py-0.5 font-mono text-[10px] font-medium text-cyan-300">
                        GET
                      </span>
                      <code
                        className={`truncate text-sm ${
                          active ? "text-white" : "text-slate-300"
                        }`}
                      >
                        {item.path}
                      </code>
                      <span className="ml-auto shrink-0 font-mono text-[10px] text-slate-500">
                        {item.format}
                      </span>
                    </span>
                    <span className="mt-1.5 block text-xs leading-relaxed text-slate-400">
                      {item.purpose}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Playground Panel */}
          <div className="flex flex-col gap-5">
            {/* Code & Try It Card */}
            <div className="flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#050d17]">
              {/* URL Bar */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-5 py-4">
                <div className="flex min-w-0 items-center gap-2.5 font-mono text-xs">
                  <span className="shrink-0 rounded bg-cyan-400/15 px-2 py-0.5 font-medium text-cyan-300">
                    GET
                  </span>
                  <span className="truncate text-slate-200">
                    /open/v1{endpoint.path}
                    <span className="text-cyan-200/80">{endpoint.query}</span>
                  </span>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <a
                    href={fullUrl}
                    target="_blank"
                    rel="noopener"
                    title="Abrir respuesta en nueva pestaña"
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/10 px-3 py-1.5 text-xs text-slate-300 transition-colors hover:border-white/20 hover:text-white"
                  >
                    Abrir
                    <ExternalLink size={12} aria-hidden />
                  </a>
                  <button
                    type="button"
                    onClick={handleTryEndpoint}
                    disabled={loading}
                    className="inline-flex items-center gap-1.5 rounded-full bg-cyan-400 px-3.5 py-1.5 text-xs font-medium text-[#050d17] transition-colors hover:bg-cyan-300 disabled:opacity-60"
                  >
                    {loading ? (
                      <Loader2 size={13} className="animate-spin" aria-hidden />
                    ) : (
                      <Play size={12} className="fill-current" aria-hidden />
                    )}
                    {loading ? "Consultando..." : "Probar"}
                  </button>
                </div>
              </div>

              {/* Language Switcher */}
              <div className="flex items-center justify-between gap-3 border-b border-white/5 px-4 py-2.5">
                <div className="flex gap-1" role="group" aria-label="Lenguaje">
                  {LANGUAGES.map((item) => (
                    <button
                      key={item}
                      type="button"
                      onClick={() => setLanguage(item)}
                      aria-pressed={language === item}
                      className={`rounded-full px-3 py-1 text-xs transition-colors ${
                        language === item
                          ? "bg-white/10 text-white"
                          : "text-slate-400 hover:text-white"
                      }`}
                    >
                      {item}
                    </button>
                  ))}
                </div>
                <CopyButton text={snippet} label="Copiar ejemplo" />
              </div>

              {/* Code Snippet */}
              <pre className="overflow-x-auto p-5 text-[13px] leading-7 text-slate-300">
                <code>{highlight(snippet)}</code>
              </pre>

              {/* Live Response Area */}
              {(liveResponse || errorMessage) && (
                <div className="border-t border-white/10 bg-[#030811]">
                  <div className="flex items-center justify-between gap-3 border-b border-white/5 px-5 py-2.5 text-xs">
                    <div className="flex items-center gap-2.5 font-mono">
                      <span className="text-slate-400">Respuesta</span>
                      {liveResponse && (
                        <>
                          <span
                            className={`rounded-full px-2 py-0.5 text-[11px] ${
                              liveResponse.ok
                                ? "bg-emerald-400/15 text-emerald-300"
                                : "bg-rose-400/15 text-rose-300"
                            }`}
                          >
                            HTTP {liveResponse.status}
                          </span>
                          <span className="text-slate-500">
                            {liveResponse.durationMs} ms
                          </span>
                        </>
                      )}
                    </div>
                    {liveResponse && (
                      <CopyButton
                        text={liveResponse.body}
                        label="Copiar respuesta JSON"
                      />
                    )}
                  </div>
                  {errorMessage ? (
                    <p className="p-5 text-xs leading-relaxed text-rose-300">
                      {errorMessage}
                    </p>
                  ) : (
                    <pre className="max-h-80 overflow-auto p-5 text-xs leading-6 text-slate-300">
                      <code>{liveResponse?.body}</code>
                    </pre>
                  )}
                </div>
              )}
            </div>

            {/* Parameters Reference */}
            <div className="rounded-2xl border border-white/10 bg-white/[.02] p-5">
              <h3 className="text-xs font-medium uppercase tracking-[.16em] text-slate-400">
                Parámetros de consulta
              </h3>
              {endpoint.params.length === 0 ? (
                <p className="mt-3 text-sm text-slate-400">
                  Este endpoint no requiere parámetros. Devuelve la respuesta
                  directamente con una petición <code className="text-cyan-300">GET</code>.
                </p>
              ) : (
                <div className="mt-3 divide-y divide-white/5">
                  {endpoint.params.map((param) => (
                    <div
                      key={param.name}
                      className="flex flex-col gap-1 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-baseline sm:gap-4"
                    >
                      <div className="flex shrink-0 items-center gap-2 sm:w-40">
                        <code className="text-sm text-cyan-200">
                          {param.name}
                        </code>
                        {param.required && (
                          <span className="rounded bg-white/10 px-1.5 py-0.5 text-[10px] text-slate-300">
                            requerido
                          </span>
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm text-slate-300">
                          {param.description}
                        </p>
                        <code className="mt-0.5 block text-xs text-slate-500">
                          {param.values}
                        </code>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Bottom Info Cards */}
        <section
          aria-label="Guía de uso y documentación"
          className="mt-12 grid gap-4 border-t border-white/10 pt-10 md:grid-cols-3"
        >
          <div className="rounded-2xl border border-white/10 bg-white/[.02] p-6">
            <ShieldCheck size={18} className="text-cyan-300" aria-hidden />
            <h3 className="mt-3 text-base font-medium text-white">
              Uso responsable
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-400">
              El acceso público permite hasta 30 peticiones por minuto por IP.
              Si superas el límite recibirás{" "}
              <code className="text-slate-200">HTTP 429</code>. Para tráfico
              productivo, consulta los planes de Inmodata.
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/[.02] p-6">
            <Scale size={18} className="text-cyan-300" aria-hidden />
            <h3 className="mt-3 text-base font-medium text-white">
              Atribución CC BY 4.0
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-400">
              Puedes usar, transformar y redistribuir los datos en proyectos
              académicos o comerciales citando como fuente a{" "}
              <span className="text-slate-200">Builker / Inmodata</span> con
              enlace a este portal.
            </p>
          </div>

          <a
            href={API_DOCS_URL}
            target="_blank"
            rel="noopener"
            className="group flex flex-col justify-between rounded-2xl border border-cyan-400/20 bg-cyan-400/[.06] p-6 transition-colors hover:border-cyan-400/40 hover:bg-cyan-400/10"
          >
            <div>
              <BookOpen size={18} className="text-cyan-300" aria-hidden />
              <h3 className="mt-3 text-base font-medium text-white">
                Documentación completa
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-300">
                Esquemas de respuesta, diccionario de campos, códigos de error y
                guías detalladas de integración.
              </p>
            </div>
            <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-cyan-200 group-hover:text-white">
              Ir a docs.inmodata.builker.com/datos-abiertos
              <ArrowUpRight size={15} aria-hidden />
            </span>
          </a>
        </section>
      </div>
    </div>
  );
}
