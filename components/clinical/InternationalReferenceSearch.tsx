"use client";

import { useEffect, useId, useState } from "react";
import { heydoctorApi } from "@/lib/heydoctor-api";
import { useAuth } from "@/lib/context/AuthContext";
import { NationalReferenceSearch } from "./NationalReferenceSearch";

type Domain = "laboratory" | "imaging" | "medication";
export type ReferenceItem = {
  code: string;
  displayEn: string;
  translatedDisplay?: string | null;
  translationLocale?: string | null;
  regulatoryStatus?: string;
  copyrightNotice?: string | null;
};
type Result = { data: { items: ReferenceItem[]; referenceOnly: true; selectableForClinicalOrders: false } };
const labels: Record<Domain, string> = { laboratory: "Laboratorio", imaging: "Imagenología", medication: "Medicamentos" };

export function InternationalReferenceSearch({ domain, searchTerm, onReviewDraft }: { domain: Domain; searchTerm?: string; onReviewDraft?: (item: ReferenceItem) => void }) {
  const { user } = useAuth();
  const id = useId();
  const [query, setQuery] = useState("");
  const [retry, setRetry] = useState(0);
  const [result, setResult] = useState<{ key: string; items: ReferenceItem[]; state: "ready" | "error" } | null>(null);
  const term = (searchTerm ?? query).trim();
  const key = JSON.stringify([user?.id, user?.clinicId, domain, term, retry]);
  const enabled = Boolean(user?.id && user?.clinicId && term.length >= 2);
  useEffect(() => {
    if (!enabled) return;
    const abort = new AbortController();
    let active = true;
    const timer = setTimeout(() => {
      const params = new URLSearchParams({ domain, q: term, locale: "es-MX", limit: "25" });
      void heydoctorApi.fetch<Result>("/clinical-catalog/reference/search?" + params, { signal: abort.signal })
        .then((response) => {
          const data = response.data;
          if (data?.referenceOnly !== true || data.selectableForClinicalOrders !== false || !Array.isArray(data.items) ||
              data.items.some(item => !item || typeof item.code !== "string" || typeof item.displayEn !== "string")) {
            throw new Error("Invalid reference response");
          }
          if (active) setResult({ key, items: data.items, state: "ready" });
        })
        .catch(() => { if (active && !abort.signal.aborted) setResult({ key, items: [], state: "error" }); });
    }, 350);
    return () => { active = false; clearTimeout(timer); abort.abort(); };
  }, [enabled, key, domain, term]);
  const current = enabled && result?.key === key ? result : null;
  return (
    <>
    <NationalReferenceSearch domain={domain} searchTerm={searchTerm} />
    <details open={searchTerm !== undefined ? true : undefined} className="my-3 rounded-xl border border-slate-200 bg-slate-50 p-3">
      <summary className="cursor-pointer font-medium text-slate-800">Catálogo internacional · {labels[domain]}</summary>
      <p className="my-2 text-xs text-slate-600">Consulta de referencia. No emite órdenes ni acredita elegibilidad clínica. {domain === "medication" ? "RxNorm no acredita autorización sanitaria local." : "LOINC: las traducciones disponibles pueden variar según el idioma."}</p>
      {searchTerm === undefined && <><label htmlFor={id} className="text-sm font-medium">Buscar por nombre o código</label>
      <input id={id} value={query} maxLength={128} onChange={e => setQuery(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm" autoComplete="off" /></>}
      <div aria-live="polite" className="mt-2 text-sm">
        {!enabled && <p>Escriba al menos dos caracteres.</p>}
        {enabled && !current && <p role="status">Buscando referencias…</p>}
        {current?.state === "error" && <p role="alert">Catálogo no disponible. <button type="button" onClick={() => setRetry(n => n + 1)} className="underline">Reintentar</button></p>}
        {current?.state === "ready" && current.items.length === 0 && <p>Sin coincidencias.</p>}
        {current?.state === "ready" && <ul className="max-h-72 space-y-2 overflow-y-auto">{current.items.map(item => (
          <li key={item.code} className="rounded-lg border border-slate-200 bg-white p-2">
            <p className="font-medium">{item.translatedDisplay || item.displayEn}</p>
            <p className="text-xs text-slate-600">{domain === "medication" ? "RxNorm" : "LOINC"} {item.code} · {item.translatedDisplay ? item.translationLocale : "en"}</p>
            {item.translatedDisplay && <p className="text-xs">{item.displayEn}</p>}
            {domain === "medication" && <p className="text-xs">Autorización sanitaria no verificada.</p>}
            {domain !== "medication" && onReviewDraft && <button type="button" className="mt-2 rounded border border-teal-600 px-2 py-1 text-xs font-medium text-teal-800" onClick={() => onReviewDraft(item)}>Revisar para indicación manual</button>}
            {item.copyrightNotice && <p className="text-xs">{item.copyrightNotice}</p>}
          </li>
        ))}</ul>}
      </div>
    </details>
    </>
  );
}
