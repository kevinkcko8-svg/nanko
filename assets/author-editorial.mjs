import {allEntries,mergeDraft,validateEntry,stable} from './author-editorial-core.mjs';
const $=id=>document.getElementById(id),root=$('authorEditorialPanel');
const KEY='nanko-editorial-drafts-v1',siteKey='nanke-jishi-draft-v2';
const el=(tag,t,cls)=>{const n=document.createElement(tag);if(t!==undefined)n.textContent=t;if(cls)n.className=cls;return n;};
const button=(label,fn)=>{const b=el('button',label);b.type='button';b.addEventListener('click',fn);return b;};
const field=(label,input)=>{const l=el('label',label);l.append(input);return l;};
const opt=(value,label)=>{const x=el('option',label);x.value=value;return x;};
const area=(rows=4)=>{const n=el('textarea');n.rows=rows;return n;};
const copy=x=>structuredClone(x);
const fetchJSON=async p=>{const r=await fetch(p,{cache:'no-store'});if(!r.ok)throw Error('無法讀取 '+p);return r.json();};
let published=null,drafts={},entries=[],entry=null,value=null,dirty=false,loading=false;
let storageError='';
function readDrafts(){try{const raw=localStorage.getItem(KEY);const d=raw?JSON.parse(raw):{};if(!d||typeof d!=='object'||Array.isArray(d))throw Error();return d;}catch{storageError='本機草稿讀取失敗，為防止覆蓋原資料，已停用儲存。';return {};}}
function writeDrafts(next){if(storageError)throw Error(storageError);const current=readDrafts();if(storageError)throw Error(storageError);if(stable(current)!==stable(drafts))throw Error('另一個分頁已修改草稿，請先備份並重新開啟面板');localStorage.setItem(KEY,JSON.stringify(next));drafts=next;}
function availableEntries(publicSite){let local=null;try{local=JSON.parse(localStorage.getItem(siteKey)||'null');}catch{}const merged=new Map(allEntries(publicSite).map(e=>[e.id,e]));for(const e of allEntries(local))merged.set(e.id,e);return [...merged.values()];}
const style=el('style');style.textContent=`
#authorEditorialPanel{padding:22px;background:#f7f5ef;border-bottom:1px solid #d9ddd4;color:#273d32}#authorEditorialPanel[hidden]{display:none!important}#authorEditorialPanel h2,#authorEditorialPanel h3{margin:0 0 12px}#authorEditorialPanel label{display:grid;gap:5px;margin:10px 0;font-size:.93rem}#authorEditorialPanel input,#authorEditorialPanel textarea,#authorEditorialPanel select{box-sizing:border-box;width:100%;font:inherit;padding:10px;border:1px solid #b9c2b7;background:#fff;color:#273d32}#authorEditorialPanel button{font:inherit;border:1px solid #8a9a8d;background:transparent;color:#273d32;padding:7px 12px;cursor:pointer}#authorEditorialPanel button:disabled{opacity:.5;cursor:default}#authorEditorialPanel .ae-actions{display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin:12px 0}#authorEditorialPanel .ae-inner{max-width:950px}#authorEditorialPanel .ae-group{border-top:1px solid #b9c2b7;padding:20px 0}#authorEditorialPanel .ae-account{border-left:2px solid #b9c2b7;padding-left:12px;margin:12px 0}#authorEditorialPanel pre{white-space:pre-wrap;overflow-wrap:anywhere;font:inherit;font-size:.9rem;max-height:240px;overflow:auto;background:#fff;padding:10px}#authorEditorialPanel .ae-note{font-size:.88rem;color:#5a6c61}#authorEditorialPanel [role=status]{white-space:pre-wrap;overflow-wrap:anywhere;min-height:1.3em}#authorEditorialPanel .ae-heading{display:flex;justify-content:space-between;align-items:start;gap:12px;flex-wrap:wrap}
`;document.head.append(style);
const inner=el('div',undefined,'ae-inner'),head=el('div',undefined,'ae-heading'),title=el('h2','主編評論與史料對讀');title.id='authorEditorialTitle';
const status=el('p');status.setAttribute('role','status');status.setAttribute('aria-live','polite');
const setStatus=t=>status.textContent=t;
head.append(title,button('關閉 ×',()=>{if(!dirty||confirm('尚有未儲存的編輯，確定關閉？')){dirty=false;root.hidden=true;}}));
const hint=el('p','評論由主編撰寫；史料對讀必須選取本節已收錄的史料並貼入原文。草稿僅存本機，下載後須由 GitHub 發布。此介面不會自動改動正文、白話或公開網站。','ae-note');
const picker=el('select'),body=el('div'),actions=el('div',undefined,'ae-actions');
const saveBtn=button('儲存本篇草稿',save),discardBtn=button('還原本篇公開版本',discard),exportBtn=button('下載 editorial-data.json',exportJSON),backupBtn=button('下載本機草稿備份',backup);
actions.append(saveBtn,discardBtn,exportBtn,backupBtn);
inner.append(head,hint,field('選擇紀事（包含本機正文草稿）',picker),body,actions,status);root.append(inner);
function setEnabled(on){picker.disabled=!on;saveBtn.disabled=!on;discardBtn.disabled=!on;exportBtn.disabled=!on;backupBtn.disabled=!on;}
setEnabled(false);
function mark(){dirty=true;setStatus('尚有未儲存的編輯。');}
function selectEntry(id){entry=entries.find(e=>e.id===id);value=copy(Object.hasOwn(drafts,id)?drafts[id].value??{}:published.entries[id]??{});dirty=false;render();}
function render(){
 body.replaceChildren();if(!entry){setEnabled(false);return;}
 const comment=el('div',undefined,'ae-group');comment.append(el('h3','主編評論'));
 value.commentary??={};
 for(const [k,label] of [['overview','時代概述'],['selection','選材理由'],['reflection','個人看法']]){
  const input=area();input.value=value.commentary[k]??'';input.addEventListener('input',()=>{value.commentary[k]=input.value;mark();});comment.append(field(label,input));
 }
 body.append(comment);
 const group=el('div',undefined,'ae-group');group.append(el('h3','史料對讀'));
 const sectionPicker=el('select'),sectionBody=el('div');
 for(const s of entry.sections??[])sectionPicker.append(opt(s.id,s.title));
 group.append(field('選擇小紀事',sectionPicker),sectionBody);body.append(group);
 value.sections??={};
 function showSection(){
  sectionBody.replaceChildren();const s=entry.sections?.find(x=>x.id===sectionPicker.value);if(!s){sectionBody.append(el('p','本篇尚無小節。'));return;}
  const list=value.sections[s.id]?.comparisons??[];
  const note=el('p','已收錄 '+(s.sources?.length??0)+' 筆史料。新增題組前請核實兩種記載是否值得並列。','ae-note');sectionBody.append(note);
  const add=button('新增對讀題組',()=>{(value.sections[s.id]??={comparisons:[]}).comparisons.push({question:'',accounts:[{sourceId:'',quote:''},{sourceId:'',quote:''}]});mark();showSection();});add.disabled=(s.sources?.length??0)<2;sectionBody.append(add);
  for(const [index,c] of list.entries()){
   const card=el('section',undefined,'ae-group');card.append(el('h4','題組 '+(index+1)));
   const question=el('input');question.value=c.question??'';question.addEventListener('input',()=>{c.question=question.value;mark();});card.append(field('對讀問題',question));
   for(const [i,a] of c.accounts.entries()){
    const account=el('div',undefined,'ae-account'),source=el('select'),quote=area(3),reading=area(2),preview=el('details'),pre=el('pre');
    source.append(opt('','請選擇史料'));for(const src of s.sources??[])source.append(opt(src.id,src.number+'、'+src.title));source.value=a.sourceId??'';
    if(a.sourceId&&!source.value)source.append(opt(a.sourceId,'原史料已不存在：'+a.sourceId)),source.value=a.sourceId;
    preview.append(el('summary','查看所選史料原文'),pre);const updatePreview=()=>{pre.textContent=s.sources?.find(x=>x.id===source.value)?.body??'尚未選擇有效史料';};updatePreview();
    source.addEventListener('change',()=>{a.sourceId=source.value;updatePreview();mark();});quote.value=a.quote??'';quote.addEventListener('input',()=>{a.quote=quote.value;mark();});reading.value=a.reading??'';reading.addEventListener('input',()=>{a.reading=reading.value;mark();});
    account.append(field('史料 '+(i+1),source),preview,field('逐字引文（須為原文連續片段）',quote),field('記載解讀（選填）',reading));
    if(c.accounts.length>2)account.append(button('移除這筆史料',()=>{c.accounts.splice(i,1);mark();showSection();}));card.append(account);
   }
   const addAccount=button('增加史料',()=>{c.accounts.push({sourceId:'',quote:''});mark();showSection();});addAccount.disabled=c.accounts.length>=(s.sources?.length??0);
   const noteInput=area(2);noteInput.value=c.note??'';noteInput.addEventListener('input',()=>{c.note=noteInput.value;mark();});
   card.append(addAccount,field('比較說明／保留異說（選填）',noteInput),button('移除此題組',()=>{if(confirm('確定移除此題組？')){list.splice(index,1);mark();showSection();}}));sectionBody.append(card);
  }
 }
 sectionPicker.addEventListener('change',showSection);showSection();
 setEnabled(true);setStatus(drafts[entry.id]?'已載入本機草稿。':'已載入公開版本。');
}
function cleaned(){const v=copy(value);for(const k of ['overview','selection','reflection']){if(!v.commentary[k]?.trim())delete v.commentary[k];}if(!Object.keys(v.commentary).length)delete v.commentary;
 for(const [sid,s] of Object.entries(v.sections)){for(const c of s.comparisons){if(!c.note?.trim())delete c.note;for(const a of c.accounts)if(!a.reading?.trim())delete a.reading;}if(!s.comparisons.length)delete v.sections[sid];}
 if(!Object.keys(v.sections).length)delete v.sections;return Object.keys(v).length?v:null;}
