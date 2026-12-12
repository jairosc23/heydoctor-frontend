"use client";
import {useState,useSyncExternalStore} from "react";
import {subscribeNationalReference,getNationalReference,clearNationalReference,importNationalReference,searchNationalReference,type NationalReference} from "@/lib/national-private-reference";
const empty:NationalReference[]=[];
const server=()=>empty;
export function NationalPrivateReference({domain,disabled=false}:{domain:NationalReference["domain"];disabled?:boolean}){
 const rows=useSyncExternalStore(subscribeNationalReference,getNationalReference,server);
 const [q,setQ]=useState("");const [error,setError]=useState("");const [loading,setLoading]=useState(false);
 const hits=searchNationalReference(rows,domain,q);
 return <details className="rounded border p-2 text-xs">
 <summary className="cursor-pointer font-medium">Referencia privada {domain==="medication"?"ISP":"FONASA"} · {rows.filter(r=>r.domain===domain).length.toLocaleString("es-CL")} registros</summary>
 <p className="my-2">Cargue una sola vez el archivo nacional consolidado. Disponible en los tres módulos hasta recargar o cerrar esta pestaña. Solo consulta; no acredita vigencia, equivalencia, cobertura ni autorización comercial. Registre una indicación médica independiente tras verificar la fuente.</p>
 <input type="file" accept=".json,application/json" aria-label="Cargar referencia nacional privada" disabled={disabled||loading} onChange={async e=>{const file=e.target.files?.[0];e.target.value="";if(!file)return;setLoading(true);setError("");try{await importNationalReference(file);}catch(err){setError(err instanceof Error?err.message:"Archivo inválido");}finally{setLoading(false);}}}/>
 {rows.length>0&&<button type="button" disabled={disabled} className="ml-2 underline" onClick={()=>{clearNationalReference();setQ("");setError("");}}>Retirar referencia</button>}
 {error&&<p role="alert">{error}</p>}
 <input type="search" maxLength={128} value={q} disabled={disabled} onChange={e=>setQ(e.target.value)} placeholder="Buscar nombre o código nacional" className="my-2 w-full rounded border p-2"/>
 {q.trim().length>=2&&<p>{hits.length} coincidencias · máximo 40 visibles</p>}
 <ul className="max-h-72 overflow-y-auto">{hits.slice(0,40).map(r=><li key={r.code} className="border-t py-2"><p className="font-medium">{r.label}</p><p>{r.code} · {r.details}</p><a href={domain==="medication"?"https://registrosanitario.ispch.gob.cl/":"https://www.fonasa.cl/"} target="_blank" rel="noopener noreferrer" className="underline">Consultar fuente oficial</a></li>)}</ul>
 </details>;
}
