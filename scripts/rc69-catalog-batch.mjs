import { readFileSync, writeFileSync, renameSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { resolve } from 'node:path';
const fail = m => { throw new Error(m); };
const [input, output] = process.argv.slice(2);
if (!input || !output || resolve(input)===resolve(output)) fail('Usage: node scripts/rc69-catalog-batch.mjs reviewed-manifest.json output.json');
const bytes=readFileSync(input);
const doc=JSON.parse(bytes.toString('utf8'));
const sha=b=>createHash('sha256').update(b).digest('hex');
const str=(v,n=256)=>typeof v==='string'&&v.trim()===v&&v.length>0&&v.length<=n&&!/[\u0000-\u001f]/.test(v);
const hash=v=>typeof v==='string'&&/^[a-f0-9]{64}$/.test(v);
const date=v=>typeof v==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(v)&&Number.isFinite(Date.parse(v))&&new Date(v).toISOString().slice(0,10)===v;
const today=new Date().toISOString().slice(0,10);
const domains=['medication','laboratory','imaging'];
const forms=new Set(['tablet','scored_tablet','capsule','sachet','ampoule','vial','syrup','suspension','drops','cream','ointment','gel','spray','inhaler','patch','pessary','suppository']);
const routes=new Set(['oral','sublingual','im','iv','sc','rectal','vaginal','nasal','otic','ophthalmic','inhalation','topical']);
if(doc.schema!==1||doc.country!=='CL'||!str(doc.release,64)||!Array.isArray(doc.items)||!doc.items.length||!Array.isArray(doc.sources)||!doc.sources.length)fail('Invalid manifest');
const sources=new Map();
for(const s of doc.sources){
 if(!str(s.id,64)||sources.has(s.id)||!['ISP','FONASA','LOINC','RXNORM'].includes(s.authority)||!hash(s.sha256)||!str(s.url,2048)||!date(s.retrievedAt)||s.retrievedAt>today||!str(s.reuseEvidence,2048))fail('Invalid source manifest');
 const u=new URL(s.url);
 const hosts={ISP:['ispch.cl','ispch.gob.cl'],FONASA:['fonasa.cl','ssmso.cl','bcn.cl','leychile.cl'],LOINC:['loinc.org'],RXNORM:['nlm.nih.gov']};
 if(u.protocol!=='https:'||u.username||u.password||!hosts[s.authority].some(h=>u.hostname===h||u.hostname.endsWith('.'+h)))fail('Unrecognized authority host');
 sources.set(s.id,s);
}
const ids=new Set(), identities=new Set(), accepted=[], held=[];
for(const r of doc.items){
 if(!domains.includes(r.domain)||!str(r.id,96)||!new RegExp('^HD-'+({medication:'PHARMA',laboratory:'LAB',imaging:'IMG'}[r.domain])+'-[a-z0-9-]+$').test(r.id)||ids.has(r.id)||!str(r.label,512)||!sources.has(r.sourceId)||!str(r.sourceCode,128))fail('Invalid or duplicate item: '+r.id);
 ids.add(r.id);
 const s=sources.get(r.sourceId);
 if(r.domain==='medication'&&s.authority!=='ISP' || r.domain!=='medication'&&!['FONASA','LOINC'].includes(s.authority))fail('Authority/domain mismatch: '+r.id);
 if(r.domain==='medication'&&(!str(r.ingredient)||!str(r.strength,128)||!forms.has(r.form)||!routes.has(r.route)))fail('Incomplete formulation: '+r.id);
 if(r.domain==='imaging'&&!str(r.region))fail('Missing anatomical region: '+r.id);
 if(r.domain==='laboratory'&&!str(r.specimen))fail('Missing specimen or explicit qualifier: '+r.id);
 const k=JSON.stringify([r.domain,r.label.toLowerCase(),r.ingredient??'',r.strength??'',r.form??'',r.route??'',r.region??'',r.specimen??'']);
 if(identities.has(k))fail('Duplicate clinical identity: '+r.id); identities.add(k);
 const reviewed=r.review?.decision==='approved'&&str(r.review.reviewer)&&date(r.review.checkedAt)&&r.review.checkedAt<=today&&date(r.review.validUntil)&&r.review.validUntil>=today&&hash(r.review.evidenceSha256)&&r.review.reuseConfirmed===true&&r.review.clinicalSemanticsConfirmed===true;
 const regulatory=r.domain!=='medication'||(r.review?.regulatoryStatus==='vigente'&&r.review.formulationConfirmed===true&&r.review.legalRestrictionsConfirmed===true);
 if(!reviewed||!regulatory){held.push({id:r.id,domain:r.domain,reason:'review_or_evidence_pending'});continue;}
 accepted.push({...r,source:{authority:s.authority,url:s.url,sha256:s.sha256,retrievedAt:s.retrievedAt},mode:'physician-reviewed-draft',selectableAsVerifiedProduct:false});
}
const result={schema:1,release:doc.release,country:'CL',manifestSha256:sha(bytes),counts:Object.fromEntries(domains.map(d=>[d,{accepted:accepted.filter(r=>r.domain===d).length,held:held.filter(r=>r.domain===d).length}])),accepted,held};
const tmp=output+'.tmp';writeFileSync(tmp,JSON.stringify(result,null,2)+'\n',{flag:'wx'});renameSync(tmp,output);
console.log(JSON.stringify({manifestSha256:result.manifestSha256,counts:result.counts}));
console.log('RC69_BATCH_PREPARATION=PASS (review artifact only; no clinical publication)');
