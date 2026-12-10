"use client";

import { useEffect, useId, useState } from "react";
import { heydoctorApi } from "@/lib/heydoctor-api";
import { useAuth } from "@/lib/context/AuthContext";

type Domain = "laboratory" | "imaging" | "medication";
const countries = ["CL", "CO", "BR", "MX", "AR", "ES", "US"] as const;
type Country = typeof countries[number];
type Item = { code: string; label: string; locale: string; jurisdiction: Country; kind: Domain; selectableForClinicalOrders: false };
type Result = { data: { items: Item[]; release: string; referenceOnly: true; selectableForClinicalOrders: false } };

export function NationalReferenceSearch({ domain, searchTerm }: { domain: Domain; searchTerm?: string }) {
  const { user } = useAuth();
  const id = useId();
  const [open, setOpen] = useState(false);
  const [country, setCountry] = useState<Country>("CL");
  const [query, setQuery] = useState("");
  const [retry, setRetry] = useState(0);
  const [result, setResult] = useState<{ key: string; items: Item[]; release?: string; error: boolean } | null>(null);
  const term = (searchTerm ?? query).trim();
  const clinical = user?.role === "doctor";
  const effectiveCountry = clinical ? "CL" : country;
  const endpoint = clinical ? "clinical-search" : "search";
  const permitted = process.env.NEXT_PUBLIC_NATIONAL_REFERENCE_ENABLED === "true" && (user?.role === "admin" || (clinical && process.env.NEXT_PUBLIC_NATIONAL_REFERENCE_CLINICAL_READ_ENABLED === "true"));
  const enabled = Boolean(permitted && open && user?.id && user?.clinicId && term.length >= 2 && term.length <= 128);
  const key = JSON.stringify([user?.id, user?.clinicId, user?.role, domain, effectiveCountry, term, retry, open]);
  useEffect(() => {
    if (!enabled) return;
    const abort = new AbortController();
    let active = true;
    const timer = setTimeout(() => {
      const params = new URLSearchParams({ country: effectiveCountry, domain, q: term, limit: "25" });
      void heydoctorApi.fetch<Result>("/clinical-catalog/national-reference/" + endpoint + "?" + params, { signal: abort.signal })
        .then(({ data }) => {
          if (data?.referenceOnly !== true || data.selectableForClinicalOrders !== false ||
              typeof data.release !== "string" || !Array.isArray(data.items) ||
              data.items.some(item => !item || typeof item.code !== "string" ||
                typeof item.label !== "string" || typeof item.locale !== "string" ||
                item.kind !== domain || item.jurisdiction !== effectiveCountry ||
                item.selectableForClinicalOrders !== false)) throw new Error("Invalid national reference");
          if (active) setResult({ key, items: data.items, release: data.release, error: false });
        }).catch(() => {
          if (active && !abort.signal.aborted) setResult({ key, items: [], error: true });
        });
    }, 350);
    return () => { active = false; clearTimeout(timer); abort.abort(); };
  }, [enabled, key, domain, effectiveCountry, endpoint, term]);
  if (!permitted) return null;
  const current = enabled && result?.key === key ? result : null;
  return (
    <section className="my-3 rounded-xl border border-slate-200 bg-slate-50 p-3">
      <button type="button" aria-expanded={open} aria-controls={id} onClick={() => { setResult(null); setOpen(v => !v); }} className="font-medium text-slate-800">{clinical ? "Catálogo Chile · " + (domain === "medication" ? "ISP" : "FONASA") : "Catálogo nacional · Consulta de referencia"}</button>
      {open && <div id={id}>
        <p className="my-2 text-xs text-slate-600">Solo consulta autorizada. No incorpora medicamentos ni órdenes a la ficha clínica.</p>
        {!clinical && <label className="text-sm">País de referencia <select value={country} onChange={e => { setResult(null); setCountry(e.target.value as Country); }} className="rounded border border-slate-300 bg-white p-1">{countries.map(c => <option key={c}>{c}</option>)}</select></label>}
        {searchTerm === undefined && <label className="block text-sm">Buscar por nombre o código<input value={query} maxLength={128} onChange={e => { setResult(null); setQuery(e.target.value); }} autoComplete="off" className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2" /></label>}
        <div aria-live="polite" className="mt-2 text-sm">
          {!enabled && <p>Ingrese entre 2 y 128 caracteres.</p>}
          {enabled && !current && <p role="status">Buscando referencias nacionales…</p>}
          {current?.error && <p role="alert">Referencia no disponible o acceso no autorizado. <button type="button" onClick={() => setRetry(n => n + 1)} className="underline">Reintentar</button></p>}
          {current && !current.error && <><p className="text-xs">Versión: {current.release}</p>{!current.items.length && <p>Sin coincidencias.</p>}<ul className="max-h-72 space-y-2 overflow-y-auto">{current.items.map(item => <li key={JSON.stringify([item.code,item.locale])} className="rounded-lg border bg-white p-2"><p className="font-medium">{item.label}</p><p className="text-xs">{item.jurisdiction} · {item.code} · {item.locale}</p></li>)}</ul></>}
        </div>
      </div>}
    </section>
  );
}
