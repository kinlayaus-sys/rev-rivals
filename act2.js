/* ===== act 2: the club, and starting fresh ===== */
const club=()=>S.league==2,isC=f=>FRAMES[f].cl==2,cls=(f=S.frame)=>FRAMES[f].cl||1,partsFor=(f=S.frame)=>PARTS.filter(p=>!p.p||(p.cl||1)==cls(f));
const STREETC=['gti','muscle','wedge'],CLUBC=['sedan','rally','gt','proto'];
/* what survives a fresh start lives in S.leg and nowhere else */
const newLeg=()=>({pts:0,earned:0,r:{},runs:0,best:0,times:[],paint:[]});
const PTS=[0,0,0,0,0,0,0,1,2,6,9,12,14,17,19,21,23,26,29,32,36],ptsAt=l=>PTS[Math.min(20,l)]||0,ptsNow=()=>ptsAt(lvl())+(S.leg.runs?0:3);
const BON=[
 {id:'name',n:'Big Name',c:[1,2,3,4,5],d:'20% more prize money and street cred. A good first pick'},
 {id:'hands',n:'Old Hands',c:[1,2,3,4,5],d:'Training 20% faster, and new drivers start 3 points better'},
 {id:'works',n:'Works Tuning',c:[2,2,3,3,4,4,5,5],d:'Every car you own is 2% quicker'},
 {id:'seed',n:'Seed Money',c:[1,2,3],d:'Start each run with $1,000, then $3,000, then $8,000',v:[1000,3000,8000]},
 {id:'ceil',n:'Higher Ceiling',c:[2,3,4,5],d:'Drivers can train 5 points further, and new ones start 2 better'},
 {id:'loyal',n:'Loyal Driver',c:[4],d:'Whoever is in the car comes with you, skills and all'}];
const lg=id=>(S&&S.leg&&S.leg.r[id])||0,allK=()=>1+.02*((S&&S.leg&&S.leg.earned)||0);
/* cred never comes without the money to keep up with it: rivals rise with your level */
const WK=.02;
/* VET: the street already knows you, so reruns fly through it */
const VET=2,vet=()=>S&&S.leg&&S.leg.runs&&!S.cleared?1+VET*Math.min(3,.5+S.leg.runs*.5):1;
const legK=()=>allK()*(1+.2*lg('name'))*vet(),legT=()=>allK()*(1+.2*lg('hands'))*vet(),legP=()=>1+WK*lg('works'),halfK=k=>1+(k-1)*.5;
const setCap=()=>{CAP=70+5*lg('ceil')};
const hasPaint=id=>S.leg.paint.includes(id)||(id=='r6'?!!S.cleared:id=='r15'?!!S.cup2:recOf(id).w>=5);
const newGuy=id=>{const c=mkCrew(id);for(const k of DK)c.dr[k]=Math.min(CAP,c.dr[k]+3*lg('hands')+2*lg('ceil'));return c};
function fixAct2(o){o.leg=Object.assign(newLeg(),o.leg||{});o.league=o.cleared?(o.league||1):1;o.on=o.on||0;return o}
/* moving between the street and the club keeps the right car in the bay */
const hasC=()=>[...CLUBC,'velvet'].some(f=>S.owned[f]);
/* every driver has a car of their own. Pick a driver and you get their car, and whichever league it races in */
const carFor=c=>c===cur()?S.frame:c.car||null;
function fixCars(o){const me=o.crew[o.act],used=[o.frame];me.car=o.frame;for(const c of o.crew)if(c!==me){if(!c.car||!o.owned[c.car]||used.includes(c.car))c.car=null;else used.push(c.car)}
 for(const c of o.crew)if(!c.car){const f=Object.keys(FRAMES).filter(f=>o.owned[f]&&!used.includes(f)).sort((a,b)=>FRAMES[b].lv-FRAMES[a].lv)[0];if(f){c.car=f;used.push(f)}}return o}
