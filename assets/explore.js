'use strict';
(async()=>{
const $=id=>document.getElementById(id), el=(tag,text,cls)=>{const x=document.createElement(tag);if(text!==undefined)x.textContent=text;if(cls)x.className=cls;return x;};
const states=['周','鄭','魯','齊','衛','楚','宋'], start=-722,end=-688;
const bands={
周:[['平王',-722,-720],['桓王',-720,-697],['莊王',-697,-688]],
鄭:[['莊公',-722,-701],['昭公',-701,-701],['厲公',-701,-697],['昭公',-697,-695],['子亹',-695,-694],['鄭子',-694,-688]],
魯:[['隱公',-722,-712],['桓公',-712,-694],['莊公',-694,-688]],
齊:[['僖公',-722,-698],['襄公',-698,-688]],
衛:[['桓公',-722,-719],['州吁',-719,-719],['宣公',-719,-700],['惠公',-700,-696],['黔牟',-696,-688],['惠公',-688,-688]],
楚:[['武王',-722,-690],['文王',-690,-688]],
宋:[['穆公',-722,-720],['殤公',-720,-710],['莊公',-710,-692],['閔公',-692,-688]]
};
const people=[
['鄭莊公','鄭',['寤生','鄭伯'],'鄭武公之子，與共叔段爭衡。','鄭伯克段'],
['鄭武公','鄭',[],'武姜之夫，莊公與共叔段之父。','鄭伯克段'],
['武姜','鄭',['姜氏'],'鄭武公夫人，莊公與共叔段之母。','鄭伯克段'],
['共叔段','鄭',['叔段','大叔段'],'鄭莊公之弟。','鄭伯克段'],
['公孫滑','鄭',[],'共叔段之子。','衛州吁'],
['祭仲','鄭',['祭足'],'鄭國大夫，參與莊公死後的君位更替。','鄭昭公與厲公'],
['鄭昭公','鄭',['公子忽','太子忽'],'莊公之子，曾出奔衛而後復位。','鄭昭公與厲公'],
['鄭厲公','鄭',['公子突'],'莊公之子，與昭公先後在位。','鄭昭公與厲公'],
['子亹','鄭',['鄭子亹'],'昭公之弟，於昭公死後被立。','鄭昭公與厲公'],
['鄭子','鄭',['公子嬰'],'子亹之弟，繼子亹而立。','鄭昭公與厲公'],
['周平王','周',[],'東周初期天子；桓王為其孫。','申侯攻周 平王東遷'],
['周桓王','周',[],'平王之孫，與鄭莊公有交惡。','周鄭交惡戰繻葛'],
['周莊王','周',[],'桓王之子，繼桓王而立。','魯桓公'],
['魯隱公','魯',[],'魯惠公長庶子，攝行君事。','魯隱公與攻許'],
['魯桓公','魯',[],'魯惠公之子，娶文姜。','魯桓公'],
['魯莊公','魯',['太子同'],'魯桓公與文姜之子。','魯桓公'],
['文姜','齊、魯',[],'齊僖公之女、齊襄公之妹，為魯桓公夫人。','魯桓公'],
['齊僖公','齊',['齊僖侯'],'齊襄公與文姜之父。','魯桓公'],
['齊襄公','齊',['諸兒'],'齊僖公之子、文姜之兄。','魯桓公'],
['衛桓公','衛',[],'衛莊公之子，州吁與宣公之兄弟。','衛州吁'],
['州吁','衛',[],'衛莊公庶子，曾自立為衛君。','衛州吁'],
['衛宣公','衛',[],'衛桓公之弟，繼州吁而立。','衛惠公'],
['衛惠公','衛',['公子朔'],'衛宣公之子，曾出奔齊而復位。','衛惠公'],
['黔牟','衛',[],'衛宣公之子，在惠公出奔期間被立。','衛惠公'],
['楚武王','楚',['熊通'],'楚國君主，於前704年自立王號。','楚武稱王'],
['楚文王','楚',['熊貲'],'楚武王之子。','楚武稱王'],
['宋穆公','宋',[],'宋宣公之弟，將君位交還宣公之子。','衛州吁'],
['宋殤公','宋',['與夷'],'宋宣公之子，繼宋穆公而立。','宋華督'],
['宋莊公','宋',['公子馮'],'宋穆公之子，繼殤公而立。','宋華督'],
['宋閔公','宋',['宋湣公'],'宋莊公之子，試錄依年表。',''],
['華督','宋',[],'宋國大夫。','宋華督']
].map(([name,state,aliases,bio,section])=>({name,state,aliases,bio,section}));
const rel=[
['鄭武公','夫人','武姜','夫','鄭伯克段'],['鄭武公','子','鄭莊公','父','鄭伯克段'],['鄭武公','子','共叔段','父','鄭伯克段'],['武姜','子','鄭莊公','母','鄭伯克段'],['武姜','子','共叔段','母','鄭伯克段'],['鄭莊公','弟','共叔段','兄','鄭伯克段'],['共叔段','子','公孫滑','父','衛州吁'],['鄭莊公','子','鄭昭公','父','鄭昭公與厲公'],['鄭莊公','子','鄭厲公','父','鄭昭公與厲公'],['鄭昭公','弟','鄭厲公','兄','鄭昭公與厲公'],['鄭昭公','弟','子亹','兄','鄭昭公與厲公'],['子亹','弟','鄭子','兄','鄭昭公與厲公'],['鄭莊公','大夫','祭仲','君主','鄭伯克段'],['周平王','孫','周桓王','祖父','周鄭交惡戰繻葛'],['周桓王','子','周莊王','父','魯桓公'],['魯隱公','弟','魯桓公','兄','魯隱公與攻許'],['魯桓公','夫人','文姜','夫','魯桓公'],['魯桓公','子','魯莊公','父','魯桓公'],['文姜','子','魯莊公','母','魯桓公'],['齊僖公','女','文姜','父','魯桓公'],['齊僖公','子','齊襄公','父','魯桓公'],['齊襄公','妹','文姜','兄','魯桓公'],['衛桓公','弟','州吁','兄','衛州吁'],['衛桓公','弟','衛宣公','兄','衛州吁'],['衛宣公','子','衛惠公','父','衛惠公'],['衛宣公','子','黔牟','父','衛惠公'],['楚武王','子','楚文王','父','楚武稱王'],['宋穆公','子','宋莊公','父','衛州吁'],['宋莊公','子','宋閔公','父',''],['宋穆公','姪','宋殤公','叔父','衛州吁']
];
const personName=(state,name)=>['州吁','黔牟','子亹','鄭子'].includes(name)?name:state+name;
const [timeline,site]=await Promise.all(['timeline-data.json','site-data.json'].map(async p=>{const r=await fetch('./'+p);if(!r.ok)throw Error(p);return r.json();}));
const years=Object.keys(timeline.entries).map(Number).filter(n=>Number.isInteger(n)&&n!==0).sort((a,b)=>a-b);
if(!years.length)throw Error('年表尚無資料');
const sections=site.dynasties.flatMap(d=>d.chronicles.flatMap(c=>c.entries.flatMap(e=>e.sections.map(s=>({...s,entry:e.id,entryTitle:e.title})))));
const link=(s,source=false)=>'./'+(source?'sources':'articles')+'/'+encodeURIComponent(s.entry)+'/#sec-'+encodeURIComponent(s.id);
const named=t=>sections.find(s=>s.title===t);
const sourceLink=(title,label,source=false)=>{const s=named(title);if(!s)return null;const a=el('a',label||title);a.href=link(s,source);return a;};
const yearLabel=y=>y<0?'前'+(-y)+'年':y+'年';
const yearInput=$('year'),jump=$('jump');
yearInput.min=years[0];yearInput.max=years.at(-1);jump.min=1;jump.max=Math.max(...years.map(Math.abs));
$('range').textContent='已編錄範圍：'+yearLabel(years[0])+' — '+yearLabel(years.at(-1));
let current=years.includes(-707)?-707:years[0],person='鄭莊公';
const nearest=n=>years.reduce((a,b)=>Math.abs(b-n)<Math.abs(a-n)?b:a,years[0]);
function selectYear(n){if(!Number.isFinite(n))return;current=nearest(n);renderYear();}
function selectPerson(name,scroll=false){if(!people.some(p=>p.name===name))return;person=name;if(networkMode!=='focus'&&!Object.hasOwn(networkPresets[networkMode].positions,name))networkMode='focus';if(scroll){$('personSearch').value='';$('people').scrollIntoView({behavior:'smooth'});}renderPeople();}
function makeButton(text,action){const b=el('button',text);b.type='button';b.addEventListener('click',action);return b;}

/* Illustrative relative geography, not historical boundaries or surveyed positions. */
const places={
'周':[92,185,'王畿／洛邑一帶'],'鄭':[243,205,'新鄭一帶'],'衛':[307,80,'朝歌一帶'],
'宋':[445,218,'商丘一帶'],'魯':[578,140,'曲阜一帶'],'齊':[666,64,'臨淄一帶'],
'陳':[370,305,'宛丘一帶'],'蔡':[296,375,'上蔡一帶'],'楚':[95,405,'江漢及其附近；楚都地望存疑'],
'隨':[235,465,'漢東隨地一帶']
};
const atlasStories=[
[-722,'鄭伯克段',['鄭','衛'],'段出奔共，公孫滑出奔衛，衛與鄭因而交兵。','鄭伯克段'],
[-719,'諸侯伐鄭',['衛','宋','陳','蔡','鄭'],'衛、宋、陳、蔡伐鄭。','宋衛戰鄭'],
[-707,'繻葛之戰',['周','蔡','衛','陳','鄭'],'周王率蔡、衛、陳伐鄭，戰於繻葛。','周鄭交惡戰繻葛'],
[-701,'鄭國君位更替',['鄭','宋','衛'],'宋干預鄭國繼承，昭公出奔衛，厲公入鄭。','鄭昭公與厲公'],
[-697,'鄭昭公復位',['鄭','蔡','宋'],'厲公出奔蔡，昭公復位；宋援助居櫟的厲公。','鄭昭公與厲公'],
[-694,'魯桓公如齊',['魯','齊'],'魯桓公與文姜如齊，桓公卒於齊，魯立太子同。','魯桓公'],
[-690,'楚武王與隨',['楚','隨'],'楚武王伐隨途中卒，文王繼立。','楚武稱王']
];
const ns='http://www.w3.org/2000/svg';
function svg(tag,attrs={},label){const n=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,String(v));if(label!==undefined)n.textContent=label;return n;}
function svgButton(g,label,action){g.setAttribute('role','button');g.setAttribute('tabindex','0');g.setAttribute('aria-label',label);g.addEventListener('click',action);g.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();action();}});}
let mapState='鄭',networkMode='focus';
function renderAtlas(){
 const root=$('atlasMap'),detail=$('atlasDetail'),picks=$('atlasEvents');root.replaceChildren();detail.replaceChildren();picks.replaceChildren();
 for(const [y,t] of atlasStories){const b=makeButton(yearLabel(y)+' '+t,()=>selectYear(y));b.setAttribute('aria-pressed',String(y===current));b.disabled=!years.includes(y);picks.append(b);}
 if(current<start||current>end){root.append(svg('text',{x:380,y:250,'text-anchor':'middle',class:'map-region'},'此年不在地圖試錄範圍'));detail.append(el('p','仍可使用本年記事與完整年表。'));return;}
 const story=atlasStories.find(x=>x[0]===current),marked=story?story[2]:[];
 root.append(svg('rect',{x:0,y:0,width:760,height:500,class:'map-ground'}));
 for(const [x,y,t] of [[34,32,'中原與東方諸國'],[32,340,'南方諸國'],[710,420,'東 →']])root.append(svg('text',{x,y,class:'map-region','text-anchor':x>700?'end':'start'},t));
 root.append(svg('path',{d:'M710 96 V38 M703 49 L710 38 L717 49',class:'map-compass'}),svg('text',{x:710,y:27,'text-anchor':'middle',class:'map-region'},'北'));
 for(const [state,[x,y,place]] of Object.entries(places)){
 const active=marked.includes(state),selected=state===mapState;const g=svg('g',{class:'map-node'+(active?' event':'')+(selected?' selected':'')+(state==='楚'?' uncertain':''),transform:'translate('+x+' '+y+')'});
 g.append(svg('circle',{r:22,class:'map-dot'}),svg('text',{y:1,'text-anchor':'middle','dominant-baseline':'middle',class:'map-name'},state));
 const names=(bands[state]||[]).filter(([,a,b])=>current>=a&&current<=b).map(([n])=>n);
 if(names.length)g.append(svg('text',{y:37,'text-anchor':'middle',class:'map-ruler'},names.join('／')));
 const title=svg('title',{},state+'：'+place+(names.length?'；'+names.join('、'):''));g.append(title);svgButton(g,state+'，'+place+(active?'，本年選錄事件相關':''),()=>{mapState=state;renderAtlas();});root.append(g);}
 const names=(bands[mapState]||[]).filter(([,a,b])=>current>=a&&current<=b).map(([n])=>n);
 detail.append(el('p',yearLabel(current)+' · '+mapState,'eyebrow'),el('h3',mapState+'｜'+places[mapState][2]),el('p',names.length?'君位（試錄）：'+names.join('、'):'君位尚未試錄。','explore-note'));
 for(const n of names){const name=personName(mapState,n);if(people.some(p=>p.name===name))detail.append(makeButton('查看 '+name,()=>selectPerson(name,true)));}
 if(story){detail.append(el('h4',story[1]),el('p',story[3]),el('p',marked.includes(mapState)?'此國與選錄事件有關。':'此國不在本則選錄事件之內。','explore-note'));const a=sourceLink(story[4],'閱讀紀事 →');if(a)detail.append(a);}else detail.append(el('p','本年暫無人工選錄的地圖事件；請參考下方完整本年記事。','explore-note'));
}
const networkPresets={
'zheng':{title:'鄭國宗室',positions:{'鄭武公':[210,50],'武姜':[550,50],'鄭莊公':[210,182],'共叔段':[550,182],'鄭昭公':[85,350],'鄭厲公':[250,350],'子亹':[415,350],'公孫滑':[620,350]},edges:[['鄭武公','武姜','夫妻'],['鄭武公','鄭莊公','父子'],['武姜','共叔段','母子'],['鄭莊公','共叔段','兄弟'],['鄭莊公','鄭昭公','父子'],['鄭莊公','鄭厲公','父子'],['鄭莊公','子亹','父子'],['共叔段','公孫滑','父子']],section:'鄭伯克段'},
'qilu':{title:'齊魯婚姻',positions:{'齊僖公':[340,52],'齊襄公':[140,178],'文姜':[340,178],'魯桓公':[545,178],'魯隱公':[665,65],'魯莊公':[443,350]},edges:[['齊僖公','齊襄公','父子'],['齊僖公','文姜','父女'],['齊襄公','文姜','兄妹'],['文姜','魯桓公','夫妻'],['魯隱公','魯桓公','兄弟'],['文姜','魯莊公','母子'],['魯桓公','魯莊公','父子']],section:'魯桓公'},
'wei':{title:'衛國君位',positions:{'衛桓公':[135,150],'州吁':[380,65],'衛宣公':[625,150],'衛惠公':[515,320],'黔牟':[680,320]},edges:[['衛桓公','州吁','兄弟'],['衛桓公','衛宣公','兄弟'],['衛宣公','衛惠公','父子'],['衛宣公','黔牟','父子']],section:'衛惠公'}
};
function renderNetwork(){
 const root=$('personGraph'),modes=$('networkModes');root.replaceChildren();modes.replaceChildren();
 for(const [mode,title] of [['focus','目前人物'],...Object.entries(networkPresets).map(([k,v])=>[k,v.title])]){const b=makeButton(title,()=>{networkMode=mode;if(mode!=='focus'&&!Object.hasOwn(networkPresets[mode].positions,person)){selectPerson(Object.keys(networkPresets[mode].positions)[0]);}else renderNetwork();});b.setAttribute('aria-pressed',String(networkMode===mode));modes.append(b);}
 let positions={},edges=[],caption='';
 if(networkMode==='focus'){
  positions[person]=[380,220];
  const neighbors=rel.filter(([a,,b])=>a===person||b===person).map(([a,r,b,reverse])=>[a===person?b:a,a===person?r:reverse]);
  neighbors.forEach(([name,label],i)=>{const angle=-Math.PI/2+i*2*Math.PI/neighbors.length;positions[name]=[380+285*Math.cos(angle),220+155*Math.sin(angle)];edges.push([person,name,label]);});
  caption='中心為目前人物；連線文字表示對方與中心人物的關係。逐筆出處見下方人物資料。';
 }else{const preset=networkPresets[networkMode];positions=preset.positions;edges=preset.edges;caption=preset.title+'（選錄關係，非完整族譜；父母子女關係有意簡化，並非只存在圖中的親屬）。';}
 for(const [a,b,label] of edges){
  const [x1,y1]=positions[a],[x2,y2]=positions[b],dx=x2-x1,dy=y2-y1,len=Math.hypot(dx,dy)||1,ux=dx/len,uy=dy/len;
  const trim=Math.min(52,len*.24);root.append(svg('line',{x1:x1+ux*trim,y1:y1+uy*trim,x2:x2-ux*trim,y2:y2-uy*trim,class:'network-edge'}));
  root.append(svg('text',{x:(x1+x2)/2,y:(y1+y2)/2-7,'text-anchor':'middle',class:'network-label'},label));
 }
 for(const [name,[x,y]] of Object.entries(positions)){const p=people.find(q=>q.name===name),g=svg('g',{class:'network-node'+(person===name?' selected':''),transform:'translate('+x+' '+y+')'});g.append(svg('rect',{x:-51,y:-22,width:102,height:44,rx:2}),svg('text',{y:-2,'text-anchor':'middle',class:'network-name'},name),svg('text',{y:13,'text-anchor':'middle',class:'network-state'},p?p.state:''));svgButton(g,'查看 '+name,()=>{selectPerson(name,false);});root.append(g);}
 if(!edges.length)root.append(svg('text',{x:380,y:300,'text-anchor':'middle',class:'map-region'},'關係尚待整理'));
 const cap=$('networkCaption');cap.textContent=caption;if(networkMode!=='focus'){const a=sourceLink(networkPresets[networkMode].section,' 閱讀相關紀事 →');if(a)cap.append(a);}
}

