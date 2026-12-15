(()=>{'use strict';
const key='nanko-reading-v1',base=document.body.dataset.base||'./';
const validId=s=>typeof s==='string'&&/^[a-zA-Z0-9_-]+$/.test(s);
const el=(tag,text,cls)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e;};
const empty=()=>({version:1,entries:{}});
let available=true;
function load(){
 try{const raw=localStorage.getItem(key);if(!raw)return empty();const p=JSON.parse(raw);if(p?.version!==1||!p.entries||typeof p.entries!=='object'||Array.isArray(p.entries))return empty();
 const data=empty();for(const [id,r] of Object.entries(p.entries)){if(!validId(id)||!r||typeof r!=='object')continue;data.entries[id]={read:Array.isArray(r.read)?[...new Set(r.read.filter(validId))]:[],bookmarks:Array.isArray(r.bookmarks)?[...new Set(r.bookmarks.filter(validId))]:[],last:validId(r.last)?r.last:null,updated:Number.isFinite(r.updated)?r.updated:0};}return data;
 }catch{available=false;return empty();}
}
function save(data){try{localStorage.setItem(key,JSON.stringify(data));return true;}catch{available=false;return false;}}
const initial=load();
const style=document.createElement('style');style.textContent=`
.reading-tools,.reading-shelf{border-block:1px solid #8c8b8055;padding:14px 0;margin:20px 0}.reading-tools p,.reading-shelf p{margin:6px 0}.reading-tools progress{width:100%;height:8px;accent-color:#526957}.reading-section-tools{display:flex;flex-wrap:wrap;gap:10px;margin:12px 0 20px}.reading-section-tools button,.reading-shelf button,.reading-tools button{font:inherit;background:transparent;color:inherit;border:1px solid #8c8b80;padding:6px 10px;cursor:pointer}.reading-section-tools button[aria-pressed=true]{color:inherit;border-color:#526957;background:#52695716;font-weight:600}.reading-section-tools button:focus-visible,.reading-shelf button:focus-visible,.reading-tools button:focus-visible{outline:2px solid currentColor;outline-offset:3px}.reading-shelf{margin:30px auto}.reading-shelf h2{margin:4px 0 12px}.reading-shelf-list{list-style:none;padding:0;margin:0}.reading-shelf-list li{display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;gap:10px;padding:12px 0;border-top:1px solid #8c8b8040}.reading-shelf-list a{color:inherit;text-decoration:underline;text-underline-offset:3px}.reading-shelf-list small{display:block;opacity:.78}.reading-shelf .reading-empty{font-size:.9rem;opacity:.78}.reading-local-note{font-size:.83rem;opacity:.78}.reading-shelf-actions{display:flex;flex-wrap:wrap;align-items:center;gap:12px;margin:8px 0}
`;document.head.append(style);
const match=location.pathname.match(/\/articles\/([^/]+)(?:\/|$)/);
if(match&&validId(match[1])){
 const id=match[1],article=document.querySelector('.reader-layout article'),header=article?.querySelector('.article-header');
 const sections=Array.from(article?.querySelectorAll('.reading-section[id^="sec-"]')||[]).map(node=>({node,id:node.id.slice(4)})).filter(s=>validId(s.id));
 if(!header||!sections.length)return;
 const ids=new Set(sections.map(s=>s.id));
 const record=()=>({read:[],bookmarks:[],last:null,updated:0});
 let data=initial,r=data.entries[id]||record();
 const panel=el('div',undefined,'reading-tools'),summary=el('p'),bar=el('progress'),note=el('p','進度只保存在這個瀏覽器；以手動標記為準，不會因捲動自動算作讀完。','reading-local-note');
 summary.setAttribute('aria-live','polite');bar.max=sections.length;bar.setAttribute('aria-label','本篇已讀小節');panel.append(summary,bar,note);
 const resume=el('a','繼續上次閱讀 →');panel.append(resume);header.append(panel);
 const controls=[];
 function render(){const count=r.read.filter(x=>ids.has(x)).length;summary.textContent='本篇已讀 '+count+'／'+sections.length+' 節';bar.value=count;
  resume.hidden=!ids.has(r.last);if(!resume.hidden)resume.href='#sec-'+r.last;
  for(const {id,read,bookmark} of controls){const a=r.read.includes(id),b=r.bookmarks.includes(id);read.textContent=a?'已讀 ✓（取消）':'標記已讀';bookmark.textContent=b?'已收藏 ✓（取消）':'收藏本節';read.setAttribute('aria-pressed',String(a));bookmark.setAttribute('aria-pressed',String(b));read.disabled=bookmark.disabled=!available;}
  if(!available)note.textContent='瀏覽器儲存空間無法使用；本次無法儲存進度。';
 }
 function mutate(fn){data=load();r=data.entries[id]||record();fn(r);r.updated=Date.now();data.entries[id]=r;save(data);render();}
 for(const {node,id:sid} of sections){
  const wrapper=el('div',undefined,'reading-section-tools'),read=el('button'),bookmark=el('button');read.type=bookmark.type='button';
  read.addEventListener('click',()=>mutate(x=>{x.read=x.read.includes(sid)?x.read.filter(v=>v!==sid):[...x.read,sid];x.last=sid;}));
  bookmark.addEventListener('click',()=>mutate(x=>{x.bookmarks=x.bookmarks.includes(sid)?x.bookmarks.filter(v=>v!==sid):[...x.bookmarks,sid];}));
  wrapper.append(read,bookmark);node.append(wrapper);controls.push({id:sid,read,bookmark});
 }
 // Save a position only when the reader actually moves to a visible section.
 let lastSaved=r.last,scheduled=false;
 function position(){scheduled=false;if(!available||document.visibilityState==='hidden')return;
  const line=Math.min(innerHeight*.34,240);let current=null;
  for(const s of sections){const b=s.node.getBoundingClientRect();if(b.top<=line&&b.bottom>line){current=s.id;break;}}
  if(!current||current===lastSaved)return;lastSaved=current;mutate(x=>{x.last=current;});
 }
 addEventListener('scroll',()=>{if(!scheduled){scheduled=true;setTimeout(position,250);}},{passive:true});
 addEventListener('hashchange',()=>setTimeout(position,100));
 addEventListener('storage',e=>{if(e.key===key){data=load();r=data.entries[id]||record();render();}});
 render();return;
}
const page=location.pathname.split('/').filter(Boolean).at(-1)||'';
const isContents=page==='contents.html',isHome=!!document.querySelector('.hero.wrap');
if(!isContents&&!isHome)return;
const main=document.getElementById('main');if(!main)return;
const shelf=el('section',undefined,'wrap reading-shelf');shelf.id='reading-shelf';shelf.setAttribute('aria-labelledby','reading-shelf-title');
const title=el('h2','我的讀史書架');title.id='reading-shelf-title';
const note=el('p','書籤與已讀進度僅保存在目前瀏覽器，不需帳號，不會傳送至本站。','reading-local-note'),content=el('div');
shelf.append(el('p','MY READING','eyebrow'),title,note,content);
if(isHome){const hero=main.querySelector('.hero');hero.after(shelf);}else{main.prepend(shelf);}
let site=null,loading=false;
async function draw(){
 const data=load();content.replaceChildren();if(!available){content.append(el('p','此瀏覽器無法使用本機書架。','reading-empty'));return;}
 const records=Object.entries(data.entries).filter(([,r])=>r.last||r.read.length||r.bookmarks.length);
 if(!records.length){content.append(el('p','尚無閱讀紀錄。閱讀紀事後，可標記已讀、收藏小節或接續上次位置。','reading-empty'));return;}
 if(!site){if(loading)return;loading=true;content.append(el('p','正在整理書架…','reading-empty'));
 try{const res=await fetch(base+'site-data.json',{cache:'no-cache'});if(!res.ok)throw Error();site=await res.json();}catch{content.replaceChildren(el('p','暫時無法載入篇目，請稍後重新整理。'));return;}finally{loading=false;}return draw();}
 const entries=new Map(site.dynasties.flatMap(d=>d.chronicles.flatMap(c=>c.entries)).map(e=>[e.id,e]));
 const sorted=records.sort((a,b)=>b[1].updated-a[1].updated),list=el('ul',undefined,'reading-shelf-list'),bookmarks=el('ul',undefined,'reading-shelf-list');
 let found=0;
 const link=(id,s)=>base+'articles/'+id+'/'+(s?'#sec-'+s:'');
 for(const [id,r] of sorted){const e=entries.get(id);if(!e)continue;const sections=new Map(e.sections.map(s=>[s.id,s]));const count=r.read.filter(x=>sections.has(x)).length;
  const li=el('li'),group=el('div'),a=el('a',e.title);a.href=link(id,sections.has(r.last)?r.last:null);group.append(a,el('small','已讀 '+count+'／'+sections.size+' 節'+(sections.has(r.last)?' · 上次：'+sections.get(r.last).title:'')));li.append(group);list.append(li);found++;
  for(const sid of r.bookmarks){if(!sections.has(sid))continue;const row=el('li'),b=el('a',sections.get(sid).title+' · '+e.title),remove=el('button','移除收藏');b.href=link(id,sid);remove.type='button';remove.addEventListener('click',()=>{const fresh=load(),x=fresh.entries[id];if(x){x.bookmarks=x.bookmarks.filter(v=>v!==sid);save(fresh);draw();}});row.append(b,remove);bookmarks.append(row);}
 }
 content.append(el('h3','接續閱讀'),found?list:el('p','原篇目已不存在。','reading-empty'),el('h3','收藏小節'),bookmarks.children.length?bookmarks:el('p','尚無收藏。','reading-empty'));
 const actions=el('div',undefined,'reading-shelf-actions'),clear=el('button','清除本機閱讀紀錄');clear.type='button';clear.addEventListener('click',()=>{if(confirm('確定清除這個瀏覽器中的所有已讀進度、收藏及閱讀位置？')){save(empty());draw();}});actions.append(clear);content.append(actions);
}
draw();addEventListener('storage',e=>{if(e.key===key)draw();});
})();
