#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {spawnSync} from 'node:child_process';
function rows(site){return site.dynasties.flatMap(d=>d.chronicles.flatMap(c=>c.entries.flatMap(e=>e.sections.map(s=>({key:e.id+'/'+s.id,entry:e.id,entryTitle:e.title,section:s.id,title:s.title,body:s.body??'',sources:s.sources??[]})))));}
function audit(d){
 const all=rows(d.site), errors=[],warnings=[],titles=new Set(all.map(s=>s.title)),names=new Set(d.people.map(p=>p.name)),keys=new Set(all.map(s=>s.key));
 const duplicates=a=>[...new Set(a.filter((v,i)=>a.indexOf(v)!==i))];
 for(const v of duplicates(all.map(s=>s.key)))errors.push('重複小節 ID：'+v);
 for(const v of duplicates(all.map(s=>s.title)))warnings.push('重複小節標題，現有索引須遷移到 ID：'+v);
 for(const v of duplicates(d.people.map(p=>p.name)))errors.push('重複人物：'+v);
 for(const [title,list] of Object.entries(d.story)){if(!titles.has(title))warnings.push('過期小節索引：'+title);if(!Array.isArray(list)){errors.push('無效人物索引：'+title);continue;}for(const n of list)if(!names.has(n))errors.push('未建檔人物：'+title+' → '+n);}
 const missing=[],legacy=[];
 for(const r of all){const t=d.translations[r.entry]??{};const v=t[r.section]??t['sec-'+r.section];if(typeof v!=='string'||!v.trim())missing.push(r.title);else if(t[r.section]===undefined)legacy.push(r.title);if(!r.body.trim())warnings.push('空白正文：'+r.title);if(!r.sources.length)warnings.push('尚無史料：'+r.title);if(!d.story[r.title]?.length)warnings.push('尚無人物索引：'+r.title);}
 for(const [id,ts] of Object.entries(d.translations))for(const s of Object.keys(ts))if(!keys.has(id+'/'+s.replace(/^sec-/,'')))warnings.push('過期譯文：'+id+'/'+s);
 const years=Object.keys(d.timeline.entries).map(Number).sort((a,b)=>a-b);
 for(const y of years)if(!Number.isSafeInteger(y)||y===0)errors.push('無效年份：'+y);
 const gaps=[];for(let i=1;i<years.length;i++)if(years[i]!==years[i-1]+(years[i-1]===-1?2:1))gaps.push([years[i-1],years[i]]);
 if(gaps.length)warnings.push('年表有間斷，請人工判定：'+JSON.stringify(gaps));
 return {stats:{entries:new Set(all.map(r=>r.entry)).size,sections:all.length,bodyCharacters:all.reduce((n,r)=>n+[...r.body.replace(/\s/g,'')].length,0),sources:all.reduce((n,r)=>n+r.sources.length,0),people:d.people.length,translations:all.length-missing.length,years:years.length},missingTranslations:missing,legacyTranslationKeys:legacy.length,yearRange:[years[0],years.at(-1)],errors,warnings};
}
const [cmd='audit',...args]=process.argv.slice(2);
const flag=k=>args.includes(k);
const opt=(k,f)=>{const i=args.indexOf(k);if(i<0)return f;if(!args[i+1]||args[i+1].startsWith('--'))throw Error(k+' 缺少參數');return args[i+1]};
const root=path.resolve(opt('--root',process.cwd()));
const files={site:'site-data.json',people:'people-data.json',story:'story-people.json',timeline:'timeline-data.json',translations:'assets/translations.json'};
const read=p=>JSON.parse(fs.readFileSync(path.join(root,p),'utf8'));
const load=()=>Object.fromEntries(Object.entries(files).map(([k,p])=>[k,read(p)]));
const sha=v=>crypto.createHash('sha256').update(JSON.stringify(v)).digest('hex');
const out=v=>JSON.stringify(v,null,2)+'\n';
const text=v=>typeof v==='string'&&v.trim().length>0;
function pack(d){
 const all=rows(d.site), selector=opt('--section'),limit=Number(opt('--limit','6'));
 if(!Number.isInteger(limit)||limit<1||limit>50)throw Error('--limit 1–50');
 let chosen;
 if(selector){chosen=all.filter(r=>[r.key,r.title,r.section,r.entry,r.entryTitle].includes(selector));if(!chosen.length)throw Error('找不到小節或紀事');}
 else if(flag('--missing'))chosen=all.filter(r=>!text(d.translations[r.entry]?.[r.section]??d.translations[r.entry]?.['sec-'+r.section])||!d.story[r.title]?.length);
 else{const base=opt('--base','HEAD');const p=spawnSync('git',['show',base+':site-data.json'],{cwd:root,encoding:'utf8',maxBuffer:32*1024*1024});if(p.status!==0)throw Error('無法讀取基準版本：'+base);const prev=new Map(rows(JSON.parse(p.stdout)).map(r=>[r.key,sha(r)]));chosen=all.filter(r=>prev.get(r.key)!==sha(r));}
 const selected=chosen.slice(0,limit);
 return {instructions:'只處理本工作包；保留正文、異說及引用。譯文與人物新增需人工核實。names 只選重要人物，其他人物用 relatedNames 連結資料庫，不在正文下方顯示。僅回傳 patch 格式，勿重寫全站。',total:chosen.length,omitted:chosen.length-selected.length,sections:selected.map(r=>({key:r.key,title:r.title,entryTitle:r.entryTitle,body:r.body,sources:r.sources.map(s=>({number:s.number,title:s.title,...(flag('--full-sources')?{body:s.body}: {})})),currentTranslation:d.translations[r.entry]?.[r.section]??d.translations[r.entry]?.['sec-'+r.section]??null,knownPeople:d.story[r.title]??[],knownRelatedPeople:d.people.filter(p=>p.sections?.includes(r.title)).map(p=>p.name),candidatePeople:d.people.filter(p=>[p.name,...(p.aliases??[])].some(n=>text(n)&&[...n].length>=2&&r.body.includes(n))).slice(0,30).map(p=>({name:p.name,state:p.state,bio:p.bio}))})),patch:{version:1,expected:{translations:sha(d.translations),people:sha(d.people),story:sha(d.story)},sections:selected.map(r=>({key:r.key,hash:sha(r),translation:null,names:[],relatedNames:[],evidence:''})),newPeople:[]}};
}
function apply(d){
 const patchPath=opt('--patch');if(!patchPath)throw Error('請指定 --patch');
 const p=JSON.parse(fs.readFileSync(path.resolve(patchPath),'utf8'));
 if(p.version!==1||!['translations','people','story'].every(k=>p.expected?.[k]===sha(d[k])))throw Error('補丁過期，請重新產生工作包');
 const by=new Map(rows(d.site).map(r=>[r.key,r])),next=structuredClone(d),known=new Map(next.people.map(x=>[x.name,x])),added=new Set(),linked=new Set(),changes=[];
 if(known.size!==next.people.length)throw Error('人物資料有重複名稱，請先修正');
 if(!Array.isArray(p.newPeople)||!Array.isArray(p.sections))throw Error('補丁格式錯誤');
 for(const x of p.newPeople){if(!['name','state','era','role','active','bio'].every(k=>text(x[k]))||!Array.isArray(x.aliases)||x.aliases.some(a=>!text(a))||known.has(x.name))throw Error('無效或重複人物：'+x.name);const q={name:x.name,state:x.state,era:x.era,role:x.role,active:x.active,bio:x.bio,aliases:x.aliases,sections:[]};known.set(q.name,q);next.people.push(q);added.add(q.name);}
 const seen=new Set();
 for(const s of p.sections){const r=by.get(s.key);if(!r||sha(r)!==s.hash||seen.has(s.key))throw Error('正文已改動、ID 不存在或補丁重複：'+s.key);seen.add(s.key);
  const relatedNames=s.relatedNames===undefined?[]:s.relatedNames;
  if(!Array.isArray(s.names)||!Array.isArray(relatedNames)||!(s.translation===null||text(s.translation)))throw Error('補丁欄位錯誤：'+r.title);
  if(s.translation!==null||s.names.length||relatedNames.length){if(!text(s.evidence))throw Error('請填寫人工審閱依據：'+r.title);}
  if(s.translation!==null){const t=next.translations[r.entry]??={};const old=t[r.section]??t['sec-'+r.section];if(old!==undefined&&!flag('--replace-translation'))throw Error('已有譯文；如確定更新，指定 --replace-translation：'+r.title);t[r.section]=s.translation;delete t['sec-'+r.section];changes.push('譯文：'+r.title);}
  if(s.names.length||relatedNames.length){
   if([...by.values()].filter(x=>x.title===r.title).length!==1)throw Error('重複小節標題：'+r.title);
   const featured=new Set(s.names);
   for(const n of new Set([...s.names,...relatedNames])){
    const q=known.get(n);if(!q)throw Error('未建檔人物：'+n);linked.add(n);
    if(featured.has(n)){const names=next.story[r.title]??=[];if(!names.includes(n)){names.push(n);changes.push(r.title+' → '+n);}}
    q.sections??=[];if(!q.sections.includes(r.title)){q.sections.push(r.title);changes.push('人物頁：'+n+' → '+r.title);}
   }
  }
 }
 for(const n of added)if(!linked.has(n))throw Error('新增人物未與已審閱正文連結：'+n);
 const before=new Set(audit(d).errors),after=audit(next).errors.filter(e=>!before.has(e));if(after.length)throw Error(after.join('\n'));
 const changed=['translations','people','story'].filter(k=>sha(d[k])!==sha(next[k]));console.log(out({mode:flag('--write')?'write':'dry-run',changed,changes,newPeople:[...added]}));if(!flag('--write')||!changed.length)return;
 const backup=fs.mkdtempSync(path.join(root,'.nanko-backup-'));try{for(const k of changed){fs.copyFileSync(path.join(root,files[k]),path.join(backup,k+'.json'));fs.writeFileSync(path.join(backup,k+'.new'),out(next[k]));}for(const k of changed)fs.renameSync(path.join(backup,k+'.new'),path.join(root,files[k]));}catch(e){for(const k of changed){const b=path.join(backup,k+'.json');if(fs.existsSync(b))fs.copyFileSync(b,path.join(root,files[k]));}throw e;}console.log('備份：'+backup+'。未改正文／史料，未提交；請檢查 diff。');
}
try{if(cmd==='help'){console.log('audit | pack [--base HEAD~1 / --section 標題或ID / --missing] [--limit 6] [--out 檔案] | apply --patch 檔案 [--replace-translation] [--write]');}else{const d=load();if(cmd==='apply')apply(d);else{const result=cmd==='audit'?audit(d):cmd==='pack'?pack(d):null;if(!result)throw Error('未知指令');const target=opt('--out');if(target)fs.writeFileSync(path.resolve(target),out(result),{flag:'wx'});else process.stdout.write(out(result));if(cmd==='audit'&&result.errors.length)process.exitCode=1;}}}catch(e){console.error(e.message);process.exitCode=1;}
