// Render editorial apparatus without modifying the original text.
export {validateEditorial} from '../assets/editorial-rules.mjs';
export function markedPassages(body){
 const text=String(body??'');const found=[];
 for(const m of text.matchAll(/或曰/g)){
  const start=m.index,rest=text.slice(start);
  const stop=rest.search(/[。！？\n]/);
  const end=stop<0?rest.length:stop+(rest[stop]==='\n'?0:1);
  const excerpt=rest.slice(0,Math.min(end,120));
  found.push({excerpt,truncated:end>120});
 }
 return found;
}
export function renderSectionEditorial(e,s,data,esc){
 const marks=markedPassages(s.body),comparisons=data.entries[e.id]?.sections?.[s.id]?.comparisons??[];
 if(!marks.length&&!comparisons.length)return '';
 const sourceUrl='@@BASE@@sources/'+e.id+'/#';
 const curated=comparisons.map(c=>'<div class="editorial-comparison"><h3>'+esc(c.question)+'</h3>'+c.accounts.map(a=>{
  const source=s.sources.find(x=>x.id===a.sourceId);
  return '<figure><figcaption><a href="'+sourceUrl+esc('src-'+source.id)+'">'+esc(source.title)+' ↗</a></figcaption><blockquote>'+esc(a.quote)+'</blockquote>'+(a.reading?'<p>'+esc(a.reading)+'</p>':'')+'</figure>';
 }).join('')+(c.note?'<p class="muted">'+esc(c.note)+'</p>':'')+'</div>').join('');
 const auto=marks.length?'<details class="editorial-marks"><summary>正文「或曰」索引（'+marks.length+' 處）</summary><p class="muted">依正文標記擷取短句，可能是異說、引語或其他記載，並非已判定的史料歧異。請以完整正文為準。</p><ol>'+marks.map(m=>'<li>'+esc(m.excerpt)+(m.truncated?'…':'')+'</li>').join('')+'</ol><a href="'+sourceUrl+esc('sec-'+s.id)+'">查看本節全部史料 →</a></details>':'';
 return '<aside class="editorial-apparatus" aria-label="史料異說與考辨">'+(curated?'<p class="eyebrow">史料對讀 · 編輯整理</p>'+curated:'')+auto+'</aside>';
}
export function renderCommentary(e,data,esc){
 const c=data.entries[e.id]?.commentary;if(!c)return '';
 return '<section class="editorial-commentary" id="editorial-commentary"><p class="eyebrow">EDITORIAL COMMENTARY</p><h2>主編評論</h2>'+[['overview','時代概述'],['selection','選材理由'],['reflection','個人看法']].filter(([k])=>c[k]).map(([k,label])=>'<h3>'+label+'</h3><div class="editorial-text">'+esc(c[k])+'</div>').join('')+'</section>';
}
