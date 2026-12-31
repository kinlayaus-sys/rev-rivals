/* ===== act 2: the club, and starting fresh ===== */
/* club() is anywhere past the street. pro() is the pro scene only */
const club=()=>S.league>1,isC=f=>FRAMES[f].cl>1,cls=(f=S.frame)=>FRAMES[f].cl||1,partsFor=(f=S.frame)=>PARTS.filter(p=>(!p.p||(p.cl||1)==cls(f))&&(!p.rare||rareOn(p))&&(!p.only||p.only==baseOf(f))).map(p=>pv(p.id,f)),shopL=()=>partsFor().filter(p=>p.p&&!p.rare);
const STREETC=['gti','muscle','wedge'],CLUBC=['sedan','rally','gt','proto'];
/* what survives a fresh start lives in S.leg and nowhere else */
const newLeg=()=>({v2:1,kit:{},pts:0,earned:0,r:{},runs:0,best:0,times:[],paint:[]});
const PTS=[0,0,0,0,0,0,0,1,2,6,9,12,14,17,19,21,23,26,34,42,52,64,78,94,112,132,154,178,204,232,262],/* space keeps paying: 31 is worth a little more than 30, and 60 a bit under three times that */ptsAt=l=>l>30?262+Math.round(8*(l-30)+.22*(l-30)**2):PTS[l]||0,ptsOf=l=>ptsAt(lvT(l)),ptsNow=()=>Math.max(0,ptsOf(lvl())-(S.s0?ptsAt(S.s0):0))+(S.leg.runs?0:3),/* a run that started further up only counts once it has earned something */canFresh=()=>!!S&&!!(S.ng||S.cleared)&&(!S.s0||ptsNow()>0);
/* everything here means you earn more as you go. Nothing hands you a head start. Small steps, plenty of them.
   at: how many resets before it's on offer */
const T10=[1,1,2,2,3,3,4,4,5,5],BON=[
 {id:'cash',n:'Big Money',end:1,d:r=>(r<10?15:5)+'% more prize money'},
 {id:'name',n:'Big Name',end:1,d:r=>r<10?'15% more street cred, and 5% more money':'5% more street cred, and 2% more money'},
 {id:'works',n:'Works Tuning',end:1,d:r=>'Every stat on every car up '+(r<5?2:1)+'%'},
 {id:'hands',n:'Old Hands',c:T10,d:'Drivers train 10% faster'},
 {id:'ceil',n:'Higher Ceiling',c:[3,4,5,6,7,8],d:'Drivers can train 3 points further'},
 {id:'shift',n:'Long Shift',c:[2,2,3,3,4,4,5],d:'Autos hold full pace 30 more minutes when you leave the game open and walk away'},
 /* only on show once you've reached the pros */
 {id:'quick',vis:()=>S.leg.vel||S.cup2||S.ng,n:'Short Season',c:[10,14,18,22,28,34,40,48,56,65],d:'Seasons finish 5% sooner'},
 /* one-off perks. They turn up one at a time, at later resets */
 {id:'over',pk:1,at:4,n:'Overdrive',c:[30],d:'The boss beater. Nitro at every gate, not just one or two a race. Each burst is about half as strong, and mistakes are more likely'},
 {id:'salv',pk:1,at:6,n:'Salvage',c:[30],d:'Win a race and there\'s a 1 in 5 chance you keep a part off a rival\'s car'},
 {id:'nite',pk:1,at:8,n:'Night Shift',c:[40],d:'Autos can bank four levels of cred while the game is closed, not two'},
 {id:'loyal',pk:1,at:10,n:'Loyalty',c:[60],d:'One driver keeps everything they\'ve learnt when you start fresh'}];
