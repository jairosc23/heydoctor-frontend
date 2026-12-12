import artifact from "./heydoctor-reviewed-catalog.json";
export type ReviewedDraft = {id:string;domain:"medication"|"laboratory"|"imaging";label:string;ingredient?:string;strength?:string;form?:string;route?:string;region?:string;specimen?:string;sourceCode:string;review:{validUntil:string};mode:"physician-reviewed-draft";selectableAsVerifiedProduct:false};
export function reviewedDrafts(domain:ReviewedDraft["domain"], now=new Date()): ReviewedDraft[] {
 const today=now.toISOString().slice(0,10);
 return (artifact.accepted as unknown[]).filter((x):x is ReviewedDraft=>{
  if(!x||typeof x!=="object")return false;
  const r=x as Partial<ReviewedDraft>;
  return r.domain===domain && r.mode==="physician-reviewed-draft" && r.selectableAsVerifiedProduct===false && typeof r.id==="string" && typeof r.label==="string" && typeof r.sourceCode==="string" && typeof r.review?.validUntil==="string" && /^\d{4}-\d{2}-\d{2}$/.test(r.review.validUntil) && r.review.validUntil>=today && (domain==="medication"?[r.ingredient,r.strength,r.form,r.route].every(v=>typeof v==="string"&&v.length>0):domain==="imaging"?!!r.region:!!r.specimen);
 });
}
