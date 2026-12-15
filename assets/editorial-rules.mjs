const nonempty=v=>typeof v==='string'&&v.trim().length>0;
const object=v=>v&&typeof v==='object'&&!Array.isArray(v);
const normalize=v=>String(v??'').replace(/\s+/g,'');
export function validateEditorial(data,entries){
 if(!object(data)||data.version!==1||!object(data.entries))throw Error('Invalid editorial-data.json');
 const byId=new Map(entries.map(e=>[e.id,e]));
 for(const [eid,entry] of Object.entries(data.entries)){
  const e=byId.get(eid);if(!e||!object(entry))throw Error('Unknown editorial entry '+eid);
  if(entry.commentary!==undefined){
   const c=entry.commentary;
   if(!object(c)||!['overview','selection','reflection'].some(k=>nonempty(c[k])))throw Error('Empty commentary '+eid);
   for(const k of ['overview','selection','reflection'])if(c[k]!==undefined&&!nonempty(c[k]))throw Error('Invalid commentary '+eid+'/'+k);
  }
  if(entry.sections!==undefined&&!object(entry.sections))throw Error('Invalid editorial sections '+eid);
  for(const [sid,s] of Object.entries(entry.sections??{})){
   const original=e.sections.find(x=>x.id===sid);if(!original||!object(s)||!Array.isArray(s.comparisons))throw Error('Unknown editorial section '+eid+'/'+sid);
   for(const c of s.comparisons){
    if(!object(c)||!nonempty(c.question)||!Array.isArray(c.accounts)||c.accounts.length<2||new Set(c.accounts.map(a=>a?.sourceId)).size<2)throw Error('Comparison requires two distinct sources '+sid);
    if(c.note!==undefined&&!nonempty(c.note))throw Error('Invalid comparison note '+sid);
    for(const a of c.accounts){
     const src=original.sources?.find(x=>x.id===a?.sourceId);
     if(!src||!nonempty(a.quote)||!normalize(src.body).includes(normalize(a.quote)))throw Error('Unverified source quote '+sid+'/'+a?.sourceId);
     if(a.reading!==undefined&&!nonempty(a.reading))throw Error('Invalid reading '+sid);
    }
   }
  }
 }
 return data;
}
