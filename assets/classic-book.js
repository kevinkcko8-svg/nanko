/* Reversible, right-to-left woodblock-style folios. The source DOM stays text-exact. */
(()=>{
'use strict';
const root=document.documentElement, article=document.querySelector('.reader-layout article');
const art=document.querySelector('.hero-art');
const active=()=>root.dataset.nankoTheme==='classic';
const prose=Array.from(article?.querySelectorAll('.prose')||[]).filter(p=>p.children.length===0);
const texts=new Map(prose.map(p=>[p,p.textContent]));
const sections=Array.from(article?.querySelectorAll('.reading-section')||[]);
const metadata=(article?.querySelector('.article-header .eyebrow')?.textContent||'').split(/\s*\/\s*/);
const chronicle=metadata[1]||'',entry=metadata[2]||'',entryTitle=article?.querySelector('.article-header h1')?.textContent.trim()||'';
function headingFor(p){
 if(p.classList.contains('source-prose'))return '';
 const section=p.closest('.reading-section'), title=section?.querySelector('h2')?.textContent.trim()||'';
 if(!title)return '';
 const opening=section===sections[0]?['南柯紀事',chronicle,entryTitle].filter(Boolean).join('　')+'\n':'';
 return opening+'　　　　'+title+'\n';
}
function formalNumber(n){
 const digits='零壹貳參肆伍陸柒捌玖', units=['','拾','佰','仟'];
 if(n>=10000)return formalNumber(Math.floor(n/10000))+'萬'+(n%10000?(n%10000<1000?'零':'')+formalNumber(n%10000):'');
 let result='',zero=false;
 for(let i=3;i>=0;i--){const d=Math.floor(n/10**i)%10;if(d){if(zero&&result)result+='零';result+=digits[d]+units[i];zero=false}else if(result)zero=true;}
 return result||digits[0];
}
function populateLeaf(leaf,text,heading=''){
 leaf.replaceChildren();
 if(heading){const h=node('span','book-opening');h.dataset.heading=heading;h.setAttribute('aria-hidden','true');leaf.append(h);}
 leaf.append(document.createTextNode(text));
}
const segmenter=typeof Intl.Segmenter==='function'?new Intl.Segmenter('zh-Hant',{granularity:'grapheme'}):null;
const split=s=>segmenter?Array.from(segmenter.segment(s),x=>x.segment):Array.from(s);
const closing=/^[，。、；：！？）」』】〕〉》”’．…—]/u;
const opening=/^[（「『【〔〈《“‘]/u;
const node=(tag,cls)=>{const n=document.createElement(tag);n.className=cls;return n};
let cover, fontLink, timer, lastWidth=0, busy=false;
function spine(title,folio){
 const s=node('div','book-spine');s.setAttribute('aria-hidden','true');
 const label=node('span','book-spine-label');label.dataset.title=title;label.dataset.folio=folio;
 s.append(label);return s;
}
function coverPage(){
 if(!art||cover)return;
 cover=node('div','classic-frontispiece');
 const right=node('div','book-cover-leaf book-cover-title');right.textContent='南柯紀事';
 const left=node('div','book-cover-leaf book-cover-inscription');left.textContent='序時記事\n逐事而書';
 cover.append(right,spine('南柯藏讀','卷首'),left);
 art.append(cover);art.classList.add('classic-cover-ready');
}
function font(){
 if(fontLink)return;
 fontLink=document.createElement('link');fontLink.rel='stylesheet';
 fontLink.href='https://fonts.googleapis.com/css2?family=LXGW+WenKai+TC&display=swap';
 fontLink.addEventListener('load',()=>{document.fonts?.ready.then(schedule);});
 document.head.append(fontLink);
}
function paginate(p,firstFolio=1){
 const raw=texts.get(p);if(!raw||p.hidden||p.clientWidth<100)return;
 const chars=split(raw);
 const label=[entry,p.closest('.reading-section')?.querySelector('h2')?.textContent.trim()].filter(Boolean).join('　')||'南柯紀事';
 const heading=headingFor(p);
 p.classList.add('bookified');
 const measure=node('div','book-leaf book-measure');measure.setAttribute('aria-hidden','true');
 p.append(measure);
 const spineWidth=parseFloat(getComputedStyle(p).getPropertyValue('--book-spine-width'))||32;
 measure.style.width=Math.floor((p.clientWidth-4-spineWidth)/2)+'px';
 const width=measure.clientWidth,height=measure.clientHeight;
 if(width<30||height<80){measure.remove();p.classList.remove('bookified');return;}
 function fits(a,b){
  populateLeaf(measure,chars.slice(a,b).join(''),a===0?heading:'');
  return measure.scrollWidth<=width+1&&measure.scrollHeight<=height+1;
 }
 const leaves=[];
 for(let a=0;a<chars.length;){
  // The browser lays out vertical punctuation and paragraph breaks; measure each page.
  let lo=a+1, hi=Math.min(chars.length,a+Math.max(40,Math.ceil(width*height/200)));
  while(hi<chars.length&&fits(a,hi))hi=Math.min(chars.length,a+2*(hi-a));
  let best=a;
  while(lo<=hi){const mid=Math.floor((lo+hi)/2);if(fits(a,mid)){best=mid;lo=mid+1}else hi=mid-1;}
  if(best<=a)best=a+1;
  // Avoid starting a leaf with closing punctuation or ending it with opening punctuation.
  let end=best;
  while(end>a+1&&end<chars.length&&(closing.test(chars[end])||opening.test(chars[end-1])))end--;
  const leaf=node('div','book-leaf');populateLeaf(leaf,chars.slice(a,end).join(''),a===0?heading:'');leaves.push(leaf);a=end;
 }
 measure.remove();
 const fragment=document.createDocumentFragment();
 for(let i=0;i<leaves.length;i+=2){
  const spread=node('div','book-spread');
  const left=leaves[i+1]||node('div','book-leaf book-blank');
  if(!leaves[i+1])left.setAttribute('aria-hidden','true');
  const folio='第'+formalNumber(firstFolio+i/2)+'頁';
  spread.append(leaves[i],spine(label,folio),left);fragment.append(spread);
 }
 p.replaceChildren(fragment);
 // A strict invariant: every original character, including paragraph whitespace, survives.
 if(p.textContent!==raw){p.textContent=raw;p.classList.remove('bookified');return 0;}
 return Math.ceil(leaves.length/2);
}
function restore(){for(const [p,raw] of texts){if(p.classList.contains('bookified')){p.textContent=raw;p.classList.remove('bookified')}}}
function update(){
 if(busy)return;busy=true;
 try{
  if(!active()){restore();return;}
  coverPage();font();
  const folios=new Map();
  for(const p of prose)if(!p.hidden){
   const section=p.closest('.reading-section'),start=folios.get(section)||1;
   const count=paginate(p,start)||0;folios.set(section,start+count);
  }
 }finally{busy=false;lastWidth=article?.clientWidth||0}
}
function schedule(){clearTimeout(timer);timer=setTimeout(update,100)}
new MutationObserver(()=>{if(active())schedule();else{clearTimeout(timer);restore()}}).observe(root,{attributes:true,attributeFilter:['data-nanko-theme']});
const visibility=new MutationObserver(()=>{if(active())schedule()});
for(const p of prose)visibility.observe(p,{attributes:true,attributeFilter:['hidden']});
if(article&&typeof ResizeObserver==='function')new ResizeObserver(()=>{if(active()&&article.clientWidth!==lastWidth)schedule()}).observe(article);
document.fonts?.addEventListener('loadingdone',()=>{if(active())schedule()});
if(active())update();
})();
