(()=>{'use strict';
const $=id=>document.getElementById(id),filters=$('event-filters');if(!filters)return;
const q=$('event-query'),from=$('event-from'),to=$('event-to'),state=$('event-state'),count=$('event-count');
const cards=[...document.querySelectorAll('.event-item')],fold=s=>String(s).normalize('NFKC').toLocaleLowerCase();
function render(){
 const words=fold(q.value.trim()).split(/\s+/).filter(Boolean),a=from.value===''?-Infinity:Number(from.value),b=to.value===''?Infinity:Number(to.value);
 if(a>b||a===0||b===0||(from.value!==''&&!Number.isSafeInteger(a))||(to.value!==''&&!Number.isSafeInteger(b))){count.textContent='請輸入有效的起訖年份（沒有西元 0 年）。';return;}
 let selected=0,years=0;
 for(const card of cards){const curated=card.hasAttribute('data-event-states'),year=Number(card.dataset.eventYear),hay=fold(card.textContent);
  const show=year>=a&&year<=b&&words.every(w=>hay.includes(w))&&(!state.value||(curated&&card.dataset.eventStates.split('|').includes(state.value)));
  card.hidden=!show;if(show){if(curated)selected++;else years++;}
 }
 count.textContent='符合 '+selected+' 則選錄事件、'+years+' 年編年記事'+(state.value?'（國家篩選僅顯示選錄事件）':'')+'。';
}
for(const el of [q,from,to,state])el.addEventListener('input',render);
function reset(){q.value=from.value=to.value=state.value='';render();}
$('event-reset').addEventListener('click',()=>{reset();q.focus();});
for(const a of document.querySelectorAll('.event-links a[href^="#event-year-"]'))a.addEventListener('click',()=>{const target=$(a.hash.slice(1));if(target?.hidden)reset();});
filters.hidden=false;render();
})();