// Event archive derives from the published timeline; curated links are explicit, not inferred.
const nonempty=v=>typeof v==='string'&&v.trim().length>0;
const safeId=v=>typeof v==='string'&&/^[a-zA-Z0-9_-]+$/.test(v);
export function validateEvents(data,timeline,entries){
 if(data?.version!==1||!Array.isArray(data.events))throw Error('Invalid event-data.json');
 if(!timeline?.entries||typeof timeline.entries!=='object')throw Error('Invalid timeline data');
 const byId=new Map(entries.map(e=>[e.id,e])),ids=new Set();
 for(const e of data.events){
  if(!safeId(e.id)||ids.has(e.id)||!Number.isSafeInteger(e.year)||e.year===0||!Object.hasOwn(timeline.entries,String(e.year))||!nonempty(e.title)||!nonempty(e.summary)||!Array.isArray(e.states)||!e.states.length||!e.states.every(nonempty)||new Set(e.states).size!==e.states.length)throw Error('Invalid event '+e?.id);
  if(e.featured!==undefined&&typeof e.featured!=='boolean')throw Error('Invalid event featured flag '+e.id);
  if(e.entryId!=null||e.sectionId!=null){
   if(!safeId(e.entryId)||!safeId(e.sectionId)||!byId.get(e.entryId)?.sections.some(s=>s.id===e.sectionId))throw Error('Invalid event section '+e.id);
  }else if(!nonempty(timeline.entries[e.year]?.event))throw Error('Missing chronology for event '+e.id);
  ids.add(e.id);
 }
 return data.events.slice().sort((a,b)=>a.year-b.year||a.id.localeCompare(b.id));
}
