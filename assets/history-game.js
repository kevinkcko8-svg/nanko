'use strict';
// Resolve curated arguments against the published source text, not a trivia generator.
function resolveDebates(debates,site){
 const entries=new Map(site.dynasties.flatMap(d=>d.chronicles.flatMap(c=>c.entries)).map(e=>[e.id,e]));
 const section=(e,s)=>entries.get(e)?.sections.find(x=>x.id===s);
 const ids=new Set();
 return debates.map(d=>{
  if(!d.id||ids.has(d.id)||!d.topic||!d.claim||!d.context||!d.question||!d.limits||!section(d.entryId,d.sectionId))throw Error('Invalid debate '+d.id);
  ids.add(d.id);
  const resolve=items=>{
   if(!Array.isArray(items)||!items.length)throw Error('Missing evidence '+d.id);
   return items.map(e=>{
    const src=section(e.entryId,e.sectionId)?.sources?.find(s=>s.id===e.sourceId);
    if(!src||!e.quote||!src.body.includes(e.quote)||!e.reading)throw Error('Invalid quotation '+d.id+': '+e.quote);
    return {...e,title:src.title,href:'./sources/'+encodeURIComponent(e.entryId)+'/#src-'+encodeURIComponent(src.id)};
   });
  };
  return {...d,href:'./articles/'+encodeURIComponent(d.entryId)+'/#sec-'+encodeURIComponent(d.sectionId),support:resolve(d.support),challenge:resolve(d.challenge)};
 });
}
(function initGame(){
 const root=document.getElementById('history-game');if(!root)return;
 const $=id=>document.getElementById(id);
 const el=(tag,t)=>{const n=document.createElement(tag);if(t!==undefined)n.textContent=t;return n;};
 const link=(text,href)=>{const a=el('a',text);a.href=href;return a;};
 const mode=$('game-mode'),clue=$('game-clue'),options=$('game-options'),feedback=$('game-feedback'),next=$('game-next'),score=$('game-score');
 let bank=[],index=0;
 function evidence(title,items){
  const section=el('section');section.className='debate-side';section.append(el('h3',title));
  for(const e of items){
   const item=el('div');item.className='debate-evidence';
   item.append(link(e.title+' ↗',e.href),el('blockquote',e.quote),el('p',e.reading));section.append(item);
  }return section;
 }
 function show(){
  const d=bank[index];mode.value=String(index);score.textContent=(index+1)+'／'+bank.length+' 則命題';
  $('game-prompt').textContent=d.topic;clue.textContent=d.claim;options.replaceChildren();feedback.replaceChildren();
  options.append(el('p',d.context),link('閱讀相關正文 ↗',d.href));
  const stance=el('fieldset');stance.className='debate-stance';stance.append(el('legend','你目前的看法（可不選，沒有標準答案）'));
  for(const label of ['傾向支持','傾向反對','證據不足／尚未決定']){
   const wrapper=el('label'),input=el('input');input.type='radio';input.name='debate-stance';input.value=label;wrapper.append(input,document.createTextNode(' '+label));stance.append(wrapper);
  }
  options.append(stance);
  const cols=el('div');cols.className='debate-columns';
  cols.append(evidence('支持此命題的材料',d.support),evidence('反面證據與限制',d.challenge));
  feedback.append(cols,el('h3','史料能告訴我們多少？'),el('p',d.limits),el('h3','留給你的問題'),el('p',d.question));
  const label=el('label','我的論證（可選填，不會傳送或評分）');const note=el('textarea');note.rows=4;note.placeholder='試著引用一則史料，並說明一項可能的反駁。';label.append(note);feedback.append(label);
  next.disabled=bank.length<2;
 }
 mode.disabled=true;next.disabled=true;
 Promise.all(['assets/history-debates.json','site-data.json'].map(async p=>{const r=await fetch('./'+p);if(!r.ok)throw Error(p);return r.json();}))
 .then(([debates,site])=>{bank=resolveDebates(debates,site);if(!bank.length)throw Error('No debates');
  mode.replaceChildren(...bank.map((d,i)=>{const o=el('option',d.topic+'｜'+d.claim);o.value=String(i);return o;}));
  mode.disabled=false;show();mode.addEventListener('change',()=>{index=Number(mode.value);show();});
  next.addEventListener('click',()=>{index=(index+1)%bank.length;show();clue.focus();});
 }).catch(()=>{clue.textContent='暫時無法載入歷史辯論，請稍後重新整理。';});
})();
