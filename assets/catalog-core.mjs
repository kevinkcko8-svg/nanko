import {validateRelations} from './relationships.mjs';
import {validateSuccession} from './succession.mjs';
import {validateMaps} from './maps.mjs';
import {validateEvents} from './event-validation.mjs';
import {allEntries,validateEntry,mergeDraft} from './author-editorial-core.mjs';
export const paths={people:'people-data.json',story:'story-people.json',relations:'assets/relationship-data.json',events:'assets/event-data.json',succession:'assets/succession-data.json',maps:'assets/map-data.json',editorial:'editorial-data.json',site:'site-data.json',timeline:'timeline-data.json',translations:'assets/translations.json'};
const plain=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
const txt=v=>typeof v==='string'&&v.trim().length>0;
export const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
export function validateCatalog(d){
 const entries=allEntries(d.site),ids=new Set(),titles=new Set(),sectionKeys=new Set();
 if(!Array.isArray(d.site?.dynasties)||!entries.length)throw Error('正文資料格式錯誤');
 for(const e of entries){if(!txt(e.id)||ids.has(e.id)||!Array.isArray(e.sections))throw Error('紀事 ID 重複或無效');ids.add(e.id);for(const s of e.sections){const k=e.id+'/'+s.id;if(!txt(s.id)||sectionKeys.has(k)||!txt(s.title)||typeof s.body!=='string'||!Array.isArray(s.sources))throw Error('小節資料無效：'+s.title);sectionKeys.add(k);titles.add(s.title);}}
 if(!Array.isArray(d.people)||!plain(d.story))throw Error('人物格式錯誤');
 const names=new Set();
 for(const p of d.people){if(!['name','state','era','role','active','bio'].every(k=>txt(p[k]))||names.has(p.name)||!Array.isArray(p.aliases)||!p.aliases.every(txt)||!Array.isArray(p.sections)||p.sections.some(s=>!titles.has(s)))throw Error('人物名稱、欄位或相關小節無效：'+p.name);names.add(p.name);}
 for(const [title,people] of Object.entries(d.story)){if(!titles.has(title)||!Array.isArray(people)||new Set(people).size!==people.length||people.some(n=>!names.has(n)))throw Error('重要人物索引無效：'+title);}
 if(d.timeline?.version!==1||!plain(d.timeline.entries))throw Error('年表格式錯誤');
 for(const [year,r] of Object.entries(d.timeline.entries)){if(!Number.isSafeInteger(Number(year))||Number(year)===0||String(Number(year))!==year||!plain(r)||typeof r.era!=='string'||typeof r.event!=='string')throw Error('年表年份或記事無效：'+year);}
 validateRelations(d.relations,d.people,entries);validateEvents(d.events,d.timeline,entries);validateSuccession(d.succession,d.people);validateMaps(d.maps);
 if(d.editorial?.version!==1||!plain(d.editorial.entries))throw Error('評論格式錯誤');
 for(const [id,v] of Object.entries(d.editorial.entries)){const entry=entries.find(e=>e.id===id);if(!entry)throw Error('評論篇目已不存在：'+id);validateEntry(v,entry);}
 if(!plain(d.translations))throw Error('譯文格式錯誤');
 return d;
}
export function applyBundle(current,bundle){
 if(bundle?.version!==1||!plain(bundle.changes)||!Object.keys(bundle.changes).length)throw Error('發布包格式錯誤或沒有變更');
 const next=structuredClone(current);
 for(const [k,r] of Object.entries(bundle.changes)){
  if(!Object.hasOwn(paths,k)||!plain(r)||!Object.hasOwn(r,'base')||!Object.hasOwn(r,'value'))throw Error('不允許的資料檔：'+k);
  if(!equal(current[k],r.base)&&!equal(current[k],r.value))throw Error('公開版本已變動，停止套用：'+paths[k]);
  next[k]=structuredClone(r.value);
 }
 return validateCatalog(next);
}
export function editorialChange(published,drafts){return mergeDraft(published,drafts);}
