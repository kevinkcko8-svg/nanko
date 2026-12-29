import {validateEvents} from '../assets/event-validation.mjs';
export {validateEvents};
const nonempty=v=>typeof v==='string'&&v.trim().length>0;
const yearLabel=y=>y<0?'前'+Math.abs(y)+'年':y+'年';
export function timelineRows(timeline){
 return Object.entries(timeline.entries).filter(([k,v])=>Number.isSafeInteger(Number(k))&&Number(k)!==0&&String(Number(k))===k&&nonempty(v?.event)).map(([k,v])=>({year:Number(k),era:typeof v.era==='string'?v.era:'',text:v.event})).sort((a,b)=>a.year-b.year);
}
export function renderEventLinks(events,e,s,esc){
 const list=events.filter(x=>x.entryId===e.id&&x.sectionId===s.id);
 if(!list.length)return '';
 return '<aside class="event-related"><p class="eyebrow">紀事與編年互照</p>'+list.map(x=>'<p><a href="@@BASE@@events.html#'+esc(x.id)+'">'+esc(yearLabel(x.year)+' · '+x.title)+' →</a></p>').join('')+'</aside>';
}
export function renderEventArchive(events,timeline,esc){
 const rows=timelineRows(timeline);
 const countries=[...new Set(events.flatMap(e=>e.states))].sort((a,b)=>a.localeCompare(b,'zh-Hant'));
 const card=e=>{
  const sectionLinks=e.sectionId?'<a href="@@BASE@@articles/'+esc(e.entryId)+'/#sec-'+esc(e.sectionId)+'">閱讀正文</a><a href="@@BASE@@sources/'+esc(e.entryId)+'/#sec-'+esc(e.sectionId)+'">對照史料</a>':'';
  return '<article class="event-item" id="'+esc(e.id)+'" data-event-year="'+e.year+'" data-event-states="'+esc(e.states.join('|'))+'"><p class="eyebrow">'+esc(yearLabel(e.year)+' · '+e.states.join('、'))+'</p><h3>'+esc(e.title)+'</h3><p>'+esc(e.summary)+'</p><div class="event-links">'+sectionLinks+'<a href="@@BASE@@explore.html?year='+e.year+'&amp;event='+esc(e.id)+'#atlas">在地圖查看</a><a href="#event-year-'+(e.year<0?'bce-'+Math.abs(e.year):'ce-'+e.year)+'">年表記事</a></div></article>';
 };
 const row=r=>'<article class="event-item event-year-row" id="event-year-'+(r.year<0?'bce-'+Math.abs(r.year):'ce-'+r.year)+'" data-event-year="'+r.year+'"><p class="eyebrow">'+esc(r.era)+'</p><h3>'+esc(yearLabel(r.year))+'</h3><div class="event-original">'+esc(r.text)+'</div><div class="event-links"><a href="@@BASE@@timeline.html?year='+r.year+'">完整年表 →</a><a href="@@BASE@@explore.html?year='+r.year+'#years">同年列國 →</a></div></article>';
 return '<section class="wrap section event-archive"><p class="eyebrow">EVENT INDEX · 史事索引</p><h1>循事讀史，逐年互證。</h1><p class="lead">從編年記事進入紀事，再回到相關史料。</p><p>已收錄 '+events.length+' 則選錄事件及 '+rows.length+' 年有文字的編年記事。選錄事件沿用原有地圖的人工整理；年表記事保持原文，不擅自分割為獨立事件或推定日期。</p><div id="event-filters" class="event-filters" hidden><label>搜尋人物、地名或史事<input id="event-query" type="search" placeholder="例如：祭仲、繻葛、共和"></label><label>起始年<input id="event-from" type="number" placeholder="例如 -722"></label><label>結束年<input id="event-to" type="number" placeholder="例如 -686"></label><label>選錄事件涉及國家<select id="event-state"><option value="">全部</option>'+countries.map(c=>'<option value="'+esc(c)+'">'+esc(c)+'</option>').join('')+'</select></label><button type="button" id="event-reset">清除篩選</button><p id="event-count" role="status"></p></div><p class="muted">國家篩選只適用於已標註國家的選錄事件；未標註的編年原文不會自動歸國。</p><nav class="event-links"><a href="#curated-events">選錄事件 ↓</a><a href="#chronology-events">編年原文 ↓</a><a href="@@BASE@@timeline.html">完整年表 →</a></nav><section id="curated-events"><h2>選錄事件</h2>'+events.map(card).join('')+'</section><section id="chronology-events"><h2>編年原文</h2>'+rows.map(row).join('')+'</section></section>';
}
