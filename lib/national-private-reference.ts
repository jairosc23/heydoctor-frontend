export type NationalReference = {domain:"medication"|"laboratory"|"imaging";code:string;label:string;details:string};
let records:NationalReference[]=[];
let generation=0;
const listeners=new Set<()=>void>();
export function subscribeNationalReference(fn:()=>void){listeners.add(fn);return ()=>{listeners.delete(fn);};}
export function getNationalReference(){return records;}
export function clearNationalReference(){generation++;records=[];listeners.forEach(fn=>fn());}
const str=(v:unknown,max=2048):v is string=>typeof v==="string"&&v.length<=max;
const text=(v:unknown,fallback="No informado")=>str(v)&&v.trim()?v.trim():fallback;
function applyNationalDocument(doc:any){
 if(doc.schema!==2||doc.country!=="CL"||doc.mode!=="private-reference-only"||!Array.isArray(doc.isp)||!Array.isArray(doc.fonasa)||doc.isp.length>20000||doc.fonasa.length>5000)throw Error("Formato de referencia nacional inválido");
 const result:NationalReference[]=[];
 const seen=new Set<string>();
 function add(row:NationalReference){const key=row.domain+":"+row.code;if(seen.has(key))throw Error("Código duplicado");seen.add(key);result.push(row);}
 for(const r of doc.isp){
  if(!r||!str(r.registration,128)||!r.registration.trim()||!str(r.label)||!r.label.trim())throw Error("Registro ISP inválido");
  add({domain:"medication",code:r.registration.trim(),label:r.label.trim(),details:[text(r.ingredient),text(r.company),"Control legal: "+text(r.legalControl)].join(" · ")});
 }
 for(const r of doc.fonasa){
  if(!r||!["laboratory","imaging"].includes(r.domain)||!str(r.code,7)||!/^\d{7}$/.test(r.code)||!str(r.label)||!r.label.trim()||!(typeof r.sourcePage==="string"||typeof r.sourcePage==="number"))throw Error("Registro FONASA inválido");
  add({domain:r.domain,code:r.code,label:r.label.trim(),details:"Página "+String(r.sourcePage).slice(0,12)});
 }
 records=result;listeners.forEach(fn=>fn());
}
export async function importNationalReference(file:File){
 const current=++generation;
 if(file.size>10_000_000)throw Error("Archivo demasiado grande");
 const doc=JSON.parse(await file.text());
 if(current!==generation)return;
 applyNationalDocument(doc);
}
let bundleStarted=false;
let bundleTask:Promise<void>|null=null;
export function ensureNationalReference(){
 if(records.length)return Promise.resolve();
 if(bundleStarted)return bundleTask??Promise.resolve();
 bundleStarted=true;
 bundleTask=fetch("/reference/rc69-nacional.json").then(async response=>{
  if(!response.ok)throw Error("No se pudo cargar la referencia nacional");
  applyNationalDocument(await response.json());
 }).catch(error=>{bundleStarted=false;bundleTask=null;throw error;});
 return bundleTask;
}
export function searchNationalReference(rows:NationalReference[],domain:NationalReference["domain"],q:string){
 const norm=(s:string)=>s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().trim();
 const term=norm(q.slice(0,128));if(term.length<2)return [];
 const tokens=term.split(/\s+/);
 return rows.filter(r=>r.domain===domain&&tokens.every(t=>norm(r.label+" "+r.code+" "+r.details).includes(t)));
}
