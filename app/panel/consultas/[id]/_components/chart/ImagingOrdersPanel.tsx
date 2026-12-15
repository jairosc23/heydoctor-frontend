"use client";
import { HeyDoctorCatalogSearch } from "@/components/clinical/HeyDoctorCatalogSearch";
import { useEffect, useRef, useState } from "react";
import { heydoctorApi, getApiErrorMessage } from "@/lib/heydoctor-api";
import { confirmEmitClassForPersist } from "@/lib/hab-authority/api";
import { InternationalReferenceSearch } from "@/components/clinical/InternationalReferenceSearch";
import { downloadClinicalPdf } from "@/lib/download-clinical-pdf";

type Study = {study:string;region:string;reason:string;priority:Priority};
type Order = {items?:Study[]|null; id: string; study: string; region: string; reason: string; priority: string; createdAt: string };
type Priority = "routine" | "urgent" | "stat";

export function ImagingOrdersPanel({ consultationId }: { consultationId: string }) {
  return <ImagingDraft key={consultationId} consultationId={consultationId} />;
}

function ImagingDraft({consultationId}:{consultationId:string}) {
  const [editIndex,setEditIndex]=useState<number|null>(null);
  const [keepReason,setKeepReason]=useState(false);
  const [reused,setReused]=useState("");
  const [pending,setPending]=useState<{key:string;decision:string}|null>(null);
  const studyField=useRef<HTMLInputElement>(null);
  const regionField=useRef<HTMLInputElement>(null);
  const reasonField=useRef<HTMLTextAreaElement>(null);
  const [referenceDraft, setReferenceDraft] = useState<{label:string;code:string}|null>(null);
  const [items,setItems]=useState<Study[]>([]);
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
  const missing=[!study.trim() && "estudio", !region.trim() && "región anatómica", !reason.trim() && "motivo clínico"].filter(Boolean);
  const valid = missing.length === 0 && study.length <= 256 && region.length <= 256 && reason.length <= 2000;
  const editing = editIndex !== null;
  const full = !editing && items.length >= 30;
  const dirty = editing || Boolean(study.trim() || region.trim() || reason.trim() !== reused || priority !== "routine");
  const current=():Study=>({study:study.trim(),region:region.trim(),reason:reason.trim(),priority});
  const clear=(carry="")=>{
    setStudy(""); setRegion(""); setReason(carry); setReused(carry);
    setPriority("routine"); setEditIndex(null); setReferenceDraft(null);
  };
  const canEmit = !editing && !referenceDraft && (dirty ? valid && !full : items.length>0);
  const add=()=>{
    if(!valid || inFlight.current || full || referenceDraft) return;
    const row=current();
    setItems(prev=>editIndex === null ? [...prev,row] : prev.map((v,i)=>i===editIndex?row:v));
    clear(keepReason ? row.reason : ""); setError("");
    studyField.current?.focus();
  };
  const edit=(i:number)=>{
    if(dirty || inFlight.current || referenceDraft) return;
    const item=items[i];
    setStudy(item.study);setRegion(item.region);setReason(item.reason);setPriority(item.priority);
    setEditIndex(i); setError("");
  };
  useEffect(()=>{if(editing) studyField.current?.focus();},[editing]);
  async function create() {
    if (!available || !canEmit || inFlight.current) return;
    inFlight.current = true;
    setBusy(true);
    setError("");
    const payload = {consultationId,items:dirty?[...items,current()]:items};
    try {
      const key=JSON.stringify(payload);
      const habDecisionId = pending?.key===key ? pending.decision : await confirmEmitClassForPersist({consultationId,actKind:"orders_ready"});
      if (!live.current) return;
      setPending({key,decision:habDecisionId});
      await heydoctorApi.post<{data:Order}>("/imaging-orders",{...payload,habDecisionId});
      if (!live.current) return;
      setPending(null);setItems([]);clear();setKeepReason(false);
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
      <p className="text-xs text-slate-500">Indicación manual por el médico. La referencia FONASA copia el nombre del estudio; región, lateralidad y detalles los completa el médico.</p>
      <HeyDoctorCatalogSearch domain="imaging" disabled={busy || full || Boolean(study.trim())} onSelect={item=>{if(!study.trim()) { const selectedRegion=region.trim() ? region : item.region ?? "";
        setStudy(item.label); setRegion(selectedRegion); setReferenceDraft(null);
        if(!selectedRegion.trim()) regionField.current?.focus();
        else if(!reason.trim()) reasonField.current?.focus();
        else studyField.current?.focus(); }}} />
      <p className="text-xs text-slate-500">Complete región, lateralidad y detalles del estudio cuando correspondan; el catálogo propio no determina el protocolo ni el contraste.</p>
      {!busy && !full && <InternationalReferenceSearch domain="imaging" onReviewDraft={item=>setReferenceDraft({label:item.translatedDisplay||item.displayEn,code:item.code})} />}
      {referenceDraft && <div className="rounded border border-amber-300 p-2 text-xs"><p>Referencia LOINC {referenceDraft.code} · {referenceDraft.label}</p><p>Revise el estudio y registre una indicación médica independiente; esta referencia no acredita una prestación local.</p><button type="button" disabled={busy || full || Boolean(study.trim()) || referenceDraft.label.length > 256} className="mr-3 underline" onClick={() => {
        setStudy(referenceDraft.label);
        setReferenceDraft(null);
      }}>Usar nombre en el estudio</button><button type="button" className="underline" onClick={()=>setReferenceDraft(null)}>Descartar referencia</button></div>}
      <p className="text-xs font-medium">Agregue todos los estudios antes de emitir una única orden PDF (máximo 30).</p>
      <div aria-live="polite" className="space-y-2">
        {items.length>0 && <p className="text-xs font-semibold">Estudios en esta orden · {items.length} de 30</p>}
        {items.map((item,i)=><div key={i} className="rounded border p-2 text-sm">
          <p className="font-medium">{i+1}. {item.study} · {item.region}</p>
          <p className="whitespace-pre-wrap">{item.reason} · {item.priority==="stat"?"Inmediata":item.priority==="urgent"?"Urgente":"Rutina"}</p>
          <button type="button" disabled={busy||dirty||!!referenceDraft} aria-label={`Editar estudio ${i+1}`} className="mr-3 underline disabled:opacity-45" onClick={()=>edit(i)}>Editar</button>
          <button type="button" disabled={busy||editing} aria-label={`Eliminar estudio ${i+1}`} className="underline disabled:opacity-45" onClick={()=>setItems(prev=>prev.filter((_,j)=>j!==i))}>Eliminar</button>
        </div>)}
      </div>
      <fieldset disabled={busy||full} className="space-y-hd-2">
        <legend className="text-sm font-semibold">{editing ? `Editar estudio ${editIndex!+1}` : "Nuevo estudio"}</legend>
        <label className="block text-xs font-medium">Estudio<input ref={studyField} aria-required="true" className={field} value={study} maxLength={256} onChange={e=>setStudy(e.target.value)} /></label>
        <label className="block text-xs font-medium">Región anatómica<input ref={regionField} aria-required="true" className={field} value={region} maxLength={256} onChange={e=>setRegion(e.target.value)} /></label>
        <label className="block text-xs font-medium">Motivo clínico<textarea ref={reasonField} aria-required="true" className={field} value={reason} maxLength={2000} onChange={e=>setReason(e.target.value)} /></label>
        <label className="block text-xs font-medium">Prioridad<select className={field} value={priority} onChange={e=>setPriority(e.target.value as Priority)}><option value="routine">Rutina</option><option value="urgent">Urgente</option><option value="stat">STAT</option></select></label>
        <label className="flex items-center gap-2 text-xs">
          <input type="checkbox" checked={keepReason} onChange={e=>{
            setKeepReason(e.target.checked);
            if(!e.target.checked && !dirty && reused) {setReason("");setReused("");}
          }} />Reutilizar el motivo clínico en el siguiente estudio
        </label>
        <p role="status" className="text-xs text-slate-700">
          {full ? "Límite de 30 estudios. Puede editar, eliminar o confirmar la orden."
            : referenceDraft ? "Incorpore o descarte la referencia antes de continuar."
            : !valid ? (missing.length ? "Falta completar para agregar: "+missing.join(", ")+".":"Revise la longitud de los campos.")
            : editing ? "Guarde los cambios o cancele la edición antes de emitir."
            : "Puede agregar el estudio o incluirlo directamente al confirmar."}
        </p>
        <button type="button" disabled={busy||!valid||full||!!referenceDraft} className="rounded border border-teal-700 px-3 py-2 text-sm text-teal-800 disabled:cursor-not-allowed disabled:opacity-45" onClick={add}>{editing?"Guardar cambios":"+ Agregar estudio"}</button>
        {(dirty||referenceDraft)&&<button type="button" className="ml-2 text-xs underline" onClick={()=>clear(keepReason?reused:"")}>{editing?"Cancelar edición":"Limpiar estudio actual"}</button>}
      </fieldset>
      {dirty && !editing && items.length>0 && <p className="text-xs">Agregue o limpie el estudio actual antes de editar los anteriores.</p>}
      <button type="button" disabled={busy||!canEmit} className="rounded-hd-md bg-primary px-3 py-2 text-sm font-medium text-white disabled:opacity-50" onClick={()=>void create()}>{busy?"Procesando…":`Confirmar y emitir orden (${items.length+(!editing&&valid?1:0)} estudios)`}</button>
      <button type="button" disabled={busy} onClick={()=>setRevision(n=>n+1)} className="text-xs font-medium text-primary">Actualizar órdenes</button>
      {orders.map(order=><div key={order.id} className="flex items-center justify-between gap-2 rounded-hd-md border border-hd-border-subtle p-2"><span className="text-sm">{order.items?.length ? `${order.items.length} estudios · ${order.items.map(item=>item.study).join(" · ")}` : `${order.study} · ${order.region}`}</span><button type="button" disabled={busy} onClick={()=>void pdf(order.id)} className="text-xs font-semibold text-primary">PDF</button></div>)}
    </>}
  </section>;
}
