"use client";
import { useState } from "react";
import { NationalPrivateReference } from "./NationalPrivateReference";
import { searchNativeCatalog, type NativeCatalogDomain, type NativeCatalogItem } from "@/lib/heydoctor-native-catalog";

const headings = {medication:"HeyDoctor Pharma",laboratory:"HeyDoctor Labs",imaging:"HeyDoctor Imaging"};

export function HeyDoctorCatalogSearch({domain,onSelect,disabled=false}:{
  domain:NativeCatalogDomain;
  onSelect:(item:NativeCatalogItem)=>void;
  disabled?:boolean;
}) {
  const [query,setQuery]=useState("");
  const [selected,setSelected]=useState<NativeCatalogItem|null>(null);
  const hits=searchNativeCatalog(domain,query);
  return <section className="mb-3 space-y-2 rounded-md border border-slate-200 p-3" aria-label={headings[domain]}>
    <h4 className="text-sm font-semibold text-slate-800">{headings[domain]} · Catálogo propio</h4>
    <p className="text-xs text-slate-600">Nomenclatura clínica independiente para borradores médicos. No acredita registro ISP, código FONASA, cobertura ni equivalencia externa. Revise la indicación y sus detalles antes de emitir.</p>
    {domain==="medication" && <p className="text-xs text-slate-600">Principios activos, no presentaciones autorizadas. El médico debe comprobar producto, concentración, forma, vía y condiciones de prescripción; no se sugiere posología.</p>}
    {domain!=="medication"&&<NationalPrivateReference domain={domain} disabled={disabled} onUse={row=>onSelect({id:row.code,label:row.label})}/>}
    <input type="search" aria-label={"Buscar en "+headings[domain]} disabled={disabled} value={query} maxLength={128} onChange={e=>{setQuery(e.target.value);setSelected(null);}} placeholder="Buscar por nombre clínico…" className="w-full rounded border border-gray-300 px-2 py-1.5 text-sm"/>
    {query.trim().length>=2 && !hits.length && <p className="text-xs text-slate-500">Sin coincidencias. Puede utilizar la entrada manual existente.</p>}
    {hits.length>0 && !selected && <ul className="max-h-48 space-y-1 overflow-y-auto">{hits.map(item=><li key={item.id}><button type="button" disabled={disabled} onClick={()=>{
      if(domain !== "imaging"){setSelected(item);return;}
      onSelect(item);
      setQuery("");
    }} className="w-full rounded px-2 py-1 text-left text-sm hover:bg-slate-50 disabled:opacity-50">{item.label}</button></li>)}</ul>}
    {selected && <div className="space-y-2 rounded border border-slate-200 p-2 text-xs">
      <p className="font-medium">{selected.label}</p>
      <p>Referencia interna: {selected.id}. Se añadirá texto editable, sin código externo ni emisión automática.</p>
      <button type="button" disabled={disabled} className="mr-3 font-medium text-primary underline" onClick={()=>{onSelect(selected);setSelected(null);setQuery("");}}>Incorporar al borrador manual</button>
      <button type="button" onClick={()=>setSelected(null)} className="underline">Cancelar</button>
    </div>}
  </section>;
}
