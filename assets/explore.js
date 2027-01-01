'use strict';
(async()=>{
const $=id=>document.getElementById(id), el=(tag,text,cls)=>{const x=document.createElement(tag);if(text!==undefined)x.textContent=text;if(cls)x.className=cls;return x;};
const people=[
['晉穆侯','晉',['費王'],'文侯與曲沃桓叔之父。','曲沃代翼'],
['晉文侯','晉',['仇'],'穆侯之子，昭侯之父。','曲沃代翼'],
['晉昭侯','晉',['伯'],'文侯之子，封成師於曲沃。','曲沃代翼'],
['晉孝侯','晉',['平'],'昭侯之子。','曲沃代翼'],
['晉鄂侯','晉',['郄'],'正文主說為孝侯之子，另說為其弟。','曲沃代翼'],
['晉哀侯','晉',['光'],'鄂侯之子，前709年被曲沃俘獲。','曲沃代翼'],
['晉小子侯','晉',[],'哀侯之子。','曲沃代翼'],
['晉侯緡','晉',['緡'],'哀侯之弟；前704年為元年。','曲沃代翼'],
['曲沃桓叔','曲沃',['成師'],'穆侯之子，文侯之弟，始封曲沃。','曲沃代翼'],
['曲沃莊伯','曲沃',['鱓'],'桓叔之子。','曲沃代翼'],
['曲沃武公','曲沃',['稱','晉武公'],'莊伯之子，後併晉。','曲沃代翼'],
['欒賓','曲沃',[],'靖侯庶孫，桓叔之相。','曲沃代翼'],
['欒共子','晉',['欒共叔','成'],'欒賓之子，事晉哀侯。','曲沃代翼'],
['魯惠公','魯',[],'隱公與桓公之父。','魯隱公與攻許'],
['衛莊公','衛',[],'衛桓公、州吁及衛宣公之父。','衛州吁'],
['宋宣公','宋',[],'宋殤公之父，穆公之兄。','宋華督'],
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
const {neighbors,focusLayout}=await import('./relationships.mjs');
const {validateSuccession,reignLabel,atYear,chartWindow,chartLanes,successionRows,yearbookSeries,yearbookStatesAt}=await import('./succession.mjs');
const {validateMaps,snapshotAt,explorationYears}=await import('./maps.mjs');
const [timeline,site,profiles,storyPeople,eventData,relationshipData,successionData,mapData]=await Promise.all(['timeline-data.json','site-data.json','people-data.json','story-people.json','assets/event-data.json','assets/relationship-data.json','assets/succession-data.json','assets/map-data.json'].map(async p=>{const r=await fetch('./'+p);if(!r.ok)throw Error(p);return r.json();}));
const rel=relationshipData.relations;
const succession=validateSuccession(successionData,profiles),maps=validateMaps(mapData);
const states=succession.states.map(s=>s.state),yearbook=yearbookSeries(succession),byState=new Map(succession.states.map(s=>[s.state,s]));
const activeTerms=(state,y)=>byState.has(state)?atYear(byState.get(state),y):[];
const countryPicker=$('stateSelect');const previousState=countryPicker.value;countryPicker.replaceChildren();for(const state of states){const option=el('option',state);option.value=state;countryPicker.append(option);}if(states.includes(previousState))countryPicker.value=previousState;
const legacyPeople=new Map(people.map(p=>[p.name,p]));
people.splice(0,people.length,...profiles.map(p=>{const old=legacyPeople.get(p.name);return {...p,section:p.sections?.includes(old?.section)?old.section:p.sections?.[0]??''};}));
const years=explorationYears(timeline,maps);
if(!years.length)throw Error('年表尚無資料');
const sections=site.dynasties.flatMap(d=>d.chronicles.flatMap(c=>c.entries.flatMap(e=>e.sections.map(s=>({...s,entry:e.id,entryTitle:e.title})))));
const link=(s,source=false)=>'./'+(source?'sources':'articles')+'/'+encodeURIComponent(s.entry)+'/#sec-'+encodeURIComponent(s.id);
const named=t=>sections.find(s=>s.title===t);
const sourceLink=(title,label,source=false)=>{const s=named(title);if(!s)return null;const a=el('a',label||title);a.href=link(s,source);return a;};
const yearLabel=y=>y<0?'前'+(-y)+'年':y+'年';
const yearInput=$('year'),jump=$('jump');
yearInput.min=years[0];yearInput.max=years.at(-1);jump.min=Math.min(...years.map(Math.abs));jump.max=Math.max(...years.map(Math.abs));
$('range').textContent='探索範圍：'+yearLabel(years[0])+' — '+yearLabel(years.at(-1));
const params=new URLSearchParams(location.search);
const requested=Number(params.get('year'));
let current=years.includes(requested)?requested:requested!==0&&Number.isSafeInteger(requested)?years.reduce((a,b)=>Math.abs(b-requested)<Math.abs(a-requested)?b:a,years[0]):years.includes(-707)?-707:years[0],person='鄭莊公';
const nearest=n=>years.reduce((a,b)=>Math.abs(b-n)<Math.abs(a-n)?b:a,years[0]);
function selectYear(n){if(!Number.isFinite(n))return;selectedEvent=null;current=nearest(n);renderYear();}
function selectPerson(name,scroll=false){if(!people.some(p=>p.name===name))return;person=name;const preferred=Object.keys(networkPresets).find(k=>Object.hasOwn(networkPresets[k].positions,name));networkMode=preferred||'focus';if(scroll){$('storyGraph').hidden=false;$('storyGraph').scrollIntoView({behavior:'smooth'});}renderPeople();}
function makeButton(text,action){const b=el('button',text);b.type='button';b.addEventListener('click',action);return b;}

const atlasStories=eventData.events.slice().sort((a,b)=>a.year-b.year||a.id.localeCompare(b.id));
let selectedEvent=atlasStories.find(e=>e.id===params.get('event')&&e.year===current)??null;
const eventButtons=atlasStories.filter(event=>event.featured===true).map(event=>{
 const button=makeButton(yearLabel(event.year)+' '+event.title,()=>{
  selectedEvent=selectedEvent===event?null:event;
  current=event.year;
  if(selectedEvent)mapState=event.states[0];
  renderYear();
 });
 button.disabled=!years.includes(event.year);
 $('atlasEvents').append(button);
 return {event,button};
});
const ns='http://www.w3.org/2000/svg';
function svg(tag,attrs={},label){const n=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,String(v));if(label!==undefined)n.textContent=label;return n;}
function svgButton(g,label,action){g.setAttribute('role','button');g.setAttribute('tabindex','0');g.setAttribute('aria-label',label);g.addEventListener('click',action);g.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();action();}});}
let mapState=selectedEvent?.states[0]??'鄭',networkMode='zheng';
function renderAtlas(){
 const root=$('atlasMap'),detail=$('atlasDetail');
 root.replaceChildren();detail.replaceChildren();
 for(const {event,button} of eventButtons)button.setAttribute('aria-pressed',String(event===selectedEvent));
 const snapshot=snapshotAt(maps,current);$('atlasRange').textContent=snapshot?snapshot.title+' · '+yearLabel(snapshot.from)+'—'+yearLabel(snapshot.to):'本年地圖尚未試錄';
 if(!snapshot){root.append(svg('text',{x:380,y:250,'text-anchor':'middle',class:'map-region'},'此年不在地圖試錄範圍'));detail.append(el('p','仍可使用本年記事與完整年表。'));return;}
 const stories=selectedEvent?[selectedEvent]:atlasStories.filter(e=>e.year===current);
 const marked=new Set(stories.flatMap(e=>e.states));
 const allowed=new Set(yearbookStatesAt(succession,current));
 const points=snapshot.points.filter(p=>allowed.has(p.state));
 if(!points.length){detail.append(el('p','本年尚無年表國別的地圖試錄。'));return;}
 if(!points.some(p=>p.state===mapState))mapState=points[0].state;
 root.append(svg('rect',{x:0,y:0,width:760,height:500,class:'map-ground'}));
 root.append(svg('text',{x:22,y:26,class:'map-region'},snapshot.title));
 root.append(svg('path',{d:'M710 96 V38 M703 49 L710 38 L717 49',class:'map-compass'}),svg('text',{x:710,y:27,'text-anchor':'middle',class:'map-region'},'北'));
 for(const {state,x,y,description,uncertain} of points){
 const active=marked.has(state),selected=state===mapState,g=svg('g',{class:'map-node'+(active?' event':'')+(selected?' selected':'')+(uncertain?' uncertain':''),transform:'translate('+x+' '+y+')'});
 g.append(svg('circle',{r:22,class:'map-dot'}),svg('text',{y:1,'text-anchor':'middle','dominant-baseline':'middle',class:'map-name'},state));
 const terms=activeTerms(state,current);
 if(terms.length){
  const label=svg('text',{y:37,'text-anchor':'middle',class:'map-ruler'});
  const labelX=Math.max(0,50-x); // keep western-edge reign labels inside the map
  terms.forEach((t,i)=>label.append(svg('tspan',{x:labelX,dy:i?14:0},reignLabel(t,current))));
  g.append(label);
 }
 g.append(svg('title',{},state+'：'+description));svgButton(g,state+'，'+description+(active?'，本年選錄事件相關':''),()=>{mapState=state;renderAtlas();});root.append(g);}
 const point=points.find(p=>p.state===mapState),terms=activeTerms(mapState,current);
 detail.append(el('p',yearLabel(current)+' · '+mapState,'eyebrow'),el('h3',mapState+'｜'+point.description),el('p',snapshot.notes,'explore-note'),el('p',terms.length?'君位（試錄）：'+terms.map(t=>reignLabel(t,current)).join('、'):'君位尚未試錄。','explore-note'));
 for(const t of terms)detail.append(makeButton('查看 '+t.person,()=>selectPerson(t.person,true)));
 for(const story of stories){
  detail.append(el('h4',story.title),el('p',story.summary),el('p','涉及：'+story.states.join('、'),'explore-note'));
  if(story.sectionId){
   const source=el('a','閱讀紀事');source.href='./articles/'+encodeURIComponent(story.entryId)+'/#sec-'+encodeURIComponent(story.sectionId);detail.append(source,document.createTextNode('　'));
  }
  const archive=el('a','史事索引');archive.href='./events.html#'+encodeURIComponent(story.id);detail.append(archive);
 }
 if(!stories.length)detail.append(el('p','本年暫無人工選錄的地圖事件；請參考下方完整本年記事。','explore-note'));
}
const networkPresets={
zheng:{title:'鄭國宗室',positions:{'鄭武公':[215,50],'武姜':[545,50],'鄭莊公':[260,175],'共叔段':[630,175],'鄭昭公':[70,350],'鄭厲公':[200,350],'子亹':[330,350],'鄭子':[460,350],'公孫滑':[630,350]},families:[[['鄭武公','武姜'],['鄭莊公','共叔段']],[['鄭莊公'],['鄭昭公','鄭厲公','子亹','鄭子']],[['共叔段'],['公孫滑']]],edges:[],section:'鄭伯克段'},
qilu:{title:'齊魯婚姻',positions:{'齊僖公':[200,50],'魯惠公':[570,50],'齊襄公':[80,180],'文姜':[270,180],'魯桓公':[460,180],'魯隱公':[650,180],'魯莊公':[365,350]},families:[[['齊僖公'],['齊襄公','文姜']],[['魯惠公'],['魯桓公','魯隱公']],[['文姜','魯桓公'],['魯莊公']]],edges:[],section:'魯桓公'},
wei:{title:'衛國君位',positions:{'衛莊公':[380,50],'衛桓公':[135,180],'州吁':[380,180],'衛宣公':[625,180],'衛惠公':[535,350],'黔牟':[680,350]},families:[[['衛莊公'],['衛桓公','州吁','衛宣公']],[['衛宣公'],['衛惠公','黔牟']]],edges:[],section:'衛惠公'},
jin:{title:'晉與曲沃',height:710,positions:{'晉穆侯':[380,45],'晉文侯':[185,155],'曲沃桓叔':[590,155],'晉昭侯':[185,265],'曲沃莊伯':[590,265],'晉孝侯':[185,375],'曲沃武公':[590,375],'晉鄂侯':[185,485],'晉哀侯':[110,585],'晉侯緡':[300,585],'晉小子侯':[110,675]},families:[[['晉穆侯'],['晉文侯','曲沃桓叔']],[['晉文侯'],['晉昭侯']],[['曲沃桓叔'],['曲沃莊伯']],[['曲沃莊伯'],['曲沃武公']],[['晉昭侯'],['晉孝侯']],[['晉孝侯'],['晉鄂侯']],[['晉鄂侯'],['晉哀侯','晉侯緡']],[['晉哀侯'],['晉小子侯']]],edges:[],section:'曲沃代翼',note:'鄂侯與孝侯的親屬關係依正文主說（父子），另說為兄弟。'},
song:{title:'宋國宗室',positions:{'宋宣公':[200,65],'宋穆公':[560,65],'宋殤公':[200,205],'宋莊公':[560,205],'宋閔公':[560,350]},families:[[['宋宣公'],['宋殤公']],[['宋穆公'],['宋莊公']],[['宋莊公'],['宋閔公']]],edges:[['宋宣公','宋穆公','兄弟']],section:'宋華督'},
chu:{title:'楚國宗室',positions:{'楚武王':[380,80],'楚文王':[380,270]},families:[[['楚武王'],['楚文王']]],edges:[],section:'楚武稱王'},
zhou:{title:'周室',positions:{'周平王':[380,50],'周桓王':[380,205],'周莊王':[380,350]},families:[[['周桓王'],['周莊王']]],edges:[['周平王','周桓王','祖孫（中間一代省略）']],section:'桓莊周室'}
};
function drawFamilies(root,preset){
 for(const [parents,children] of preset.families||[]){
 const pp=parents.map(n=>preset.positions[n]),cc=children.map(n=>preset.positions[n]),x=pp.reduce((t,p)=>t+p[0],0)/pp.length,y=pp[0][1],mid=(y+22+cc[0][1]-22)/2;
 if(pp.length===2){root.append(svg('path',{d:'M'+(pp[0][0]+51)+' '+y+' H'+(pp[1][0]-51),class:'network-edge',fill:'none'}),svg('text',{x,y:y-8,'text-anchor':'middle',class:'network-label'},'夫妻'));}
 const xs=[x,...cc.map(p=>p[0])];root.append(svg('path',{d:'M'+x+' '+(y+(pp.length===1?22:0))+' V'+mid+' M'+Math.min(...xs)+' '+mid+' H'+Math.max(...xs)+cc.map(([cx,cy])=>' M'+cx+' '+mid+' V'+(cy-22)).join(''),class:'network-edge',fill:'none'}));
 }
}
function renderNetwork(){
 const root=$('personGraph'),modes=$('networkModes');root.replaceChildren();modes.replaceChildren();
 for(const [mode,title] of [['focus','目前人物'],...Object.entries(networkPresets).map(([k,v])=>[k,v.title])]){const b=makeButton(title,()=>{networkMode=mode;if(mode!=='focus'&&!Object.hasOwn(networkPresets[mode].positions,person)){selectPerson(Object.keys(networkPresets[mode].positions)[0]);}else renderNetwork();});b.setAttribute('aria-pressed',String(networkMode===mode));modes.append(b);}
 let positions={},edges=[],caption='';root.setAttribute('viewBox','0 0 760 '+(networkPresets[networkMode]?.height||440));
 if(networkMode==='focus'){
  const layout=focusLayout(person,neighbors(rel,person,'explore'));positions=layout.positions;edges=layout.edges;root.setAttribute('viewBox','0 0 760 '+layout.height);
  caption='中心為目前人物；連線文字表示對方與中心人物的關係。保留既有選錄的不同稱謂；有明確紀事連結者列於下方。';
 }else{const preset=networkPresets[networkMode];positions=preset.positions;edges=preset.edges;drawFamilies(root,preset);caption=preset.title+'：上為親代，下為子代；夫妻共同連線表示共同子女。'+(preset.note||'僅列選錄親屬。');}
 for(const [a,b,label] of edges){
  const [x1,y1]=positions[a],[x2,y2]=positions[b],dx=x2-x1,dy=y2-y1,len=Math.hypot(dx,dy)||1,ux=dx/len,uy=dy/len;
  const trim=Math.min(52,len*.24);root.append(svg('line',{x1:x1+ux*trim,y1:y1+uy*trim,x2:x2-ux*trim,y2:y2-uy*trim,class:'network-edge'}));
  root.append(svg('text',{x:(x1+x2)/2,y:(y1+y2)/2-7,'text-anchor':'middle',class:'network-label'},label.length>12?label.slice(0,11)+'…':label));
 }
 for(const [name,[x,y]] of Object.entries(positions)){const p=people.find(q=>q.name===name),g=svg('g',{class:'network-node'+(person===name?' selected':''),transform:'translate('+x+' '+y+')'});g.append(svg('rect',{x:-51,y:-22,width:102,height:44,rx:2}),svg('text',{y:-2,'text-anchor':'middle',class:'network-name'},name),svg('text',{y:13,'text-anchor':'middle',class:'network-state'},p?p.state:''));svgButton(g,'查看 '+name,()=>{selectPerson(name,false);});root.append(g);}
 if(!edges.length&&networkMode==='focus')root.append(svg('text',{x:380,y:300,'text-anchor':'middle',class:'map-region'},'關係尚待整理'));
 const cap=$('networkCaption');cap.textContent=caption;if(networkMode!=='focus'){const a=sourceLink(networkPresets[networkMode].section,' 閱讀相關紀事 →');if(a)cap.append(a);}
}

