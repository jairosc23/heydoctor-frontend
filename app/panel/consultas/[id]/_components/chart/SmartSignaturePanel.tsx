"use client";

import { useEffect, useRef, useState } from "react";
import { heydoctorApi } from "@/lib/heydoctor-api";

type SignatureState = { configured: boolean; version: string | null };
const ENDPOINT = "/doctor-profile/me/private-signature";

export function SmartSignaturePanel({ disabled, onSign }: {
  disabled: boolean;
  onSign: (version: string) => void | Promise<void>;
}) {
  const [state, setState] = useState<SignatureState | null>(null);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [consent, setConsent] = useState(false);
  const [enroll, setEnroll] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const active = useRef(false);
  const lock = useRef(false);
  useEffect(() => {
    active.current = true;
    void heydoctorApi.get<SignatureState>(ENDPOINT).then(result => {
      if (active.current) setState(result);
    }).catch(() => {
      if (active.current) setMessage("Firma privada no disponible. Puede firmar manualmente.");
    });
    return () => { active.current = false; };
  }, []);
  async function run(action: () => Promise<void>) {
    if (disabled || lock.current) return;
    lock.current = true;
    setBusy(true);
    setMessage("");
    try { await action(); }
    catch { if (active.current) setMessage("No se pudo completar la operación. Revise el estado y vuelva a intentarlo."); }
    finally { lock.current = false; if (active.current) setBusy(false); }
  }
  async function configure() {
    const file = fileRef.current?.files?.[0];
    if (!file || file.type !== "image/png" || file.size > 375000) {
      setMessage("Seleccione una imagen PNG de hasta 375 KB.");
      return;
    }
    if (!enroll) return;
    await run(async () => {
      const reader = new FileReader();
      const image = await new Promise<string>((resolve, reject) => {
        reader.onload = () => typeof reader.result === "string" ? resolve(reader.result) : reject(new Error("Invalid image"));
        reader.onerror = () => reject(new Error("Read failed"));
        reader.readAsDataURL(file);
      });
      const result = await heydoctorApi.fetch<SignatureState>(ENDPOINT, {
        method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ image }),
      });
      if (active.current) {
        setState(result); setConsent(false); setEnroll(false);
        if (fileRef.current) fileRef.current.value = "";
        setMessage("Firma privada configurada.");
      }
    });
  }
  const blocked = disabled || busy;
  return (
    <section className="mb-4 space-y-3 rounded-hd-md border border-primary/25 bg-white p-3" data-testid="smart-signature-panel">
      <h3 className="text-sm font-semibold text-primary">HeyDoctor Smart Signature</h3>
      <p className="text-xs text-slate-600">Firma gráfica privada. Cada acto requiere su autorización expresa; no equivale por sí solo a una firma electrónica avanzada.</p>
      {state ? <>
        <p className="text-xs font-semibold">{state.configured ? "Firma privada configurada" : "Sin firma privada configurada"}</p>
        <label className="block text-xs">Configurar o reemplazar firma (PNG)
          <input ref={fileRef} type="file" accept="image/png" disabled={blocked} className="mt-1 block max-w-full text-xs" onChange={() => setEnroll(false)} />
        </label>
        <label className="flex items-start gap-2 text-xs"><input type="checkbox" checked={enroll} disabled={blocked} onChange={e => setEnroll(e.target.checked)} />Autorizo almacenar esta imagen como mi firma gráfica privada.</label>
        <button type="button" disabled={blocked || !enroll} onClick={() => void configure()} className="rounded border border-primary px-3 py-2 text-xs text-primary disabled:opacity-50">Guardar firma privada</button>
        {state.configured && state.version ? <>
          <button type="button" disabled={blocked} className="ml-2 rounded border px-3 py-2 text-xs" onClick={() => {
            const version = state.version;
            if (!version || !window.confirm("¿Revocar la firma guardada para futuros actos? Las consultas firmadas no cambian.")) return;
            void run(async () => {
              const result = await heydoctorApi.delete<SignatureState>(ENDPOINT + "/" + encodeURIComponent(version));
              if (active.current) { setState(result); setConsent(false); setMessage("Estado de firma actualizado."); }
            });
          }}>Revocar firma</button>
          <label className="flex items-start gap-2 text-xs"><input type="checkbox" checked={consent} disabled={blocked} onChange={e => setConsent(e.target.checked)} />He revisado esta consulta y autorizo expresamente aplicar mi firma guardada a este acto clínico irreversible.</label>
          <button type="button" data-testid="smart-signature-confirm" disabled={blocked || !consent} className="rounded bg-primary px-3 py-2 text-sm font-semibold text-white disabled:opacity-50" onClick={() => {
            const version = state.version;
            if (!consent || !version) return;
            setConsent(false);
            void run(async () => { await onSign(version); });
          }}>Firmar esta consulta con mi firma privada</button>
        </> : null}
      </> : null}
      {message ? <p role="status" className="text-xs text-slate-700">{message}</p> : null}
    </section>
  );
}
