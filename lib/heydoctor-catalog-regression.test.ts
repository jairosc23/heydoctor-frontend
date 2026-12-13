import {test} from "node:test";
import assert from "node:assert/strict";
import {pharmaDraftPresentations,searchPharmaDrafts} from "./heydoctor-pharma-v2";
import {searchNativeCatalog} from "./heydoctor-native-catalog";
import {reviewedDrafts} from "./heydoctor-reviewed-catalog";

test("native formulations preserve unique identifiers and complete fields",()=>{
 assert.equal(pharmaDraftPresentations.length,536);
 assert.equal(new Set(pharmaDraftPresentations.map(p=>p.id)).size,536);
 for(const p of pharmaDraftPresentations){
  assert.ok(p.ingredient && p.strength && p.form && p.route);
  assert.ok(!p.label.includes("undefined"));
 }
});
test("release and strength search retains original presentations",()=>{
 const xr=searchPharmaDrafts("metformina XR 500mg");
 assert.equal(xr.length,1);
 assert.equal(xr[0].release,"extended");
 assert.equal(xr[0].strength,"500 mg");
 const ir=searchPharmaDrafts("metformina IR 500 mg");
 assert.equal(ir.length,1);
 assert.equal(ir[0].release,"immediate");
 assert.ok(searchPharmaDrafts("levotiroxina 50mcg").some(p=>p.strength==="50 microgramos"));
});
test("new and existing lab and imaging concepts remain searchable",()=>{
 assert.ok(searchNativeCatalog("laboratory","hemograma").some(p=>p.id==="HD-LAB-hemograma"));
 assert.ok(searchNativeCatalog("laboratory","calprotectina").some(p=>p.id==="HD-LAB-calprotectina"));
 assert.ok(searchNativeCatalog("imaging","torax").some(p=>p.id==="HD-IMG-rx-torax-pa-lat"));
 assert.ok(searchNativeCatalog("imaging","colangiorresonancia").some(p=>p.id==="HD-IMG-colangio-rm"));
});
test("all available reviewed draft rows remain nonverified and expire",()=>{
 for(const d of ["medication","laboratory","imaging"] as const){
  const rows=reviewedDrafts(d);
  for(const row of rows){
   assert.equal(row.selectableAsVerifiedProduct,false);
   assert.equal(row.mode,"physician-reviewed-draft");
   assert.equal(row.domain,d);
  }
  assert.equal(reviewedDrafts(d,new Date("9999-12-31T23:59:59Z")).length,0);
 }
});

test("numeric strength does not match longer numeric substrings",()=>{assert.ok(searchPharmaDrafts("metformina 50 mg").length===0);assert.ok(searchPharmaDrafts("metformina 500 mg").every(p=>p.strength==="500 mg"));});

test("bulk native draft formulations remain searchable without implying market approval",()=>{
 assert.ok(searchPharmaDrafts("ambroxol 15 mg").some(p=>p.strength==="15 mg/5 mL" && p.route==="oral"));
 assert.ok(searchPharmaDrafts("ketoconazol 2 %").some(p=>p.form==="cream" && p.route==="topical"));
 assert.ok(searchPharmaDrafts("irbesartan 150 mg").some(p=>p.strength==="150 mg"));
 assert.ok(searchNativeCatalog("medication","ambroxol").length>0);
});

test("RC71 expanded presentations preserve draft identity and searchable clinical fields",()=>{
 assert.equal(pharmaDraftPresentations.length,536);
 assert.equal(new Set(pharmaDraftPresentations.map(p=>p.id)).size,536);
 assert.ok(searchPharmaDrafts("cefalexina 250 mg").some(p=>p.strength==="250 mg/5 mL"));
 assert.ok(searchPharmaDrafts("ketoconazol 2 %").some(p=>p.form==="shampoo"));
 assert.ok(searchPharmaDrafts("salbutamol 5 mg").some(p=>p.form==="nebulizer"));
});

test("strength-qualified combination searches cannot attribute another ingredient's strength",()=>{
 assert.equal(searchPharmaDrafts("metformina 50 mg").length,0);
 assert.ok(searchPharmaDrafts("metformina 500 mg").every(p=>p.ingredient==="Metformina" && p.strength==="500 mg"));
 assert.ok(searchPharmaDrafts("sitagliptina metformina 50/500").some(p=>p.strength==="50 mg / 500 mg"));
 assert.equal(searchPharmaDrafts("sitagliptina metformina 500/50").length,0);
 assert.equal(searchPharmaDrafts("sitagliptina metformina 50 mg").length,0);
 assert.equal(searchPharmaDrafts("ambroxol 5 mg").length,0);
 assert.ok(searchPharmaDrafts("ambroxol 15 mg/5 mL").some(p=>p.strength==="15 mg/5 mL"));
});

test("RC72 ISP-crosschecked outpatient presentations are searchable and remain draft-only",()=>{
 assert.equal(pharmaDraftPresentations.length,543);
 assert.equal(new Set(pharmaDraftPresentations.map(p=>p.id)).size,543);
 const cases=[
  ["metamizol sodico 500 mg","Metamizol sódico","500 mg","suppository","rectal"],
  ["apixaban 2,5 mg","Apixabán","2,5 mg","tablet","oral"],
  ["apixaban 5 mg","Apixabán","5 mg","tablet","oral"],
  ["acido acetilsalicilico 100 mg","Ácido acetilsalicílico","100 mg","tablet","oral"],
  ["acido folico 1 mg","Ácido fólico","1 mg","tablet","oral"],
  ["sulfato ferroso heptahidrato 125 mg/mL","Sulfato ferroso heptahidrato","125 mg/mL","drops","oral"],
  ["colecalciferol 50.000 UI","Colecalciferol","50.000 UI","sachet","oral"]
 ];
 for(const [query,ingredient,strength,form,route] of cases){
  assert.ok(searchPharmaDrafts(query).some(p=>p.ingredient===ingredient&&p.strength===strength&&p.form===form&&p.route===route),query);
 }
});
