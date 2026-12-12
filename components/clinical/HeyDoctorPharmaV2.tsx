"use client";
import { useState } from "react";
import { searchPharmaDrafts, type PharmaDraftPresentation } from "@/lib/heydoctor-pharma-v2";
import { HeyDoctorCatalogSearch } from "./HeyDoctorCatalogSearch";

// Individual official records consulted; not a current authorization or availability assertion.
const references: {brand:string;ingredient:string;strength:string;form:string;registration:string;observedStatus:"Vigente"|"No vigente";referenceChecked?:string;renewalDate?:string}[] = [
 {brand:"Glucophage 500",ingredient:"Metformina clorhidrato",strength:"500 mg",form:"Comprimido recubierto",registration:"F-23968/23",observedStatus:"Vigente"},
 {brand:"Glucophage XR 500",ingredient:"Metformina",strength:"500 mg",form:"Comprimido de liberación prolongada",registration:"F-18346/20",observedStatus:"No vigente"},
 {brand:"Glucophage XR 750",ingredient:"Metformina",strength:"750 mg",form:"Comprimido de liberación prolongada",registration:"F-18347/20",observedStatus:"No vigente"},
 {brand:"Eutirox",ingredient:"Levotiroxina sódica",strength:"50 microgramos",form:"Comprimido",registration:"F-20860/24",observedStatus:"Vigente"},
 {brand:"Cozaar",ingredient:"Losartán potásico",strength:"50 mg",form:"Comprimido recubierto",registration:"F-21038/24",observedStatus:"Vigente"},
 {"brand":"Jardiance","ingredient":"Empagliflozina","strength":"10 mg","form":"Comprimido recubierto","registration":"F-26550/21","observedStatus":"Vigente","referenceChecked":"2026-12-12","renewalDate":"2026-12-21"},
 {"brand":"Jardiance","ingredient":"Empagliflozina","strength":"25 mg","form":"Comprimido recubierto","registration":"F-21142/24","observedStatus":"Vigente","referenceChecked":"2026-12-12","renewalDate":"2029-06-03"},
 {"brand":"Forxiga","ingredient":"Dapagliflozina","strength":"10 mg","form":"Comprimido recubierto","registration":"F-23946/23","observedStatus":"Vigente","referenceChecked":"2026-12-12","renewalDate":"2028-07-18"}
];
const norm=(s:string)=>s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/(\d)\s*(mg|mcg|ug|µg|μg)\b/g,"$1 $2").replace(/(?:mcg|[µμu]g)\b/g,"microgramos").trim();
export function HeyDoctorPharmaV2({disabled,onSelect}:{disabled:boolean;onSelect:(p:{label:string;strength?:string;form?:string;route?:string})=>void}){
 const [q,setQ]=useState("");
 const [selected,setSelected]=useState<PharmaDraftPresentation|null>(null);
 const [country,setCountry]=useState("");
 const [brandDraft,setBrandDraft]=useState<(typeof references)[number]|null>(null);
 const [brandChecked,setBrandChecked]=useState(false);
 const clearBrand=()=>{setBrandDraft(null);setBrandChecked(false);};
 const term=norm(q);
 const brands=country==="CL" && term.length>=2 ? references.filter(r=>term.split(/\s+/).every(t=>norm([r.brand,r.ingredient,r.strength,r.form].join(" ")).includes(t))) : [];
 const hits=searchPharmaDrafts(q);
 return <section className="mb-3 space-y-2 rounded-md border border-slate-200 p-3" aria-label="HeyDoctor Pharma V2">
  <h4 className="text-sm font-semibold">HeyDoctor Pharma · Presentaciones</h4>
  <p className="text-xs text-slate-600">Formulaciones genéricas de referencia para revisión médica. No acreditan comercialización ni autorización local. La posología se completa por separado.</p>
  <label className="block text-xs">País de consulta de marcas (no modifica la jurisdicción asistencial)
   <select className="block w-full rounded border p-1.5" value={country} disabled={disabled} onChange={e=>{setCountry(e.target.value);setSelected(null);clearBrand();}}>
    <option value="">Seleccionar país de referencia</option><option value="CL">Chile</option><option value="CO">Colombia</option><option value="BR">Brasil</option><option value="US">Estados Unidos</option><option value="ES">España</option>
   </select>
  </label>
  <input type="search" maxLength={128} aria-label="Buscar presentación o marca" placeholder="Principio activo, concentración o marca…" value={q} disabled={disabled} onChange={e=>{setQ(e.target.value);setSelected(null);clearBrand();}} className="w-full rounded border px-2 py-1.5 text-sm"/>
  {!selected && hits.length>0 && <ul className="max-h-52 overflow-y-auto">{hits.map(p=><li key={p.id}><button type="button" disabled={disabled} onClick={()=>{clearBrand();setSelected(p);}} className="w-full rounded p-2 text-left text-sm hover:bg-slate-50">{p.label}</button></li>)}</ul>}
  {selected && <div className="rounded border p-2 text-sm"><p>{selected.label}</p><p className="text-xs">Confirme la formulación real y la vía antes de emitir. No se asigna dosis terapéutica.</p>
   <button type="button" disabled={disabled} className="mr-3 underline" onClick={()=>{onSelect({label:selected.draftLabel ?? (selected.ingredient+(selected.release==="extended"?" (liberación prolongada)":selected.release==="immediate"?" (liberación inmediata)":"")),strength:selected.strength,form:selected.form,route:selected.route});setSelected(null);setQ("");}}>Incorporar al borrador manual</button>
   <button type="button" onClick={()=>setSelected(null)} className="underline">Cancelar</button></div>}
  {brands.length>0 && <div className="space-y-2"><h5 className="text-xs font-semibold">Referencias comerciales ISP · Chile</h5><p className="text-xs">Referencias de Chile. Compruebe la ficha oficial y las condiciones de prescripción antes de incorporar una marca al borrador.</p>{brands.map(b=><div key={b.registration} className="rounded border p-2 text-xs"><p className="font-medium">{b.brand} · {b.strength}</p><p>{b.ingredient} · {b.form}</p><p>{b.observedStatus==="No vigente"?"Registro anteriormente identificado como no vigente; selección bloqueada.":"Vigencia actual pendiente de comprobación por el médico."}</p>{b.referenceChecked && <p>Ficha consultada: {b.referenceChecked} · Próxima renovación publicada: {b.renewalDate}</p>}<a href={"https://registrosanitario.ispch.gob.cl/Ficha.aspx?RegistroISP="+encodeURIComponent(b.registration)} target="_blank" rel="noopener noreferrer" className="underline">Consultar ISP {b.registration}</a>{b.observedStatus==="Vigente" && <button type="button" disabled={disabled} className="ml-3 font-medium text-primary underline" onClick={()=>{setSelected(null);setBrandDraft(b);setBrandChecked(false);}}>Seleccionar presentación comercial</button>}</div>)}</div>}
  {brandDraft && country==="CL" && <div className="space-y-2 rounded border border-slate-300 p-3 text-sm" aria-label="Confirmación de presentación comercial">
    <p className="font-semibold">{brandDraft.brand} · {brandDraft.strength}</p>
    <p>{brandDraft.ingredient} · {brandDraft.form} · Vía oral</p>
    <label className="flex items-start gap-2 text-xs"><input type="checkbox" disabled={disabled} checked={brandChecked} onChange={e=>setBrandChecked(e.target.checked)}/>He comprobado el registro sanitario vigente, la formulación exacta y las condiciones de prescripción para la jurisdicción de atención. Incorporar como indicación manual, no como producto validado por HeyDoctor.</label>
    <button type="button" disabled={disabled || !brandChecked} className="mr-3 rounded bg-primary px-3 py-1.5 text-white disabled:opacity-50" onClick={()=>{if(disabled || !brandChecked || brandDraft.observedStatus!=="Vigente")return;onSelect({label:brandDraft.ingredient+" ("+brandDraft.brand+")"+(brandDraft.form==="Comprimido recubierto"?" — comprimido recubierto":""),strength:brandDraft.strength,form:"tablet",route:"oral"});clearBrand();setQ("");}}>Incorporar al borrador</button>
    <button type="button" onClick={clearBrand} className="underline">Cancelar</button>
  </div>}
  {term.length>=2 && !hits.length && !brands.length && <p className="text-xs text-slate-500">Sin coincidencias de presentación. Las marcas solo están disponibles como referencias iniciales de Chile.</p>}
  <details><summary className="cursor-pointer text-xs font-medium">Buscar solo principio activo</summary><HeyDoctorCatalogSearch domain="medication" disabled={disabled} onSelect={p=>onSelect({label:p.label})}/></details>
 </section>;
}
