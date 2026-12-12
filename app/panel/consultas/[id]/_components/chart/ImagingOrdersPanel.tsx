"use client";
import { HeyDoctorCatalogSearch } from "@/components/clinical/HeyDoctorCatalogSearch";
import { useEffect, useRef, useState } from "react";
import { heydoctorApi, getApiErrorMessage } from "@/lib/heydoctor-api";
import { confirmEmitClassForPersist } from "@/lib/hab-authority/api";
import { InternationalReferenceSearch } from "@/components/clinical/InternationalReferenceSearch";
import { downloadClinicalPdf } from "@/lib/download-clinical-pdf";

type Order = { id: string; study: string; region: string; reason: string; priority: string; createdAt: string };
type Priority = "routine" | "urgent" | "stat";

export function ImagingOrdersPanel({ consultationId }: { consultationId: string }) {
  const [referenceDraft, setReferenceDraft] = useState<{label:string;code:string}|null>(null);
  const [study, setStudy] = useState("");
  const [region, setRegion] = useState("");
  const [reason, setReason] = useState("");
  const [priority, setPriority] = useState<Priority>("routine");
  const [orders, setOrders] = useState<Order[]>([]);
  const [available, setAvailable] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [revision, setRevision] = useState(0);
  const inFlight = useRef(false);
  const live = useRef(true);
  useEffect(() => { live.current = true; return () => { live.current = false; }; }, []);
  useEffect(() => {
    let active = true;
    setAvailable(false);
    setOrders([]);
    setError("");
    void heydoctorApi.get<{data:Order[]}>("/imaging-orders/consultation/" + encodeURIComponent(consultationId))
      .then(response => {
        if (!Array.isArray(response.data)) throw new Error("Respuesta inválida");
        if (active) { setOrders(response.data); setAvailable(true); }
      })
      .catch(err => { if (active) setError(getApiErrorMessage(err, "Imagenología no disponible.")); });
    return () => { active = false; };
  }, [consultationId, revision]);
  const valid = study.trim() && region.trim() && reason.trim();
  async function create() {
    if (!available || !valid || inFlight.current) return;
    inFlight.current = true;
    setBusy(true);
    setError("");
    const payload = {consultationId,study:study.trim(),region:region.trim(),reason:reason.trim(),priority};
    try {
      const habDecisionId = await confirmEmitClassForPersist({consultationId,actKind:"orders_ready"});
      if (!live.current) return;
      await heydoctorApi.post<{data:Order}>("/imaging-orders",{...payload,habDecisionId});
      if (!live.current) return;
      setStudy(""); setRegion(""); setReason(""); setPriority("routine");
      setRevision(n => n+1);
    } catch(err) { if(live.current) setError(getApiErrorMessage(err,"No se pudo confirmar la orden. Revise las órdenes guardadas antes de reintentar.")); }
    finally { inFlight.current=false; if(live.current) setBusy(false); }
  }
  async function pdf(id:string) {
    if (inFlight.current) return;
    inFlight.current=true; setBusy(true); setError("");
    try { await downloadClinicalPdf("/imaging-orders/"+encodeURIComponent(id)+"/pdf","orden-imagenologia.pdf"); }
    catch(err) { if(live.current) setError(getApiErrorMessage(err,"No se pudo descargar el PDF.")); }
    finally { inFlight.current=false; if(live.current) setBusy(false); }
  }
  const field="w-full rounded-hd-md border border-hd-border-subtle bg-white px-3 py-2 text-sm";
  return <section className="mb-hd-3 space-y-hd-2 rounded-hd-md border border-hd-border-subtle bg-hd-surface-raised p-hd-3" aria-label="Órdenes de imagenología">
    <h4 className="text-sm font-semibold text-slate-800">Imagenología</h4>
    {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
    {!available && <button type="button" disabled={busy} onClick={()=>setRevision(n=>n+1)} className="text-sm font-medium text-primary">Actualizar disponibilidad</button>}
    {available && <>
      <p className="text-xs text-slate-500">Indicación manual por el médico. El catálogo nacional aún no está habilitado.</p>
      <HeyDoctorCatalogSearch domain="imaging" disabled={busy || Boolean(study.trim())} onSelect={item=>{if(!study.trim()) { setStudy(item.label); setReferenceDraft(null); }}} />
      <p className="text-xs text-slate-500">Complete región, lateralidad y detalles del estudio cuando correspondan; el catálogo propio no determina el protocolo ni el contraste.</p>
      <InternationalReferenceSearch domain="imaging" onReviewDraft={item=>setReferenceDraft({label:item.translatedDisplay||item.displayEn,code:item.code})} />
      {referenceDraft && <div className="rounded border border-amber-300 p-2 text-xs"><p>Referencia LOINC {referenceDraft.code} · {referenceDraft.label}</p><p>Revise el estudio y registre una indicación médica independiente; esta referencia no acredita una prestación local.</p><button type="button" disabled={busy || Boolean(study.trim()) || referenceDraft.label.length > 256} className="mr-3 underline" onClick={() => {
        setStudy(referenceDraft.label);
        setReferenceDraft(null);
      }}>Usar nombre en el estudio</button><button type="button" className="underline" onClick={()=>setReferenceDraft(null)}>Descartar referencia</button></div>}
      <fieldset disabled={busy} className="space-y-hd-2">
        <label className="block text-xs font-medium">Estudio<input className={field} value={study} maxLength={256} onChange={e=>setStudy(e.target.value)} /></label>
        <label className="block text-xs font-medium">Región anatómica<input className={field} value={region} maxLength={256} onChange={e=>setRegion(e.target.value)} /></label>
        <label className="block text-xs font-medium">Motivo clínico<textarea className={field} value={reason} maxLength={2000} onChange={e=>setReason(e.target.value)} /></label>
        <label className="block text-xs font-medium">Prioridad<select className={field} value={priority} onChange={e=>setPriority(e.target.value as Priority)}><option value="routine">Rutina</option><option value="urgent">Urgente</option><option value="stat">STAT</option></select></label>
        <button type="button" disabled={busy || !valid} className="rounded-hd-md bg-primary px-3 py-2 text-sm font-medium text-white disabled:opacity-50" onClick={()=>void create()}>{busy?"Procesando…":"Confirmar y emitir orden"}</button>
      </fieldset>
      <button type="button" disabled={busy} onClick={()=>setRevision(n=>n+1)} className="text-xs font-medium text-primary">Actualizar órdenes</button>
      {orders.map(order=><div key={order.id} className="flex items-center justify-between gap-2 rounded-hd-md border border-hd-border-subtle p-2"><span className="text-sm">{order.study} · {order.region}</span><button type="button" disabled={busy} onClick={()=>void pdf(order.id)} className="text-xs font-semibold text-primary">PDF</button></div>)}
    </>}
  </section>;
}
