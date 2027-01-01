import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
import {spawnSync} from 'node:child_process';
for(const name of ['app.js','scripts/build.mjs','assets/explore.js']){const result=spawnSync(process.execPath,['--check',path.join(root,name)],{encoding:'utf8'});assert.equal(result.status,0,name+': '+result.stderr);}
const entries=JSON.parse(read('site-data.json')).dynasties.flatMap(d=>d.chronicles.flatMap(c=>c.entries));
const dynasties=JSON.parse(read('site-data.json')).dynasties;
for(const d of dynasties)for(const c of d.chronicles){assert.ok(read('contents.html').includes(c.name),'missing chronicle group '+c.name);if(c.title)assert.ok(read('contents.html').includes(c.title),'missing chronicle theme '+c.title);}
const files=['index.html','contents.html','sources.html','community.html','about.html','events.html',...entries.flatMap(e=>[`articles/${e.id}/index.html`,`sources/${e.id}/index.html`])];
const unescape=s=>s.replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&');
for(const file of files){
 const html=read(file);
 assert.equal((html.match(/<h1[ >]/g)||[]).length,1,file+' must have one h1');
 assert.match(html,/<link rel="canonical"/);
 const ld=html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s);JSON.parse(ld[1]);
 for(const [,raw] of html.matchAll(/(?:href|src)="([^"]+)"/g)){
  const url=new URL(unescape(raw),'https://test.local/'+file);
  if(url.origin!=='https://test.local')continue;
  let target=decodeURIComponent(url.pathname).slice(1);if(target.endsWith('/'))target+='index.html';
  assert.ok(fs.existsSync(path.join(root,target)),`${file}: missing ${target}`);
  if(url.hash&&target.endsWith('.html'))assert.ok(read(target).includes(`id="${decodeURIComponent(url.hash.slice(1))}"`),`${file}: missing anchor ${url.hash}`);
 }
}
for(const e of entries){
 const body=read(`articles/${e.id}/index.html`),sources=read(`sources/${e.id}/index.html`);
 const actual=[...body.matchAll(/<div class="prose">(.*?)<\/div>/gs)].map(x=>unescape(x[1]));
 assert.deepEqual(actual,e.sections.map(s=>s.body??''),e.id+'正文完整保留');
 const originals=e.sections.flatMap(s=>(s.sources||[]).slice().sort((a,b)=>a.number-b.number).map(x=>x.body??''));
 const rendered=[...sources.matchAll(/<div class="prose source-prose">(.*?)<\/div>/gs)].map(x=>unescape(x[1]));
 assert.deepEqual(rendered,originals,e.id+'史料完整保留');
}
const index=JSON.parse(read('assets/search-index.json'));
assert.equal(index.length,entries.reduce((n,e)=>n+e.sections.reduce((m,s)=>m+1+(s.sources||[]).length,0),0));
assert.equal((read('sitemap.xml').match(/<loc>/g)||[]).length,files.length+2);
assert.ok(read('sitemap.xml').includes('https://kevinkcko8-svg.github.io/nanko/timeline.html'),'timeline missing from sitemap');
assert.ok(read('index.html').includes('href="./timeline.html"'),'timeline missing from homepage navigation');
assert.ok(fs.existsSync(path.join(root,'assets/timeline.js')),'timeline JavaScript missing');
assert.match(read('timeline.html'),/id="timelineBody"/,'timeline table missing');
const timelineData=JSON.parse(read('timeline-data.json'));
assert.ok(timelineData.entries && timelineData.entries['-841'] && timelineData.entries['-827'],'timeline entries missing');
assert.ok(Object.keys(timelineData.entries).length >= 73,'published timeline appears incomplete');
import {cleanTimelineEntries, chronologyYears, timelinePages, TIMELINE_PAGE_SIZE} from '../assets/timeline-core.mjs';
const cleanedTimeline=cleanTimelineEntries(timelineData.entries);
assert.deepEqual(cleanedTimeline,timelineData.entries,'empty saved years must be omitted');
const testTimeline={'-841':{era:'共和元年',event:''},'-790':{era:'',event:'有效記事'},'-65':{era:'  ',event:'\n'}};
assert.deepEqual(Object.keys(cleanTimelineEntries(testTimeline)),['-841','-790']);
const testTimelinePages=timelinePages(chronologyYears(testTimeline));
assert.deepEqual(testTimelinePages.map(p=>[p[0],p.at(-1),p.length]),[[-841,-792,50],[-791,-790,2]]);
assert.ok(!chronologyYears({'1':{era:'元年',event:''}}).includes(0),'year 0 must never be generated');
const publishedTimelinePages=timelinePages(chronologyYears(cleanedTimeline));
assert.ok(publishedTimelinePages.every(p=>p.length<=TIMELINE_PAGE_SIZE));
assert.equal((read('timeline.html').match(/<tr id="timeline-/g)||[]).length,TIMELINE_PAGE_SIZE,'static timeline fallback must contain 50 years');

assert.match(read('editor.html'),/noindex,nofollow/);
assert.ok(read('index.html').includes('href="./explore.html"'),'explorer missing from homepage');
assert.ok(read('sitemap.xml').includes('https://kevinkcko8-svg.github.io/nanko/explore.html'),'explorer missing from sitemap');
assert.match(read('explore.html'),/id="reignChart"/);
assert.match(read('explore.html'),/id="personPanel"/);
// Every public page must load the same site-wide visitor counter and have a footer.
for(const file of [...files,'timeline.html','explore.html','people.html','zhou7.html']){
 const html=read(file);
 assert.ok(html.includes('<footer>')||html.includes('<footer '),file+' missing visitor counter footer');
 const scriptSources=html.split('src="').slice(1).map(part=>part.split('"')[0].split('?')[0]);
 assert.equal(scriptSources.filter(src=>src.endsWith('/assets/public.js')||src.endsWith('/assets/visitor-counts.js')).length,1,file+' must load one shared counter entry point');
}
for(const name of ['people.html','people-data.json','story-people.json']){
 assert.ok(fs.existsSync(path.join(root,name)),name+' missing');
 assert.ok(read('scripts/package.mjs').includes("'"+name+"'"),name+' missing from deployment package');
}
console.log(`PASS: ${files.length} pages, all local links/anchors, exact article/source preservation, ${index.length} searchable passages.`);

const maintenance=spawnSync(process.execPath,[path.join(root,'scripts/nanko-maintain.mjs'),'audit','--root',root],{encoding:'utf8'});
assert.equal(maintenance.status,0,'maintenance audit: '+maintenance.stderr+maintenance.stdout);
const audit=JSON.parse(maintenance.stdout);
assert.equal(audit.stats.sections,entries.reduce((n,e)=>n+e.sections.length,0),'maintenance section count');
assert.ok(read('explore.html').includes('id="history-game"'),'history debate missing');
for(const name of ['assets/history-game.js','assets/public.js','scripts/nanko-maintain.mjs']){
 const p=spawnSync(process.execPath,['--check',path.join(root,name)],{encoding:'utf8'});
 assert.equal(p.status,0,name+': '+p.stderr);
}
// Check every curated quotation and its actual generated source anchor.
const debateSource=read('assets/history-game.js').split('\n(function initGame(){')[0];
const resolveDebates=new Function(debateSource+'\nreturn resolveDebates;')();
const debates=resolveDebates(JSON.parse(read('assets/history-debates.json')),JSON.parse(read('site-data.json')));
assert.ok(debates.length>0,'debate topics empty');
for(const d of debates)for(const e of [...d.support,...d.challenge]){
 const [file,anchor]=e.href.slice(2).split('#');
 assert.ok(read(file+'index.html').includes('id="'+decodeURIComponent(anchor)+'"'),'missing debate source anchor: '+e.href);
}
console.log('PASS: maintenance audit and '+debates.length+' source-verified debates.');

const shelfSyntax=spawnSync(process.execPath,['--check',path.join(root,'assets/reading-shelf.js')],{encoding:'utf8'});
assert.equal(shelfSyntax.status,0,shelfSyntax.stderr);
for(const file of files)assert.ok(read(file).includes('/assets/reading-shelf.js"'),file+' missing reading shelf script');
console.log('PASS: reading shelf included in generated pages.');

import {validateEditorial,markedPassages,renderCommentary} from './editorial.mjs';
const editorial=validateEditorial(JSON.parse(read('editorial-data.json')),entries);
let marked=0,comparisons=0;
for(const e of entries){
 const article=read('articles/'+e.id+'/index.html'),reference=read('sources/'+e.id+'/index.html');
 for(const s of e.sections){
  marked+=markedPassages(s.body).length;
  comparisons+=(editorial.entries[e.id]?.sections?.[s.id]?.comparisons??[]).length;
  for(const src of s.sources??[])assert.ok(reference.includes('id="src-'+src.id+'"'),'source anchor missing');
 }
 assert.equal(article.includes('id="editorial-commentary"'),Boolean(editorial.entries[e.id]?.commentary),'commentary presence');
 assert.ok(!reference.includes('class="editorial-apparatus"'),'apparatus must not be on source pages');
}
const testEntry={id:'e',sections:[{id:'s',sources:[{id:'a',body:'甲。'},{id:'b',body:'乙。'}]}]};
const fixture={version:1,entries:{e:{commentary:{overview:'<測試>'},sections:{s:{comparisons:[{question:'疑問',accounts:[{sourceId:'a',quote:'甲。'},{sourceId:'b',quote:'乙。'}]}]}}}}};
assert.doesNotThrow(()=>validateEditorial(fixture,[testEntry]));
const invalid=structuredClone(fixture);invalid.entries.e.sections.s.comparisons[0].accounts[0].quote='不存在';
assert.throws(()=>validateEditorial(invalid,[testEntry]),/Unverified source quote/);
assert.equal(markedPassages('甲。或曰乙。或曰丙。').length,2);
assert.ok(renderCommentary(testEntry,fixture,s=>s.replaceAll('<','&lt;')).includes('&lt;測試>'));
console.log('PASS: '+marked+' explicit 或曰 markers; '+comparisons+' source-verified comparison groups.');

import {validateEvents,timelineRows} from './events.mjs';
const eventData=JSON.parse(read('assets/event-data.json'));
const curated=validateEvents(eventData,timelineData,entries);
const archive=read('events.html');
const eventRows=timelineRows(timelineData);
assert.equal((archive.match(/class="event-item event-year-row"/g)||[]).length,eventRows.length,'event year rows missing');
assert.deepEqual([...archive.matchAll(/<div class="event-original">(.*?)<\/div>/gs)].map(x=>unescape(x[1])),eventRows.map(x=>x.text),'timeline text changed');
for(const e of curated){
 assert.ok(archive.includes('id="'+e.id+'"'));
 if(e.sectionId)assert.ok(read('articles/'+e.entryId+'/index.html').includes('events.html#'+e.id),'missing reverse event link');
 else assert.ok(eventRows.some(r=>r.year===e.year),'missing chronology for event');
}
const badEvents=structuredClone(eventData);if(badEvents.events.length){badEvents.events[0].sectionId='not-a-section';assert.throws(()=>validateEvents(badEvents,timelineData,entries),/Invalid event section/);}
assert.ok(read('explore.html').includes('href="./events.html"'));
assert.ok(read('timeline.html').includes('href="./events.html"'));
const eventSyntax=spawnSync(process.execPath,['--check',path.join(root,'assets/events.js')],{encoding:'utf8'});assert.equal(eventSyntax.status,0,eventSyntax.stderr);
console.log('PASS: '+curated.length+' curated event links and '+eventRows.length+' exact chronology entries.');

import {mergeDraft,validateEntry} from '../assets/author-editorial-core.mjs';
const publishedFixture={version:1,entries:{e:{commentary:{overview:'原文'}},other:{commentary:{overview:'他篇'}}}};
const draftFixture={e:{base:publishedFixture.entries.e,value:{commentary:{overview:'新文'}}}};
assert.equal(mergeDraft(publishedFixture,draftFixture).entries.e.commentary.overview,'新文');
assert.deepEqual(mergeDraft(publishedFixture,draftFixture).entries.other,publishedFixture.entries.other);
assert.equal(publishedFixture.entries.e.commentary.overview,'原文');
assert.throws(()=>mergeDraft({version:1,entries:{e:{commentary:{overview:'新公開版'}}}},draftFixture),/公開版本已變動/);
assert.ok(!Object.hasOwn(mergeDraft(publishedFixture,{e:{base:publishedFixture.entries.e,value:null}}).entries,'e'));
assert.doesNotThrow(()=>validateEntry(fixture.entries.e,testEntry));
assert.throws(()=>validateEntry(invalid.entries.e,testEntry),/引文不是所選史料/);
for(const name of ['assets/author-editorial.mjs','assets/author-editorial-core.mjs']){const p=spawnSync(process.execPath,['--check',path.join(root,name)],{encoding:'utf8'});assert.equal(p.status,0,p.stderr);}
assert.ok(read('author-7c4f1e.html').includes('openEditorialEditor'));
assert.ok(read('scripts/package.mjs').includes("'editorial-data.json'"));
console.log('PASS: author commentary draft merge, conflict detection and source quotation validation.');

import {validateRelations,neighbors,focusLayout} from '../assets/relationships.mjs';
const relationshipData=JSON.parse(read('assets/relationship-data.json'));
const relationshipPeople=JSON.parse(read('people-data.json'));
const relationships=validateRelations(relationshipData,relationshipPeople,entries);
for(const p of relationshipPeople){const groups=neighbors(relationships,p.name);assert.equal(new Set(groups.map(g=>g.name)).size,groups.length);const layout=focusLayout(p.name,groups);assert.equal(layout.edges.length,groups.length);for(const [a,b] of layout.edges)assert.ok(layout.positions[a]&&layout.positions[b]);}
const badRelations=structuredClone(relationshipData);if(badRelations.relations.length){badRelations.relations[0].a='未建檔測試人物';assert.throws(()=>validateRelations(badRelations,relationshipPeople,entries),/Invalid relationship/);}
for(const name of ['assets/relationships.mjs','assets/people.js']){const p=spawnSync(process.execPath,['--check',path.join(root,name)],{encoding:'utf8'});assert.equal(p.status,0,p.stderr);}
console.log('PASS: '+relationships.length+' shared relationship records, '+relationshipPeople.length+' person graph layouts.');

import {validateSuccession,reignLabel,atYear,chartWindow,chartLanes,successionRows,yearbookSeries,yearbookStatesAt} from '../assets/succession.mjs';
const successionFixture=validateSuccession(JSON.parse(read('assets/succession-data.json')),relationshipPeople);
const wei={state:'測試衛',terms:[{label:'惠公',person:'衛惠公',from:-688,to:-688,eraStart:-699,overrides:{'-688':'惠公十三年（復位）'}}]},zheng={state:'測試鄭',terms:[{label:'昭公',person:'鄭昭公',from:-701,to:-701,eraStart:-696,overrides:{'-701':'昭公（即位）'}},{label:'昭公',person:'鄭昭公',from:-697,to:-695,eraStart:-696,overrides:{'-697':'昭公（復位）'}}]};
assert.ok(atYear(wei,-688).some(t=>reignLabel(t,-688)==='惠公十三年（復位）'));
assert.ok(atYear(zheng,-697).some(t=>reignLabel(t,-697)==='昭公（復位）'));
assert.ok(successionRows(zheng).some(r=>r.returned&&r.term.person==='鄭昭公'));
const orderedYearbook=['周','魯','齊','晉','曲沃','秦','楚','宋','衛','陳','蔡','曹','鄭','燕'];
assert.deepEqual(yearbookSeries(successionFixture).map(s=>s.state),orderedYearbook);
assert.deepEqual(yearbookStatesAt(successionFixture,-678),orderedYearbook);
assert.deepEqual(yearbookStatesAt(successionFixture,-677),orderedYearbook.filter(s=>s!=='曲沃'));
const qinYearbook=successionFixture.states.find(s=>s.state==='秦'),yanYearbook=successionFixture.states.find(s=>s.state==='燕');
assert.deepEqual(atYear(qinYearbook,-678).map(t=>reignLabel(t,-678)),['武公二十年','德公（即位）']);
assert.deepEqual(atYear(qinYearbook,-677).map(t=>reignLabel(t,-677)),['德公元年']);
assert.deepEqual(atYear(yanYearbook,-678).map(t=>reignLabel(t,-678)),['莊公十三年']);
assert.deepEqual(atYear(yanYearbook,-711).map(t=>reignLabel(t,-711)),['穆侯十八年','宣侯（即位）']);
const labelsAt=(state,y)=>atYear(successionFixture.states.find(s=>s.state===state),y).map(t=>reignLabel(t,y));
for(const [state,labels] of Object.entries({秦:['文公四十四年'],陳:['桓公二十三年'],蔡:['宣侯二十八年'],曹:['桓公三十五年']}))assert.deepEqual(labelsAt(state,-722),labels);
for(const [state,y,labels] of [
 ['秦',-716,['文公五十年','寧公（即位）']],['秦',-704,['寧公十二年','出子（即位）']],['秦',-698,['出子六年','武公（即位）']],
 ['陳',-707,['桓公三十八年','厲公（即位）']],['陳',-700,['厲公七年','利公（即位）','莊公（即位）']],['陳',-693,['莊公七年','宣公（即位）']],
 ['蔡',-715,['宣侯三十五年','桓侯（即位）']],['蔡',-695,['桓侯二十年','哀侯（即位）']],['曹',-702,['桓公五十五年','莊公（即位）']]
])assert.deepEqual(labelsAt(state,y),labels);
for(let y=-722;y<=-677;y++)for(const state of yearbookStatesAt(successionFixture,y))assert.ok(labelsAt(state,y).length,'unrecorded yearbook reign '+state+' '+y);
const sampleYears=chartWindow(successionFixture,-707);assert.ok(sampleYears.length>=1&&sampleYears.length<=35);
for(const s of successionFixture.states){const l=chartLanes(s.terms,sampleYears);for(const r of l.rows)assert.ok(r.first>=0&&r.last>=r.first&&r.lane<l.lanes);}
const future=structuredClone(successionFixture);future.states.push({state:'測試',terms:[{label:'測試君',person:relationshipPeople[0].name,from:-2,to:2,eraStart:-2,overrides:{}}]});validateSuccession(future,relationshipPeople);
const yearsAcross=chartWindow(future,1);assert.ok(!yearsAcross.includes(0)&&yearsAcross.includes(1));assert.equal(reignLabel(future.states.at(-1).terms[0],1),'測試君三年');
const badSuccession=structuredClone(successionFixture);badSuccession.states[0].terms[0].from=0;assert.throws(()=>validateSuccession(badSuccession,relationshipPeople),/Invalid succession term/);
console.log('PASS: '+successionFixture.states.length+' succession states, '+successionFixture.states.reduce((n,s)=>n+s.terms.length,0)+' ruler intervals, dynamic chart and regnal exceptions.');

import {validateMaps,snapshotAt} from '../assets/maps.mjs';
import {paths as catalogPaths,validateCatalog,applyBundle,equal as catalogEqual} from '../assets/catalog-core.mjs';
const catalog=Object.fromEntries(Object.entries(catalogPaths).map(([k,p])=>[k,JSON.parse(read(p))]));
validateCatalog(catalog);const maps=validateMaps(catalog.maps);
for(const s of maps.snapshots)assert.equal(snapshotAt(maps,s.from),s);
for(const s of maps.snapshots){
 const p=Object.fromEntries(s.points.map(p=>[p.state,p]));
 assert.ok(p['秦'].x<=p['周'].x-170&&p['秦'].x>=50,'Qin clearly separated from the eastern Zhou royal domain, with room for centered labels');
 assert.ok(p['鄭'].x>=p['周'].x+80,'Zheng east of the relocated Zhou royal domain');
 assert.ok(p['燕'].y<p['齊'].y-30&&p['燕'].y>=25,'Yan lies farther north than Qi');
}
for(const y of [-722,-688,-687,-678,-677]){
 const actual=snapshotAt(maps,y).points.map(p=>p.state).sort();
 assert.deepEqual(actual,yearbookStatesAt(successionFixture,y).sort(),'map yearbook roster '+y);
}
assert.ok(/\.ruler-overview\{[^}]*flex-wrap:nowrap[^}]*overflow-x:auto/.test(read('assets/explore.css')),'overview must remain a single horizontally scrollable row');
assert.ok(read('assets/explore.js').includes("label.append(svg('tspan',{x:0,dy:i?14:0},reignLabel(t,current)))"),'map reign labels must be centered under their state markers');
assert.ok(read('assets/explore.js').includes("prefers-reduced-motion: reduce"),'succession animation must respect reduced motion');

const mapFixture={version:1,snapshots:[{id:'test-map',title:'測試圖',from:-722,to:-688,notes:'測試用',points:[{state:'測試',x:380,y:250,description:'測試示意',uncertain:true}]}]};assert.equal(snapshotAt(mapFixture,-841),null);const overlap=structuredClone(mapFixture);overlap.snapshots.push({...structuredClone(mapFixture.snapshots[0]),id:'overlap'});assert.throws(()=>validateMaps(overlap),/overlapping/);
const sample=structuredClone(catalog.people);sample[0].bio+='（測試）';const bundle={version:1,changes:{people:{base:catalog.people,value:sample}}};
assert.equal(applyBundle(catalog,bundle).people[0].bio,sample[0].bio);assert.ok(!catalogEqual(catalog.people,sample));
const conflict=structuredClone(catalog);conflict.people[0].bio+='（公開版本變動）';assert.throws(()=>applyBundle(conflict,bundle),/公開版本已變動/);
assert.throws(()=>applyBundle(catalog,{version:1,changes:{'../../bad':{base:0,value:1}}}),/不允許/);
for(const name of ['assets/author-catalog.mjs','assets/catalog-core.mjs','assets/maps.mjs','scripts/nanko-publish.mjs']){const p=spawnSync(process.execPath,['--check',path.join(root,name)],{encoding:'utf8'});assert.equal(p.status,0,p.stderr);}
assert.ok(read('author-7c4f1e.html').includes('openCatalogEditor'));
console.log('PASS: dated map snapshots, complete catalog cross-validation, publication conflicts and file allowlist.');

import {explorationYears} from '../assets/maps.mjs';
const exploreFixture={entries:{'-841':{},'-723':{},'-722':{},'-688':{},'-686':{}}};
assert.deepEqual(explorationYears(exploreFixture,mapFixture),[-722,-688,-686]);
assert.deepEqual(explorationYears(exploreFixture,{version:1,snapshots:[]}),[-841,-723,-722,-688,-686]);
assert.equal(Object.hasOwn(exploreFixture.entries,'-841'),true);
const withPlaceholders={entries:{'-722':{event:'記事'},'-689':{},'-688':{},'-687':{event:'記事'},'-686':{era:'未編年條目',event:''}}};
assert.deepEqual(explorationYears(withPlaceholders,mapFixture),[-722,-689,-688,-687]);
console.log('PASS: explore controls start at earliest map period, full chronology preserved.');
