import {validateEditorial} from './editorial-rules.mjs';
const KEY='nanko-editorial-drafts-v1';
const $=id=>document.getElementById(id),panel=$('authorEditorialPanel'),open=$('openEditorialEditor');
const el=(tag,text,cls)=>{const x=document.createElement(tag);if(text!==undefined)x.textContent=text;if(cls)x.className=cls;return x;};
const clone=x=>structuredClone(x);
const empty=()=>({version:1,entries:{}});
const canonical=x=>JSON.stringify(x,(_k,v)=>v&&typeof v==='object'&&!Array.isArray(v)?Object.fromEntries(Object.keys(v).sort().map(k=>[k,v[k]])):v);
const equal=(a,b)=>canonical(a??null)===canonical(b??null);
const entriesFrom=site=>site.dynasties.flatMap(d=>d.chronicles.flatMap(c=>c.entries.map(e=>({e,label:d.name+' · '+c.name+' · '+e.name+' '+e.title}))));
const read=async p=>{const r=await fetch(p,{cache:'no-cache'});if(!r.ok)throw Error('無法載入 '+p);return r.json();};
let published=null,entries=[],drafts=empty(),current=null,model=null,base=null,dirty=false,loading=false;
const selector=$('editorialEntry'),body=$('editorialForm'),status=$('editorialStatus'),save=$('saveEditorial'),download=$('downloadEditorial'),discard=$('discardEditorial'),refresh=$('refreshEditorial');
function say(message){status.textContent=message;}
function loadDrafts(){const raw=localStorage.getItem(KEY);if(!raw)return empty();const value=JSON.parse(raw);if(value?.version!==1||!value.entries||typeof value.entries!=='object'||Array.isArray(value.entries))throw Error('本機評論草稿格式不符，未覆寫。');return value;}
function persist(value){localStorage.setItem(KEY,JSON.stringify(value));drafts=value;}
function setDirty(){dirty=true;say('有未儲存的修改。');}
function setControls(enabled){for(const x of [selector,save,download,discard])x.disabled=!enabled;}
function clean(x){
 const result={};
 const commentary=Object.fromEntries(['overview','selection','reflection'].map(k=>[k,String(x.commentary?.[k]??'').trim()]).filter(([,v])=>v));
 if(Object.keys(commentary).length)result.commentary=commentary;
 const sections={};
 for(const [sid,s] of Object.entries(x.sections??{})){
  if(!s.comparisons.length)continue;
  sections[sid]={comparisons:s.comparisons.map(c=>({question:c.question.trim(),accounts:c.accounts.map(a=>({sourceId:a.sourceId,quote:a.quote.trim(),...(a.reading?.trim()?{reading:a.reading.trim()}: {})})),...(c.note?.trim()?{note:c.note.trim()}: {})}))};
 }
 if(Object.keys(sections).length)result.sections=sections;
 return Object.keys(result).length?result:null;
}
function combined(latest,records){
 const next=clone(latest);
 for(const [id,d] of Object.entries(records.entries)){
  const old=latest.entries[id]??null;
  if(!d||!Object.hasOwn(d,'base')||!Object.hasOwn(d,'value'))throw Error('本機草稿格式不符：'+id);
  if(!equal(old,d.base)&&!equal(old,d.value))throw Error('公開資料已變更，請先人工合併此篇草稿：'+(entries.find(x=>x.e.id===id)?.label??id));
  if(d.value===null)delete next.entries[id];else next.entries[id]=clone(d.value);
 }
 return next;
}
function button(label,fn){const b=el('button',label,'small-button');b.type='button';b.addEventListener('click',fn);return b;}
function field(label,value,change,rows=3){
 const l=el('label',label,'editorial-field'),input=el('textarea');input.rows=rows;input.value=value??'';input.addEventListener('input',()=>{change(input.value);setDirty();});l.append(input);return l;
}
function render(){
 body.replaceChildren();if(!current||!model)return;
 const selected=entries.find(x=>x.e.id===current);if(!selected)return;
 const section=el('section',undefined,'editorial-block');section.append(el('h3','主編評論'),el('p','只填寫你自己的評論；空白欄位不顯示於公開網站。','editorial-note'));
 model.commentary??={};for(const [k,title] of [['overview','時代概述'],['selection','選材理由'],['reflection','個人看法']])section.append(field(title,model.commentary[k],v=>model.commentary[k]=v,4));
 body.append(section);
 model.sections??={};
 const comparison=el('section',undefined,'editorial-block');comparison.append(el('h3','分節史料對讀'),el('p','每組需引用本節至少兩種不同史料，原文必須是實際收錄的連續文字（忽略空白）。','editorial-note'));
 for(const s of selected.e.sections){
  const wrap=el('details',undefined,'editorial-section');const list=model.sections[s.id]?.comparisons??[];wrap.append(el('summary',s.title+'（'+list.length+' 組）'));
  if((s.sources??[]).length<2){wrap.append(el('p','本節未滿兩則史料。','editorial-note'));comparison.append(wrap);continue;}
  for(const [i,c] of list.entries()){
   const group=el('div',undefined,'editorial-group');group.append(el('h4','對讀 '+(i+1)),field('比較問題',c.question,v=>c.question=v,2));
   for(const [j,a] of c.accounts.entries()){
    const row=el('div',undefined,'editorial-account'),label=el('label','史料 '+(j+1),'editorial-field'),select=el('select');
    const placeholder=el('option','請選擇史料');placeholder.value='';select.append(placeholder);
    for(const src of s.sources){const option=el('option',src.number+'、'+src.title);option.value=src.id;select.append(option);}select.value=a.sourceId??'';
    const preview=el('details',undefined,'editorial-preview');const original=el('pre');preview.append(el('summary','查看所選史料全文'),original);
    const show=()=>{original.textContent=s.sources.find(src=>src.id===select.value)?.body??'尚未選擇史料。';};show();
    select.addEventListener('change',()=>{a.sourceId=select.value;show();setDirty();});label.append(select);
    row.append(label,preview,field('史料原文節錄',a.quote,v=>a.quote=v,3),field('解讀（選填）',a.reading,v=>a.reading=v,2));
    if(c.accounts.length>2)row.append(button('移除此史料',()=>{if(confirm('移除此筆對讀史料？')){c.accounts.splice(j,1);setDirty();renderKeep(s.id);}}));
    group.append(row);
   }
   group.append(button('＋ 加入史料',()=>{c.accounts.push({sourceId:'',quote:''});setDirty();renderKeep(s.id);}),field('附註（選填）',c.note,v=>c.note=v,2),button('刪除此對讀組',()=>{if(confirm('確定刪除此對讀組？')){list.splice(i,1);setDirty();renderKeep(s.id);}}));
   wrap.append(group);
  }
  wrap.append(button('＋ 新增史料對讀',()=>{const item=model.sections[s.id]??={comparisons:[]};item.comparisons.push({question:'',accounts:[{sourceId:'',quote:''},{sourceId:'',quote:''}]});setDirty();renderKeep(s.id);}));
  wrap.dataset.sectionId=s.id;comparison.append(wrap);
 }
 body.append(comparison);
}
function renderKeep(id){const opened=[...body.querySelectorAll('details.editorial-section[open]')].map(x=>x.dataset.sectionId);render();for(const x of body.querySelectorAll('details.editorial-section'))if(x.dataset.sectionId===id||opened.includes(x.dataset.sectionId))x.open=true;}
function select(id){current=id;const old=published.entries[id]??null,record=drafts.entries[id];base=clone(record?record.base:old);model=clone(record?record.value??{}:old??{});dirty=false;selector.value=id;render();say(record?'已載入本機評論草稿（尚未發布）。':'已載入目前公開資料。');}
async function initialize(){
 if(loading)return;loading=true;setControls(false);refresh.disabled=true;say('正在讀取公開篇目與評論資料…');
 try{const [site,latest]=await Promise.all([read('./site-data.json'),read('./editorial-data.json')]);const es=entriesFrom(site);validateEditorial(latest,es.map(x=>x.e));const saved=loadDrafts();published=latest;entries=es;drafts=saved;selector.replaceChildren();
 for(const x of entries){const option=el('option',x.label+(drafts.entries[x.e.id]?'（本機草稿）':''));option.value=x.e.id;selector.append(option);}
 if(!entries.length)throw Error('目前沒有已發布紀事。');
 select(entries.some(x=>x.e.id===current)?current:entries[0].e.id);setControls(true);
 }catch(e){say(e.message);body.replaceChildren();}finally{loading=false;refresh.disabled=false;}
}
function saveCurrent(){
 if(!current||!model||!published)return false;
 try{const value=clean(model);const candidate=loadDrafts();if(!equal(candidate.entries[current],drafts.entries[current]))throw Error('另一個分頁已修改此篇本機草稿，請先重新載入篇目。');candidate.entries[current]={base:clone(base),value};if(equal(value,base))delete candidate.entries[current];
 const one=clone(published);if(value===null)delete one.entries[current];else one.entries[current]=value;
 validateEditorial(one,entries.map(x=>x.e));persist(candidate);selector.selectedOptions[0].textContent=entries.find(x=>x.e.id===current).label+(drafts.entries[current]?'（本機草稿）':'');dirty=false;say('已儲存本機評論／對讀草稿，尚未發布。');return true;
 }catch(e){say('未儲存：'+e.message);return false;}
}
open.addEventListener('click',()=>{panel.hidden=false;panel.scrollIntoView({block:'start'});if(!published)initialize();});
$('closeEditorialEditor').addEventListener('click',()=>{if(dirty&&!confirm('有未儲存的修改，確定關閉？'))return;if(dirty)select(current);panel.hidden=true;});
selector.addEventListener('change',()=>{const next=selector.value;if(dirty&&!saveCurrent()){selector.value=current;return;}select(next);});
save.addEventListener('click',saveCurrent);
discard.addEventListener('click',()=>{if(!current||!confirm('確定捨棄本篇本機評論草稿？不會刪除公開資料。'))return;try{const next=loadDrafts();if(!equal(next.entries[current],drafts.entries[current]))throw Error('另一個分頁已修改此篇本機草稿，請先重新載入篇目。');delete next.entries[current];persist(next);selector.selectedOptions[0].textContent=entries.find(x=>x.e.id===current).label;select(current);}catch(e){say(e.message);}});
refresh.addEventListener('click',()=>{if(dirty&&!saveCurrent())return;initialize();});
download.addEventListener('click',async()=>{
 if(dirty&&!saveCurrent())return;
 if(!confirm('匯出所有已儲存的本機評論與對讀草稿，並合併最新公開資料。仍需由你上傳 GitHub 才會發布。'))return;
 download.disabled=true;
 try{const [latest,site]=await Promise.all([read('./editorial-data.json'),read('./site-data.json')]);const next=combined(latest,loadDrafts());validateEditorial(next,entriesFrom(site).map(x=>x.e));const url=URL.createObjectURL(new Blob([JSON.stringify(next,null,2)+'\n'],{type:'application/json'}));const a=el('a');a.href=url;a.download='editorial-data.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);say('已匯出 editorial-data.json；請上傳至 GitHub 根目錄。草稿仍保留。');}
 catch(e){say('未匯出：'+e.message);}finally{download.disabled=false;}
});
addEventListener('beforeunload',e=>{if(dirty){e.preventDefault();e.returnValue='';}});
