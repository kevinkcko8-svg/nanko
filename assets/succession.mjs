// Explicit ruler intervals. Do not infer dates, parentage, or regnal years.
const year=y=>Number.isSafeInteger(y)&&y!==0;
const txt=x=>typeof x==='string'&&x.trim().length>0;
const ordinal=y=>y<0?y:y-1; // continuous historical years, no year zero
export const labelYear=y=>y<0?'前'+(-y)+'年':y+'年';
export function validateSuccession(data,people){
 if(data?.version!==1||!Array.isArray(data.states)||!data.states.length||!Array.isArray(data.mapRange)||data.mapRange.length!==2||!data.mapRange.every(year)||data.mapRange[0]>data.mapRange[1])throw Error('Invalid succession data');
 const names=new Set(people.map(p=>p.name)),states=new Set();
 for(const s of data.states){
  if(!txt(s.state)||states.has(s.state)||!Array.isArray(s.terms)||!s.terms.length)throw Error('Invalid succession state');states.add(s.state);
  const seen=new Set();let prior=-Infinity;
  for(const t of s.terms){
   if(!txt(t.label)||!names.has(t.person)||!year(t.from)||!year(t.to)||t.from>t.to||t.from<prior||!(t.eraStart===null||year(t.eraStart))||!t.overrides||typeof t.overrides!=='object'||Array.isArray(t.overrides))throw Error('Invalid succession term '+s.state+' '+t.label);
   prior=t.from;const id=JSON.stringify([t.person,t.from,t.to]);if(seen.has(id))throw Error('Duplicate succession term '+id);seen.add(id);
   for(const [y,label] of Object.entries(t.overrides))if(!year(Number(y))||String(Number(y))!==y||!txt(label))throw Error('Invalid regnal override '+y);
  }
 }
 return data;
}
const numerals=['','一','二','三','四','五','六','七','八','九'];
export function reignLabel(t,y){
 if(Object.hasOwn(t.overrides,String(y)))return t.overrides[y];
 if(t.eraStart===null)return t.label+'（紀年待考）';
 if(y<t.eraStart)return t.label+'（即位）';
 const n=ordinal(y)-ordinal(t.eraStart)+1,z=n===1?'元':n<10?numerals[n]:n<100?(n>=20?numerals[Math.floor(n/10)]:'')+'十'+numerals[n%10]:String(n);
 return t.label+z+'年';
}
export function atYear(s,y){return s.terms.filter(t=>t.from<=y&&y<=t.to);}
// 史記《十二諸侯年表》的國別依序，吳在後期始列；曲沃為晉之暫列旁支。
export const yearbookOrder=['周','魯','齊','晉','曲沃','秦','楚','宋','衛','陳','蔡','曹','鄭','燕','吳'];
export function yearbookSeries(data){return yearbookOrder.map(state=>data.states.find(s=>s.state===state)).filter(Boolean);}
export function yearbookStatesAt(data,y){
 const byState=new Map(data.states.map(s=>[s.state,s]));
 return yearbookOrder.filter(state=>{
  if(state==='曲沃')return y<=-678&&byState.has(state)&&atYear(byState.get(state),y).length>0;
  if(state==='吳')return byState.has(state)&&atYear(byState.get(state),y).length>0;
  return true;
 });
}

export function chartWindow(data,current,width=35){
 const terms=data.states.flatMap(s=>s.terms),lo=Math.min(...terms.map(t=>ordinal(t.from))),hi=Math.max(...terms.map(t=>ordinal(t.to)));
 const span=Math.min(width,hi-lo+1),start=Math.max(lo,Math.min(hi-span+1,ordinal(current)-Math.floor(span/2)));
 return Array.from({length:span},(_,i)=>{const n=start+i;return n<0?n:n+1;});
}
export function chartLanes(terms,years){
 const lo=years[0],hi=years.at(-1),ends=[],rows=[];
 for(const t of terms){if(t.to<lo||t.from>hi)continue;const a=Math.max(t.from,lo),b=Math.min(t.to,hi);let lane=ends.findIndex(last=>last<a);if(lane<0)lane=ends.length;ends[lane]=b;rows.push({term:t,lane,first:years.indexOf(a),last:years.indexOf(b)});}
 return {rows,lanes:Math.max(1,ends.length)};
}
export function successionRows(s){const seen=new Set();return s.terms.map(t=>{const returned=seen.has(t.person);seen.add(t.person);return {term:t,returned};});}
