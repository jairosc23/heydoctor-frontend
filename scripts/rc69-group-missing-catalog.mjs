import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
const file=process.argv[2];
if(!file)throw Error("Provide private differential.json");
const doc=JSON.parse(fs.readFileSync(file,"utf8"));
if(doc.schema!==1||doc.mode!=="private-differential-review"||!Array.isArray(doc.rows)||doc.rows.length!==9811)throw Error("Invalid differential");
const normalize=s=>s.normalize("NFC").trim().replace(/\s+/g," ").toLocaleLowerCase("es");
const groups=new Map(),missing=[],existing=[],seen=new Set();
for(const r of doc.rows){
 if(!["medication","laboratory","imaging"].includes(r.domain)||typeof r.sourceCode!=="string"||typeof r.comparison!=="string"||r.selectable!==false||r.clinicalEquivalenceVerified!==false)throw Error("Invalid source row");
 const key=r.domain+":"+r.sourceCode;if(seen.has(key))throw Error("Duplicate source code");seen.add(key);
 if(r.status==="missingLabel"){missing.push(key);continue;}
 if(r.status==="exactName"){existing.push(key);continue;}
 if(!["unmatched","ambiguous"].includes(r.status)||!r.comparison.trim())throw Error("Unexpected classification");
 const k=r.domain+":"+normalize(r.comparison);
 if(!groups.has(k))groups.set(k,{id:"HD-REVIEW-"+crypto.createHash("sha256").update(k).digest("hex").slice(0,24),domain:r.domain,proposedLabel:r.comparison.trim(),status:"pending-review",selectable:false,sourceCodes:[],reportedControls:[]});
 const g=groups.get(k);g.sourceCodes.push(r.sourceCode);if(!g.reportedControls.includes(r.control))g.reportedControls.push(r.control);
}
const candidates=[...groups.values()];
const counts=Object.fromEntries(["medication","laboratory","imaging"].map(d=>[d,{groups:candidates.filter(g=>g.domain===d).length,sourceRecords:candidates.filter(g=>g.domain===d).reduce((n,g)=>n+g.sourceCodes.length,0)}]));
const report={schema:1,mode:"private-review-only",sourceSha256:doc.sourceSha256,counts,existingNameMatches:existing.length,missingLabels:missing.length,candidates,automaticPromotion:0};
const target=path.join(path.dirname(path.resolve(file)),"missing-candidate-groups.json");
fs.writeFileSync(target,JSON.stringify(report,null,2),{mode:0o600});
console.log(JSON.stringify({counts,existingNameMatches:existing.length,missingLabels:missing.length},null,2));
console.log("RC69_GROUP_MISSING=PASS; AUTOMATIC_PROMOTION=0; DATABASE_MUTATION=NONE");