function renderChart(){
 const root=$('reignChart');root.replaceChildren();const windowYears=chartWindow({...succession,states:yearbook},current),width=windowYears.length;
 const lo=windowYears[0],hi=windowYears.at(-1);$('reignChartRange').textContent=yearLabel(lo)+'—'+yearLabel(hi)+'；交替年可並列';
 root.style.gridTemplateColumns='54px repeat('+width+',minmax(19px,1fr))';root.style.minWidth=(54+width*21)+'px';
 let row=2;const layouts=yearbook.map(s=>({state:s.state,...chartLanes(s.terms,windowYears)})).filter(s=>s.rows.length);
 for(const [i,y] of windowYears.entries())if(i===0||i===width-1||y%5===0){const x=el('span',String(Math.abs(y)),'chart-year');x.style.gridColumn=String(i+2);x.style.gridRow='1';root.append(x);}
 for(const s of layouts){const label=el('span',s.state,'chart-label');label.style.gridRow=row+' / '+(row+s.lanes);label.style.gridColumn='1';root.append(label);
  for(const {term:t,lane,first,last} of s.rows){const x=makeButton(t.label,()=>{selectYear(windowYears[first]);selectPerson(t.person,false);});x.className='reign-band'+(current>=t.from&&current<=t.to?' active':'');x.style.gridRow=String(row+lane);x.style.gridColumn=(first+2)+' / '+(last+3);x.title=t.person+'（'+yearLabel(t.from)+'—'+yearLabel(t.to)+'，試錄區段）';x.setAttribute('aria-label',x.title);root.append(x);}row+=s.lanes;
 }
 const selected=windowYears.indexOf(current);if(selected>=0){const marker=el('div',undefined,'reign-marker');marker.style.gridColumn=String(selected+2);marker.style.gridRow='1 / '+row;root.append(marker);}
}
// 固定國別次序；更替年舊君在上、新君在下，翌年以實際位置差向上接替。
let previousRulerYear=null;
function renderRulers(){
 const root=$('rulers'),covered=yearbook.some(s=>activeTerms(s.state,current).length);
 const adjacent=previousRulerYear!==null&&Math.abs(previousRulerYear-current)===1;
 const animate=adjacent&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 const past=new Map(),oldStates=new Map();
 if(animate){
  for(const cell of root.querySelectorAll('.ruler-state')){
   const oldKeys=[];
   for(const b of cell.querySelectorAll('[data-ruler-key]')){
    const key=b.dataset.rulerKey;oldKeys.push(key);
    past.set(key,b.getBoundingClientRect().top-cell.getBoundingClientRect().top);
   }
   oldStates.set(cell.dataset.state,oldKeys);
  }
 }
 const scroll=root.scrollLeft;
 root.replaceChildren();
 $('yearStatus').textContent=covered?'當年君位・《史記》年表國別（空白為尚未試錄；換君年依序上下列示）':'此年在列國君位試錄範圍之外，仍可閱讀年表記事。';
 if(covered)for(const state of yearbookStatesAt(succession,current)){
  const terms=activeTerms(state,current),cell=el('div',undefined,'ruler-state');
  cell.dataset.state=state;cell.append(el('b',state));
  const stack=el('div',undefined,'ruler-terms');
  if(!terms.length){const missing=el('span','—','ruler-missing');missing.title='君位尚未試錄';stack.append(missing);}
  for(const t of terms){const button=makeButton(reignLabel(t,current),()=>selectPerson(t.person,true));
   button.dataset.rulerKey=state+'|'+t.person+'|'+t.from;
   button.disabled=!people.some(x=>x.name===t.person);
   stack.append(button);
  }
  cell.append(stack);root.append(cell);
 }
 root.scrollLeft=scroll;
 if(animate)for(const cell of root.querySelectorAll('.ruler-state')){
  const old=oldStates.get(cell.dataset.state);if(!old)continue;
  const buttons=[...cell.querySelectorAll('[data-ruler-key]')],keys=buttons.map(b=>b.dataset.rulerKey);
  if(!old.length||old.join('|')===keys.join('|'))continue;
  for(const b of buttons){
   const before=past.get(b.dataset.rulerKey),after=b.getBoundingClientRect().top-cell.getBoundingClientRect().top;
   const dy=before===undefined?(current>previousRulerYear?12:-12):before-after;
   if(Math.abs(dy)>1&&typeof b.animate==='function')b.animate([{transform:'translateY('+dy+'px)',opacity:before===undefined?0:1},{transform:'translateY(0)',opacity:1}],{duration:280,easing:'cubic-bezier(.2,.75,.25,1)'});
  }
 }
 previousRulerYear=current;
}
function renderYear(){
const data=timeline.entries[current]||{};yearInput.value=current;jump.value=Math.abs(current);$('yearLabel').textContent=yearLabel(current);$('era').textContent=data.era||'尚未編入史書紀年';const ix=years.indexOf(current);$('prev').disabled=ix===0;$('next').disabled=ix===years.length-1;
renderRulers();
renderChart();renderAtlas();
const list=$('eventList');list.replaceChildren();const lines=(data.event||'').split(/\n/).map(s=>s.trim()).filter(Boolean);$('count').textContent=lines.length+' 條記事';if(!lines.length)list.append(el('p','本年記事尚未編錄。'));else for(const line of lines)list.append(el('p',line));
const links=$('yearLinks');links.replaceChildren();const a=el('a','在完整年表查看本年 →');a.href='./timeline.html?year='+current;links.append(a);const b=el('a','查詢史事索引 →');b.href='./events.html#event-year-'+(current<0?'bce-'+(-current):'ce-'+current);if(timeline.entries[current]?.event?.trim())links.append(b);
// Match distinctive exact names; these are discovery links, not asserted event identities.
const matched=people.filter(p=>p.name.length>=3&&lines.some(l=>l.includes(p.name)));for(const p of matched.slice(0,8)){const b=makeButton('探索 '+p.name,()=>selectPerson(p.name,true));links.append(b);}
}
function personGroups(){return [
['周',[['周平王',['周平王']],['周桓王',['周桓王']],['周莊王',['周莊王']]]],
['鄭',[['鄭武公',['鄭武公','武姜']],['鄭莊公',['鄭莊公','共叔段','公孫滑','祭仲']],['鄭昭公',['鄭昭公']],['鄭厲公',['鄭厲公']],['子亹',['子亹']],['鄭子',['鄭子']]]],
['魯',[['魯惠公',['魯惠公']],['魯隱公',['魯隱公']],['魯桓公',['魯桓公']],['魯莊公',['魯莊公']]]],
['齊',[['齊僖公',['齊僖公','文姜']],['齊襄公',['齊襄公']]]],
['衛',[['衛莊公',['衛莊公']],['衛桓公',['衛桓公']],['州吁',['州吁']],['衛宣公',['衛宣公']],['衛惠公',['衛惠公']],['黔牟',['黔牟']]]],
['楚',[['楚武王',['楚武王']],['楚文王',['楚文王']]]],
['宋',[['宋宣公',['宋宣公']],['宋穆公',['宋穆公']],['宋殤公',['宋殤公','華督']],['宋莊公',['宋莊公']],['宋閔公',['宋閔公']]]],
['晉',[['晉穆侯',['晉穆侯']],['晉文侯',['晉文侯']],['晉昭侯',['晉昭侯']],['晉孝侯',['晉孝侯']],['晉鄂侯',['晉鄂侯']],['晉哀侯',['晉哀侯','欒共子']],['晉小子侯',['晉小子侯']],['晉侯緡',['晉侯緡']]]],
['曲沃（晉國旁支）',[['曲沃桓叔',['曲沃桓叔','欒賓']],['曲沃莊伯',['曲沃莊伯']],['曲沃武公',['曲沃武公']]]]
];}