/* each side keeps its own races, boss score and difficulty, so hopping across wins you nothing */
function flip(n){const o=S.league||1;if(n==o)return;S.side=S.side||{};S.side[o]={board:S.board,bf:S.bf,gs:S.gs,diff:S.diff||0,bi:S.bi};const b=S.side[n];S.board=b?b.board:[];S.bf=b?b.bf:0;S.gs=b?b.gs:{w:0,l:0};S.bi=b?b.bi:0;S.diff=b?b.diff:n==2&&!S.leg.runs?-1:0;S.league=n;NM=null}
function pick(i){const c=S.crew[i];if(!c||c===cur()||!c.car)return;S['last'+cls()]=cur().id;cur().car=S.frame;seat(i);switchCar(c.car);S['last'+cls()]=c.id;flip(cls());NM=null}
/* give a driver a car. If someone has it, they swap */
function assign(T,f){const old=carFor(T);if(old==f)return;const O=S.crew.find(c=>carFor(c)==f);
 if(T===cur()){if(O)O.car=old;T.car=f;switchCar(f)}
 else if(O===cur()&&O){if(old){O.car=old;T.car=f;switchCar(old)}else{seat(S.crew.indexOf(T));O.car=null;T.car=f}}
 else{if(O)O.car=old;T.car=f}
 fixCars(S);flip(cls());NM=null;BBK=''}
function setLeague(n){if(n==2&&!(S.cleared&&hasC()))return;if(cls()!=n){const can=c=>c!==cur()&&c.car&&cls(c.car)==n;let i=S.crew.findIndex(c=>c.id==S['last'+n]&&can(c));if(i<0)i=S.crew.findIndex(can);if(i>=0)pick(i);else{const f=owns().filter(k=>cls(k)==n).sort((a,b)=>FRAMES[b].lv-FRAMES[a].lv)[0];if(f)assign(cur(),f)}}if(cls()==n)flip(n)}
/* a clean new career that remembers your name, your looks and your points */
const UNDO='revrivals_undo';
function startFresh(){const o=S,g=ptsNow(),leg=JSON.parse(JSON.stringify(o.leg));try{localStorage.setItem(UNDO,JSON.stringify(o))}catch(e){}
 leg.pts+=g;leg.earned+=g;leg.runs++;leg.best=Math.max(leg.best,lvl());leg.times.push({lv:lvl(),on:Math.round(o.on||0),club:Math.round(o.clubAt||0),w:o.wins||0,g});leg.paint=RIV.filter(v=>hasPaint(v.id)).map(v=>v.id);
 const keep=lg('loyal')?JSON.parse(JSON.stringify(o.crew[o.act])):null;AW=null;S=null;const n=newSave(o.name,'hatch');n.leg=leg;n.eco=1;n.paint=PAINTS.includes(o.paint)||leg.paint.some(i=>RBY[i].c==o.paint)?o.paint:PAINTS[0];n.sp.own=o.sp.own.slice();n.sp.lastOf=0;n.tg=n.seenAuto=1;n.tk=Date.now();S=n;setCap();
 S.cash=lg('seed')?BON[3].v[lg('seed')-1]:0;if(keep){keep.fresh=100;keep.car='hatch';delete keep.job;const i=S.crew.findIndex(c=>c.id==keep.id);if(i>=0)S.crew[i]=keep;else{S.crew=[keep]}seat(0)}S.crew[0].auto=1;S.av=2;S.crew[0].al=S.crew[0].al||0;fixCars(S);NM=LASTM=null;BBK='';return g}
