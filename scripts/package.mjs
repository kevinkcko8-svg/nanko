import fs from 'node:fs';
import {cleanTimelineEntries, chronologyYears, timelinePages} from '../assets/timeline-core.mjs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const out=path.join(root,'_site');
fs.rmSync(out,{recursive:true,force:true});fs.mkdirSync(out);
for(const name of ['index.html','contents.html','sources.html','community.html','about.html','sitemap.xml','timeline.html','events.html','explore.html','zhou7.html','people.html','people-data.json','story-people.json','timeline-data.json','googleee692dbd7863a3c7.html','assets','articles','sources','author-7c4f1e.html','app.js','data.js','site-data.json','editorial-data.json','dev-log.json','styles.css']){
  fs.cpSync(path.join(root,name),path.join(out,name),{recursive:true});
}
// Rebuild the no-JavaScript timeline fallback from the latest published JSON on every deployment.
const timeline=JSON.parse(fs.readFileSync(path.join(root,'timeline-data.json'),'utf8'));
const entries=cleanTimelineEntries(timeline.entries||{});
const encode=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const characters=s=>[...String(s||'').replace(/\s/g,'')].length;
const yearKeys=chronologyYears(entries);
const pages=timelinePages(yearKeys);
const firstPage=pages[0]||[];
const label=n=>n<0?'前'+(-n)+'年':n+'年';
const rows=firstPage.map(n=>{const e=entries[n]||{};return '<tr id="timeline-'+(n<0?'bce-'+(-n):'ce-'+n)+'" data-year="'+n+'"><td>'+label(n)+'</td><td>'+encode(e.era)+'</td><td>'+encode(e.event)+'</td><td>'+characters(e.event)+'</td></tr>'}).join('');
const timelineFile=path.join(out,'timeline.html');
let timelineHtml=fs.readFileSync(timelineFile,'utf8');
if(!/<tbody id="timelineBody">[\s\S]*?<\/tbody>/.test(timelineHtml))throw Error('Timeline fallback table not found');
timelineHtml=timelineHtml.replace(/<tbody id="timelineBody">[\s\S]*?<\/tbody>/,'<tbody id="timelineBody">'+rows+'</tbody>');
timelineHtml=timelineHtml.replace(/(<p id="timelineWordStats"[^>]*>)[\s\S]*?(<\/p>)/,'$1已收錄事件字數：'+Object.values(entries).reduce((sum,e)=>sum+characters(e?.event),0).toLocaleString('zh-TW')+' 字（不含空白及換行）$2');
const first=yearKeys[0],last=yearKeys[yearKeys.length-1];
if(yearKeys.length){
  timelineHtml=timelineHtml.replace(/(<span id="rangeText"[^>]*>)[\s\S]*?(<\/span>)/,(_m,start,end)=>start+label(first)+' — '+label(firstPage.at(-1))+'（'+firstPage.length+' 年）'+end);
  timelineHtml=timelineHtml.replace(/(<select id="pageSelect"[^>]*><option>)[\s\S]*?(<\/option><\/select>)/,(_m,start,end)=>start+label(first)+' — '+label(firstPage.at(-1))+end);
  timelineHtml=timelineHtml.replace(/(<span id="pageLabel"[^>]*>)[\s\S]*?(<\/span>)/,(_m,start,end)=>start+'第 1 / '+pages.length+' 頁'+end);
  timelineHtml=timelineHtml.replace(/(<p id="latestPublishedYear"[^>]*>)[\s\S]*?(<\/p>)/,(_m,start,end)=>start+'最新編錄年份：'+label(last)+end);
}
fs.writeFileSync(timelineFile,timelineHtml);
fs.writeFileSync(path.join(out,'.nojekyll'),'');
if(!fs.existsSync(path.join(out,'timeline.html')) || !fs.existsSync(path.join(out,'timeline-data.json'))) throw Error('Timeline publication files are missing');
console.log('Prepared public site, timeline data, and password-gated author workspace.');
