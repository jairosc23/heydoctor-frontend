/** Independently authored generic formulation examples, not a register of marketed
 * products. No brand or jurisdiction approval is inferred. Physician review required.
 * A presentation is a draft aid only and never a drugPresentationId.
 */
export type PharmaDraftPresentation = {
  id: string; ingredient: string; strength: string; form: string; route: string;
  release?: "immediate" | "extended"; label: string;
};
type Row = readonly [string,string,string,string,string?];
const groups: readonly (readonly [string,string,readonly Row[]])[] = [
 ["paracetamol","Paracetamol",[["500","500 mg","tablet","oral"],["1000","1 g","tablet","oral"],["120-5","120 mg/5 mL","suspension","oral"]]],
 ["ibuprofeno","Ibuprofeno",[["200","200 mg","tablet","oral"],["400","400 mg","tablet","oral"],["600","600 mg","tablet","oral"],["100-5","100 mg/5 mL","suspension","oral"]]],
 ["amoxicilina","Amoxicilina",[["500","500 mg","capsule","oral"],["250-5","250 mg/5 mL","suspension","oral"],["400-5","400 mg/5 mL","suspension","oral"]]],
 ["amoxicilina-clavulanico","Amoxicilina / ácido clavulánico",[["875-125","875 mg / 125 mg","tablet","oral"],["500-125","500 mg / 125 mg","tablet","oral"],["400-57-5","400 mg / 57 mg por 5 mL","suspension","oral"]]],
 ["azitromicina","Azitromicina",[["500","500 mg","tablet","oral"],["200-5","200 mg/5 mL","suspension","oral"]]],
 ["metformina","Metformina",[["500-ir","500 mg","tablet","oral","immediate"],["850-ir","850 mg","tablet","oral","immediate"],["1000-ir","1000 mg","tablet","oral","immediate"],["500-xr","500 mg","tablet","oral","extended"],["750-xr","750 mg","tablet","oral","extended"],["1000-xr","1000 mg","tablet","oral","extended"]]],
 ["losartan","Losartán",[["25","25 mg","tablet","oral"],["50","50 mg","tablet","oral"],["100","100 mg","tablet","oral"]]],
 ["enalapril","Enalapril",[["5","5 mg","tablet","oral"],["10","10 mg","tablet","oral"],["20","20 mg","tablet","oral"]]],
 ["amlodipino","Amlodipino",[["5","5 mg","tablet","oral"],["10","10 mg","tablet","oral"]]],
 ["atorvastatina","Atorvastatina",[["10","10 mg","tablet","oral"],["20","20 mg","tablet","oral"],["40","40 mg","tablet","oral"],["80","80 mg","tablet","oral"]]],
 ["rosuvastatina","Rosuvastatina",[["5","5 mg","tablet","oral"],["10","10 mg","tablet","oral"],["20","20 mg","tablet","oral"]]],
 ["levotiroxina","Levotiroxina",[["25","25 microgramos","tablet","oral"],["50","50 microgramos","tablet","oral"],["75","75 microgramos","tablet","oral"],["100","100 microgramos","tablet","oral"]]],
 ["empagliflozina","Empagliflozina",[["10","10 mg","tablet","oral"],["25","25 mg","tablet","oral"]]],
 ["dapagliflozina","Dapagliflozina",[["5","5 mg","tablet","oral"],["10","10 mg","tablet","oral"]]],
 ["sitagliptina","Sitagliptina",[["25","25 mg","tablet","oral"],["50","50 mg","tablet","oral"],["100","100 mg","tablet","oral"]]],
 ["hidroclorotiazida","Hidroclorotiazida",[["25","25 mg","tablet","oral"]]],
 ["furosemida","Furosemida",[["40","40 mg","tablet","oral"]]],
 ["espironolactona","Espironolactona",[["25","25 mg","tablet","oral"],["100","100 mg","tablet","oral"]]],
 ["bisoprolol","Bisoprolol",[["2-5","2,5 mg","tablet","oral"],["5","5 mg","tablet","oral"],["10","10 mg","tablet","oral"]]],
 ["loratadina","Loratadina",[["10","10 mg","tablet","oral"],["5-5","5 mg/5 mL","syrup","oral"]]],
 ["cetirizina","Cetirizina",[["10","10 mg","tablet","oral"]]],
 ["prednisona","Prednisona",[["5","5 mg","tablet","oral"],["20","20 mg","tablet","oral"]]],
 ["sertralina","Sertralina",[["50","50 mg","tablet","oral"],["100","100 mg","tablet","oral"]]],
 ["escitalopram","Escitalopram",[["10","10 mg","tablet","oral"],["20","20 mg","tablet","oral"]]],
 ["fluoxetina","Fluoxetina",[["20","20 mg","capsule","oral"]]],
 ["clotrimazol","Clotrimazol",[["1pct","1 %","cream","topical"]]],
 ["fluconazol","Fluconazol",[["150","150 mg","capsule","oral"]]],
 ["salbutamol","Salbutamol",[["100-act","100 microgramos por actuación","inhaler","inhalation"]]],
 ["naproxeno","Naproxeno",[["250","250 mg","tablet","oral"],["500","500 mg","tablet","oral"]]],
 ["doxiciclina","Doxiciclina",[["100","100 mg","capsule","oral"]]],
 ["metronidazol","Metronidazol",[["500","500 mg","tablet","oral"]]],
 ["cefalexina","Cefalexina",[["500","500 mg","capsule","oral"]]],
 ["famotidina","Famotidina",[["20","20 mg","tablet","oral"],["40","40 mg","tablet","oral"]]]
];
const forms: Record<string,string> = {tablet:"Comprimido",capsule:"Cápsula",suspension:"Suspensión oral",syrup:"Jarabe",cream:"Crema",inhaler:"Inhalador"};
export const pharmaDraftPresentations: readonly PharmaDraftPresentation[] = groups.flatMap(([slug,ingredient,rows])=>rows.map(([key,strength,form,route,release])=>{
  const r = release==="extended" ? "extended" : release==="immediate" ? "immediate" : undefined;
  const suffix = r==="extended" ? " · Liberación prolongada" : r==="immediate" ? " · Liberación inmediata" : "";
  return {id:"HD-PHARMA-"+slug+"-"+key,ingredient,strength,form,route,release:r,label:ingredient+" "+strength+" · "+forms[form]+suffix};
}));
const norm=(s:string)=>s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().trim();
export function searchPharmaDrafts(q:string): PharmaDraftPresentation[] {
  const t=norm(q.slice(0,128)); if(t.length<2) return [];
  return pharmaDraftPresentations.filter(p=>t.split(/\s+/).every(token=>norm(p.label+" "+p.id).includes(token))).slice(0,25);
}
