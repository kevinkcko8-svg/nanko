/* Opt-in theme; no content or navigation changes. */
(()=>{
'use strict';
const script=document.currentScript;
const header=document.querySelector('.header');
if(!script||!header||document.querySelector('.theme-switch'))return;
const key='nanko-visual-theme-v1', root=document.documentElement;
let selected='original';
try{if(localStorage.getItem(key)==='classic')selected='classic';}catch{}
const link=document.createElement('link');link.rel='stylesheet';link.href=new URL('classic-theme.css?v=3',script.src).href;
const control=document.createElement('div');control.className='theme-switch';control.setAttribute('role','group');control.setAttribute('aria-label','網站外觀');
const label=document.createElement('span');label.textContent='版式';control.append(label);
const buttons=[['original','原版'],['classic','古風']].map(([mode,label])=>{const b=document.createElement('button');b.type='button';b.textContent=label;b.addEventListener('click',()=>apply(mode,true));control.append(b);return [mode,b];});
let bookScript;
function apply(mode,save=false){
 selected=mode;
 if(mode==='classic'){
 root.setAttribute('data-nanko-theme','classic');
 if(!bookScript){bookScript=document.createElement('script');bookScript.src=new URL('classic-book.js?v=3',script.src).href;document.head.append(bookScript);}
 }else root.removeAttribute('data-nanko-theme');
 for(const [name,b] of buttons)b.setAttribute('aria-pressed',String(name===mode));
 if(save)try{localStorage.setItem(key,mode);}catch{}
}
link.addEventListener('load',()=>{header.after(control);apply(selected);},{once:true});
document.head.append(link);
window.addEventListener('storage',e=>{if(e.key===key)apply(e.newValue==='classic'?'classic':'original');});
})();
