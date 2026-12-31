/* ===== drivers: you run the garage, they race. Everyone trains at once, and anyone on auto goes racing by themselves ===== */
const CREW=[
 {id:'robbie',n:'Robbie Tran',lv:1,fee:0,cut:0,c:['#ffa12b','#f4f1ea','band'],q:"I've watched heaps of videos about this.",t:'Self-starter',td:'Already knows how to race on auto',s:[25,25,25,25],al:1},
 {id:'maeve',n:'Maeve Colter',fee:1,cut:.08,c:['#d81e2c','#f4f1ea','slash'],q:'Point me at a straight bit.',t:'Sprinter',td:'Faster on street circuits',s:[33,24,22,28],ty:['circuit','final'],b:.028},
 {id:'lou',n:'Lou Faleafa',fee:1,cut:.08,c:['#1746ff','#ffc400','cap'],q:'No rush. Well. A bit of a rush.',t:'Tyre whisperer',td:'Tyres last longer, faster in endurance',s:[28,30,42,30],ty:['end'],b:.024,w:.65},
 {id:'ines',n:'Ines Duarte',fee:1,cut:.08,c:['#f4f1ea','#1b1d24','split'],q:'I do not crash. It is untidy.',t:'Ice cold',td:'Half the mistakes',s:[35,48,32,38],e:.5},
 {id:'sunny',n:'Sunny Park',fee:1,cut:.08,c:['#1fc7a0','#ff4a9e','bolt'],q:'I delivered pizzas down here. In a van. Faster.',t:'City rat',td:'Faster downtown',s:[42,36,30,34],ty:['city'],b:.03},
 {id:'dex',n:'Dex Holloway',fee:1,cut:.08,c:['#9b5cff','#ffe45e','stars'],q:'Are we filming this?',t:'Showboat',td:'Quicker but messier, and sponsors pay 25% more',s:[50,30,36,44],b:.022,ty:['circuit','city','end','final'],e:1.7,spon:1.25},
 {id:'nan',n:'Nan Whitlock',fee:1,cut:.08,c:['#2b2320','#c98b4a','checker'],q:"Retired twice. Didn't take.",t:'Closer',td:'Flies in the last quarter. Trains slowly',s:[54,50,40,60],late:.03,learn:.6}];
/* waiting in space, better every time. They can train past everyone from Earth by x points. sx: the level they turn up at, p: what they cost before space prices */
const SCREW=[
 {id:'vega',n:'Vega Okafor',sx:1,x:4,p:3500,cut:.08,c:['#22e0ff','#1b1d24','band'],q:'I learnt to drive before I learnt to walk. There was no floor.',t:'Station kid',td:'Faster in technical races',ty:['city'],b:.03},
 {id:'juno',n:'Juno Strand',sx:4,x:8,p:9000,cut:.08,c:['#ff7ae0','#f4f1ea','slash'],q:'Six hours in a pod is a nap.',t:'Long hauler',td:'Faster in endurance, wears less',ty:['end'],b:.028,w:.65},
 {id:'kip',n:'Kip Marlowe',sx:8,x:12,p:24000,cut:.08,c:['#8dff5a','#1746ff','bolt'],q:'Is that the throttle? Good.',t:'Test pilot',td:'Quicker everywhere, but messy',ty:['circuit','city','end','final'],b:.022,e:1.5},
 {id:'tansy',n:'Tansy Voss',sx:12,x:16,p:52000,cut:.08,c:['#f4f1ea','#9b5cff','split'],q:'Panic is a choice. I chose no.',t:'Zero G',td:'Half the mistakes',e:.5},
 {id:'bash',n:'Bash Ferreira',sx:16,x:20,p:130000,cut:.08,c:['#ff5c39','#ffe45e','checker'],q:'They named a crater after me. I was there at the time.',t:'Full burn',td:'Faster on fast circuits',ty:['circuit','final'],b:.032},
 {id:'nine',n:'Unit Nine',sx:20,x:24,p:230000,cut:0,c:['#c9d0d8','#22e0ff','cap'],q:'I do not get tired. I have been told to say I get tired.',t:'Machine',td:'Takes no cut, half the wear',w:.5,e:.7},
 {id:'echo',n:'Echo Lindqvist',sx:24,x:28,p:380000,cut:.08,c:['#1b1d24','#22e0ff','stars'],q:'You will hear me about a second after I pass.',t:'Closer',td:'Flies in the last quarter',late:.035},
 {id:'halley',n:'Halley Quist',sx:28,x:32,p:620000,cut:.08,c:['#ffd23f','#7a1030','bolt'],q:'I come around once in a lifetime. This is it.',t:'Legend',td:'Quicker everywhere',ty:['circuit','city','end','final'],b:.025}];
