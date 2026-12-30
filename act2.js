/* ===== act 2: the club, and starting fresh ===== */
/* club() is anywhere past the street. pro() is the pro scene only */
const club=()=>S.league>1,isC=f=>FRAMES[f].cl>1,cls=(f=S.frame)=>FRAMES[f].cl||1,partsFor=(f=S.frame)=>PARTS.filter(p=>(!p.p||(p.cl||1)==cls(f))&&(!p.rare||rareOn(p))&&(!p.only||p.only==baseOf(f))).map(p=>pv(p.id,f)),shopL=()=>partsFor().filter(p=>p.p&&!p.rare);
const STREETC=['gti','muscle','wedge'],CLUBC=['sedan','rally','gt','proto'];
/* what survives a fresh start lives in S.leg and nowhere else */
const newLeg=()=>({v2:1,kit:{},pts:0,earned:0,r:{},runs:0,best:0,times:[],paint:[]});
const PTS=[0,0,0,0,0,0,0,1,2,6,9,12,14,17,19,21,23,26,29,32,36,41,46,52,58,65,72,80,88,97,106],ptsAt=l=>PTS[Math.min(30,l)]||0,/* New Game+ pays from level 3 and pays more, because it asks for more */ngPts=l=>l<8?[0,0,0,2,5,9,14,22][l]:ptsAt(l)*2+30,ptsOf=l=>S.ng?ngPts(l):ptsAt(l),ptsNow=()=>ptsOf(lvl())+(S.leg.runs?0:3),canFresh=()=>!!S&&(S.ng?lvl()>=3:!!S.cleared);
/* everything here means you earn more as you go. Nothing hands you a head start. Small steps, plenty of them.
   at: how many resets before it's on offer */
const T10=[1,1,2,2,3,3,4,4,5,5],BON=[
 {id:'cash',n:'Big Money',end:1,d:r=>(r<10?15:5)+'% more prize money'},
 {id:'name',n:'Big Name',end:1,d:r=>(r<10?15:5)+'% more street cred'},
 {id:'works',n:'Works Tuning',end:1,d:r=>'Every stat on every car up '+(r<5?2:1)+'%'},
 {id:'hands',n:'Old Hands',c:T10,d:'Drivers train 10% faster'},
 {id:'ceil',n:'Higher Ceiling',c:[3,4,5,6,7,8],d:'Drivers can train 3 points further'},
 {id:'shift',n:'Long Shift',c:[2,2,3,3,4,4,5],d:'Autos hold full pace 1 more hour when you leave the game open and walk away'},
 {id:'radio',n:'Race Radio',c:[6],at:3,d:'A Skip button in your races, straight to the result'}];