function save(){if(!entry)return false;try{const v=cleaned();validateEntry(v,entry);const next=copy(drafts);const id=entry.id;next[id]={base:next[id]?next[id].base:copy(published.entries[id]??null),value:v};writeDrafts(next);dirty=false;setStatus('已儲存本機草稿。尚未公開。');return true;}catch(e){setStatus('無法儲存：'+e.message);return false;}}
function discard(){if(!entry||!confirm('移除本篇本機草稿，回到目前載入的公開版本？'))return;try{const next=copy(drafts);delete next[entry.id];writeDrafts(next);selectEntry(entry.id);}catch(e){setStatus(e.message);}}
function download(name,data){const u=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)+'\n'],{type:'application/json'})),a=el('a');a.href=u;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),1500);}
function backup(){download('nanko-editorial-drafts.json',drafts);setStatus('已匯出本機已儲存草稿備份（不含未儲存欄位）。');}
async function exportJSON(){if(dirty&&!save())return;try{exportBtn.disabled=true;const [fresh,site]=await Promise.all([fetchJSON('./editorial-data.json'),fetchJSON('./site-data.json')]);const latest=availableEntries(site);const current=readDrafts();if(storageError||stable(current)!==stable(drafts))throw Error('本機草稿有變動，請重新開啟面板');const merged=mergeDraft(fresh,drafts);for(const [id,v] of Object.entries(merged.entries))validateEntry(v,latest.find(e=>e.id===id));download('editorial-data.json',merged);setStatus('已下載 editorial-data.json。請上傳至 GitHub 專案根目錄；如使用尚未發布的正文草稿，必須一併提交對應 site-data.json。');}catch(e){setStatus('匯出停止：'+e.message+'。已儲存草稿不會刪除，可先下載草稿備份。');}finally{exportBtn.disabled=false;}}
picker.addEventListener('change',()=>{const id=picker.value;if(dirty&&!confirm('尚有未儲存的編輯，確定切換篇目？')){picker.value=entry.id;return;}selectEntry(id);});
$('openEditorialEditor').addEventListener('click',async()=>{if(loading)return;if(!root.hidden&&dirty){root.scrollIntoView({block:'start'});return;}root.hidden=false;root.scrollIntoView({block:'start'});loading=true;setEnabled(false);setStatus('載入最新公開版本…');try{
 const [p,site]=await Promise.all([fetchJSON('./editorial-data.json'),fetchJSON('./site-data.json')]);if(p?.version!==1||!p.entries)throw Error('公開評論格式錯誤');published=p;drafts=readDrafts();entries=availableEntries(site);picker.replaceChildren();for(const e of entries)picker.append(opt(e.id,e.path+' · '+e.title));const route=location.hash.match(/#\/(?:article|reference)\/([^/?]+)/)?.[1];const id=entries.some(e=>e.id===route)?route:entries.some(e=>e.id===entry?.id)?entry.id:entries[0]?.id;if(id){picker.value=id;selectEntry(id);}if(storageError)setStatus(storageError);
 }catch(e){setStatus('無法載入：'+e.message+'。請重新開啟編輯面板。');}finally{loading=false;}});
addEventListener('beforeunload',e=>{if(dirty){e.preventDefault();e.returnValue='';}});