let HN=0;const FRK=.0004,FR0=35;
const CBY=Object.fromEntries([...CREW,...SCREW].map(c=>[c.id,c])),DK=['skill','focus','stamina','nerve'],SEATS=l=>isNG()?4:l<5?1:l<9?2:l<12?3:4,SEATL=[1,5,9,12];
const mkCrew=id=>{const c=CBY[id];return{id,dr:Object.fromEntries(DK.map((k,i)=>[k,(c.s||[CAP,CAP,CAP,CAP])[i]])),tr:{stat:'auto',acc:0},fresh:100,al:c.al||0,auto:c.fee||c.sx?1:0,r:0,w:0}};
/* S.dr and S.tr always point at whoever is in the car */
function seat(i){S.act=i;S.dr=S.crew[i].dr;S.tr=S.crew[i].tr;return S}
function fixCrew(o){if(!o.crew||!o.crew.length){const c=mkCrew('robbie');if(o.dr)c.dr=o.dr;if(o.tr)c.tr=o.tr;c.r=o.races||0;c.w=o.wins||0;o.crew=[c]}o.crew=o.crew.filter(c=>CBY[c.id]);o.act=clamp(o.act||0,0,o.crew.length-1);o.dr=o.crew[o.act].dr;o.tr=o.crew[o.act].tr;return o}
const cur=()=>S.crew[S.act],fn=id=>CBY[id].n.split(' ')[0];
/* what a driver brings to one race: pace, mistakes, tyre wear, late charge */
/* pro cars are specialists, so their own kind of road is worth twice as much */
const HOME=.035,homeOf=f=>f.cl==3||S&&S.ng&&f.cl==2?.075:HOME,homeK=(f,race)=>FRAMES[f]&&FRAMES[f].hm&&(FRAMES[f].hm==race.ty)?homeOf(FRAMES[f]):0;
/* second time round, the street gets blown away. That's the point of starting fresh */
const RERUN=.05;
function perk(c,race,f=S.frame){const d=CBY[c.id];return{m:1+(d.b&&d.ty.includes(race.ty)?d.b:0)+(100-FR0)*FRK+homeK(f,race)+((race.t||1)==1&&S.leg.runs&&!S.ng?RERUN:0),e:d.e||1,w:d.w||1,late:d.late||0}}
const pkEst=(p,race)=>p.m*(1+p.late*.25)*(1+race.wear*.18*(1-p.w))*(1+(1-p.e)*.006);
/* helmets stand in for portraits */
function helm(id,s=56){const[a,b,p]=CBY[id].c,k='h'+id+(++HN),P={band:`<path d="M8 25q24-13 48 0v7q-24-12-48 0z" fill="${b}"/>`,slash:`<path d="M34 5l10 2-16 50H16z" fill="${b}"/>`,cap:`<path d="M12 24Q16 6 33 6t23 18q-22-9-44 0z" fill="${b}"/>`,split:`<path d="M33 5q24 1 24 27v24H33z" fill="${b}"/>`,bolt:`<path d="M38 5L20 30h11l-7 27 23-33H35l9-19z" fill="${b}"/>`,stars:[[20,18],[36,11],[49,22],[17,47],[30,53]].map(([x,y])=>`<path d="M${x} ${y-5}l1.600 3.500 3.800.4-2.800 2.600.8 3.700-3.400-1.900-3.400 1.900.8-3.700-2.800-2.600 3.800-.4z" fill="${b}"/>`).join(''),checker:[0,1,2,3,4,5,6].map(i=>`<path d="M${8+i*7} ${i%2?10:17}h7v7h-7zM${8+i*7} ${i%2?48:55}h7v5h-7z" fill="${b}"/>`).join('')}[p];
 return `<svg class="helm" width="${s}" height="${s}" viewBox="0 0 64 64" aria-hidden="true"><defs><clipPath id="${k}"><path d="M32 5C16 5 7 16 7 32v13q0 5 4 8l6 6h26q7 0 11-5 4-6 4-22Q58 5 32 5z"/></clipPath></defs><g clip-path="url(#${k})"><rect width="64" height="64" fill="${a}"/>${P}<path d="M0 44h64v20H0z" fill="#000" opacity=".16"/><path d="M14 9q10-5 20-3-12 3-19 13z" fill="#fff" opacity=".4"/></g><path d="M22 27q18-6 37-1l-1 13q-18 5-34 1-4-5-2-13z" fill="#0b0d12" stroke="#00000055" stroke-width="2"/><path d="M27 29q12-3 24-1l-3 4q-10-2-19 0z" fill="#7ed6ff" opacity=".55"/></svg>`}
