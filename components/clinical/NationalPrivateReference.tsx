"use client";
import {useEffect,useState,useSyncExternalStore} from "react";
import {subscribeNationalReference,getNationalReference,ensureNationalReference,searchNationalReference,type NationalReference} from "@/lib/national-private-reference";
const empty:NationalReference[]=[];
const server=()=>empty;
export function NationalPrivateReference({domain,disabled=false,onUse}:{domain:NationalReference["domain"];disabled?:boolean;onUse?:(row:NationalReference)=>void}){
 const rows=useSyncExternalStore(subscribeNationalReference,getNationalReference,server);
 const [q,setQ]=useState("");const [error,setError]=useState("");const [loading,setLoading]=useState(false);
 const hits=searchNationalReference(rows,domain,q);
 useEffect(()=>{
  let live=true;
  setLoading(true);
  ensureNationalReference().catch(err=>{if(live)setError(err instanceof Error?err.message:"No se pudo cargar la referencia nacional");}).finally(()=>{if(live)setLoading(false);});
  return ()=>{live=false;};
 },[]);
 return <details className="rounded border p-2 text-xs" open>
 <summary className="cursor-pointer font-medium">Referencia nacional {domain==="medication"?"ISP":"FONASA"} · {rows.filter(r=>r.domain===domain).length.toLocaleString("es-CL")} registros</summary>
 <p className="my-2">Disponible para el borrador de la indicación. No acredita vigencia, equivalencia, cobertura ni autorización comercial. El médico verifica la fuente y completa la indicación.</p>
 {loading&&<p>Cargando referencia nacional…</p>}
 {error&&<p role="alert">{error}</p>}
 <input type="search" maxLength={128} value={q} disabled={disabled||loading} onChange={e=>setQ(e.target.value)} placeholder="Buscar nombre o código nacional" aria-label={"Buscar referencia nacional "+domain} className="my-2 w-full rounded border p-2"/>
 {q.trim().length>=2&&<p>{hits.length} coincidencias · máximo 40 visibles</p>}
 <ul className="max-h-72 overflow-y-auto">{hits.slice(0,40).map(r=><li key={r.domain+":"+r.code} className="border-t py-2"><p className="font-medium">{r.label}</p><p>{r.code} · {r.details}</p>{onUse&&<button type="button" disabled={disabled} className="mr-3 font-medium text-primary underline" onClick={()=>onUse(r)}>Incorporar al borrador</button>}<a href={domain==="medication"?"https://registrosanitario.ispch.gob.cl/":"https://www.fonasa.cl/"} target="_blank" rel="noopener noreferrer" className="underline">Consultar fuente oficial</a></li>)}</ul>
 </details>;
}