/* you can't rep up past a boss. The level he or she turns up at is as far as you go until they're beaten: 7 Ghost, 15 Velvet, 26 Zero. A save already past one stays where it is */
const bossLv=(o=S)=>!o.cleared?7:!o.cup2?15:!o.cup3?26:0,gateLv=(o=S)=>bossLv(o)&&Math.max(bossLv(o),o.lv||1),repRoom=()=>Math.max(0,(gateLv()?REPL[gateLv()]||1/0:1/0)-S.rep),addRep=n=>{const g=Math.min(n,repRoom());S.rep+=g;return g};
/* beating Zero raises the ceiling on the rewards themselves */
const BX={hands:[6,7,8,9,10,12,14,16,18,20],ceil:[9,11,13,15]};
/* Big Money, Big Name and Works Tuning never run out: 1 to 5 points for the first ten, then one point dearer every five. The rest stop. undefined = full */
const bcost=(b,r=lg(b.id))=>b.end?r<10?T10[r]:6+Math.floor((r-10)/5):(S&&S.leg&&S.leg.ng&&BX[b.id]?b.c.concat(BX[b.id]):b.c)[r],bmax=b=>b.end?0:(S&&S.leg&&S.leg.ng&&BX[b.id]?BX[b.id].length:0)+b.c.length;
/* what a level is worth in all: 15% a level for ten, then 5%. Cars: 2% on every stat for five, then 1% */
/* PTK: what every point ever earned adds. BGK: a level of Big Money or Big Name, for the first ten and after */
const PTK=.015,BGK=[.15,.05],big=id=>BGK[0]*Math.min(10,lg(id))+BGK[1]*Math.max(0,lg(id)-10),worksK=()=>1+.02*Math.min(5,lg('works'))+.01*Math.max(0,lg('works')-5);
const lg=id=>(S&&S.leg&&S.leg.r[id])||0,allK=()=>!S||!S.leg?1:1+PTK*S.leg.earned;
const perkOn=id=>!!lg(id),overOn=()=>perkOn('over')&&!S.odOff;
const cashK=()=>allK()*(1+big('cash')+big('name')/3),repK=()=>allK()*(1+big('name')),legT=()=>allK()*(1+.1*lg('hands')),halfK=k=>1+(k-1)*.5;
const setCap=()=>{CAP=Math.min(100,70+3*lg('ceil'))};
const hasPaint=id=>S.leg.paint.includes(id)||(id=='r6'?!!S.cleared:id=='r15'?!!S.cup2:id=='r23'?!!S.cup3:recOf(id).w>=5);
const newGuy=id=>{const c=mkCrew(id);if(id!='robbie'){const l=lvl(),t=l<9?32:l<12?50:l<15?58:66,a=DK.reduce((x,k)=>x+c.dr[k],0)/4;for(const k of DK)c.dr[k]=Math.round(c.dr[k]*t/a)}{const d=S&&S.leg.loyD;if(d&&d.id==id)for(const k of DK)c.dr[k]=Math.max(c.dr[k],d.dr[k])}for(const k of DK)c.dr[k]=Math.min(CAP,c.dr[k]);return c};
const kit=k=>!!(S&&S.leg.kit[k]);
/* Skip: free after two resets, on any road you've already won. Not for bosses. Space keeps its own list */
const wonL=()=>S.leg[S.ng?'wonN':'won']=S.leg[S.ng?'wonN':'won']||{},skipOn=()=>!!S&&S.leg.runs>=2,canSkip=m=>skipOn()&&!m.boss&&!!wonL()[m.tid||m.id];
function fixAct2(o){/* New Game+ became space, the second half of the same climb. A run that was in it carries on up there, at space prices */if(o.ng&&!o.sx){o.sx=1;o.cash=Math.round(o.cash/3*NGT.c);o.rep=Math.round((o.rep||0)/2.5);o.gs={w:0,l:0};o.board=[]}if(o.leg)delete o.leg.e0;
 if(o.pc&&!o.pcs)o.pcs={t:o.pc};delete o.pc;delete o.tm3;o.sl=o.sl||[];if(o.ssn&&o.ssn.v==3&&!o.sl.length)o.sl=[ssV3(o.ssn)];delete o.ssn;o.sl=o.sl.filter(q=>q&&q.v==4&&(o.crew||[]).some(c=>c.id==q.id));/* Race Radio is free now: its points come back */if(o.leg&&o.leg.r&&o.leg.r.radio){o.leg.pts+=6;delete o.leg.r.radio;o.leg.rf=1}if(o.leg&&o.leg.kit)delete o.leg.kit.skip;/* skip and 4x used to come free */if(o.leg&&!o.leg.kit)o.leg.kit=o.races||o.leg.runs?{ff:1}:{};const v1=o.leg&&!o.leg.v2;o.leg=Object.assign(newLeg(),o.leg||{});/* the rewards were reworked: every point you ever earned is back in your hand */if(v1){if(o.leg.runs){o.leg.pts=o.leg.earned;o.leg.r={};o.leg.rf=1}}o.league=o.cleared?(o.league||1):1;o.on=o.on||0;delete o.sea;/* nobody is away without a season or a trip to be on */for(const c of o.crew||[]){if(c.ssn==1&&!o.sl.some(q=>q.id==c.id)||c.ssn==2&&!c.trip)delete c.ssn}fixKills(o);return o}
/* moving between the street and the club keeps the right car in the bay */
const hasC=()=>[...CLUBC,'ghost'].some(f=>S.owned[f]),hasP=()=>[...PROC,'velvet','zero'].some(f=>S.owned[f]&&!awayCar(f));
/* every driver has a car of their own. Pick a driver and you get their car, and whichever league it races in */
const carFor=c=>c===cur()?S.frame:c.car||null;
const fits=(f,id)=>!FRAMES[f].own||FRAMES[f].own==id;
function fixCars(o){const me=o.crew[o.act],used=[o.frame];me.car=o.frame;for(const c of o.crew)if(c!==me){if(!c.car||!o.owned[c.car]||used.includes(c.car)||!fits(c.car,c.id))c.car=null;else used.push(c.car)}
 for(const c of o.crew)if(!c.car){const f=Object.keys(FRAMES).filter(f=>o.owned[f]&&!used.includes(f)&&fits(f,c.id)).sort((a,b)=>!!FRAMES[b].own-!!FRAMES[a].own||FRAMES[b].lv-FRAMES[a].lv)[0];if(f){c.car=f;used.push(f)}}return o}
