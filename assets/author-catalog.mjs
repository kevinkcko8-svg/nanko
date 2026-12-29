import {paths,equal,validateCatalog,applyBundle,editorialChange} from './catalog-core.mjs';
import {allEntries} from './author-editorial-core.mjs';
const root=document.getElementById('authorCatalogPanel'),open=document.getElementById('openCatalogEditor'),KEY='nanko-catalog-drafts-v1';
const el=(tag,t)=>{const n=document.createElement(tag);if(t!==undefined)n.textContent=t;return n;};
const button=(t,fn)=>{const b=el('button',t);b.type='button';b.onclick=fn;return b;};
const opt=(v,t)=>{const o=el('option',t);o.value=v;return o;};
const clone=structuredClone,lines=v=>v.split(/\r?\n/).map(x=>x.trim()).filter(Boolean),unique=a=>[...new Set(a)];
const types={people:'人物與小節索引',relations:'人物關係',events:'史事',succession:'君位區段',maps:'年代地圖'};
let base=null,drafts={},data=null,kind='people',selected='',dirty=false,loading=false,fields={};
const readDrafts=()=>{const r=JSON.parse(localStorage.getItem(KEY)||'{}');if(!r||typeof r!=='object'||Array.isArray(r))throw Error('本機草稿格式錯誤');return r;};
const fetchAll=async()=>Object.fromEntries(await Promise.all(Object.entries(paths).map(async ([k,p])=>{const r=await fetch('./'+p,{cache:'no-store'});if(!r.ok)throw Error('無法讀取 '+p);return [k,await r.json()];})));
const style=el('style',`
#authorCatalogPanel{padding:22px;background:#f7f5ef;color:#273d32;border-bottom:1px solid #d9ddd4}#authorCatalogPanel[hidden]{display:none!important}#authorCatalogPanel .ac-inner{max-width:980px}#authorCatalogPanel label{display:grid;gap:5px;margin:10px 0}#authorCatalogPanel input:not([type=checkbox]),#authorCatalogPanel select,#authorCatalogPanel textarea{width:100%;box-sizing:border-box;font:inherit;padding:9px;border:1px solid #b9c2b7;background:white;color:inherit}#authorCatalogPanel select[multiple]{min-height:140px}#authorCatalogPanel button{font:inherit;border:1px solid #87988c;background:transparent;color:inherit;padding:8px 12px;cursor:pointer}#authorCatalogPanel button:disabled{opacity:.5;cursor:default}#authorCatalogPanel .ac-actions{display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin:12px 0}#authorCatalogPanel .ac-note{font-size:.88rem;color:#5a6c61}#authorCatalogPanel .ac-group{border-top:1px solid #b9c2b7;padding:16px 0}#authorCatalogPanel [role=status]{white-space:pre-wrap;overflow-wrap:anywhere}#authorCatalogPanel .ac-row{display:flex;gap:10px;flex-wrap:wrap}#authorCatalogPanel .ac-row>label{flex:1 1 120px}#authorCatalogPanel svg{display:block;max-width:100%;background:#fff;border:1px solid #b9c2b7;touch-action:manipulation}
`);document.head.append(style);
const inner=el('div');inner.className='ac-inner';const title=el('h2','歷史資料與整合發布');title.id='authorCatalogTitle';
const status=el('p');status.setAttribute('role','status');status.setAttribute('aria-live','polite');const say=t=>status.textContent=t;
const close=button('關閉 ×',()=>{if(!dirty||confirm('尚未儲存表單，確定關閉？')){dirty=false;root.hidden=true;}});
const type=el('select'),filter=el('input'),pick=el('select'),form=el('div');filter.placeholder='篩選現有資料';for(const [k,t] of Object.entries(types))type.append(opt(k,t));
const save=button('儲存此筆草稿',saveRecord),remove=button('刪除此筆（本機草稿）',deleteRecord),newBtn=button('新增一筆',()=>{if(canLeave()){selected='';pick.value='';render();}}),reload=button('重新載入公開資料',load);
const actions=(...children)=>{const d=el('div');d.className='ac-actions';d.append(...children);return d;};
const note=t=>{const p=el('p',t);p.className='ac-note';return p;};
const label=(t,input,parent=inner)=>{const l=el('label',t);l.append(input);parent.append(l);return input;};
inner.append(title,close,note('以現有正文與資料為依據，新增人物、直接關係、史事、君位與分期地圖。先儲存本機草稿，再匯出單一發布包；不會直接寫入 GitHub。'));
label('資料類別',type);label('搜尋現有資料',filter);label('選擇紀錄',pick);inner.append(actions(newBtn,reload),form,actions(save,remove));
const pub=el('section');pub.className='ac-group';pub.append(el('h3','整合發布包'),note('可將已另行匯出的正文、年表、白話 JSON 加入同一發布包。請先核對它們基於目前公開版本，匯入不會自動發布；有衝突會停止。'));
const importType=el('select');for(const k of ['site','timeline','translations','editorial'])importType.append(opt(k,paths[k]));const file=el('input');file.type='file';file.accept='.json,application/json';
label('選擇要加入的既有匯出檔',importType,pub);label('JSON 檔案',file,pub);pub.append(button('讀取並加入發布草稿',importFile));
const includeEditorial=el('input');includeEditorial.type='checkbox';label('匯出時納入「評論與史料對讀」已儲存的草稿',includeEditorial,pub);
const summary=el('p');pub.append(summary,actions(button('下載整合發布包',exportBundle),button('備份本機資料草稿',()=>download('nanko-catalog-drafts.json',drafts)),button('清除本機資料草稿',clearDrafts)));
pub.append(note('電腦端：node scripts/nanko-publish.mjs --bundle nanko-publish.json（預覽），確認後加 --write，接著依 GitHub 既有流程提交。也可請 AI 只處理這個發布包。'));
inner.append(pub,status);root.append(inner);
function download(name,v){const u=URL.createObjectURL(new Blob([JSON.stringify(v,null,2)+'\n'],{type:'application/json'}));const a=el('a');a.href=u;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),1500);}
function canLeave(){return !dirty||confirm('尚有未儲存表單，確定離開？');}
function setEnabled(on){for(const x of [type,filter,pick,save,remove,newBtn])x.disabled=!on;}
setEnabled(false);
function rows(){
 if(kind==='people')return data.people.map((v,i)=>({key:String(i),label:v.name+' · '+v.state,v}));
 if(kind==='relations')return data.relations.relations.map((v,i)=>({key:String(i),label:v.a+' → '+v.b+'：'+v.ab,v}));
 if(kind==='events')return data.events.events.map((v,i)=>({key:String(i),label:v.year+' · '+v.title,v}));
 if(kind==='succession')return data.succession.states.flatMap((s,i)=>s.terms.map((t,j)=>({key:i+':'+j,label:s.state+' · '+t.label+' '+t.from+'～'+t.to,v:{...t,state:s.state}})));
 return data.maps.snapshots.map((v,i)=>({key:String(i),label:v.title+' '+v.from+'～'+v.to,v}));
}
function fillPicker(){pick.replaceChildren(opt('','新增資料'));for(const r of rows().filter(r=>r.key===selected||!filter.value.trim()||r.label.includes(filter.value.trim())))pick.append(opt(r.key,r.label));if([...pick.options].some(o=>o.value===selected))pick.value=selected;else pick.value='';}
const sectionRows=()=>allEntries(data.site).flatMap(e=>e.sections.map(s=>({key:e.id+'/'+s.id,label:e.title+' / '+s.title,title:s.title})));
const peopleOpts=()=>data.people.map(p=>[p.name,p.name+' · '+p.state]);
function field(k,t,v='',options=null,multi=false,parent=form){
 let n;if(options){n=el('select');n.multiple=multi;if(!multi)n.append(opt('','請選擇'));for(const [a,b] of options)n.append(opt(a,b));if(multi){for(const o of n.options)o.selected=(v||[]).includes(o.value);}else n.value=v??'';}
 else{n=el(k==='bio'||k==='summary'||k==='notes'||k==='aliases'||k==='overrides'||k==='description'||k==='states'?'textarea':'input');if(n.tagName==='TEXTAREA')n.rows=3;n.value=v??'';}
 n.addEventListener('input',()=>{dirty=true;});fields[k]=n;label(t,n,parent);return n;
}
const val=k=>fields[k]?.value.trim()??'',vals=k=>Array.from(fields[k]?.selectedOptions??[],o=>o.value);
function year(k){const s=val(k);if(!/^-?\d+$/.test(s)||!Number.isSafeInteger(Number(s))||Number(s)===0)throw Error('年份必須為非零整數：'+k);return Number(s);}
function refs(){return vals('refs').map(x=>{const [entryId,sectionId]=x.split('/');return {entryId,sectionId};});}
function render(){
 form.replaceChildren();fields={};dirty=false;const record=rows().find(r=>r.key===selected),v=record?.v??{};remove.disabled=kind==='people'||!record;const ss=sectionRows(),titles=ss.map(s=>[s.title,s.label]),ids=ss.map(s=>[s.key,s.label]);
 if(kind==='people'){
  const n=field('name','人物名稱（既有名稱不直接改名）',v.name);n.readOnly=!!record;
  for(const [k,t] of [['state','國別／所屬'],['era','時期分類'],['role','身分'],['active','活躍時期'],['bio','人物簡介']])field(k,t,v[k]);
  field('aliases','別名（每行一項）',(v.aliases??[]).join('\n'));field('sections','人物頁相關小節（可多選）',v.sections??[],titles,true);
  field('featured','小節重要人物索引（與人物頁索引分開）',Object.entries(data.story).filter(([,a])=>a.includes(v.name)).map(([s])=>s),titles,true);form.append(note('人物名稱是現有關係與專題家譜的索引鍵。人物改名及刪除須另外核對全部引用，本面板先不提供。'));
 }else if(kind==='relations'){
  field('a','人物甲',v.a,peopleOpts());field('b','人物乙',v.b,peopleOpts());field('ab','從甲看乙的關係（例如：子）',v.ab);field('ba','從乙看甲的關係（例如：父）',v.ba);field('refs','相關紀事依據（可多選）',(v.refs??[]).map(r=>r.entryId+'/'+r.sectionId),ids,true);form.append(note('同篇登場不代表直接關係。新增關係須明確選取至少一項依據。'));
 }else if(kind==='events'){
  field('year','西元年份（前722填 -722）',v.year);field('title','史事標題',v.title);field('states','涉及國家（每行一項）',(v.states??[]).join('\n'));field('summary','摘要',v.summary);field('section','相關小紀事（可留空，連至本年記事）',v.entryId?v.entryId+'/'+v.sectionId:'',ids);
  const featured=el('input');featured.type='checkbox';featured.checked=v.featured===true;
  featured.addEventListener('change',()=>{dirty=true;});fields.eventFeatured=label('列入地圖的關鍵時刻',featured,form);
 }else if(kind==='succession'){
  field('state','國別／支系',v.state);field('label','君位顯示名稱',v.label);field('person','對應人物',v.person,peopleOpts());field('from','試錄起年',v.from);field('to','試錄末年',v.to);field('eraStart','正式元年（未知留空）',v.eraStart);field('overrides','特殊紀年（每行 年份=顯示文字）',Object.entries(v.overrides??{}).map(([k,x])=>k+'='+x).join('\n'));form.append(note('同年換君可並列；試錄區段不是完整在位年。復位與元年需核實，不由程式推斷。'));
 }else{
  field('title','年代地圖名稱',v.title);field('from','起年',v.from);field('to','末年',v.to);field('notes','地望說明及依據',v.notes);
  const pointRows=el('div'),points=clone(v.points??[]);fields.points=points;
  const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');svg.setAttribute('viewBox','0 0 760 500');svg.setAttribute('role','img');svg.setAttribute('aria-label','地圖位置預覽（示意座標）');
  function draw(){svg.replaceChildren();for(const p of points){const c=document.createElementNS(ns,'circle'),t=document.createElementNS(ns,'text');c.setAttribute('cx',p.x);c.setAttribute('cy',p.y);c.setAttribute('r',16);c.setAttribute('fill','#526957');t.setAttribute('x',p.x);t.setAttribute('y',p.y+5);t.setAttribute('text-anchor','middle');t.setAttribute('fill','#fff');t.setAttribute('font-size','12');t.textContent=p.state;svg.append(c,t);}}
  function renderPoints(){pointRows.replaceChildren();points.forEach((p,i)=>{const wrap=el('div');wrap.className='ac-group';wrap.append(el('h4','地望 '+(i+1)));for(const [k,t] of [['state','地望／國名'],['x','示意 X（22–738）'],['y','示意 Y（22–478）'],['description','地望說明']]){const n=el('input');n.value=p[k]??'';if(k==='x'||k==='y')n.type='number';n.oninput=()=>{p[k]=k==='x'||k==='y'?Number(n.value):n.value;dirty=true;draw();};label(t,n,wrap);}const check=el('input');check.type='checkbox';check.checked=p.uncertain;check.onchange=()=>{p.uncertain=check.checked;dirty=true;};label('地望存疑',check,wrap);wrap.append(button('移除地望',()=>{points.splice(i,1);dirty=true;renderPoints();draw();}));pointRows.append(wrap);});}
  form.append(note('採 760×500 示意圖座標，不是經緯度或實際國界。各期不得重疊，未收錄年代保持空白。'),svg,button('新增地望',()=>{points.push({state:'',x:380,y:250,description:'',uncertain:false});dirty=true;renderPoints();draw();}),pointRows);renderPoints();draw();
 }
}
function makeNext(del=false){
 const next=clone(data),r=rows().find(x=>x.key===selected),i=Number(selected);
 if(kind==='people'){
  if(del){if(!r)throw Error('未選紀錄');next.people.splice(i,1);for(const a of Object.values(next.story)){const j=a.indexOf(r.v.name);if(j>=0)a.splice(j,1);}}
  else{const p={...r?.v,name:val('name'),state:val('state'),era:val('era'),role:val('role'),active:val('active'),bio:val('bio'),aliases:unique(lines(val('aliases'))),sections:unique(vals('sections'))};if(r)p.name=r.v.name;if(r)next.people[i]=p;else next.people.push(p);const wanted=new Set(vals('featured'));for(const [s,a] of Object.entries(next.story)){const has=a.includes(p.name);if(has&&!wanted.has(s))next.story[s]=a.filter(n=>n!==p.name);if(has)wanted.delete(s);}for(const s of wanted){(next.story[s]??=[]).push(p.name);}}
 }else if(kind==='relations'){
  if(del)next.relations.relations.splice(i,1);else{const v={a:val('a'),b:val('b'),ab:val('ab'),ba:val('ba'),views:unique([...(r?.v.views??[]),'editorial']),refs:refs()};if(!r&&!v.refs.length)throw Error('新增直接關係須選擇相關紀事');if(v.a>v.b)[v.a,v.b,v.ab,v.ba]=[v.b,v.a,v.ba,v.ab];if(r)next.relations.relations[i]=v;else next.relations.relations.push(v);}
 }else if(kind==='events'){
  if(del)next.events.events.splice(i,1);else{const [entryId,sectionId]=val('section').split('/');const v={id:r?.v.id??'event-'+crypto.randomUUID(),year:year('year'),title:val('title'),...(fields.eventFeatured.checked?{featured:true}:{}),states:unique(lines(val('states'))),summary:val('summary'),...(entryId?{entryId,sectionId}:{})};if(r)next.events.events[i]=v;else next.events.events.push(v);}
 }else if(kind==='succession'){
  if(r){const [a,b]=selected.split(':').map(Number);next.succession.states[a].terms.splice(b,1);}
  if(!del){const overrides={};for(const line of lines(val('overrides'))){const m=line.match(/^(-?\d+)=(.+)$/);if(!m)throw Error('特殊紀年格式：年份=顯示文字');overrides[m[1]]=m[2];}let s=next.succession.states.find(x=>x.state===val('state'));if(!s){s={state:val('state'),terms:[]};next.succession.states.push(s);}s.terms.push({label:val('label'),person:val('person'),from:year('from'),to:year('to'),eraStart:val('eraStart')?year('eraStart'):null,overrides});}
  next.succession.states=next.succession.states.filter(s=>s.terms.length);for(const s of next.succession.states)s.terms.sort((a,b)=>a.from-b.from||a.to-b.to);
 }else if(kind==='maps'){
  if(del)next.maps.snapshots.splice(i,1);else{const v={id:r?.v.id??'map-'+crypto.randomUUID(),title:val('title'),from:year('from'),to:year('to'),notes:val('notes'),points:clone(fields.points)};if(r)next.maps.snapshots[i]=v;else next.maps.snapshots.push(v);}next.maps.snapshots.sort((a,b)=>a.from-b.from);
 }
 return next;
}
function persist(next){validateCatalog(next);const current=readDrafts();if(!equal(current,drafts))throw Error('其他分頁已修改本機草稿，請重新載入');const changed=clone(drafts);for(const k of Object.keys(paths))if(!equal(next[k],data[k])){const b=changed[k]?.base??base[k];if(equal(next[k],b))delete changed[k];else changed[k]={base:clone(b),value:clone(next[k])};}localStorage.setItem(KEY,JSON.stringify(changed));drafts=changed;data=next;dirty=false;showSummary();}
function saveRecord(){try{persist(makeNext());selected='';filter.value='';fillPicker();render();say('已儲存本機草稿，尚未公開。');}catch(e){say('未儲存：'+e.message);}}
function deleteRecord(){if(kind==='people')return say('人物刪除需另行核對全部引用。');if(!selected&&selected!=='0')return;if(!confirm('確定刪除此筆？已引用的資料會阻止刪除。'))return;try{persist(makeNext(true));selected='';fillPicker();render();say('已儲存刪除草稿，尚未公開。');}catch(e){say('未刪除：'+e.message);}}
function showSummary(){summary.textContent='本機已修改：'+(Object.keys(drafts).map(k=>paths[k]).join('、')||'無');}
async function importFile(){if(!base||!file.files[0])return say('請先選擇 JSON 檔案。');if(dirty)return say('請先儲存或放棄目前表單。');try{const k=importType.value;if(!confirm('確認將 '+paths[k]+' 的匯出檔納入本機草稿？請確定已核對公開版本。'))return;const next=clone(data);next[k]=JSON.parse(await file.files[0].text());persist(next);selected='';fillPicker();render();say('已納入發布草稿。');}catch(e){say('匯入停止：'+e.message);}}
async function exportBundle(){if(dirty)return say('請先儲存目前表單再匯出。');try{const fresh=await fetchAll(),latest=readDrafts();if(!equal(latest,drafts))throw Error('其他分頁已修改草稿');const changes=clone(drafts);if(includeEditorial.checked){const ed=JSON.parse(localStorage.getItem('nanko-editorial-drafts-v1')||'{}');if(Object.keys(ed).length){if(changes.editorial)throw Error('已匯入評論 JSON，不可同時納入另一份評論草稿');changes.editorial={base:fresh.editorial,value:editorialChange(fresh.editorial,ed)};}}
 const bundle={version:1,changes};applyBundle(fresh,bundle);download('nanko-publish.json',bundle);say('已匯出發布包：'+Object.keys(changes).map(k=>paths[k]).join('、')+'。尚未公開。');
 }catch(e){say('匯出停止：'+e.message);}}
function clearDrafts(){if(!confirm('確定清除所有已儲存的資料草稿？不影響原作者工作台的正文、年表及評論草稿。'))return;try{localStorage.removeItem(KEY);dirty=false;load();}catch(e){say(e.message);}}
async function load(){if(loading||!canLeave())return;loading=true;setEnabled(false);say('載入公開資料…');try{base=await fetchAll();drafts=readDrafts();data=Object.keys(drafts).length?applyBundle(base,{version:1,changes:drafts}):validateCatalog(clone(base));selected='';fillPicker();render();showSummary();setEnabled(true);remove.disabled=true;say('已載入公開資料及本機草稿。');}catch(e){say('無法載入：'+e.message+'。可先備份本機草稿。');}finally{loading=false;}}
type.onchange=()=>{if(!canLeave()){type.value=kind;return;}kind=type.value;selected='';filter.value='';fillPicker();render();};
pick.onchange=()=>{if(!canLeave()){pick.value=selected;return;}selected=pick.value;render();};
filter.oninput=fillPicker;
open.onclick=()=>{root.hidden=false;root.scrollIntoView({block:'start'});if(!data||!dirty)load();};
addEventListener('beforeunload',e=>{if(dirty){e.preventDefault();e.returnValue='';}});