function renderChart(){
const root=$('reignChart');root.replaceChildren();
for(let y=start;y<=end;y++)if(y===start||y===end||y%5===0){const x=el('span',String(-y),'chart-year');x.style.gridColumn=String(y-start+2);x.style.gridRow='1';root.append(x);}
if(current>=start&&current<=end){const m=el('div',undefined,'reign-marker');m.style.gridColumn=String(current-start+2);root.append(m);}
states.forEach((state,i)=>{const label=el('span',state,'chart-label');const row=2+i*3;label.style.gridRow=row+' / '+(row+3);label.style.gridColumn='1';root.append(label);const laneEnds=[-Infinity,-Infinity,-Infinity];
for(const [name,a,b] of bands[state]){
// Preserve all transition-year intervals in distinct lanes.
const lane=laneEnds.findIndex(last=>last<a);if(lane<0)continue;laneEnds[lane]=b;
const x=makeButton(name,()=>{selectYear(a);selectPerson(personName(state,name),false);});x.className='reign-band'+(current>=a&&current<=b?' active':'');x.style.gridRow=String(row+lane);x.style.gridColumn=(a-start+2)+' / '+(b-start+3);x.title=state+name+'（'+yearLabel(a)+'—'+yearLabel(b)+'，試錄區段）';x.setAttribute('aria-label',x.title);root.append(x);
}});
}
function renderYear(){
const data=timeline.entries[current]||{};yearInput.value=current;jump.value=Math.abs(current);$('yearLabel').textContent=yearLabel(current);$('era').textContent=data.era||'尚未編入史書紀年';const ix=years.indexOf(current);$('prev').disabled=ix===0;$('next').disabled=ix===years.length-1;
const rulers=$('rulers');rulers.replaceChildren();const covered=current>=start&&current<=end;
$('yearStatus').textContent=covered?'當年君位（試錄）':'此年在列國君位試錄範圍之外，仍可閱讀年表記事。';
if(covered)for(const state of states){const d=el('div',undefined,'ruler-state');d.append(el('b',state));for(const [name] of bands[state].filter(([,a,b])=>current>=a&&current<=b)){const p=personName(state,name),button=makeButton(name,()=>selectPerson(p,true));button.disabled=!people.some(x=>x.name===p);d.append(button);}rulers.append(d);}
renderChart();renderAtlas();
const list=$('eventList');list.replaceChildren();const lines=(data.event||'').split(/\n/).map(s=>s.trim()).filter(Boolean);$('count').textContent=lines.length+' 條記事';if(!lines.length)list.append(el('p','本年記事尚未編錄。'));else for(const line of lines)list.append(el('p',line));
const links=$('yearLinks');links.replaceChildren();const a=el('a','在完整年表查看本年 →');a.href='./timeline.html#timeline-'+(current<0?'bce-'+(-current):'ce-'+current);links.append(a);
// Match distinctive exact names; these are discovery links, not asserted event identities.
const matched=people.filter(p=>p.name.length>=3&&lines.some(l=>l.includes(p.name)));for(const p of matched.slice(0,8)){const b=makeButton('探索 '+p.name,()=>selectPerson(p.name,true));links.append(b);}
}
function renderPeople(){
renderNetwork();
const q=$('personSearch').value.trim(),list=$('personList');list.replaceChildren();for(const p of people.filter(p=>!q||[p.name,p.state,...p.aliases].some(t=>t.includes(q)))){const b=makeButton(p.name,()=>selectPerson(p.name));b.append(el('small',p.state+(p.aliases.length?' · '+p.aliases.join('、'):'')));b.setAttribute('aria-pressed',String(p.name===person));list.append(b);}if(!list.children.length)list.append(el('p','試錄索引尚無相符人物。','explore-note'));
const p=people.find(x=>x.name===person),panel=$('personPanel');panel.replaceChildren();panel.append(el('p',p.state+' · 試錄人物','eyebrow'),el('h3',p.name,'person-title'),el('p',p.aliases.length?'別名：'+p.aliases.join('、'):'','explore-note'),el('p',p.bio));const primary=sourceLink(p.section,'閱讀相關紀事 →');const primarySource=sourceLink(p.section,'查閱本節史料 →',true);const refs=el('div',undefined,'explore-links');if(primary)refs.append(primary);if(primarySource)refs.append(primarySource);panel.append(refs);
const group=el('div',undefined,'relation-group');group.append(el('h3','人物關係'));const graph=el('div',undefined,'relations');for(const [a,r,b,reverse,src] of rel){if(a!==p.name&&b!==p.name)continue;const target=a===p.name?b:a,label=a===p.name?r:reverse;const wrap=el('div');const btn=makeButton(target,()=>selectPerson(target));btn.append(el('small',label));wrap.append(btn);const ref=sourceLink(src,'出處');if(ref)wrap.append(ref);graph.append(wrap);}if(!graph.children.length)graph.append(el('p','關係尚待整理。','explore-note'));group.append(graph);panel.append(group);
const match=el('div',undefined,'relation-group');match.append(el('h3','正文中的相關段落'),el('p','依全名及較明確別名比對，結果供探索；不代表已完成逐筆人物辨識。','explore-note'));const ul=el('ul',undefined,'person-matches');const terms=[p.name,...p.aliases.filter(t=>t.length>=3)].filter(t=>!['姜氏','鄭伯','鄭子'].includes(t));for(const s of sections){const term=terms.find(t=>(s.body||'').includes(t));if(!term)continue;const i=s.body.indexOf(term),li=el('li'),a=el('a',s.entryTitle+' · '+s.title);a.href=link(s);li.append(a,el('p','…'+s.body.slice(Math.max(0,i-35),i+term.length+45).trim()+'…'));ul.append(li);}if(!ul.children.length)ul.append(el('li','未找到明確文字比對；可由上述相關紀事閱讀。'));match.append(ul);panel.append(match);
}
function renderSuccession(){const state=$('stateSelect').value,root=$('successionList');root.replaceChildren();bands[state].forEach(([name,a,b],i)=>{if(i)root.append(el('span','→','succession-arrow'));const person=personName(state,name),x=makeButton('',()=>{selectYear(a);selectPerson(person,true);});x.append(el('b',name),el('small',yearLabel(a)+(a!==b?'—'+yearLabel(b):'')));if(bands[state].slice(0,i).some(x=>x[0]===name))x.append(el('small','復位'));root.append(x);});}
yearInput.addEventListener('input',()=>selectYear(Number(yearInput.value)));$('prev').addEventListener('click',()=>selectYear(years[years.indexOf(current)-1]));$('next').addEventListener('click',()=>selectYear(years[years.indexOf(current)+1]));$('go').addEventListener('click',()=>{if(!jump.value||!Number.isInteger(Number(jump.value))||Number(jump.value)<1){$('yearStatus').textContent='請輸入有效的西元前年份。';return;}selectYear(-Number(jump.value));});jump.addEventListener('keydown',e=>{if(e.key==='Enter')$('go').click();});$('personSearch').addEventListener('input',renderPeople);$('stateSelect').addEventListener('change',renderSuccession);document.querySelectorAll('[data-zoom]').forEach(b=>b.addEventListener('click',()=>{const z=b.getAttribute('aria-pressed')!=='true';b.setAttribute('aria-pressed',String(z));b.textContent=z?'縮回全圖':'放大圖面';$(b.dataset.zoom).parentElement.classList.toggle('is-zoomed',z);}));renderYear();renderPeople();renderSuccession();
})().catch(e=>{document.getElementById('yearStatus').textContent='資料載入失敗，請重新整理或閱讀完整年表。';document.getElementById('personPanel').textContent='人物索引暫時無法載入。';console.error(e);});