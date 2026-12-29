const year=y=>Number.isSafeInteger(y)&&y!==0;
const text=x=>typeof x==='string'&&x.trim().length>0;
export function validateMaps(data){
 if(data?.version!==1||!Array.isArray(data.snapshots))throw Error('Invalid map data');
 const ids=new Set();let end=-Infinity;
 for(const s of data.snapshots){
  if(!/^[a-zA-Z0-9_-]+$/.test(s.id)||ids.has(s.id)||!text(s.title)||!year(s.from)||!year(s.to)||s.from>s.to||s.from<=end||!text(s.notes)||!Array.isArray(s.points)||!s.points.length)throw Error('Invalid or overlapping map snapshot '+s.id);
  ids.add(s.id);end=s.to;const states=new Set();
  for(const p of s.points){if(!text(p.state)||states.has(p.state)||!Number.isFinite(p.x)||!Number.isFinite(p.y)||p.x<22||p.x>738||p.y<22||p.y>478||!text(p.description)||typeof p.uncertain!=='boolean')throw Error('Invalid map point '+p.state);states.add(p.state);}
 }
 return data;
}
export const snapshotAt=(data,y)=>data.snapshots.find(s=>s.from<=y&&s.to>=y)||null;

// Keep later written years and any mapped years. Trailing empty yearbook rows are editorial placeholders.
export function explorationYears(timeline,data){
 const all=Object.keys(timeline.entries).map(Number).filter(y=>Number.isSafeInteger(y)&&y!==0).sort((a,b)=>a-b);
 const first=data.snapshots[0]?.from;
 const lastWritten=all.findLast(y=>timeline.entries[y]?.event?.trim());
 const lastMapped=data.snapshots.at(-1)?.to;
 const last=lastWritten===undefined?Infinity:Math.max(lastWritten,lastMapped??lastWritten);
 const available=all.filter(y=>(first===undefined||y>=first)&&y<=last);
 return available.length?available:all;
}
