import { reviewedDrafts } from "./heydoctor-reviewed-catalog";
/** Independently authored generic formulation examples, not a register of marketed
 * products. No brand or jurisdiction approval is inferred. Physician review required.
 * A presentation is a draft aid only and never a drugPresentationId.
 */
export type PharmaDraftPresentation = {
  id: string; ingredient: string; strength: string; form: string; route: string;
  release?: "immediate" | "extended"; label: string; draftLabel?: string;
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
 ["famotidina","Famotidina",[["20","20 mg","tablet","oral"],["40","40 mg","tablet","oral"]]],
 ["omeprazol","Omeprazol",[["20","20 mg","capsule","oral"],["40","40 mg","capsule","oral"]]],
 ["pantoprazol","Pantoprazol",[["20","20 mg","tablet","oral"],["40","40 mg","tablet","oral"]]],
 ["esomeprazol","Esomeprazol",[["20","20 mg","capsule","oral"],["40","40 mg","capsule","oral"]]],
 ["valsartan","Valsartán",[["80","80 mg","tablet","oral"],["160","160 mg","tablet","oral"],["320","320 mg","tablet","oral"]]],
 ["candesartan","Candesartán",[["8","8 mg","tablet","oral"],["16","16 mg","tablet","oral"],["32","32 mg","tablet","oral"]]],
 ["telmisartan","Telmisartán",[["40","40 mg","tablet","oral"],["80","80 mg","tablet","oral"]]],
 ["carvedilol","Carvedilol",[["6-25","6,25 mg","tablet","oral"],["12-5","12,5 mg","tablet","oral"],["25","25 mg","tablet","oral"]]],
 ["ezetimiba","Ezetimiba",[["10","10 mg","tablet","oral"]]],
 ["fenofibrato","Fenofibrato",[["145","145 mg","tablet","oral"]]],
 ["linagliptina","Linagliptina",[["5","5 mg","tablet","oral"]]],
 ["gliclazida","Gliclazida",[["30-mr","30 mg","tablet","oral","extended"],["60-mr","60 mg","tablet","oral","extended"]]],
 ["glimepirida","Glimepirida",[["1","1 mg","tablet","oral"],["2","2 mg","tablet","oral"],["4","4 mg","tablet","oral"]]],
 ["desloratadina","Desloratadina",[["5","5 mg","tablet","oral"],["0-5","0,5 mg/mL","syrup","oral"]]],
 ["fexofenadina","Fexofenadina",[["120","120 mg","tablet","oral"],["180","180 mg","tablet","oral"]]],
 ["montelukast","Montelukast",[["10","10 mg","tablet","oral"]]],
 ["budesonida-nasal","Budesonida nasal",[["64","64 microgramos por actuación","spray","nasal"]]],
 ["fluticasona-propionato-nasal","Fluticasona propionato nasal",[["50","50 microgramos por actuación","spray","nasal"]]],
 ["mometasona-nasal","Mometasona nasal",[["50","50 microgramos por actuación","spray","nasal"]]],
 ["budesonida-formoterol","Budesonida / formoterol",[["160-4-5","160 / 4,5 microgramos por dosis liberada","inhaler","inhalation"]]],
 ["cefuroxima-axetilo","Cefuroxima axetilo",[["250","250 mg","tablet","oral"],["500","500 mg","tablet","oral"]]],
 ["claritromicina","Claritromicina",[["250","250 mg","tablet","oral"],["500","500 mg","tablet","oral"]]],
 ["nitrofurantoina","Nitrofurantoína",[["100","100 mg","capsule","oral"]]],
 ["fosfomicina-trometamol","Fosfomicina trometamol",[["3g","3 g de fosfomicina","sachet","oral"]]],
 ["aciclovir","Aciclovir",[["200","200 mg","tablet","oral"],["400","400 mg","tablet","oral"],["800","800 mg","tablet","oral"],["5pct","5 %","cream","topical"]]],
 ["valaciclovir","Valaciclovir",[["500","500 mg","tablet","oral"],["1000","1 g","tablet","oral"]]],
 ["terbinafina","Terbinafina",[["250","250 mg","tablet","oral"],["1pct","1 %","cream","topical"]]],
 ["diclofenaco","Diclofenaco",[["1pct","1 %","gel","topical"]]],
 ["celecoxib","Celecoxib",[["100","100 mg","capsule","oral"],["200","200 mg","capsule","oral"]]],
 ["meloxicam","Meloxicam",[["7-5","7,5 mg","tablet","oral"],["15","15 mg","tablet","oral"]]],
 ["duloxetina","Duloxetina",[["30","30 mg","capsule","oral"],["60","60 mg","capsule","oral"]]],
 ["gabapentina","Gabapentina",[["100","100 mg","capsule","oral"],["300","300 mg","capsule","oral"]]],
 ["pregabalina","Pregabalina",[["75","75 mg","capsule","oral"],["150","150 mg","capsule","oral"]]],
 ["tamsulosina","Tamsulosina",[["0-4-mr","0,4 mg","capsule","oral","extended"]]],
 ["finasterida","Finasterida",[["1","1 mg","tablet","oral"],["5","5 mg","tablet","oral"]]],
 ["latanoprost","Latanoprost",[["50","50 microgramos/mL","drops","ophthalmic"]]],
 ["lactulosa","Lactulosa",[["667","667 mg/mL","syrup","oral"]]],
 ["hidrocortisona","Hidrocortisona",[["1pct","1 %","cream","topical"]]],
 ["allopurinol","Alopurinol",[["100","100 mg","tablet","oral"],["300","300 mg","tablet","oral"]]],
 ["olmesartan","Olmesartán",[["20","20 mg","tablet","oral"],["40","40 mg","tablet","oral"]]],
 ["nebivolol","Nebivolol",[["5","5 mg","tablet","oral"]]],
 ["indapamida","Indapamida",[["2-5","2,5 mg","tablet","oral"]]],
 ["eplerenona","Eplerenona",[["25","25 mg","tablet","oral"],["50","50 mg","tablet","oral"]]],
 ["ivabradina","Ivabradina",[["5","5 mg","tablet","oral"],["7-5","7,5 mg","tablet","oral"]]],
 ["clopidogrel","Clopidogrel",[["75","75 mg","tablet","oral"]]],
 ["ticagrelor","Ticagrelor",[["60","60 mg","tablet","oral"],["90","90 mg","tablet","oral"]]],
 ["vildagliptina","Vildagliptina",[["50","50 mg","tablet","oral"]]],
 ["pioglitazona","Pioglitazona",[["15","15 mg","tablet","oral"],["30","30 mg","tablet","oral"]]],
 ["alendronato","Alendronato",[["70","70 mg","tablet","oral"]]],
 ["memantina","Memantina",[["10","10 mg","tablet","oral"],["20","20 mg","tablet","oral"]]],
 ["donepezilo","Donepezilo",[["5","5 mg","tablet","oral"],["10","10 mg","tablet","oral"]]],
 ["lamotrigina","Lamotrigina",[["25","25 mg","tablet","oral"],["50","50 mg","tablet","oral"],["100","100 mg","tablet","oral"]]],
 ["levetiracetam","Levetiracetam",[["250","250 mg","tablet","oral"],["500","500 mg","tablet","oral"],["1000","1000 mg","tablet","oral"]]],
 ["oxcarbazepina","Oxcarbazepina",[["300","300 mg","tablet","oral"],["600","600 mg","tablet","oral"]]],
 ["topiramato","Topiramato",[["25","25 mg","tablet","oral"],["50","50 mg","tablet","oral"],["100","100 mg","tablet","oral"]]],
 ["baclofeno","Baclofeno",[["10","10 mg","tablet","oral"]]],
 ["tizanidina","Tizanidina",[["2","2 mg","tablet","oral"],["4","4 mg","tablet","oral"]]],
 ["betahistina","Betahistina",[["8","8 mg","tablet","oral"],["16","16 mg","tablet","oral"],["24","24 mg","tablet","oral"]]],
 ["cetirizina-levocetirizina","Levocetirizina",[["5","5 mg","tablet","oral"]]],
 ["bilastina","Bilastina",[["20","20 mg","tablet","oral"]]],
 ["metoclopramida","Metoclopramida",[["10","10 mg","tablet","oral"]]],
 ["domperidona","Domperidona",[["10","10 mg","tablet","oral"]]],
 ["solifenacina","Solifenacina",[["5","5 mg","tablet","oral"],["10","10 mg","tablet","oral"]]]
];
const forms: Record<string,string> = {tablet:"Comprimido",capsule:"Cápsula",suspension:"Suspensión oral",syrup:"Jarabe",cream:"Crema",inhaler:"Inhalador",spray:"Pulverizador",sachet:"Sobre",gel:"Gel",drops:"Gotas"};
export const pharmaDraftPresentations: readonly PharmaDraftPresentation[] = groups.flatMap(([slug,ingredient,rows])=>rows.map(([key,strength,form,route,release])=>{
  const r = release==="extended" ? "extended" : release==="immediate" ? "immediate" : undefined;
  const suffix = r==="extended" ? " · Liberación prolongada" : r==="immediate" ? " · Liberación inmediata" : "";
  return {id:"HD-PHARMA-"+slug+"-"+key,ingredient,strength,form,route,release:r,label:ingredient+" "+strength+" · "+forms[form]+suffix};
}));
const norm=(s:string)=>s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/(\d)\s*(mg|mcg|ug|µg|μg|g|ml)\b/g,"$1 $2").replace(/(?:mcg|[µμu]g)\b/g,"microgramos").replace(/(\d)[.,](\d)/g,"$1,$2").replace(/\b(?:xr|er|lp|mr)\b/g,"liberacion prolongada").replace(/\bir\b/g,"liberacion inmediata").replace(/\s+/g," ").trim();
export function searchPharmaDrafts(q:string): PharmaDraftPresentation[] {
  const t=norm(q.slice(0,128)); if(t.length<2) return [];
  const ids=new Set(pharmaDraftPresentations.map(p=>p.id));
  const extra: PharmaDraftPresentation[]=reviewedDrafts("medication").filter(r=>!ids.has(r.id)).map(r=>({id:r.id,ingredient:r.ingredient!,strength:r.strength!,form:r.form!,route:r.route!,label:r.label,draftLabel:r.label}));
  return [...pharmaDraftPresentations,...extra].filter(p=>t.split(/\s+/).every(token=>/^\d+(?:,\d+)?$/.test(token) ? (norm(p.strength).match(/\d+(?:,\d+)?/g)??[]).includes(token) : norm(p.label+" "+p.route).includes(token))).slice(0,25);
}
