'use strict';
(async()=>{
const $=id=>document.getElementById(id), el=(tag,text,cls)=>{const x=document.createElement(tag);if(text!==undefined)x.textContent=text;if(cls)x.className=cls;return x;};
const states=['周','鄭','魯','齊','衛','楚','宋','晉','曲沃'], start=-722,end=-688;
const bands={
周:[['平王',-722,-720],['桓王',-720,-697],['莊王',-697,-688]],
鄭:[['莊公',-722,-701],['昭公',-701,-701],['厲公',-701,-697],['昭公',-697,-695],['子亹',-695,-694],['鄭子',-694,-688]],
魯:[['隱公',-722,-712],['桓公',-712,-694],['莊公',-694,-688]],
齊:[['僖公',-722,-698],['襄公',-698,-688]],
衛:[['桓公',-722,-719],['州吁',-719,-719],['宣公',-719,-700],['惠公',-700,-696],['黔牟',-696,-688],['惠公',-688,-688]],
楚:[['武王',-722,-690],['文王',-690,-688]],
宋:[['穆公',-722,-720],['殤公',-720,-710],['莊公',-710,-692],['閔公',-692,-688]]
};
bands.晉=[['鄂侯',-722,-718],['哀侯',-718,-709],['小子侯',-709,-705],['侯緡',-705,-688]];
bands.曲沃=[['莊伯',-722,-716],['武公',-716,-688]];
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
const rel=[
['鄭武公','夫人','武姜','夫','鄭伯克段'],['鄭武公','子','鄭莊公','父','鄭伯克段'],['鄭武公','子','共叔段','父','鄭伯克段'],['武姜','子','鄭莊公','母','鄭伯克段'],['武姜','子','共叔段','母','鄭伯克段'],['鄭莊公','弟','共叔段','兄','鄭伯克段'],['共叔段','子','公孫滑','父','衛州吁'],['鄭莊公','子','鄭昭公','父','鄭昭公與厲公'],['鄭莊公','子','鄭厲公','父','鄭昭公與厲公'],['鄭昭公','弟','鄭厲公','兄','鄭昭公與厲公'],['鄭昭公','弟','子亹','兄','鄭昭公與厲公'],['子亹','弟','鄭子','兄','鄭昭公與厲公'],['鄭莊公','大夫','祭仲','君主','鄭伯克段'],['周平王','孫','周桓王','祖父','周鄭交惡戰繻葛'],['周桓王','子','周莊王','父','魯桓公'],['魯隱公','弟','魯桓公','兄','魯隱公與攻許'],['魯桓公','夫人','文姜','夫','魯桓公'],['魯桓公','子','魯莊公','父','魯桓公'],['文姜','子','魯莊公','母','魯桓公'],['齊僖公','女','文姜','父','魯桓公'],['齊僖公','子','齊襄公','父','魯桓公'],['齊襄公','妹','文姜','兄','魯桓公'],['衛桓公','弟','州吁','兄','衛州吁'],['衛桓公','弟','衛宣公','兄','衛州吁'],['衛宣公','子','衛惠公','父','衛惠公'],['衛宣公','子','黔牟','父','衛惠公'],['楚武王','子','楚文王','父','楚武稱王'],['宋穆公','子','宋莊公','父','衛州吁'],['宋莊公','子','宋閔公','父',''],['宋穆公','姪','宋殤公','叔父','衛州吁']
];
rel.push(...[
['晉穆侯','子','晉文侯','父'],['晉穆侯','子','曲沃桓叔','父'],['晉文侯','子','晉昭侯','父'],['晉昭侯','子','晉孝侯','父'],['晉孝侯','子（主說）','晉鄂侯','父（主說）'],['晉鄂侯','子','晉哀侯','父'],['晉鄂侯','子','晉侯緡','父'],['晉哀侯','子','晉小子侯','父'],['曲沃桓叔','子','曲沃莊伯','父'],['曲沃莊伯','子','曲沃武公','父'],['曲沃桓叔','相','欒賓','君主'],['欒賓','子','欒共子','父'],['晉哀侯','臣','欒共子','君主']
].map(x=>[...x,'曲沃代翼']),['鄭莊公','子','子亹','父','鄭昭公與厲公'],['鄭莊公','子','鄭子','父','鄭昭公與厲公'],['魯惠公','子','魯隱公','父','魯隱公與攻許'],['魯惠公','子','魯桓公','父','魯隱公與攻許'],...['衛桓公','州吁','衛宣公'].map(n=>['衛莊公','子',n,'父','衛州吁']),['宋宣公','子','宋殤公','父','宋華督'],['宋宣公','弟','宋穆公','兄','宋華督']);
const personName=(state,name)=>['州吁','黔牟','子亹','鄭子'].includes(name)?name:state+name;
const [timeline,site,profiles,storyPeople,eventData]=await Promise.all(['timeline-data.json','site-data.json','people-data.json','story-people.json','assets/event-data.json'].map(async p=>{const r=await fetch('./'+p);if(!r.ok)throw Error(p);return r.json();}));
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
const requested=Number(new URLSearchParams(location.search).get('year'));
let current=years.includes(requested)?requested:years.includes(-707)?-707:years[0],person='鄭莊公';
const nearest=n=>years.reduce((a,b)=>Math.abs(b-n)<Math.abs(a-n)?b:a,years[0]);
function selectYear(n){if(!Number.isFinite(n))return;current=nearest(n);renderYear();}
function selectPerson(name,scroll=false){if(!people.some(p=>p.name===name))return;person=name;const preferred=Object.keys(networkPresets).find(k=>Object.hasOwn(networkPresets[k].positions,name));networkMode=preferred||'focus';if(scroll){$('storyGraph').hidden=false;$('storyGraph').scrollIntoView({behavior:'smooth'});}renderPeople();}
function makeButton(text,action){const b=el('button',text);b.type='button';b.addEventListener('click',action);return b;}

/* Illustrative relative geography, not historical boundaries or surveyed positions. */
const places={
'晉':[120,63,'翼；今山西南部一帶'],'曲沃':[190,105,'曲沃邑；晉國旁支封邑，非獨立諸侯國'],'周':[92,185,'王畿／洛邑一帶'],'鄭':[243,205,'新鄭一帶'],'衛':[307,80,'朝歌一帶'],
'宋':[445,218,'商丘一帶'],'魯':[578,140,'曲阜一帶'],'齊':[666,64,'臨淄一帶'],
'陳':[370,305,'宛丘一帶'],'蔡':[296,375,'上蔡一帶'],'楚':[95,405,'江漢及其附近；楚都地望存疑'],
'隨':[235,465,'漢東隨地一帶']
};
// 紀年以本站正文／年表為先，未明載者參《史記》卷十四〈十二諸侯年表〉。
// 君位區段含即位之年，與正式元年未必相同；不可直接以區段起點當元年。
const regnal={
 '周':{'平王':-770,'桓王':-719,'莊王':-696},
 '鄭':{'莊公':-743,'昭公':-696,'厲公':-700,'子亹':-694,'鄭子':-693},
 '魯':{'隱公':-722,'桓公':-711,'莊公':-693},
 '齊':{'僖公':-730,'襄公':-697},
 '衛':{'桓公':-734,'宣公':-718,'惠公':-699,'黔牟':-695},
 '楚':{'武王':-740,'文王':-689},
 '宋':{'穆公':-728,'殤公':-719,'莊公':-710,'閔公':-691},
 '晉':{'鄂侯':-723,'哀侯':-717,'小子侯':-708,'侯緡':-704},
 '曲沃':{'莊伯':-730,'武公':-715}
};
// 特例：州吁當年自立而被殺，未及正式改元；鄭昭公第一次即位亦未及元年。
// 衛惠公復位年依本站正文「與前通年凡十三年」，不另起元年。
const regnalOverrides={'衛':{'州吁':{'-719':'州吁（自立）'},'惠公':{'-688':'惠公十三年（復位）'}},'鄭':{'昭公':{'-701':'昭公（即位）','-697':'昭公（復位）'}}};
const numerals=['','一','二','三','四','五','六','七','八','九'];
function reignName(state,name,y){const special=regnalOverrides[state]?.[name]?.[y];if(special!==undefined)return special;const base=regnal[state]?.[name];if(base===undefined)return name+'（紀年待考）';if(y<base)return name+'（即位）';const n=y-base+1;const z=n===1?'元':n<10?numerals[n]:n<100?(n>=20?numerals[Math.floor(n/10)]:'')+'十'+numerals[n%10]:String(n);return name+z+'年';}
const atlasStories=eventData.events.map(e=>[e.year,e.title,e.states,e.summary,e]);
const ns='http://www.w3.org/2000/svg';
function svg(tag,attrs={},label){const n=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,String(v));if(label!==undefined)n.textContent=label;return n;}
function svgButton(g,label,action){g.setAttribute('role','button');g.setAttribute('tabindex','0');g.setAttribute('aria-label',label);g.addEventListener('click',action);g.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();action();}});}
let mapState='鄭',networkMode='zheng';
function renderAtlas(){
 const root=$('atlasMap'),detail=$('atlasDetail'),picks=$('atlasEvents');root.replaceChildren();detail.replaceChildren();picks.replaceChildren();
 for(const [y,t] of [...atlasStories].sort((a,b)=>a[0]-b[0])){const b=makeButton(yearLabel(y)+' '+t,()=>selectYear(y));b.setAttribute('aria-pressed',String(y===current));b.disabled=!years.includes(y);picks.append(b);}
 if(current<start||current>end){root.append(svg('text',{x:380,y:250,'text-anchor':'middle',class:'map-region'},'此年不在地圖試錄範圍'));detail.append(el('p','仍可使用本年記事與完整年表。'));return;}
 const story=atlasStories.find(x=>x[0]===current),marked=story?story[2]:[];
 root.append(svg('rect',{x:0,y:0,width:760,height:500,class:'map-ground'}));
 for(const [x,y,t] of [[34,32,'中原與東方諸國'],[32,340,'南方諸國'],[710,420,'東 →']])root.append(svg('text',{x,y,class:'map-region','text-anchor':x>700?'end':'start'},t));
 root.append(svg('path',{d:'M710 96 V38 M703 49 L710 38 L717 49',class:'map-compass'}),svg('text',{x:710,y:27,'text-anchor':'middle',class:'map-region'},'北'));
 for(const [state,[x,y,place]] of Object.entries(places)){
 const active=marked.includes(state),selected=state===mapState;const g=svg('g',{class:'map-node'+(active?' event':'')+(selected?' selected':'')+(state==='楚'?' uncertain':''),transform:'translate('+x+' '+y+')'});
 g.append(svg('circle',{r:22,class:'map-dot'}),svg('text',{y:1,'text-anchor':'middle','dominant-baseline':'middle',class:'map-name'},state));
 const names=(bands[state]||[]).filter(([,a,b])=>current>=a&&current<=b).map(([n])=>n);
 if(names.length)g.append(svg('text',{y:37,'text-anchor':'middle',class:'map-ruler'},names.map(n=>reignName(state,n,current)).join('／')));
 const title=svg('title',{},state+'：'+place+(names.length?'；'+names.join('、'):''));g.append(title);svgButton(g,state+'，'+place+(active?'，本年選錄事件相關':''),()=>{mapState=state;renderAtlas();});root.append(g);}
 const names=(bands[mapState]||[]).filter(([,a,b])=>current>=a&&current<=b).map(([n])=>n);
 detail.append(el('p',yearLabel(current)+' · '+mapState,'eyebrow'),el('h3',mapState+'｜'+places[mapState][2]),el('p',names.length?'君位（試錄）：'+names.map(n=>reignName(mapState,n,current)).join('、'):'君位尚未試錄。','explore-note'));
 for(const n of names){const name=personName(mapState,n);if(people.some(p=>p.name===name))detail.append(makeButton('查看 '+name,()=>selectPerson(name,true)));}
 if(story){detail.append(el('h4',story[1]),el('p',story[3]),el('p',marked.includes(mapState)?'此國與選錄事件有關。':'此國不在本則選錄事件之內。','explore-note'));const a=el('a','閱讀紀事 →');a.href='./articles/'+encodeURIComponent(story[4].entryId)+'/#sec-'+encodeURIComponent(story[4].sectionId);detail.append(a);const b=el('a','史事索引 →');b.href='./events.html#'+encodeURIComponent(story[4].id);detail.append(b);}else detail.append(el('p','本年暫無人工選錄的地圖事件；請參考下方完整本年記事。','explore-note'));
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
  positions[person]=[380,220];
  const neighbors=rel.filter(([a,,b])=>a===person||b===person).map(([a,r,b,reverse])=>[a===person?b:a,a===person?r:reverse]);
  neighbors.forEach(([name,label],i)=>{const angle=-Math.PI/2+i*2*Math.PI/neighbors.length;positions[name]=[380+285*Math.cos(angle),220+155*Math.sin(angle)];edges.push([person,name,label]);});
  caption='中心為目前人物；連線文字表示對方與中心人物的關係。逐筆出處見下方人物資料。';
 }else{const preset=networkPresets[networkMode];positions=preset.positions;edges=preset.edges;drawFamilies(root,preset);caption=preset.title+'：上為親代，下為子代；夫妻共同連線表示共同子女。'+(preset.note||'僅列選錄親屬。');}
 for(const [a,b,label] of edges){
  const [x1,y1]=positions[a],[x2,y2]=positions[b],dx=x2-x1,dy=y2-y1,len=Math.hypot(dx,dy)||1,ux=dx/len,uy=dy/len;
  const trim=Math.min(52,len*.24);root.append(svg('line',{x1:x1+ux*trim,y1:y1+uy*trim,x2:x2-ux*trim,y2:y2-uy*trim,class:'network-edge'}));
  root.append(svg('text',{x:(x1+x2)/2,y:(y1+y2)/2-7,'text-anchor':'middle',class:'network-label'},label));
 }
 for(const [name,[x,y]] of Object.entries(positions)){const p=people.find(q=>q.name===name),g=svg('g',{class:'network-node'+(person===name?' selected':''),transform:'translate('+x+' '+y+')'});g.append(svg('rect',{x:-51,y:-22,width:102,height:44,rx:2}),svg('text',{y:-2,'text-anchor':'middle',class:'network-name'},name),svg('text',{y:13,'text-anchor':'middle',class:'network-state'},p?p.state:''));svgButton(g,'查看 '+name,()=>{selectPerson(name,false);});root.append(g);}
 if(!edges.length&&networkMode==='focus')root.append(svg('text',{x:380,y:300,'text-anchor':'middle',class:'map-region'},'關係尚待整理'));
 const cap=$('networkCaption');cap.textContent=caption;if(networkMode!=='focus'){const a=sourceLink(networkPresets[networkMode].section,' 閱讀相關紀事 →');if(a)cap.append(a);}
}