/* cred stops at the top of your level until you rep up. Nothing spills over */
const repRoom=()=>Math.max(0,(REPL[lvl()]||1/0)-S.rep),addRep=n=>{const g=Math.min(n,repRoom());S.rep+=g;return g};
/* beating Zero raises the ceiling on the rewards themselves */
const BX={hands:[6,7,8,9,10,12,14,16,18,20],ceil:[9,11,13,15]};
/* Big Money, Big Name and Works Tuning never run out: 1 to 5 points for the first ten, then one point dearer every five. The rest stop. undefined = full */
const bcost=(b,r=lg(b.id))=>b.end?r<10?T10[r]:6+Math.floor((r-10)/5):(S&&S.leg&&S.leg.ng&&BX[b.id]?b.c.concat(BX[b.id]):b.c)[r],bmax=b=>b.end?0:(S&&S.leg&&S.leg.ng&&BX[b.id]?BX[b.id].length:0)+b.c.length;
/* what a level is worth in all: 15% a level for ten, then 5%. Cars: 2% on every stat for five, then 1% */
const big=id=>.15*Math.min(10,lg(id))+.05*Math.max(0,lg(id)-10),worksK=()=>1+.02*Math.min(5,lg('works'))+.01*Math.max(0,lg('works')-5);
const lg=id=>(S&&S.leg&&S.leg.r[id])||0,allK=()=>!S||!S.leg?1:S.ng?1.5+.008*Math.max(0,S.leg.earned-(S.leg.e0||0)):1+.015*S.leg.earned;
const cashK=()=>allK()*(1+big('cash')),repK=()=>allK()*(1+big('name')),legT=()=>allK()*(1+.1*lg('hands')),halfK=k=>1+(k-1)*.5;
const setCap=()=>{CAP=Math.min(100,70+3*lg('ceil'))};
const hasPaint=id=>S.leg.paint.includes(id)||(id=='r6'?!!S.cleared:id=='r15'?!!S.cup2:id=='r23'?!!S.cup3:recOf(id).w>=5);
const newGuy=id=>{const c=mkCrew(id);if(id!='robbie'){const l=lvl(),t=l<9?32:l<12?50:l<15?58:66,a=DK.reduce((x,k)=>x+c.dr[k],0)/4;for(const k of DK)c.dr[k]=Math.round(c.dr[k]*t/a)}for(const k of DK)c.dr[k]=Math.min(CAP,c.dr[k]);return c};
const kit=k=>!!(S&&(S.leg.kit[k]||k=='skip'&&lg('radio')));
function fixAct2(o){/* skip and 4x used to come free */if(o.leg&&!o.leg.kit)o.leg.kit=o.races||o.leg.runs?{ff:1,skip:1}:{};const v1=o.leg&&!o.leg.v2;o.leg=Object.assign(newLeg(),o.leg||{});/* the rewards were reworked: every point you ever earned is back in your hand */if(v1){if(o.leg.runs){o.leg.pts=o.leg.earned;o.leg.r={};o.leg.rf=1}}o.league=o.cleared?(o.league||1):1;o.on=o.on||0;delete o.sea;/* a season nobody is away for, or one from an older build */if(o.ssn&&o.ssn.v!=3)o.ssn=null;for(const c of o.crew||[])if(c.ssn&&!(o.ssn&&o.ssn.ids.includes(c.id)))delete c.ssn;return o}
/* moving between the street and the club keeps the right car in the bay */
const hasC=()=>[...CLUBC,'ghost'].some(f=>S.owned[f]),hasP=()=>[...PROC,'velvet','zero'].some(f=>S.owned[f]&&!(S.ssn&&S.ssn.car==f));
/* every driver has a car of their own. Pick a driver and you get their car, and whichever league it races in */
const carFor=c=>c===cur()?S.frame:c.car||null;
const fits=(f,id)=>!FRAMES[f].own||FRAMES[f].own==id;
function fixCars(o){const me=o.crew[o.act],used=[o.frame];me.car=o.frame;for(const c of o.crew)if(c!==me){if(!c.car||!o.owned[c.car]||used.includes(c.car)||!fits(c.car,c.id))c.car=null;else used.push(c.car)}
 for(const c of o.crew)if(!c.car){const f=Object.keys(FRAMES).filter(f=>o.owned[f]&&!used.includes(f)&&fits(f,c.id)).sort((a,b)=>!!FRAMES[b].own-!!FRAMES[a].own||FRAMES[b].lv-FRAMES[a].lv)[0];if(f){c.car=f;used.push(f)}}return o}
