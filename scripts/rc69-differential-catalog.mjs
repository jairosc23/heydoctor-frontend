import fs from "node:fs";
import crypto from "node:crypto";
import path from "node:path";
const input=process.argv[2],out=process.argv[3];
if(!input||!out)throw Error("Usage: node scripts/rc69-differential-catalog.mjs <national.json> <private-output-directory>");
const raw=fs.readFileSync(input),doc=JSON.parse(raw);
if(doc.schema!==2||doc.country!=="CL"||doc.mode!=="private-reference-only"||!Array.isArray(doc.isp)||!Array.isArray(doc.fonasa))throw Error("Invalid source");
const source=fs.readFileSync(new URL("../lib/heydoctor-native-catalog.ts",import.meta.url),"utf8");
const norm=s=>s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/\s*\/{1,2}\s*/g," / ").replace(/\s+/g," ").trim();
const domains=["medication","laboratory","imaging"];
const prefix={medication:"HD-PHARMA",laboratory:"HD-LAB",imaging:"HD-IMG"};
const native=Object.fromEntries(domains.map(d=>{
 const a=source.indexOf('  "'+d+'": ['),b=source.indexOf("\n  ]",a);
 if(a<0||b<0)throw Error("Native catalog not found: "+d);
 return [d,[...source.slice(a,b).matchAll(/\[\s*"([^"]+)"\s*,\s*"([^"]+)"(?:\s*,\s*"([^"]+)")?\s*\]/g)].map(m=>({id:prefix[d]+"-"+m[1],label:m[2],region:m[3]||null}))];
}));
const counts=Object.fromEntries(domains.map(d=>[d,{native:native[d].length,source:0,exactName:0,ambiguous:0,unmatched:0,missingLabel:0}]));
const seen=new Set(),rows=[];
function add(domain,code,label,comparison,control){
 if(!domains.includes(domain)||typeof code!=="string"||!code||typeof label!=="string"||typeof comparison!=="string")throw Error("Invalid row");
 const key=domain+":"+code;if(seen.has(key))throw Error("Duplicate "+key);seen.add(key);
 const term=norm(comparison),matches=term?native[domain].filter(n=>norm(n.label)===term):[];
 const status=!term?"missingLabel":matches.length===1?"exactName":matches.length>1?"ambiguous":"unmatched";
 counts[domain].source++;counts[domain][status]++;
 rows.push({domain,sourceCode:code,sourceLabel:label,comparison,control,status,nativeIds:matches.map(n=>n.id),clinicalEquivalenceVerified:false,selectable:false});
}
for(const r of doc.isp)add("medication",r.registration,r.label,r.ingredient,r.legalControl||"not-reported");
for(const r of doc.fonasa)add(r.domain,r.code,r.label,r.label,"not-applicable");
if(rows.length!==9811||counts.medication.source!==9215||counts.laboratory.source!==443||counts.imaging.source!==153)throw Error("Unexpected inventory");
const dir=path.resolve(out);
if(dir.startsWith(path.resolve(new URL("..",import.meta.url).pathname)+path.sep))throw Error("Private output must be outside repository");
fs.mkdirSync(dir,{recursive:true,mode:0o700});
const report={schema:1,mode:"private-differential-review",sourceSha256:crypto.createHash("sha256").update(raw).digest("hex"),nativeSourceSha256:crypto.createHash("sha256").update(source).digest("hex"),counts,rows,automaticPromotion:0};
fs.writeFileSync(path.join(dir,"differential.json"),JSON.stringify(report,null,2),{mode:0o600});
console.log(JSON.stringify(counts,null,2));
console.log("RC69_DIFFERENTIAL=PASS; AUTOMATIC_PROMOTION=0; DATABASE_MUTATION=NONE");
