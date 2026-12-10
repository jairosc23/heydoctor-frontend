"use client";
import { useEffect, useId, useState } from "react";
import { heydoctorApi } from "@/lib/heydoctor-api";
import { useAuth } from "@/lib/context/AuthContext";

type Item = { id: string; code: string; nameEs: string; isActive: boolean };
export function LabCatalogInput({ value, onChange, index }: { value: string; onChange: (value: string, catalogItemId?: string) => void; index: number }) {
  const { user } = useAuth();
  const id = useId();
  const [focused, setFocused] = useState(false);
  const [retry, setRetry] = useState(0);
  const [result, setResult] = useState<{key: string; items: Item[]; error: boolean} | null>(null);
  const term = value.trim();
  const key = JSON.stringify([user?.id, user?.clinicId, term, retry]);
  const enabled = focused && Boolean(user?.id && user?.clinicId) && term.length >= 2;
  useEffect(() => {
    if (!enabled) return;
    const controller = new AbortController();
    let active = true;
    const timer = setTimeout(() => {
      void heydoctorApi.fetch<{data: {items: Item[]}}>("/clinical-catalog/labs/search?" + new URLSearchParams({q: term, limit: "15"}), {signal: controller.signal})
        .then(response => {
          if (!Array.isArray(response.data?.items)) throw new Error("Invalid catalog");
          const items = response.data.items.filter(item => item.isActive === true && typeof item.nameEs === "string" && typeof item.id === "string");
          if (active) setResult({key, items, error: false});
        }).catch(() => { if (active) setResult({key, items: [], error: true}); });
    }, 300);
    return () => { active = false; clearTimeout(timer); controller.abort(); };
  }, [enabled, key, term]);
  const current = enabled && result?.key === key ? result : null;
  return <div onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) setFocused(false); }}>
    <input value={value} onChange={e => { setFocused(true); onChange(e.target.value); }} onFocus={() => setFocused(true)}
      aria-label={`Nombre del examen ${index + 1}`} aria-controls={id} placeholder="Buscar examen por nombre o código"
      autoComplete="off" className="w-full px-2 py-1.5 border border-gray-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
    {enabled && <div id={id} aria-live="polite" className="rounded border border-slate-200 bg-white p-2 text-xs">
      {!current && <p>Buscando en catálogo activo…</p>}
      {current?.error && <p role="alert">Catálogo no disponible. <button type="button" className="underline" onClick={() => setRetry(n => n + 1)}>Reintentar</button></p>}
      {current && !current.error && !current.items.length && <p>Sin coincidencias en catálogo activo. Puede indicar el examen manualmente.</p>}
      {current && !current.error && current.items.length > 0 && <ul className="max-h-48 overflow-auto">{current.items.map(item => <li key={item.id}>
        <button type="button" className="w-full rounded p-2 text-left hover:bg-teal-50 focus:bg-teal-50" onClick={() => { onChange(item.nameEs, item.id); setFocused(false); }}>{item.nameEs} <span className="text-slate-500">· {item.code}</span></button>
      </li>)}</ul>}
    </div>}
  </div>;
}