/* the best shop parts for a car at a level, fitted and ready */
function kitFor(f,l,skip=[],lv=1){const parts=stockParts(),eq=stockEq();for(const[sl]of SLOTS){if(skip.includes(sl))continue;const p=partsFor(f).filter(p=>p.slot==sl&&p.p&&!p.rare&&p.u<l).sort((a,b)=>b.p-a.p)[0];if(p){parts[p.id]=lv;eq[sl]=p.id}}return{parts,eq}}
const hisKit=f=>isC(f)?kitFor(f,lvl()-2):kitFor(f,5,[],2);
const GKIT=()=>kitFor('ghost',8,['aero','brakes','cooling']);
const FEES=[0,0,20000,35000],feeOf=d=>S.crew.length<2?0:Math.round((FEES[S.crew.length]||35000)*(S.ng?NGT.cost:1)*(S.old&&S.old[d.id]&&S.old[d.id].x?.2:1));
/* the order drivers turn up in, shuffled every run. The first asks to join, then it's a pick of two or three */
const shuf=()=>{const a=CREW.filter(c=>c.fee).map(c=>c.id);for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const around=()=>S.ord.filter(k=>!S.crew.some(c=>c.id==k)),joiner=()=>S.crew.length<2&&lvl()>=5?around()[0]:null,cands=()=>lvl()<9||S.crew.length<2?[]:around().slice(0,lvl()<12?2:3);
/* a new driver arrives in their own car, set up for about where you are */
function hireGuy(id){const d=CBY[id],club_=S.crew.length>1,f=(club_?'x_':'y_')+id;S.cash-=feeOf(d);S.old=S.old||{};const c=S.old[id]||newGuy(id);delete S.old[id];delete c.job;delete c.car;if(club_){c.al=Math.max(2,c.al||0);c.auto=1;c.x=1}S.owned[f]=1;S.cars=S.cars||{};S.cars[f]=S.cars[f]||{...hisKit(f),paint:d.c[0],cos:{}};c.car=f;S.crew.push(c);fixCars(S);return c}
/* what they'd be worth to you today */
function guyScore(id){const f='x_'+id,o=(S.cars||{})[f];S.cars=S.cars||{};if(!o)S.cars[f]={...hisKit(f),paint:CBY[id].c[0],cos:{}};const v=score((S.old||{})[id]||newGuy(id),f);if(!o)delete S.cars[f];return v}
/* do something as if this driver and car were in front */
function withCar(c,fn){if(c===cur())return fn();const f=carFor(c),k={frame:S.frame,eq:S.eq,parts:S.parts,dr:S.dr,league:S.league,board:S.board,act:S.act};S.cars=S.cars||{};S.cars[f]=S.cars[f]||{parts:stockParts(),eq:stockEq(),paint:S.paint,cos:{}};const q=S.cars[f];Object.assign(S,{frame:f,eq:q.eq,parts:q.parts,dr:c.dr,league:cls(f),board:[],act:S.crew.indexOf(c)});try{return fn()}finally{Object.assign(S,k);BBK=''}}
/* everything worth buying for one car with the cash in hand */
function planFor(c){return withCar(c,()=>{const e=S.eq,p=S.parts,m=S.cash,from=score();S.eq={...e};S.parts={...p};BBK='';let b,n=0;while(n<40&&(b=bestBuy())){S.cash-=b.c;S.parts[b.p.id]=b.to;S.eq[b.p.slot]=b.p.id;n++}const o={n,cost:m-S.cash,from,to:score(),eq:S.eq,parts:S.parts};S.eq=e;S.parts=p;S.cash=m;BBK='';return o})}
function planBuy(c){const o=planFor(c);if(!o.n)return o;S.cash-=o.cost;if(c===cur()){S.eq=o.eq;S.parts=o.parts}else{const q=S.cars[carFor(c)];q.eq=o.eq;q.parts=o.parts}BBK='';return o}
/* once you've started fresh, one tap fits everything worth having: the front car first, then whoever is next quickest */
const fast=()=>!!(S.leg.runs&&S.races>0);
/* money to leave alone: a driver's fee while a seat is open. Can't cover it yet? Then half goes in the tin */
const tin=()=>{if(S.crew.length<2||S.crew.length>=SEATS(lvl())||!cands().length)return 0;const f=feeOf(CBY[cands()[0]]);return S.cash>=f?f:Math.round(S.cash/2)};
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
function assign(T,f){const old=carFor(T);if(old==f||!fits(f,T.id))return;const O=S.crew.find(c=>carFor(c)==f),ok=O&&old&&fits(old,O.id);if(T.ssn||O&&O.ssn||S.ssn&&S.ssn.car==f)return;
 if(T===cur()){if(O)O.car=ok?old:null;T.car=f;switchCar(f)}
 else if(O===cur()&&O){if(ok){O.car=old;T.car=f;switchCar(old)}else{seat(S.crew.indexOf(T));O.car=null;T.car=f}}
 else{if(O)O.car=ok?old:null;T.car=f}
 fixCars(S);flip(cls());NM=null;BBK=''}
function setLeague(n){if(n==2&&!(S.cleared&&hasC())||n==3&&!(S.cup2&&hasP()))return;if(cls()!=n){/* come back to the car you left in */S.lc=S.lc||{};S.lc[cls()]=[cur().id,S.frame];const L=S.lc[n],D=L&&S.crew.find(c=>c.id==L[0]&&!c.ssn),H=L&&S.crew.find(c=>carFor(c)==L[1]);if(D&&S.owned[L[1]]&&fits(L[1],D.id)&&(!H||H===D)&&(D===cur()||D.car)){if(D!==cur())pick(S.crew.indexOf(D));if(S.frame!=L[1])assign(cur(),L[1])}}if(cls()!=n){const can=c=>c!==cur()&&!c.ssn&&c.car&&cls(c.car)==n;let i=S.crew.findIndex(c=>c.id==S['last'+n]&&can(c));if(i<0)i=S.crew.findIndex(can);if(i>=0)pick(i);else{const f=owns().filter(k=>cls(k)==n&&fits(k,cur().id)&&!S.crew.some(c=>c.ssn&&c.car==k)).sort((a,b)=>FRAMES[b].lv-FRAMES[a].lv)[0];if(f)assign(cur(),f)}}if(cls()==n)flip(n)}
/* a clean new career that remembers your name, your looks and your points */
const UNDO='revrivals_undo';
function startFresh(ng=S.ng){ng=ng&&S.leg.ng?1:0;const o=S,g=canFresh()?ptsNow():0,leg=JSON.parse(JSON.stringify(o.leg));/* twice in a row: undo still goes back to the garage that mattered */if(!canUndo())try{localStorage.setItem(UNDO,JSON.stringify(o))}catch(e){}
 leg.redo=1;leg.pts+=g;leg.earned+=g;/* starting over before a reset is on offer is just starting over */if(canFresh()){leg.runs++;leg.best=Math.max(leg.best,lvl());leg.times.push({lv:lvl(),on:Math.round(o.on||0),club:Math.round(o.clubAt||0),w:o.wins||0,g})}leg.paint=RIV.filter(v=>hasPaint(v.id)).map(v=>v.id);
 AW=null;S=null;const n=newSave(o.name,'hatch');n.leg=leg;if(ng){n.ng=1;if(leg.e0===undefined)leg.e0=leg.earned}n.eco=1;n.paint=PAINTS.includes(o.paint)||leg.paint.some(i=>RBY[i].c==o.paint)?o.paint:PAINTS[0];n.sp.own=o.sp.own.slice();n.tg=n.seenAuto=1;n.tk=Date.now();S=n;setCap();
 S.crew[0].auto=1;S.av=2;S.crew[0].al=S.crew[0].al||0;fixCars(S);NM=LASTM=null;BBK='';skin();return g}
const canUndo=()=>{try{return!!(S.leg.runs||S.leg.redo)&&S.races==(S.r0||0)&&!!localStorage.getItem(UNDO)}catch(e){return false}};
function undoFresh(){try{const j=localStorage.getItem(UNDO);if(!j)return;localStorage.setItem(KEY,j);localStorage.removeItem(UNDO);AW=null;S=load();S.tk=Date.now();setCap();skin();NM=LASTM=null;BBK=''}catch(e){}}
const hrs=s=>{s=Math.round(s/60);return s>=60?Math.floor(s/60)+' h '+s%60+' min':s+' min'};
const bonNow=b=>{const r=lg(b.id);return !r?'':{cash:'+'+Math.round(100*big('cash'))+'%',name:'+'+Math.round(100*big('name'))+'%',works:'+'+Math.round(100*(worksK()-1))+'%',hands:'+'+10*r+'%',ceil:'Up to '+(70+3*r),shift:r+1+' hours',radio:'Yes'}[b.id]};
/* what it all adds up to, so a prize never looks like a mistake */
const pcT=k=>'+'+Math.round((k-1)*100)+'%',allTold=()=>allK()>1||lg('cash')||lg('name')||lg('hands')?`<div class="win" style="padding:8px 0 10px"><div class="row"><span>All up, you earn</span><b>${pcT(cashK())} money</b></div><div class="row dim sm"><span>Cred ${pcT(repK())}, training ${pcT(legT())}</span></div><div class="row dim sm"><span>${pcT(allK())} of each ${S.ng?'is New Game+, and grows with points earned in it':`comes from points you've earned`}</span></div></div>`:'';
function bonusList(){return `<div class="row" style="margin:14px 0 4px"><h3>Permanent bonuses</h3><b class="am">${S.leg.pts} point${S.leg.pts==1?'':'s'} to spend</b></div>${allTold()}${BON.filter(b=>!(b.id=='radio'&&S.leg.kit.skip)).map(b=>{const r=lg(b.id),c=bcost(b);return `<div class="upg"><div><h3>${b.n}${r?` <span class="am">${b.end?r:r+' of '+bmax(b)}</span>`:''}</h3><p>${b.end?b.d(r):b.d}${r?'. Now '+bonNow(b):''}</p></div>${c===undefined?'<span class="dim sm">Full</span>':b.at>S.leg.runs?`<span class="dim sm">After ${b.at} resets</span>`:`<button class="btn am" data-a="bonus" data-i="${b.id}" ${S.leg.pts<c?'disabled':''}>${c} pt${c>1?'s':''}</button>`}</div>`}).join('')}`}
function freshModal(sure){const l=lvl(),g=ptsNow(),nx=ptsOf(Math.min(30,l+1))+(S.leg.runs?0:3);
 modal(sure?`<h2>Start fresh now?</h2><p class="dim" style="margin:6px 0 14px">You get ${g} points and go back to ${S.ng?'a Scrap Pod':'a Kei Hatch'} and an empty till. ${S.ssn?'The season you\'re in is lost, prize money and all. ':''}You can undo it until your first race.</p><div class="row" style="gap:8px"><button class="btn big" data-a="close">Not yet</button>${goBtn('Start fresh','freshgo','pk')}</div>`
 :`<h2>Start fresh</h2><p class="dim" style="margin:4px 0 14px">Back to day one, with permanent bonuses.</p>
 <div class="kl"><div><h3>You keep</h3><p>Your points and bonuses</p><p>Paints you've won${titles()?', and your cups':''}</p><p>Sponsor looks and fast forward</p></div><div><h3>You start again</h3><p>Cars, parts, rare parts and cash</p><p>Drivers and level</p><p>Garage upgrades</p></div></div>
 <div class="win"><div class="row"><span>Points right now${S.leg.runs?'':', with 3 extra the first time'}</span><span class="big">${g}</span></div>${l<30?`<div class="row dim sm"><span>At level ${l+1}</span><span>${nx}</span></div>`:''}<div class="row dim sm"><span>Every point also adds ${S.ng?.8:1.5}% to prizes, cred and training for good${S.ng?'':'. On the street your cars are also 5% quicker'}</span></div></div>
 ${S.leg.pts?bonusList():''}<div style="height:12px"></div><div class="row" style="gap:8px"><button class="btn big" data-a="close">Not yet</button>${goBtn('Start fresh for '+g,'freshask','pk')}</div>${S.leg.ng?`<button class="btn big w" style="margin-top:8px" data-a="mnew" data-n="${S.ng?0:1}">${S.ng?'Back to the normal game instead':'Start New Game+ instead'}</button>`:''}`)}
let GOT=0;
function bonusModal(got){if(got===undefined)got=GOT;GOT=got||0;const t=S.leg.times,a=t[t.length-1],b=t[t.length-2];
 modal(`${got?`<div class="lvc"><p>Run ${S.leg.runs} done</p><div>+${got}</div><p>points</p></div><div class="win" style="padding-top:4px"><div class="row"><span>Reached level</span><b>${a.lv}</b></div>${a.club?`<div class="row"><span>Time to club</span><b>${hrs(a.club)}${b&&b.club>a.club?`<span class="gr"> ${hrs(b.club-a.club)} faster</span>`:''}</b></div>`:''}<div class="row"><span>Wins</span><b>${a.w}</b></div></div>`:'<h2>Your name in this town</h2>'}
 ${bonusList()}${!got&&t.length?`<h3 style="margin:16px 0 4px">Past runs</h3>${t.slice(-5).reverse().map((r,i)=>`<div class="row sm" style="padding:6px 0;border-top:1px solid var(--ln)"><span>Run ${t.length-i}, level ${r.lv}</span><span class="dim">${r.club?'club in '+hrs(r.club):''}</span><b>+${r.g}</b></div>`).join('')}`:''}<div style="height:12px"></div>${goBtn(got?'Back to day one':'Done','close')}`)}
const sideOf=n=>S.league==n?S:(S.side||{})[n]
/* the card you see the day the licence arrives */
function licenceCard(){modal(`<div class="lvc"><p>You beat Ghost</p><div>Club</div></div><ul class="how lvl"><li><i>${IC.tyres}</i><span><b>Daylight racing</b>Ten city circuits, proper barriers, nobody calling the cops</span></li><li><i>${IC.engine}</i><span><b>Ghost's car is yours</b>It's club legal and ready to race, on Easy to start with</span></li><li><i>${IC.aero}</i><span><b>Eight new rivals</b>They have teams, vans and opinions</span></li><li><i>${IC.cooling}</i><span><b>Start fresh</b>Now open, on the Rivals page</span></li></ul><p style="margin:0 0 14px">Club cars take club parts, not street ones. Your other drivers can keep earning on the street.</p>${goBtn('Take it to the club','league','','data-n="2"')}`)}
/* rivals notice you have done this before */
const AGAIN=['Back again? I thought you retired.','New start, same driver. Cute.','Did the last garage burn down?','Oh good, the Kei Hatch is back.','You again. Smaller car, same face.','I was just telling people you quit.'];
