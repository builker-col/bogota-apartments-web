"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { InmodataBanner } from "@/components/promo/InmodataBanner";
import { API_PREVIEW } from "@/lib/bogota-apartments/data";
import { copyToClipboard } from "@/lib/bogota-apartments/copy-to-clipboard";

type Endpoint = (typeof API_PREVIEW.endpoints)[number];

const LANGUAGES = ["cURL", "JavaScript", "Python"] as const;
type Language = (typeof LANGUAGES)[number];

const BODIES: Record<string, Record<string, string>> = {
  "/query": { zone: "chapinero", propertyType: "apartment", groupBy: "month" },
  "/assistant": { question: "¿Qué zonas puedo comparar?" },
};

function buildSnippet({ method, path }: Endpoint, language: Language) {
  const url = `${API_PREVIEW.baseUrl}${path}`;
  const body = BODIES[path] && JSON.stringify(BODIES[path], null, 2);

  if (language === "cURL") {
    return body
      ? `curl -X ${method} "${url}" \\\n  -H "Content-Type: application/json" \\\n  -d '${body}'`
      : `curl "${url}"`;
  }
  if (language === "JavaScript") {
    const options = body
      ? `, {\n  method: "${method}",\n  headers: { "Content-Type": "application/json" },\n  body: JSON.stringify(${body.replace(/\n/g, "\n  ")}),\n}`
      : "";
    return `const response = await fetch("${url}"${options});\nconst data = await response.json();`;
  }
  const call = body
    ? `requests.post(\n    "${url}",\n    json=${body.replace(/\n/g, "\n    ")},\n)`
    : `requests.get("${url}")`;
  return `import requests\n\nresponse = ${call}\ndata = response.json()`;
}

function CopyButton({ text, label }: { text: string; label: string }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    if (await copyToClipboard(text)) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <button type="button" onClick={copy} aria-label={copied ? "Copiado" : label} className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-slate-400 transition-colors hover:bg-white/10 hover:text-white">
      {copied ? <Check size={14} className="text-cyan-300" aria-hidden /> : <Copy size={14} aria-hidden />}
    </button>
  );
}

/** Resalta únicamente las cadenas de texto del ejemplo. */
function highlight(code: string) {
  return code.split(/("[^"\n]*"|'[^']*')/g).map((part, index) =>
    index % 2 ? <span key={index} className="text-cyan-200">{part}</span> : part,
  );
}

export function ApiView() {
  const [endpoint, setEndpoint] = useState<Endpoint>(API_PREVIEW.endpoints[0]);
  const [language, setLanguage] = useState<Language>("cURL");
  const snippet = buildSnippet(endpoint, language);

  return (
    <div className="bg-[#07111d] text-white">
      <div className="mx-auto max-w-[1480px] px-5 pb-24 sm:px-8 lg:px-12">
        <header className="flex flex-col gap-8 py-10 lg:flex-row lg:items-end lg:justify-between lg:py-16">
          <div>
            <h1 className="text-4xl font-light tracking-[-.04em] sm:text-6xl">API</h1>
            <p className="mt-4 max-w-xl text-slate-400">Los datos inmobiliarios de Bogotá en tu propia aplicación.</p>
          </div>
          <div className="flex max-w-full items-center gap-3 rounded-full border border-white/10 py-1.5 pl-5 pr-1.5">
            <code className="truncate text-sm text-slate-300">{API_PREVIEW.baseUrl}</code>
            <CopyButton text={API_PREVIEW.baseUrl} label="Copiar URL base" />
          </div>
        </header>

        <div className="mb-8"><InmodataBanner variant="api" /></div>

        <section className="grid gap-8 border-t border-white/10 pt-10 lg:grid-cols-[minmax(0,.75fr)_minmax(0,1.25fr)] lg:gap-12" aria-label="Referencia de endpoints">
          <div role="group" aria-label="Endpoints" className="grid content-start gap-1">
            {API_PREVIEW.endpoints.map((item) => {
              const active = item.path === endpoint.path;
              return (
                <button key={item.path} type="button" onClick={() => setEndpoint(item)} aria-pressed={active} className={`rounded-xl border px-5 py-4 text-left transition-colors ${active ? "border-white/15 bg-white/[.05]" : "border-transparent hover:bg-white/[.03]"}`}>
                  <span className="flex items-center gap-3">
                    <code className={`text-sm ${active ? "text-white" : "text-slate-300"}`}>{item.path}</code>
                    <span className={`ml-auto font-mono text-[10px] ${item.method === "GET" ? "text-cyan-300" : "text-violet-300"}`}>{item.method}</span>
                  </span>
                  <span className="mt-1.5 block text-sm text-slate-400">{item.purpose}</span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#050d17]">
            <div className="flex items-center gap-3 border-b border-white/10 px-5 py-4 font-mono text-xs">
              <span className={endpoint.method === "GET" ? "text-cyan-300" : "text-violet-300"}>{endpoint.method}</span>
              <span className="truncate text-slate-300">/open-data/bogota/v1{endpoint.path}</span>
            </div>
            <div className="flex items-center justify-between gap-3 px-3 pt-3">
              <div className="flex gap-1" role="group" aria-label="Lenguaje">
                {LANGUAGES.map((item) => (
                  <button key={item} type="button" onClick={() => setLanguage(item)} aria-pressed={language === item} className={`rounded-full px-3 py-1.5 text-xs transition-colors ${language === item ? "bg-white/10 text-white" : "text-slate-400 hover:text-white"}`}>{item}</button>
                ))}
              </div>
              <CopyButton text={snippet} label="Copiar ejemplo" />
            </div>
            <pre className="min-h-64 flex-1 overflow-x-auto p-5 text-[13px] leading-7 text-slate-300"><code>{highlight(snippet)}</code></pre>
          </div>
        </section>
      </div>
    </div>
  );
}