/* the best shop parts for a car at a level, fitted and ready */
function kitFor(f,l,skip=[],lv=1){const parts=stockParts(),eq=stockEq();for(const[sl]of SLOTS){if(skip.includes(sl))continue;const p=partsFor(f).filter(p=>p.slot==sl&&p.p&&!p.rare&&p.u<l).sort((a,b)=>b.p-a.p)[0];if(p){parts[p.id]=lv;eq[sl]=p.id}}return{parts,eq}}
const hisKit=f=>isC(f)?kitFor(f,lvl()-2):kitFor(f,5,[],2);
const GKIT=()=>kitFor('ghost',8,['aero','brakes','cooling']);
const FEES=[0,0,20000,35000],feeOf=d=>d.sx?d.p*NGT.c:S.crew.length<2?0:Math.round((FEES[S.crew.length]||35000)*(S.ng?NGT.c:1)*(S.old&&S.old[d.id]&&S.old[d.id].x?.2:1));
/* the order drivers turn up in, shuffled every run. The first asks to join, then it's a pick of two or three */
const shuf=()=>{const a=CREW.filter(c=>c.fee).map(c=>c.id);for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const around=()=>S.ord.filter(k=>!S.crew.some(c=>c.id==k)),joiner=()=>!S.ng&&S.crew.length<2&&lvl()>=5?around()[0]:null,cands=()=>S.ng?spaceC().slice(-2).reverse():lvl()<9||S.crew.length<2?[]:around().slice(0,lvl()<12?2:3);
/* in space: whoever is up here, better than the worst of yours, and not already yours. The garage has four seats, so a new driver takes over from the slowest */
const xOf=c=>CBY[c.id].x||0,capOf=c=>CAP+xOf(c),dSum=c=>DK.reduce((a,k)=>a+c.dr[k],0),swapOut=()=>S.crew.length<4?null:S.crew.filter(c=>!c.ssn).sort((a,b)=>dSum(a)-dSum(b))[0]||null,spaceC=()=>{const o=swapOut();return SCREW.filter(d=>d.sx<=lvl()&&!S.crew.some(c=>c.id==d.id)&&(S.crew.length<4||o&&d.x>xOf(o))).map(d=>d.id)};
function hireSpace(id){const d=CBY[id],o=swapOut();S.cash-=feeOf(d);const c=mkCrew(id);for(const k of DK)c.dr[k]=CAP+d.x-6;c.al=o?Math.max(2,o.al||0):3;c.auto=1;if(o){c.car=carFor(o);const i=S.crew.indexOf(o),me=o===cur();S.old=S.old||{};delete o.job;S.crew[i]=c;if(me){seat(i)}if(S.two)for(const k in S.two)if(S.two[k]==o.id)S.two[k]=id;if(S.leg.loy==o.id)delete S.leg.loy}else{c.car=null;S.crew.push(c)}fixCars(S);NM=null;BBK='';return c}
/* a new driver arrives in their own car, set up for about where you are */
function hireGuy(id){const d=CBY[id];if(d.sx)return hireSpace(id);const club_=S.crew.length>1,f=(club_?'x_':'y_')+id;S.cash-=feeOf(d);S.old=S.old||{};const c=S.old[id]||newGuy(id);delete S.old[id];delete c.job;delete c.car;if(club_){c.al=Math.max(2,c.al||0);c.auto=1;c.x=1}S.owned[f]=1;S.cars=S.cars||{};S.cars[f]=S.cars[f]||{...hisKit(f),paint:d.c[0],cos:{}};c.car=f;S.crew.push(c);fixCars(S);return c}
/* what they'd be worth to you today */
function guyScore(id){if(CBY[id].sx){const o=swapOut(),c=mkCrew(id);for(const k of DK)c.dr[k]=CAP+CBY[id].x-6;return score(c,o&&carFor(o)||S.frame)}const f='x_'+id,o=(S.cars||{})[f];S.cars=S.cars||{};if(!o)S.cars[f]={...hisKit(f),paint:CBY[id].c[0],cos:{}};const v=score((S.old||{})[id]||newGuy(id),f);if(!o)delete S.cars[f];return v}
/* do something as if this driver and car were in front */
function withCar(c,fn){if(c===cur())return fn();const f=carFor(c),k={frame:S.frame,eq:S.eq,parts:S.parts,dr:S.dr,league:S.league,board:S.board,act:S.act};S.cars=S.cars||{};S.cars[f]=S.cars[f]||{parts:stockParts(),eq:stockEq(),paint:S.paint,cos:{}};const q=S.cars[f];Object.assign(S,{frame:f,eq:q.eq,parts:q.parts,dr:c.dr,league:cls(f),board:[],act:S.crew.indexOf(c)});try{return fn()}finally{Object.assign(S,k);BBK=''}}
/* everything worth buying for one car with the cash in hand */
function planFor(c){return withCar(c,()=>{const e=S.eq,p=S.parts,m=S.cash,from=score();S.eq={...e};S.parts={...p};BBK='';let b,n=0;while(n<40&&(b=bestBuy())){S.cash-=b.c;S.parts[b.p.id]=b.to;S.eq[b.p.slot]=b.p.id;n++}const o={n,cost:m-S.cash,from,to:score(),eq:S.eq,parts:S.parts};S.eq=e;S.parts=p;S.cash=m;BBK='';return o})}
function planBuy(c){const o=planFor(c);if(!o.n)return o;S.cash-=o.cost;if(c===cur()){S.eq=o.eq;S.parts=o.parts}else{const q=S.cars[carFor(c)];q.eq=o.eq;q.parts=o.parts}BBK='';return o}
/* once you've started fresh, one tap fits everything worth having: the front car first, then whoever is next quickest */
const fast=()=>!!(S.leg.runs&&S.races>0);
/* money to leave alone: a driver's fee while a seat is open. Can't cover it yet? Then half goes in the tin */
const tin=()=>{if(S.ng||S.crew.length<2||S.crew.length>=SEATS(lvl())||!cands().length)return 0;const f=feeOf(CBY[cands()[0]]);return S.cash>=f?f:Math.round(S.cash/2)};
/* the front car, then anyone racing in the same class or better. No late money into a street car that's about to be left behind */
const buyFor=()=>[cur(),...S.crew.filter(c=>c!==cur()&&!c.ssn&&carFor(c)&&cls(carFor(c))>=cls()&&!(cls()==1&&lvl()>5)).sort((x,y)=>score(y)-score(x))];
const lessTin=fn=>{const t=tin();S.cash-=t;BBK='';try{return fn(t)}finally{S.cash+=t;BBK=''}};
let ABK='',ABV=false;/* asked every second, so only worked out again when something changed */
const anyBuy=()=>{const k=[S.cash,S.lv,S.act,S.frame,lvlF()>=.5,JSON.stringify([S.eq,S.parts,Object.keys(S.sp.sg),S.crew.map(c=>[c.id,c.car]),Object.values(S.cars||{}).map(q=>q.eq)])].join();if(k!=ABK){ABK=k;const b=BBK,v=BBV;ABV=lessTin(()=>buyFor().some(c=>c===cur()?bestBuy():withCar(c,()=>bestBuy())));BBK=b;BBV=v}return ABV};
function buyAll(){return lessTin(t=>{let n=0,cost=0,tr=0;const a=score(),L=buyFor();for(const c of L){const o=planBuy(c);n+=o.n;cost+=o.n?o.cost:0}/* then a coach, with a share of what's left */for(const c of L){const q=coachUp(c,S.cash*(c===cur()?.25:.08));tr+=q.n;cost+=q.p}return{n,cost,a,tr,t,b:score()}})}
/* the level a driver races at. Your quickest pair race at your level, the rest where they stand a chance, unless you say otherwise */
const FLV=new Map();
function fitLv(c){const n=cls(carFor(c)),l=lvl(),lo=n==3?Math.min(15,l):n==2?Math.min(8,l):1,k=[c.id,score(c),l,n].join();if(FLV.has(k))return FLV.get(k);const T=RACES.find(t=>(t.t||1)==n),rv=RIV.filter(v=>(v.t||1)==n&&v.lv<99).slice(0,3).map(v=>v.id);let L=l;while(L>lo&&gap({...T,rv,idx:n==3?Math.max(14,L-.5):n==2?Math.max(7,L-.5):Math.max(0,L-.5)},c)<8)L--;if(FLV.size>200)FLV.clear();FLV.set(k,L);return L}
function raceLv(c=cur()){const l=lvl(),f=carFor(c);if(c.rl)return Math.min(c.rl,l);if(!f||S.races<1||S.crew.length<2)return l;const s=score(c);return S.crew.some(q=>q!==c&&carFor(q)&&cls(carFor(q))==cls(f)&&score(q)>s+35)?fitLv(c):l}
/* each side keeps its own races, boss score and difficulty, so hopping across wins you nothing */
function flip(n){const o=S.league||1;if(n==o)return;S.side=S.side||{};S.side[o]={board:S.board,bf:S.bf,gs:S.gs,diff:S.diff||0,bi:S.bi};const b=S.side[n];S.board=b?b.board:[];S.bf=b?b.bf:0;S.gs=b?b.gs:{w:0,l:0};S.bi=b?b.bi:0;S.diff=b?b.diff:n==2&&!S.leg.runs||n==3&&!titles()?-1:0;S.league=n;NM=null}
function pick(i){const c=S.crew[i];if(!c||c===cur()||!c.car||c.ssn)return;S['last'+cls()]=cur().id;{const t=S.two,k=cls(c.car);if(t&&t[k]==c.id)t[k]=cls()==k?cur().id:null}cur().car=S.frame;seat(i);switchCar(c.car);S['last'+cls()]=c.id;flip(cls());NM=null}
/* give a driver a car. If someone has it, they swap */
function assign(T,f){const old=carFor(T);if(old==f||!fits(f,T.id))return;const O=S.crew.find(c=>carFor(c)==f),ok=O&&old&&fits(old,O.id);if(T.ssn||O&&O.ssn||awayCar(f))return;
 if(T===cur()){if(O)O.car=ok?old:null;T.car=f;switchCar(f)}
 else if(O===cur()&&O){if(ok){O.car=old;T.car=f;switchCar(old)}else{seat(S.crew.indexOf(T));O.car=null;T.car=f}}
 else{if(O)O.car=ok?old:null;T.car=f}
 fixCars(S);flip(cls());NM=null;BBK=''}
function setLeague(n){if(n==2&&!(S.cleared&&hasC())||n==3&&!(S.cup2&&hasP()))return;if(cls()!=n){/* come back to the car you left in */S.lc=S.lc||{};S.lc[cls()]=[cur().id,S.frame];const L=S.lc[n],D=L&&S.crew.find(c=>c.id==L[0]&&!c.ssn),H=L&&S.crew.find(c=>carFor(c)==L[1]);if(D&&S.owned[L[1]]&&fits(L[1],D.id)&&(!H||H===D)&&(D===cur()||D.car)){if(D!==cur())pick(S.crew.indexOf(D));if(S.frame!=L[1])assign(cur(),L[1])}}if(cls()!=n){const can=c=>c!==cur()&&!c.ssn&&c.car&&cls(c.car)==n;let i=S.crew.findIndex(c=>c.id==S['last'+n]&&can(c));if(i<0)i=S.crew.findIndex(can);if(i>=0)pick(i);else{const f=owns().filter(k=>cls(k)==n&&fits(k,cur().id)&&!S.crew.some(c=>c.ssn&&c.car==k)).sort((a,b)=>FRAMES[b].lv-FRAMES[a].lv)[0];if(f)assign(cur(),f)}}if(cls()==n)flip(n)}
/* repping up unaided. It only goes when the car would still hold its own halfway through the next level, so nobody comes back to a garage stuck in races it can't win */
const arOn=()=>!!(S&&S.leg&&(S.leg.runs||S.ng)),ARC=new Map();
function repReady(){const T=S.crew.filter(c=>carFor(c)&&!c.ssn),n=Math.max(1,...T.map(c=>cls(carFor(c)))),c=T.filter(c=>cls(carFor(c))==n).sort((a,b)=>score(b)-score(a))[0];if(!c)return{ok:false,have:0,need:0};const l=lvl(),have=score(c),k=[l,n,c.id,have,S.ng?1:0].join();
 if(!ARC.has(k)){const L=RACES.filter(t=>(t.t||1)==n&&t.ty!='final').slice(0,6),V=RIV.filter(v=>(v.t||1)==n&&v.lv<=(n==3?Math.max(15,l):n==2?Math.max(8,l):l+1)).map(v=>v.id),x=n==3?Math.max(15,l+.5):n==2?Math.max(8,l+.05):Math.min(7,l+.5),g=L.reduce((a,t,i)=>a+gap({...t,tid:t.id,rv:[0,1,2,3,4].map(j=>V[(i+j)%V.length]),idx:x},c),0)/L.length;if(ARC.size>99)ARC.clear();ARC.set(k,Math.round(g))}
 const g=ARC.get(k);/* even match or a touch under */return{ok:g>=-15||S.ng&&l<3,have,need:have-g-15}}
function autoRep(){let n=0;while(S&&S.ar&&arOn()&&!RUN&&canUp()&&repReady().ok&&n<30){n++;S.lv=lvl()+1}if(n){delete S.upB;S.lvOn=S.on||0;S.board=[];S.bi=-1;S.bf=0;NM=null;BBK=''}return n}
/* firsts: one-off points, paid the moment it happens and never again. [id, what, points, done yet?] */
let FRS=null;const FIRST=()=>FRS||(FRS=[['g','Beat Ghost',5,()=>S.cleared||S.leg.vel],['v','Beat Velvet',10,()=>S.cup2||S.leg.vel],...[10,15,20,30].map((p,i)=>['c'+i,'Win the '+['Metro Cup','Speed Cup','Endurance Cup','World Tour'][i],p,()=>(S.leg.ti||0)>i]),['z','Beat Zero',50,()=>S.leg.champ],
 ['G','Beat Ghost in space',10,()=>S.ng&&S.cleared],['V','Beat Velvet in space',20,()=>S.ng&&S.cup2],...[20,30,40,60,80].map((p,i)=>['C'+i,'Win '+['the Nebula Cup','the Comet Cup','the Void Cup','the Galaxy Tour','Deep Space'][i],p,()=>(S.leg.tin||0)>i]),['Z','Beat Zero in space',100,()=>S.leg.champ2]]);
function firsts(){if(!S||!S.leg)return[];const M=S.leg.ms=S.leg.ms||{},o=[];for(const[id,n,p,f]of FIRST())if(!M[id]&&f()){M[id]=1;o.push([n,p])}
 /* and 2 for every level past 15 you've never reached before */const t=S.leg.top||Math.max(15,S.leg.best||0);if(lvT()>t||!S.leg.top){const k=Math.max(0,lvT()-t);if(k)o.push(['Level '+lvT()+' for the first time',2*k]);S.leg.top=Math.max(t,lvT())}
 const s=o.reduce((a,q)=>a+q[1],0);if(s){S.leg.pts+=s;S.leg.earned+=s;S.leg.rf=1}return o}
const firstList=()=>{const M=S.leg.ms||{},L=FIRST().filter(q=>(q[0]==q[0].toLowerCase()||S.leg.ng)&&!M[q[0]]);return `<h3 style="margin:16px 0 4px">First time only</h3>${L.slice(0,3).map(q=>`<div class="row sm" style="padding:6px 0;border-top:1px solid var(--ln)"><span>${q[1]}</span><b>+${q[2]}</b></div>`).join('')}<div class="row sm" style="padding:6px 0;border-top:1px solid var(--ln)"><span>Each new level past ${Math.max(15,S.leg.top||0)}</span><b>+2</b></div>`};
/* autos bank a little spare cred, never more than two levels at a time. Four overnight with Night Shift */
const autoRoom=m=>Math.max(0,Math.min(repRoom(),(REPL[lvl()-1+(m=='shut'&&perkOn('nite')?4:2)]||1/0)-S.rep));
/* ---- starting further up. Beat a boss in five different runs and a new run can begin where they left off, in their car, with a sensible garage and no more.
   Levels you skip pay no points. o: whose wins open it, lv: level on the dial, d: what drivers can do, as a share of the cap, n: how many, $: cash */
const KN=5,STARTS=[{n:'Street',d:'Kei Hatch, no money'},
 {k:'g',b:'Ghost',n:'Club',lv:8,dr:.72,c:2,$:5000,d:'Level 8, in Ghost\'s Wedge'},
 {k:'v',b:'Velvet',n:'Pro',lv:15,dr:.84,c:3,$:120000,d:'Level 15, in Velvet\'s V12'},
 {k:'z',b:'Zero',n:'Space',lv:31,dr:.92,c:4,$:3e7,d:'Level 31, in a Scrap Pod'},
 {k:'G',b:'Ghost in space',n:'Orbital',lv:38,dr:.92,c:4,sx:['vega','juno'],$:2e7,d:'Level 38, in Ghost\'s Phantom'},
 {k:'V',b:'Velvet in space',n:'Galactic',lv:45,dr:.94,c:4,sx:['juno','kip','tansy'],$:4e8,d:'Level 45, in Velvet\'s Nightjar'}];
const stW=q=>({Club:'the club',Pro:'the pro scene',Space:'space'})[q.n]||q.n+' in space',kills=()=>S.leg.kl=S.leg.kl||{},startOpen=i=>!i||(kills()[STARTS[i].k]||0)>=KN,bossK=()=>{const k=pro()?'z':club()?'v':'g';return S.ng?k.toUpperCase():k};
/* saves from before this was counted: every past run that got past a boss for certain is a win */
function fixKills(o){const L=o.leg;if(L.kl)return;const T=L.times||[],n=(f,c)=>Math.min(KN,T.filter(f).length+(c?1:0));L.kl=o.ng?{g:n(t=>t.club,1),v:n(t=>t.lv>20,1),z:n(t=>t.lv>30,1),G:o.cleared?1:0,V:o.cup2?1:0}:{g:n(t=>t.club,o.cleared),v:n(t=>t.lv>20,o.cup2),z:n(t=>t.lv>30,o.cup3)}}
function startAt(i){const T=STARTS[i];if(!T||!T.lv||!startOpen(i))return;const sp=T.lv>30,l=sp?T.lv-30:T.lv,car=(f,k,p)=>{S.owned[f]=1;S.cars[f]={...k,paint:p,cos:{}}};S.cars=S.cars||{};S.races=S.r0=12;S.lv=sp?15:l;S.seenAuto=S.seenCars=1;
 S.cash=1e9;while(S.crew.length<T.c&&around().length){hireGuy(around()[0])}
 S.cleared=1;if(sp||l>=15)S.cup2=1;if(sp){S.cup3=1;launch();S.lv=l;if(l>=8)S.cleared=1;if(l>=15)S.cup2=1;for(const id of T.sx||[])hireGuy(id)}
 for(const c of S.crew){for(const k of DK)c.dr[k]=Math.max(c.dr[k],Math.round(capOf(c)*T.dr));c.al=Math.max(3,c.al||0);c.auto=1}
 S.licSeen=S.cleared?1:0;S.proSeen=S.cup2?1:0;S.rep=REPL[l-1];
 if(l>=15)car('velvet',kitFor('velvet',15,['aero','cooling']),RBY.r15.c);else if(l>=8)car('ghost',GKIT(),RBY.r6.c);
 if(l>=8){const f=l>=15?'velvet':'ghost';assign(cur(),f);flip(cls(f))}
 S.cash=T.$;S.s0=T.lv;S.board=[];NM=null;BBK='';SCC.clear();fixCars(S);seat(S.act)}
/* the list in front of a new run */
const startList=()=>{const n=STARTS.findIndex((_,i)=>!startOpen(i)),q=STARTS[n],m=q?kills()[q.k]||0:0;return `${startOpen(1)?`<h3 style="margin:0 0 6px">Where from?</h3>${STARTS.map((s,i)=>startOpen(i)?`<button class="ngc" data-a="freshgo" data-st="${i}"><b>${s.n}</b><span>${s.d}</span></button>`:'').join('')}<p class="dim sm" style="margin:8px 0 0">You earn points for the levels past where you start.</p>`:''}${q?`<p class="dim sm" style="margin:8px 0 12px">Beat ${q.b} ${KN-m} more time${KN-m==1?'':'s'}, once a run, and you can start at ${stW(q)}.</p>`:''}`};
/* a clean new career that remembers your name, your looks and your points */
const UNDO='revrivals_undo';
function startFresh(st=0){const o=S,g=canFresh()?ptsNow():0,leg=JSON.parse(JSON.stringify(o.leg));/* twice in a row: undo still goes back to the garage that mattered */if(!canUndo())try{localStorage.setItem(UNDO,JSON.stringify(o))}catch(e){}
 leg.redo=1;if(o.races>5)leg.photo=[...o.crew.map(c=>c.id),...['t','p','e'].filter(k=>(o.pcs||{})[k]).map(k=>'m'+k)];leg.pts+=g;leg.earned+=g;/* starting over before a reset is on offer is just starting over */if(canFresh()){leg.runs++;leg.best=Math.max(leg.best,lvT());leg.times.push({lv:lvT(),on:Math.round(o.on||0),club:Math.round(o.clubAt||0),w:o.wins||0,g})}leg.paint=RIV.filter(v=>hasPaint(v.id)).map(v=>v.id);
 /* Loyalty */const loy=perkOn('loyal')?S.crew.find(c=>c.id==loyId()):null;if(loy)leg.loyD={id:loy.id,dr:{...loy.dr}};else delete leg.loyD;
 AW=null;S=null;const n=newSave(o.name,'hatch');n.leg=leg;n.eco=1;n.pcs={};n.paint=PAINTS.includes(o.paint)||leg.paint.some(i=>RBY[i].c==o.paint)?o.paint:PAINTS[0];n.sp.own=o.sp.own.slice();n.tg=n.seenAuto=1;n.tk=Date.now();n.ar=o.ar;n.odOff=o.odOff;S=n;setCap();
 S.crew[0].auto=1;S.av=2;S.crew[0].al=S.crew[0].al||0;if(leg.loyD){const d=leg.loyD;if(d.id==S.crew[0].id){for(const k of DK)S.crew[0].dr[k]=Math.min(CAP,Math.max(S.crew[0].dr[k],d.dr[k]))}else if(!CBY[d.id].sx)S.ord=[d.id,...(S.ord||shuf()).filter(x=>x!=d.id)]}fixCars(S);NM=LASTM=null;BBK='';skin();if(st)startAt(st);return g}
const canUndo=()=>{try{return!!(S.leg.runs||S.leg.redo)&&S.races==(S.r0||0)&&!!localStorage.getItem(UNDO)}catch(e){return false}};
function undoFresh(){try{const j=localStorage.getItem(UNDO);if(!j)return;localStorage.setItem(KEY,j);localStorage.removeItem(UNDO);AW=null;S=load();S.tk=Date.now();setCap();skin();NM=LASTM=null;BBK=''}catch(e){}}
const hrs=s=>{s=Math.round(s/60);return s>=60?Math.floor(s/60)+' h '+s%60+' min':s+' min'};
const bonNow=b=>{const r=lg(b.id);return !r?'':{cash:'+'+Math.round(100*big('cash'))+'%',name:'+'+Math.round(100*big('name'))+'%',works:'+'+Math.round(100*(worksK()-1))+'%',hands:'+'+10*r+'%',ceil:'up to '+(70+3*r),shift:(1+r/2)+' hours',quick:5*r+'% sooner'}[b.id]};
/* what it all adds up to, so a prize never looks like a mistake */
const pcT=k=>'+'+Math.round((k-1)*100)+'%',allTold=()=>allK()>1||lg('cash')||lg('name')||lg('hands')?`<div class="win" style="padding:8px 0 10px"><div class="row"><span>All up, you earn</span><b>${pcT(cashK())} money</b></div><div class="row dim sm"><span>Cred ${pcT(repK())}, training ${pcT(legT())}</span></div><div class="row dim sm"><span>${pcT(allK())} of each comes from points you've earned</span></div></div>`:'';
function bonusList(){return `<div class="row" style="margin:14px 0 4px"><h3>Permanent bonuses</h3><b class="am">${S.leg.pts} point${S.leg.pts==1?'':'s'} to spend</b></div>${allTold()}${BON.filter(b=>!b.pk&&(!b.vis||b.vis())).map(bonRow).join('')}${S.leg.runs>3?`<h3 style="margin:18px 0 0">Perks</h3>${(L=>L.slice(0,L.findIndex(b=>b.at>S.leg.runs)+1||9))(BON.filter(b=>b.pk)).map(bonRow).join('')}`:''}`}
/* Loyalty: whoever you picked, or your best */
const loyL=()=>(L=>L.length?L:S.crew)(S.crew.filter(c=>!CBY[c.id].sx)),loyId=()=>loyL().some(c=>c.id==S.leg.loy)?S.leg.loy:loyL().slice().sort((a,b)=>dSum(b)-dSum(a))[0].id,loyRow=()=>`. <button class="lk" style="display:inline;padding:0;min-height:0" data-a="loyal">${fn(loyId())} stays. Change</button>`;
const bonRow=b=>{const r=lg(b.id),c=bcost(b);return `<div class="upg"><div><h3>${b.n}${r?` <span class="am">${b.pk?'':b.end?r:r+' of '+bmax(b)}</span>`:''}</h3><p>${b.end?b.d(r):b.d}${r&&!b.pk?'. Now '+bonNow(b):''}${b.id=='loyal'&&r?loyRow():''}</p></div>${b.id=='over'&&r?`<button class="btn" data-a="odsw">${S.odOff?'Off':'On'}</button>`:c===undefined?`<span class="${b.pk?'gr':'dim sm'}">${b.pk?'Yours':'Full'}</span>`:b.at>S.leg.runs?`<span class="dim sm">After ${b.at} resets</span>`:`<button class="btn am" data-a="bonus" data-i="${b.id}" ${S.leg.pts<c?'disabled':''}>${c} pt${c>1?'s':''}</button>`}</div>`}
const awayTx=()=>SLS().length?'The season you\'re in is lost, prize money and all. ':S.crew.some(c=>c.ssn)?'Whoever is away loses what they earned. ':'';
function freshModal(sure){const l=lvl(),g=ptsNow(),nx=ptsOf(Math.min(30,l+1))+(S.leg.runs?0:3);
 modal(sure?`<h2>Start fresh now?</h2><p class="dim" style="margin:6px 0 14px">You get ${g} points and leave this garage behind. ${awayTx()}You can undo it until your first race.</p>${startList()}<div class="row" style="gap:8px"><button class="btn big ${startOpen(1)?'w':''}" data-a="close">Not yet</button>${startOpen(1)?'':goBtn('Start fresh','freshgo','pk')}</div>`
 :`<h2>Start fresh</h2><p class="dim" style="margin:4px 0 14px">Back to day one, with permanent bonuses.</p>
 <div class="kl"><div><h3>You keep</h3><p>Your points and bonuses</p><p>Paints you've won${titles()?', and your cups':''}</p><p>Sponsor looks and fast forward</p></div><div><h3>You start again</h3><p>Cars, parts, rare parts and cash</p><p>Drivers and level</p><p>Garage upgrades</p></div></div>
 <div class="win"><div class="row"><span>Points right now${S.leg.runs?'':', with 3 extra the first time'}</span><span class="big">${g}</span></div>${l<30?`<div class="row dim sm"><span>At level ${lvT(l+1)}</span><span>${nx}</span></div>`:''}<div class="row dim sm"><span>Every point also adds 1.5% to prizes, cred and training for good. On the street your cars are also 5% quicker</span></div></div>
 ${S.leg.pts?bonusList():''}<div style="height:12px"></div><div class="row" style="gap:8px"><button class="btn big" data-a="close">Not yet</button>${goBtn('Start fresh for '+g,'freshask','pk')}</div>`)}
let GOT=0;
function bonusModal(got){if(got===undefined)got=GOT;GOT=got||0;const t=S.leg.times,a=t[t.length-1],b=t[t.length-2];
 modal(`${got?`<div class="lvc"><p>Run ${S.leg.runs} done</p><div>+${got}</div><p>points</p></div><div class="win" style="padding-top:4px"><div class="row"><span>Reached level</span><b>${a.lv}</b></div>${a.club?`<div class="row"><span>Time to club</span><b>${hrs(a.club)}${b&&b.club>a.club?`<span class="gr"> ${hrs(b.club-a.club)} faster</span>`:''}</b></div>`:''}<div class="row"><span>Wins</span><b>${a.w}</b></div></div>`:'<h2>Your name in this town</h2>'}
 ${bonusList()}${firstList()}${!got&&t.length?`<h3 style="margin:16px 0 4px">Past runs</h3>${t.slice(-5).reverse().map((r,i)=>`<div class="row sm" style="padding:6px 0;border-top:1px solid var(--ln)"><span>Run ${t.length-i}, level ${r.lv}</span><span class="dim">${r.club?'club in '+hrs(r.club):''}</span><b>+${r.g}</b></div>`).join('')}`:''}<div style="height:12px"></div>${goBtn(got?'Back to day one':'Done','close')}`)}
const sideOf=n=>S.league==n?S:(S.side||{})[n]
/* the card you see the day the licence arrives */
function licenceCard(){if(S.ng){modal(`<div class="lvc"><p>You beat Ghost, again</p><div>Orbital</div></div><ul class="how lvl"><li><i>${IC.aero}</i><span><b>Tier 5</b>Ten new worlds, proper barriers, a much longer drop</span></li><li><i>${IC.engine}</i><span><b>Ghost's Phantom is yours</b>Orbital legal and ready to race</span></li><li><i>${IC.nos}</i><span><b>A second Space League team</b>Two seasons at once from here on</span></li></ul><p style="margin:0 0 14px">Orbital craft take orbital parts. Your other drivers can keep earning in the scrap races.</p>${goBtn('Go orbital','league','','data-n="2"')}`);return}modal(`<div class="lvc"><p>You beat Ghost</p><div>Club</div></div><ul class="how lvl"><li><i>${IC.tyres}</i><span><b>Daylight racing</b>Ten city circuits, proper barriers, nobody calling the cops</span></li><li><i>${IC.engine}</i><span><b>Ghost's car is yours</b>It's club legal and ready to race, on Easy to start with</span></li><li><i>${IC.aero}</i><span><b>Eight new rivals</b>They have teams, vans and opinions</span></li><li><i>${IC.cooling}</i><span><b>Start fresh</b>Now open, on the Rivals page</span></li></ul><p style="margin:0 0 14px">Club cars take club parts, not street ones. Your other drivers can keep earning on the street.</p>${goBtn('Take it to the club','league','','data-n="2"')}`)}
/* rivals notice you have done this before */
const AGAIN=['Back again? I thought you retired.','New start, same driver. Cute.','Did the last garage burn down?','Oh good, the Kei Hatch is back.','You again. Smaller car, same face.','I was just telling people you quit.'];