const canUndo=()=>{try{return S.leg.runs>0&&S.races==0&&!!localStorage.getItem(UNDO)}catch(e){return false}};
function undoFresh(){try{const j=localStorage.getItem(UNDO);if(!j)return;localStorage.setItem(KEY,j);localStorage.removeItem(UNDO);AW=null;S=load();S.tk=Date.now();setCap();NM=LASTM=null;BBK=''}catch(e){}}
const hrs=s=>{s=Math.round(s/60);return s>=60?Math.floor(s/60)+' h '+s%60+' min':s+' min'};
const bonNow=b=>{const r=lg(b.id);return !r?'':{name:'+'+20*r+'%',hands:'+'+20*r+'% training',works:'+'+Math.round(100*WK*r)+'% pace',seed:money(b.v?b.v[r-1]:0),ceil:'Up to '+(70+5*r),loyal:'Yes'}[b.id]};
function bonusList(){return `<div class="row" style="margin:14px 0 4px"><h3>Permanent bonuses</h3><b class="am">${S.leg.pts} point${S.leg.pts==1?'':'s'} to spend</b></div>${BON.map(b=>{const r=lg(b.id),c=b.c[r];return `<div class="upg"><div><h3>${b.n}${r?` <span class="am">${r} of ${b.c.length}</span>`:''}</h3><p>${b.d}${r?'. Now '+bonNow(b):''}</p></div>${c===undefined?'<span class="dim sm">Full</span>':`<button class="btn am" data-a="bonus" data-i="${b.id}" ${S.leg.pts<c?'disabled':''}>${c} pt${c>1?'s':''}</button>`}</div>`}).join('')}`}
function freshModal(sure){const l=lvl(),g=ptsNow(),nx=ptsAt(Math.min(20,l+1))+(S.leg.runs?0:3);
 modal(sure?`<h2>Start fresh now?</h2><p class="dim" style="margin:6px 0 14px">You get ${g} points and go back to a Kei Hatch and an empty till. You can undo it until your first race.</p><div class="row" style="gap:8px"><button class="btn big" data-a="close">Not yet</button>${goBtn('Start fresh','freshgo','pk')}</div>`
 :`<h2>Start fresh</h2><p class="dim" style="margin:4px 0 14px">Back to day one, with permanent bonuses.</p>
 <div class="kl"><div><h3>You keep</h3><p>Your points and bonuses</p><p>Paints you've won</p><p>Sponsor looks</p></div><div><h3>You start again</h3><p>Cars, parts and cash</p><p>Drivers and level</p><p>Garage upgrades</p></div></div>
 <div class="win"><div class="row"><span>Points right now${S.leg.runs?'':', with 3 extra the first time'}</span><span class="big">${g}</span></div>${l<20?`<div class="row dim sm"><span>At level ${l+1}</span><span>${nx}</span></div>`:''}<div class="row dim sm"><span>Every point also adds 2% to prizes, cred and training for good</span></div></div>
 ${S.leg.pts?bonusList():''}<div style="height:12px"></div><div class="row" style="gap:8px"><button class="btn big" data-a="close">Not yet</button>${goBtn('Start fresh for '+g,'freshask','pk')}</div>`)}
let GOT=0;
function bonusModal(got){if(got===undefined)got=GOT;GOT=got||0;const t=S.leg.times,a=t[t.length-1],b=t[t.length-2];
 modal(`${got?`<div class="lvc"><p>Run ${S.leg.runs} done</p><div>+${got}</div><p>points</p></div><div class="win" style="padding-top:4px"><div class="row"><span>Reached level</span><b>${a.lv}</b></div>${a.club?`<div class="row"><span>Time to club</span><b>${hrs(a.club)}${b&&b.club>a.club?`<span class="gr"> ${hrs(b.club-a.club)} faster</span>`:''}</b></div>`:''}<div class="row"><span>Wins</span><b>${a.w}</b></div></div>`:'<h2>Your name in this town</h2>'}
 ${bonusList()}${!got&&t.length?`<h3 style="margin:16px 0 4px">Past runs</h3>${t.slice(-5).reverse().map((r,i)=>`<div class="row sm" style="padding:6px 0;border-top:1px solid var(--ln)"><span>Run ${t.length-i}, level ${r.lv}</span><span class="dim">${r.club?'club in '+hrs(r.club):''}</span><b>+${r.g}</b></div>`).join('')}`:''}<div style="height:12px"></div>${goBtn(got?'Back to day one':'Done','close')}`)}
const sideOf=n=>S.league==n?S:(S.side||{})[n]
/* the card you see the day the licence arrives */
function licenceCard(){modal(`<div class="lvc"><p>You beat Ghost</p><div>Club</div></div><ul class="how lvl"><li><i>${IC.tyres}</i><span><b>Daylight racing</b>Ten city circuits, proper barriers, nobody calling the cops</span></li><li><i>${IC.engine}</i><span><b>Club cars and parts</b>Street parts don't fit them. The City Sedan is the cheapest way in</span></li><li><i>${IC.aero}</i><span><b>Eight new rivals</b>They have teams, vans and opinions</span></li><li><i>${IC.cooling}</i><span><b>Start fresh</b>Now open, on the Rivals page</span></li></ul><p style="margin:0 0 14px">Club is a big step up. Expect to lose at first, even on Easy. Club races are for club cars only, so you'll need one first. Street racing stays open for money.</p>${goBtn('See club cars','league','','data-n="2"')}`)}
/* rivals notice you have done this before */
const AGAIN=['Back again? I thought you retired.','New start, same driver. Cute.','Did the last garage burn down?','Oh good, the Kei Hatch is back.','You again. Smaller car, same face.','I was just telling people you quit.'];