function renderChart(){
const root=$('reignChart');root.replaceChildren();
for(let y=start;y<=end;y++)if(y===start||y===end||y%5===0){const x=el('span',String(-y),'chart-year');x.style.gridColumn=String(y-start+2);x.style.gridRow='1';root.append(x);}
if(current>=start&&current<=end){const m=el('div',undefined,'reign-marker');m.style.gridColumn=String(current-start+2);m.style.gridRow='1 / '+(2+states.length*3);root.append(m);}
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
$('yearStatus').textContent=covered?'當年君位（試錄；紀年依本站正文及《史記》年表，換君之年未改元者標即位）':'此年在列國君位試錄範圍之外，仍可閱讀年表記事。';
if(covered)for(const state of states){const d=el('div',undefined,'ruler-state');d.append(el('b',state));for(const [name] of bands[state].filter(([,a,b])=>current>=a&&current<=b)){const p=personName(state,name),button=makeButton(reignName(state,name,current),()=>selectPerson(p,true));button.disabled=!people.some(x=>x.name===p);d.append(button);}rulers.append(d);}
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
const p=people.find(x=>x.name===person),panel=$('personPanel');panel.replaceChildren();panel.append(el('p',p.state+' · 試錄人物','eyebrow'),el('h3',p.name,'person-title'),el('p',p.aliases.length?'別名：'+p.aliases.join('、'):'','explore-note'),el('p',p.bio));const primary=sourceLink(p.section,'閱讀相關紀事 →');const primarySource=sourceLink(p.section,'查閱本節史料 →',true);const refs=el('div',undefined,'explore-links');if(primary)refs.append(primary);if(primarySource)refs.append(primarySource);const full=el('a','完整人物資料 →');full.href='./people.html?name='+encodeURIComponent(p.name==='宋莊公'?'宋莊公':p.name==='宋殤公'?'宋殤公':p.name);refs.append(full);panel.append(refs);
const group=el('div',undefined,'relation-group');group.append(el('h3','人物關係'));const graph=el('div',undefined,'relations');for(const [a,r,b,reverse,src] of rel){if(a!==p.name&&b!==p.name)continue;const target=a===p.name?b:a,label=a===p.name?r:reverse;const wrap=el('div');const btn=makeButton(target,()=>selectPerson(target));btn.append(el('small',label));wrap.append(btn);const ref=sourceLink(src,'出處');if(ref)wrap.append(ref);graph.append(wrap);}if(!graph.children.length)graph.append(el('p','關係尚待整理。','explore-note'));group.append(graph);panel.append(group);
const match=el('div',undefined,'relation-group');match.append(el('h3','正文中的相關段落'),el('p','依全名及較明確別名比對，結果供探索；不代表已完成逐筆人物辨識。','explore-note'));const ul=el('ul',undefined,'person-matches');const terms=[p.name,...p.aliases.filter(t=>t.length>=3)].filter(t=>!['姜氏','鄭伯','鄭子'].includes(t));for(const s of sections){const term=terms.find(t=>(s.body||'').includes(t));if(!term)continue;const i=s.body.indexOf(term),li=el('li'),a=el('a',s.entryTitle+' · '+s.title);a.href=link(s);li.append(a,el('p','…'+s.body.slice(Math.max(0,i-35),i+term.length+45).trim()+'…'));ul.append(li);}if(!ul.children.length)ul.append(el('li','未找到明確文字比對；可由上述相關紀事閱讀。'));match.append(ul);panel.append(match);
}
function renderSuccession(){const state=$('stateSelect').value,root=$('successionList');root.replaceChildren();const familyKey={鄭:'zheng',齊:'qilu',魯:'qilu',衛:'wei',晉:'jin',曲沃:'jin',宋:'song',楚:'chu',周:'zhou'}[state],preset=networkPresets[familyKey];let family=$('successionFamily');if(!family){family=el('div');family.id='successionFamily';root.before(family);}family.replaceChildren();family.append(el('h3','宗室家譜'));const sc=el('div',undefined,'visual-scroll'),g=svg('svg',{viewBox:'0 0 760 '+(preset.height||440),class:'network-svg',role:'group','aria-label':preset.title});drawFamilies(g,preset);for(const [a,b,label] of preset.edges){const [x,y]=preset.positions[a],[xx,yy]=preset.positions[b];g.append(svg('line',{x1:x,y1:y,x2:xx,y2:yy,class:'network-edge'}),svg('text',{x:(x+xx)/2,y:(y+yy)/2-8,'text-anchor':'middle',class:'network-label'},label));}for(const [name,[x,y]] of Object.entries(preset.positions)){const n=svg('g',{class:'network-node',transform:'translate('+x+' '+y+')'});n.append(svg('rect',{x:-51,y:-22,width:102,height:44,rx:2}),svg('text',{y:5,'text-anchor':'middle',class:'network-name'},name));svgButton(n,'查看 '+name,()=>selectPerson(name,true));g.append(n);}sc.append(g);family.append(sc,el('p',preset.note||'選錄親屬，非完整家譜。','explore-note'),el('h3','即位次序（同步表試錄區間）'));bands[state].forEach(([name,a,b],i)=>{if(i)root.append(el('span','→','succession-arrow'));const person=personName(state,name),x=makeButton('',()=>{selectYear(a);selectPerson(person,true);});x.append(el('b',name),el('small',yearLabel(a)+(a!==b?'—'+yearLabel(b):'')));if(bands[state].slice(0,i).some(x=>x[0]===name))x.append(el('small','復位'));root.append(x);});}
yearInput.addEventListener('input',()=>selectYear(Number(yearInput.value)));$('prev').addEventListener('click',()=>selectYear(years[years.indexOf(current)-1]));$('next').addEventListener('click',()=>selectYear(years[years.indexOf(current)+1]));$('go').addEventListener('click',()=>{if(!jump.value||!Number.isInteger(Number(jump.value))||Number(jump.value)<1){$('yearStatus').textContent='請輸入有效的西元前年份。';return;}selectYear(-Number(jump.value));});jump.addEventListener('keydown',e=>{if(e.key==='Enter')$('go').click();});initStory();$('stateSelect').addEventListener('change',renderSuccession);document.querySelectorAll('[data-zoom]').forEach(b=>b.addEventListener('click',()=>{const z=b.getAttribute('aria-pressed')!=='true';b.setAttribute('aria-pressed',String(z));b.textContent=z?'縮回全圖':'放大圖面';$(b.dataset.zoom).parentElement.classList.toggle('is-zoomed',z);}));renderYear();renderPeople();renderSuccession();
})().catch(e=>{document.getElementById('yearStatus').textContent='資料載入失敗，請重新整理或閱讀完整年表。';document.getElementById('personPanel').textContent='人物索引暫時無法載入。';console.error(e);});