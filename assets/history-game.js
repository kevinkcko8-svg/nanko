'use strict';
function questionPool(site,people,story,timeline){
 const sections=site.dynasties.flatMap(d=>d.chronicles.flatMap(c=>c.entries.flatMap(e=>e.sections.map(s=>({title:s.title,entry:e.id,id:s.id})))));
 const byTitle=new Map(sections.filter(s=>sections.filter(t=>t.title===s.title).length===1).map(s=>[s.title,s]));
 const link=s=>'./articles/'+encodeURIComponent(s.entry)+'/#sec-'+encodeURIComponent(s.id);
 const profiles=people.filter(p=>p.name&&p.bio&&Array.isArray(p.sections)&&p.sections.some(t=>byTitle.has(t)));
 const unique=[...new Map(profiles.map(p=>[p.name,p])).values()];
 const questions=[];
 for(const p of unique){
  const s=byTitle.get(p.sections.find(t=>byTitle.has(t)));
  const clue=p.bio.trim();
  if(clue.length<9||[p.name,...(p.aliases||[])].some(n=>n&&n.length>=2&&clue.includes(n)))continue;
  const choices=unique.filter(q=>q.name!==p.name&&q.state===p.state&&q.bio!==p.bio).map(q=>q.name);
  const others=[...choices,...unique.filter(q=>q.name!==p.name&&!choices.includes(q.name)&&q.bio!==p.bio).map(q=>q.name)];
  if(others.length>=3)questions.push({mode:'person',prompt:'這位人物是誰？',clue,answer:p.name,alternatives:others,href:'./people.html?name='+encodeURIComponent(p.name),label:'查看人物資料',detail:p.state+' · '+p.role+'｜'+s.title});
 }
 for(const [title,names] of Object.entries(story)){
  const s=byTitle.get(title);if(!s||!Array.isArray(names))continue;
  for(const name of new Set(names)){
   const p=unique.find(x=>x.name===name);if(!p)continue;
   const alternatives=[...new Set(sections.filter(x=>byTitle.has(x.title)&&x.title!==title&&!p.sections.includes(x.title)&&!(story[x.title]||[]).includes(name)).map(x=>x.title))];
   if(alternatives.length>=3)questions.push({mode:'chapter',prompt:'依本站人物索引，哪一節收錄了這位人物？',clue:name+'｜'+p.state,answer:title,alternatives,href:link(s),label:'閱讀相關正文',detail:'依本站已收錄的人物索引作答，並非完整歷史人物活動範圍。'});
  }
 }
 const years=Object.keys(timeline.entries).map(Number).filter(y=>Number.isSafeInteger(y)&&y!==0&&timeline.entries[y]?.event?.trim()).sort((a,b)=>a-b);
 const yearLabel=y=>y<0?'前'+(-y)+'年':y+'年';
 for(const y of years){
  const row=timeline.entries[y];if(!row.era||row.era.length>40||years.filter(n=>timeline.entries[n].era===row.era).length!==1)continue;
  const answer=yearLabel(y), alternatives=years.filter(n=>n!==y&&timeline.entries[n].era!==row.era&&Math.abs(n-y)<=15).map(yearLabel);
  if(alternatives.length>=3)questions.push({mode:'year',prompt:'此紀年在本站年表對應哪一年？',clue:row.era,answer,alternatives,href:'./timeline.html#timeline-'+(y<0?'bce-'+(-y):'ce-'+y),label:'查看該年記事',detail:'以本站編年為準。'});
 }
 return questions;
}
(function initGame(){
 const root=document.getElementById('history-game');
 if(!root)return;
 const $=id=>document.getElementById(id);
 const el=(tag,t)=>{const n=document.createElement(tag);if(t!==undefined)n.textContent=t;return n;};
 const shuffle=xs=>{const a=[...xs];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
 const modes=$('game-mode'),clue=$('game-clue'),options=$('game-options'),feedback=$('game-feedback'),next=$('game-next'),score=$('game-score');
 let bank=[],queue=[],current=null,total=0,correct=0;
 function show(){
  if(!queue.length)queue=shuffle(bank.filter(q=>q.mode===modes.value));
  if(!queue.length){clue.textContent='此類題目尚無資料。';return;}
  current=queue.pop();$('game-prompt').textContent=current.prompt;clue.textContent=current.clue;feedback.replaceChildren();options.replaceChildren();next.disabled=true;
  const alternatives=shuffle(current.alternatives).slice(0,3);
  for(const name of shuffle([current.answer,...alternatives])){
   const button=el('button',name);button.type='button';
   button.addEventListener('click',()=>{
    if(!next.disabled)return;
    total++;if(name===current.answer)correct++;
    for(const b of options.querySelectorAll('button')){b.disabled=true;if(b.textContent===current.answer)b.classList.add('game-correct');}
    if(name!==current.answer)button.classList.add('game-wrong');
    feedback.append(el('strong',name===current.answer?'答對了！':'正確答案：'+current.answer),el('p',current.detail));
    const a=el('a',current.label+' →');a.href=current.href;feedback.append(a);
    score.textContent='答對 '+correct+'／'+total+' 題';next.disabled=false;next.focus();
   });
   options.append(button);
  }
 }
 modes.disabled=true;next.disabled=true;
 Promise.all(['site-data.json','people-data.json','story-people.json','timeline-data.json'].map(async p=>{const r=await fetch('./'+p);if(!r.ok)throw Error(p);return r.json();}))
 .then(data=>{bank=questionPool(...data);modes.disabled=false;show();modes.addEventListener('change',()=>{queue=[];show();});next.addEventListener('click',()=>{show();clue.focus();});})
 .catch(()=>{clue.textContent='暫時無法載入題庫，請稍後重新整理。';});
})();
