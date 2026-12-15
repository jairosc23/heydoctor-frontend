"use client";
import { useRef, useState } from "react";
import { searchPharmaDrafts, type PharmaDraftPresentation } from "@/lib/heydoctor-pharma-v2";
import { NationalPrivateReference } from "./NationalPrivateReference";
import { HeyDoctorCatalogSearch } from "./HeyDoctorCatalogSearch";

// Historical candidate references, not evidence of current regulatory status.
const references: {brand:string;ingredient:string;strength:string;form:string;registration:string;observedStatus:"Vigente"|"No vigente";referenceChecked?:string;renewalDate?:string}[] = [
 {brand:"Glucophage 500",ingredient:"Metformina clorhidrato",strength:"500 mg",form:"Comprimido recubierto",registration:"F-23968/23",observedStatus:"Vigente"},
 {brand:"Glucophage XR 500",ingredient:"Metformina",strength:"500 mg",form:"Comprimido de liberación prolongada",registration:"F-18346/20",observedStatus:"No vigente"},
 {brand:"Glucophage XR 750",ingredient:"Metformina",strength:"750 mg",form:"Comprimido de liberación prolongada",registration:"F-18347/20",observedStatus:"No vigente"},
 {brand:"Eutirox",ingredient:"Levotiroxina sódica",strength:"50 microgramos",form:"Comprimido",registration:"F-20860/24",observedStatus:"Vigente"},
 {brand:"Cozaar",ingredient:"Losartán potásico",strength:"50 mg",form:"Comprimido recubierto",registration:"F-21038/24",observedStatus:"Vigente"},
 {"brand":"Jardiance","ingredient":"Empagliflozina","strength":"10 mg","form":"Comprimido recubierto","registration":"F-26550/21","observedStatus":"Vigente"},
 {"brand":"Jardiance","ingredient":"Empagliflozina","strength":"25 mg","form":"Comprimido recubierto","registration":"F-21142/24","observedStatus":"Vigente"},
 {"brand":"Forxiga","ingredient":"Dapagliflozina","strength":"10 mg","form":"Comprimido recubierto","registration":"F-23946/23","observedStatus":"Vigente"}
];
type PrivateRow = {registration:string;label:string;ingredient:string;company:string;legalControl:string;registrationDate:string;sourceSha256:string;sourceRow:number};
const norm=(s:string)=>s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/(\d)\s*(mg|mcg|ug|µg|μg)\b/g,"$1 $2").replace(/(?:mcg|[µμu]g)\b/g,"microgramos").trim();
export function HeyDoctorPharmaV2({disabled,onSelect}:{disabled:boolean;onSelect:(p:{label:string;strength?:string;form?:string;route?:string})=>void}){
 const [privateRows,setPrivateRows]=useState<PrivateRow[]>([]);
 const [privateError,setPrivateError]=useState("");
 const importGeneration=useRef(0);
 async function loadPrivate(file:File|undefined) {
  const generation=++importGeneration.current;
  setPrivateRows([]);setPrivateError("");
  if(!file)return;
  try {
   if(file.size>8_000_000)throw Error("Archivo demasiado grande");
   const raw=await file.text();
   if(generation!==importGeneration.current)return;
   const doc=JSON.parse(raw);
   if(doc.schema!==1||doc.country!=="CL"||doc.mode!=="private-reference-only"||!Array.isArray(doc.rows)||doc.rows.length>15000)throw Error("Formato de referencia inválido");
   const ids=new Set<string>();
   const rows:PrivateRow[]=doc.rows.map((r:PrivateRow)=>{
    if(!r||!["registration","label","ingredient","company","legalControl","registrationDate","sourceSha256"].every(k=>typeof r[k as keyof PrivateRow]==="string"&&String(r[k as keyof PrivateRow]).length<=2048)||!r.registration||!r.label||ids.has(r.registration)||!/^[a-f0-9]{64}$/.test(r.sourceSha256)||!Number.isSafeInteger(r.sourceRow)||r.sourceRow<1)throw Error("Registro inválido o duplicado");
    ids.add(r.registration);return r;
   });
   setPrivateRows(rows);
  }catch(e){if(generation===importGeneration.current)setPrivateError(e instanceof Error?e.message:"Archivo inválido");}
 }
 const [q,setQ]=useState("");
 const [selected,setSelected]=useState<PharmaDraftPresentation|null>(null);
 const [country,setCountry]=useState("");
 const [brandDraft,setBrandDraft]=useState<(typeof references)[number]|null>(null);
 const [brandChecked,setBrandChecked]=useState(false);
 const clearBrand=()=>{setBrandDraft(null);setBrandChecked(false);};
 const term=norm(q);
 const brands=country==="CL" && term.length>=2 ? references.filter(r=>term.split(/\s+/).every(t=>norm([r.brand,r.ingredient,r.strength,r.form].join(" ")).includes(t))) : [];
 const hits=searchPharmaDrafts(q);
 const privateHits=country==="CL"&&term.length>=2?privateRows.filter(r=>term.split(/\s+/).every(t=>norm([r.registration,r.label,r.ingredient,r.company].join(" ")).includes(t))):[];

 return <section className="mb-3 space-y-2 rounded-md border border-slate-200 p-3" aria-label="HeyDoctor Pharma V2">
  <h4 className="text-sm font-semibold">HeyDoctor Pharma · Presentaciones</h4>
  <p className="text-xs text-slate-600">Formulaciones genéricas de referencia para revisión médica. No acreditan comercialización ni autorización local. La posología se completa por separado.</p>
  <label className="block text-xs">País de consulta de marcas (no modifica la jurisdicción asistencial)
   <select className="block w-full rounded border p-1.5" value={country} disabled={disabled} onChange={e=>{setCountry(e.target.value);setSelected(null);clearBrand();if(e.target.value!=="CL"){++importGeneration.current;setPrivateRows([]);setPrivateError("");}}}>
    <option value="">Seleccionar país de referencia</option><option value="CL">Chile</option><option value="CO">Colombia</option><option value="BR">Brasil</option><option value="US">Estados Unidos</option><option value="ES">España</option>
   </select>
  </label>
  <input type="search" maxLength={128} aria-label="Buscar presentación o marca" placeholder="Principio activo, concentración o marca…" value={q} disabled={disabled} onChange={e=>{setQ(e.target.value);setSelected(null);clearBrand();}} className="w-full rounded border px-2 py-1.5 text-sm"/>
  <NationalPrivateReference domain="medication" disabled={disabled} onUse={row=>onSelect({label:row.label})}/>
  {country==="CL" && <details className="rounded border p-2 text-xs">
    <summary className="cursor-pointer font-medium">Referencia ISP privada · {privateRows.length.toLocaleString("es-CL")} registros</summary>
    <p className="my-2">Consulta local del archivo propio del profesional. No se envía al servidor, no se conserva al cerrar la ficha y no constituye catálogo autorizado. Verifique vigencia, formulación, restricciones y derechos de uso en la fuente oficial.</p>
    <input type="file" accept=".json,application/json" aria-label="Cargar referencia privada ISP" disabled={disabled} onChange={e=>{void loadPrivate(e.target.files?.[0]);e.target.value="";}}/>
    {privateRows.length>0 && <button type="button" className="ml-2 underline" onClick={()=>{++importGeneration.current;setPrivateRows([]);setPrivateError("");}}>Retirar referencia</button>}
    {privateError&&<p role="alert">{privateError}</p>}
    {term.length>=2&&privateRows.length>0&&<p>{privateHits.length} coincidencias · máximo 25 visibles</p>}
    <ul className="max-h-72 overflow-y-auto">{privateHits.slice(0,25).map(r=><li key={r.registration} className="border-t py-2"><p className="font-medium">{r.label}</p><p>{r.registration} · {r.ingredient||"Principio activo no informado"} · {r.company}</p><p>Control legal: {r.legalControl||"No informado (no equivale a ausencia de control)"}.</p><p>Vigencia y formulación no verificadas · Solo lectura.</p><a href="https://registrosanitario.ispch.gob.cl/" target="_blank" rel="noopener noreferrer" className="underline">Consultar registro oficial ISP</a></li>)}</ul>
  </details>}
  {!selected && hits.length>0 && <ul className="max-h-52 overflow-y-auto">{hits.map(p=><li key={p.id}><button type="button" disabled={disabled} onClick={()=>{clearBrand();setSelected(p);}} className="w-full rounded p-2 text-left text-sm hover:bg-slate-50">{p.label}</button></li>)}</ul>}
  {selected && <div className="rounded border p-2 text-sm"><p>{selected.label}</p><p className="text-xs">Confirme la formulación real y la vía antes de emitir. No se asigna dosis terapéutica.</p>
   <button type="button" disabled={disabled} className="mr-3 underline" onClick={()=>{onSelect({label:selected.draftLabel ?? (selected.ingredient+(selected.release==="extended"?" (liberación prolongada)":selected.release==="immediate"?" (liberación inmediata)":"")),strength:selected.strength,form:selected.form,route:selected.route});setSelected(null);setQ("");}}>Incorporar al borrador manual</button>
   <button type="button" onClick={()=>setSelected(null)} className="underline">Cancelar</button></div>}
  {brands.length>0 && <div className="space-y-2"><h5 className="text-xs font-semibold">Referencias comerciales ISP · Chile</h5><p className="text-xs">Referencias de Chile. Compruebe la ficha oficial y las condiciones de prescripción antes de incorporar una marca al borrador.</p>{brands.map(b=><div key={b.registration} className="rounded border p-2 text-xs"><p className="font-medium">{b.brand} · {b.strength}</p><p>{b.ingredient} · {b.form}</p><p>{b.observedStatus==="No vigente"?"Registro anteriormente identificado como no vigente; selección bloqueada.":"Referencia histórica; vigencia actual pendiente de comprobación por el médico."}</p>{b.referenceChecked && <p>Ficha consultada: {b.referenceChecked} · Próxima renovación publicada: {b.renewalDate}</p>}<a href="https://registrosanitario.ispch.gob.cl/" target="_blank" rel="noopener noreferrer" className="underline">Consultar ISP {b.registration}</a>{b.observedStatus==="Vigente" && <button type="button" disabled={disabled} className="ml-3 font-medium text-primary underline" onClick={()=>{setSelected(null);setBrandDraft(b);setBrandChecked(false);}}>Seleccionar presentación comercial</button>}</div>)}</div>}
  {brandDraft && country==="CL" && <div className="space-y-2 rounded border border-slate-300 p-3 text-sm" aria-label="Confirmación de presentación comercial">
    <p className="font-semibold">{brandDraft.brand} · {brandDraft.strength}</p>
    <p>{brandDraft.ingredient} · {brandDraft.form} · Vía oral</p>
    <label className="flex items-start gap-2 text-xs"><input type="checkbox" disabled={disabled} checked={brandChecked} onChange={e=>setBrandChecked(e.target.checked)}/>He comprobado el registro sanitario vigente, la formulación exacta y las condiciones de prescripción para la jurisdicción de atención. Incorporar como indicación manual, no como producto validado por HeyDoctor.</label>
    <button type="button" disabled={disabled || !brandChecked} className="mr-3 rounded bg-primary px-3 py-1.5 text-white disabled:opacity-50" onClick={()=>{if(disabled || !brandChecked || brandDraft.observedStatus!=="Vigente")return;onSelect({label:brandDraft.ingredient+" ("+brandDraft.brand+")"+(brandDraft.form==="Comprimido recubierto"?" — comprimido recubierto":""),strength:brandDraft.strength,form:"tablet",route:"oral"});clearBrand();setQ("");}}>Incorporar al borrador</button>
    <button type="button" onClick={clearBrand} className="underline">Cancelar</button>
  </div>}
  {term.length>=2 && !hits.length && !brands.length && !privateHits.length && <p className="text-xs text-slate-500">Sin coincidencias de presentación. Las marcas solo están disponibles como referencias iniciales de Chile.</p>}
  <details><summary className="cursor-pointer text-xs font-medium">Buscar solo principio activo</summary><HeyDoctorCatalogSearch domain="medication" disabled={disabled} onSelect={p=>onSelect({label:p.label})}/></details>
 </section>;
}
