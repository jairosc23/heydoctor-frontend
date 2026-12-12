export type NationalReference = {domain:"medication"|"laboratory"|"imaging";code:string;label:string;details:string};
let records:NationalReference[]=[];
let generation=0;
const listeners=new Set<()=>void>();
export function subscribeNationalReference(fn:()=>void){listeners.add(fn);return ()=>{listeners.delete(fn);};}
export function getNationalReference(){return records;}
export function clearNationalReference(){generation++;records=[];listeners.forEach(fn=>fn());}
const str=(v:unknown,max=2048):v is string=>typeof v==="string"&&v.length<=max;
export async function importNationalReference(file:File){
 const current=++generation;
 if(file.size>10_000_000)throw Error("Archivo demasiado grande");
 const doc=JSON.parse(await file.text());
 if(doc.schema!==2||doc.country!=="CL"||doc.mode!=="private-reference-only"||!Array.isArray(doc.isp)||!Array.isArray(doc.fonasa)||doc.isp.length>20000||doc.fonasa.length>5000)throw Error("Formato de referencia nacional inválido");
 const result:NationalReference[]=[];
 const seen=new Set<string>();
 function add(row:NationalReference){const key=row.domain+":"+row.code;if(seen.has(key))throw Error("Código duplicado");seen.add(key);result.push(row);}
 for(const r of doc.isp){
  if(!r||!str(r.registration,128)||!r.registration||!str(r.label)||!r.label||!str(r.ingredient)||!str(r.company)||!str(r.legalControl))throw Error("Registro ISP inválido");
  add({domain:"medication",code:r.registration,label:r.label,details:[r.ingredient,r.company,"Control legal: "+(r.legalControl||"No informado")].join(" · ")});
 }
 for(const r of doc.fonasa){
  if(!r||!["laboratory","imaging"].includes(r.domain)||!str(r.code,7)||!/^\d{7}$/.test(r.code)||!str(r.label)||!r.label||!(typeof r.sourcePage==="string"||typeof r.sourcePage==="number"))throw Error("Registro FONASA inválido");
  add({domain:r.domain,code:r.code,label:r.label,details:"Página "+String(r.sourcePage).slice(0,12)});
 }
 if(current!==generation)return;
 records=result;listeners.forEach(fn=>fn());
}
export function searchNationalReference(rows:NationalReference[],domain:NationalReference["domain"],q:string){
 const norm=(s:string)=>s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().trim();
 const term=norm(q.slice(0,128));if(term.length<2)return [];
 const tokens=term.split(/\s+/);
 return rows.filter(r=>r.domain===domain&&tokens.every(t=>norm(r.label+" "+r.code+" "+r.details).includes(t)));
}
