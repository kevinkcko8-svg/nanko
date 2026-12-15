// Shared direct relationship index; preserve imported labels and explicit source references.
export function validateRelations(data,people,entries){
 if(data?.version!==1||!Array.isArray(data.relations))throw Error('Invalid relationship data');
 const names=new Set(people.map(p=>p.name)),sections=new Set(entries.flatMap(e=>e.sections.map(s=>e.id+'/'+s.id))),seen=new Set();
 for(const r of data.relations){
  if(!names.has(r.a)||!names.has(r.b)||r.a===r.b||typeof r.ab!=='string'||!r.ab.trim()||typeof r.ba!=='string'||!r.ba.trim())throw Error('Invalid relationship endpoints or labels');
  const k=JSON.stringify([r.a,r.b,r.ab,r.ba]);if(seen.has(k))throw Error('Duplicate relationship '+k);seen.add(k);
  if(!Array.isArray(r.views)||!r.views.length||r.views.some(x=>!['people','explore','editorial'].includes(x))||!Array.isArray(r.refs))throw Error('Invalid relationship provenance '+k);
  for(const ref of r.refs)if(!sections.has(ref.entryId+'/'+ref.sectionId))throw Error('Invalid relationship reference '+k);
 }
 return data.relations;
}
export function neighbors(records,name,preferred='people'){
 const by=new Map();
 for(const r of records){if(r.a!==name&&r.b!==name)continue;const target=r.a===name?r.b:r.a,label=r.a===name?r.ab:r.ba;
  if(!by.has(target))by.set(target,{name:target,labels:[],refs:[]});
  const g=by.get(target);if(!g.labels.some(x=>x.label===label))g.labels.push({label,preferred:r.views.includes(preferred)});
  for(const ref of r.refs)if(!g.refs.some(x=>x.entryId===ref.entryId&&x.sectionId===ref.sectionId))g.refs.push(ref);
 }
 return [...by.values()].map(g=>({...g,label:g.labels.sort((a,b)=>Number(b.preferred)-Number(a.preferred)).map(x=>x.label).join('／')}));
}
export function focusLayout(name,groups){
 const height=Math.max(440,Math.ceil(groups.length/2)*66+90),positions={[name]:[380,height/2]},edges=[];
 groups.forEach((g,i)=>{const x=i%2?640:120,y=45+Math.floor(i/2)*66;positions[g.name]=[x,y];edges.push([name,g.name,g.label]);});
 return {height,positions,edges};
}
