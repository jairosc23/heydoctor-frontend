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
    if (!file || !["image/png", "image/jpeg"].includes(file.type) || file.size > 5_000_000) {
      setMessage("Seleccione una imagen PNG, JPG o JPEG de hasta 5 MB.");
      return;
    }
    if (!enroll) return;
    await run(async () => {
      const header = new Uint8Array(await file.slice(0, 8).arrayBuffer());
      const png = [137,80,78,71,13,10,26,10].every((value, index) => header[index] === value);
      const jpeg = header[0] === 255 && header[1] === 216 && header[2] === 255;
      if (!(file.type === "image/png" && png) && !(file.type === "image/jpeg" && jpeg)) {
        setMessage("El archivo no es una imagen PNG o JPEG válida.");
        return;
      }
      const bitmap = await createImageBitmap(file);
      let image = "";
      try {
        if (!bitmap.width || !bitmap.height || bitmap.width * bitmap.height > 40_000_000) {
          setMessage("La imagen excede las dimensiones permitidas.");
          return;
        }
        const canvas = document.createElement("canvas");
        let scale = Math.min(1, 2048 / Math.max(bitmap.width, bitmap.height));
        for (let attempt = 0; attempt < 9; attempt++) {
          canvas.width = Math.max(1, Math.round(bitmap.width * scale));
          canvas.height = Math.max(1, Math.round(bitmap.height * scale));
          const context = canvas.getContext("2d");
          if (!context) throw new Error("Canvas unavailable");
          context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
          image = canvas.toDataURL("image/png");
          if (image.startsWith("data:image/png;base64,") && image.length - "data:image/png;base64,".length <= 500000) break;
          image = "";
          scale *= 0.75;
        }
        canvas.width = canvas.height = 0;
      } finally { bitmap.close(); }
      if (!image) {
        setMessage("No se pudo normalizar la firma dentro del límite de almacenamiento. Use una imagen más pequeña.");
        return;
      }
      if (!active.current) return;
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
        <label className="block text-xs">Configurar o reemplazar firma (PNG, JPG o JPEG)
          <input ref={fileRef} type="file" accept="image/png,image/jpeg,.png,.jpg,.jpeg" disabled={blocked} className="mt-1 block max-w-full text-xs" onChange={() => setEnroll(false)} />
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
