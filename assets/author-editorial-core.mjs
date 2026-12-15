// Shared validation for author drafts. No historical inference or network access here.
const obj=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const text=x=>typeof x==='string'&&x.trim().length>0;
const norm=x=>String(x??'').replace(/\s+/g,'');
export const stable=x=>JSON.stringify(x===undefined?null:x);
export const allEntries=site=>(site?.dynasties??[]).flatMap(d=>(d.chronicles??[]).flatMap(c=>(c.entries??[]).map(e=>({...e,path:d.name+' / '+c.name+' / '+e.name}))));
export function mergeDraft(published,drafts){
 const next=structuredClone(published);
 if(!obj(next.entries)||next.version!==1||!obj(drafts))throw Error('資料格式錯誤');
 for(const [id,record] of Object.entries(drafts)){
  if(!obj(record)||!Object.hasOwn(record,'base')||!Object.hasOwn(record,'value'))throw Error('草稿格式錯誤：'+id);
  const current=next.entries[id]??null;
  if(stable(current)!==stable(record.base)&&stable(current)!==stable(record.value))throw Error('公開版本已變動，請保留草稿並人工合併：'+id);
  if(record.value===null)delete next.entries[id];else next.entries[id]=structuredClone(record.value);
 }
 return next;
}
export function validateEntry(value,entry){
 if(value===null)return;
 if(!obj(value)||!entry)throw Error('找不到紀事');
 if(value.commentary!==undefined){
  const c=value.commentary;if(!obj(c)||!['overview','selection','reflection'].some(k=>text(c[k])))throw Error('評論不得全空');
  for(const k of ['overview','selection','reflection'])if(c[k]!==undefined&&!text(c[k]))throw Error('評論格式錯誤');
 }
 for(const [sid,s] of Object.entries(value.sections??{})){
  const section=entry.sections.find(x=>x.id===sid);
  if(!section||!Array.isArray(s.comparisons))throw Error('小節已不存在：'+sid);
  for(const c of s.comparisons){
   if(!text(c.question)||!Array.isArray(c.accounts)||c.accounts.length<2||new Set(c.accounts.map(a=>a.sourceId)).size!==c.accounts.length)throw Error('每個對讀題組須有問題及至少兩個不同史料');
   for(const a of c.accounts){const src=section.sources?.find(x=>x.id===a.sourceId);if(!src||!text(a.quote)||!norm(src.body).includes(norm(a.quote)))throw Error('引文不是所選史料的連續原文：'+(src?.title??a.sourceId));}
  }
 }
}