function initStory(){
 const ids=['storyDynasty','storyChronicle','storyEntry','storySection'],selects=ids.map($);
 const ds=site.dynasties.filter(d=>d.chronicles.some(c=>c.entries.length));
 function fill(select,rows,preferred){select.replaceChildren();for(const x of rows){const o=el('option',[x.name,x.title].filter(Boolean).filter((v,i,a)=>a.indexOf(v)===i).join(' · '));o.value=x.id;select.append(o);}if(rows.some(x=>x.id===preferred))select.value=preferred;}
 function update(level=0,initial=false){
  if(level===0)fill(selects[0],ds,ds[0]?.id);
  const d=ds.find(x=>x.id===selects[0].value);const cs=d?.chronicles.filter(c=>c.entries.length)||[];
  if(level<=1)fill(selects[1],cs,initial?cs.find(c=>c.entries.some(e=>e.title==='鄭伯莊公'))?.id:undefined);
  const c=cs.find(x=>x.id===selects[1].value),es=c?.entries||[];
  if(level<=2)fill(selects[2],es,initial?es.find(e=>e.title==='鄭伯莊公')?.id:undefined);
  const e=es.find(x=>x.id===selects[2].value),ss=e?.sections||[];
  if(level<=3)fill(selects[3],ss.map(s=>({...s,name:s.title})));
  const section=ss.find(x=>x.id===selects[3].value),root=$('personList');root.replaceChildren();
  $('storyTitle').textContent=section?.title||'尚無小紀事';
  const read=$('storyRead');read.hidden=!section;if(!section)return;read.href=link({...section,entry:e.id});
  const names=storyPeople[section.title]||[];for(const name of names){const p=profiles.find(x=>x.name===name);if(!p)continue;const item=el('article',undefined,'story-person');item.append(el('h4',name),el('p',p.state+' · '+p.role,'explore-note'),el('p',p.bio));const links=el('div',undefined,'story-person-links');const full=el('a','人物資料與關係 →');full.href='./people.html?name='+encodeURIComponent(name);links.append(full);if(people.some(x=>x.name===name)){const btn=makeButton('查看下方圖譜 ↓',()=>selectPerson(name,true));links.append(btn);}item.append(links);root.append(item);}
  if(!root.children.length)root.append(el('p','本節重要人物尚待整理。','explore-note'));
  const first=names.find(n=>people.some(p=>p.name===n));$('storyGraph').hidden=!first;if(first)selectPerson(first);else root.append(el('p','本節人物可由個別資料頁查閱；專屬家譜尚待整理。','explore-note')); 
 }
 selects.forEach((s,i)=>s.addEventListener('change',()=>update(i+1)));update(0,true);
}

function renderPeople(){
renderNetwork();
const p=people.find(x=>x.name===person),panel=$('personPanel');panel.replaceChildren();panel.append(el('p',p.state+' · 收錄人物','eyebrow'),el('h3',p.name,'person-title'),el('p',(p.aliases||[]).length?'別名：'+p.aliases.join('、'):'','explore-note'),el('p',p.bio));const primary=sourceLink(p.section,'閱讀相關紀事 →');const primarySource=sourceLink(p.section,'查閱本節史料 →',true);const refs=el('div',undefined,'explore-links');if(primary)refs.append(primary);if(primarySource)refs.append(primarySource);const full=el('a','完整人物資料 →');full.href='./people.html?name='+encodeURIComponent(p.name==='宋莊公'?'宋莊公':p.name==='宋殤公'?'宋殤公':p.name);refs.append(full);panel.append(refs);
const group=el('div',undefined,'relation-group');group.append(el('h3','人物關係'));const graph=el('div',undefined,'relations');for(const g of neighbors(rel,p.name,'explore')){const wrap=el('div');const btn=makeButton(g.name,()=>selectPerson(g.name));btn.append(el('small',g.label));wrap.append(btn);for(const ref of g.refs){const s=sections.find(s=>s.entry===ref.entryId&&s.id===ref.sectionId);if(s){const a=el('a','相關紀事：'+s.title);a.href=link(s);wrap.append(a);}}graph.append(wrap);}if(!graph.children.length)graph.append(el('p','關係尚待整理。','explore-note'));group.append(graph);panel.append(group);
const match=el('div',undefined,'relation-group');match.append(el('h3','正文中的相關段落'),el('p','依全名及較明確別名比對，結果供探索；不代表已完成逐筆人物辨識。','explore-note'));const ul=el('ul',undefined,'person-matches');const terms=[p.name,...(p.aliases||[]).filter(t=>t.length>=3)].filter(t=>!['姜氏','鄭伯','鄭子'].includes(t));for(const s of sections){const term=terms.find(t=>(s.body||'').includes(t));if(!term)continue;const i=s.body.indexOf(term),li=el('li'),a=el('a',s.entryTitle+' · '+s.title);a.href=link(s);li.append(a,el('p','…'+s.body.slice(Math.max(0,i-35),i+term.length+45).trim()+'…'));ul.append(li);}if(!ul.children.length)ul.append(el('li','未找到明確文字比對；可由上述相關紀事閱讀。'));match.append(ul);panel.append(match);
}
function renderSuccession(){
 const state=$('stateSelect').value,root=$('successionList');root.replaceChildren();const data=byState.get(state);if(!data)return;
 const familyKey={鄭:'zheng',齊:'qilu',魯:'qilu',衛:'wei',晉:'jin',曲沃:'jin',宋:'song',楚:'chu',周:'zhou'}[state],preset=networkPresets[familyKey];
 let family=$('successionFamily');if(!family){family=el('div');family.id='successionFamily';root.before(family);}family.replaceChildren();family.append(el('h3','宗室家譜'));
 if(preset){const sc=el('div',undefined,'visual-scroll'),g=svg('svg',{viewBox:'0 0 760 '+(preset.height||440),class:'network-svg',role:'group','aria-label':preset.title});drawFamilies(g,preset);
  for(const [a,b,label] of preset.edges){const [x,y]=preset.positions[a],[xx,yy]=preset.positions[b];g.append(svg('line',{x1:x,y1:y,x2:xx,y2:yy,class:'network-edge'}),svg('text',{x:(x+xx)/2,y:(y+yy)/2-8,'text-anchor':'middle',class:'network-label'},label));}
  for(const [name,[x,y]] of Object.entries(preset.positions)){const n=svg('g',{class:'network-node',transform:'translate('+x+' '+y+')'});n.append(svg('rect',{x:-51,y:-22,width:102,height:44,rx:2}),svg('text',{y:5,'text-anchor':'middle',class:'network-name'},name));svgButton(n,'查看 '+name,()=>selectPerson(name,true));g.append(n);}sc.append(g);family.append(sc,el('p',preset.note||'選錄親屬，非完整家譜。','explore-note'));
 }else family.append(el('p','專題家譜尚待整理；下方即位次序不表示血緣。','explore-note'));
 family.append(el('h3','已收錄君主間的直接關係'));
 const rulers=new Set(data.terms.map(t=>t.person)),pairs=rel.filter(r=>rulers.has(r.a)&&rulers.has(r.b));
 const list=el('ul',undefined,'person-matches');for(const r of pairs){const li=el('li',r.a+' → '+r.b+'：'+r.ab+'（反向：'+r.ba+'）');for(const ref of r.refs){const s=sections.find(s=>s.entry===ref.entryId&&s.id===ref.sectionId);if(s){const a=el('a',' '+s.title+' ↗');a.href=link(s);li.append(a);}}list.append(li);}
 if(list.children.length){const details=el('details');details.append(el('summary','展開 '+pairs.length+' 筆既有關係'),list);family.append(details);}else family.append(el('p','尚無已收錄的直接關係。','explore-note'));
 family.append(el('h3','即位次序（試錄區間）'));
 for(const [{term:t,returned},i] of successionRows(data).map((x,i)=>[x,i])){if(i)root.append(el('span','→','succession-arrow'));const x=makeButton('',()=>{selectYear(t.from);selectPerson(t.person,true);});x.append(el('b',t.label),el('small',yearLabel(t.from)+(t.from!==t.to?'—'+yearLabel(t.to):'')));if(returned)x.append(el('small','再次在位'));root.append(x);}
}
yearInput.addEventListener('input',()=>selectYear(Number(yearInput.value)));$('prev').addEventListener('click',()=>selectYear(years[years.indexOf(current)-1]));$('next').addEventListener('click',()=>selectYear(years[years.indexOf(current)+1]));$('go').addEventListener('click',()=>{if(!jump.value||!Number.isInteger(Number(jump.value))||Number(jump.value)<1){$('yearStatus').textContent='請輸入有效的西元前年份。';return;}const target=-Number(jump.value);if(!years.includes(target)){$('yearStatus').textContent='請選擇探索範圍內的年份；更早紀年可查閱完整年表。';return;}selectYear(target);});jump.addEventListener('keydown',e=>{if(e.key==='Enter')$('go').click();});initStory();$('stateSelect').addEventListener('change',renderSuccession);document.querySelectorAll('[data-zoom]').forEach(b=>b.addEventListener('click',()=>{const z=b.getAttribute('aria-pressed')!=='true';b.setAttribute('aria-pressed',String(z));b.textContent=z?'縮回全圖':'放大圖面';$(b.dataset.zoom).parentElement.classList.toggle('is-zoomed',z);}));renderYear();renderPeople();renderSuccession();if(requested!==0&&Number.isSafeInteger(requested)&&!years.includes(requested)){$('yearStatus').append(document.createTextNode(' 原指定年份不在探索範圍，'));const a=el('a','查看該年完整年表 →');a.href='./timeline.html?year='+requested;$('yearStatus').append(a);}
})().catch(e=>{document.getElementById('yearStatus').textContent='資料載入失敗，請重新整理或閱讀完整年表。';document.getElementById('personPanel').textContent='人物索引暫時無法載入。';console.error(e);});
