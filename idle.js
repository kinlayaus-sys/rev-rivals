/* ===== the garage runs itself. On screen is best, a hidden tab is next, closed is a bonus ===== */
const IDLE={sess:30,open:1,hid:.35,shut:.06,cap:57600};
/* drivers on auto: seconds an event takes. They never tire while the game is open; closed, they go until worn out. RSTS is seconds from empty to fresh */
const AU={open:{ev:60,k:1,cred:.7},hid:{ev:300,k:1,cred:.7},shut:{ev:2400,k:.4,cred:.5}},RSTS=1200;
/* auto is bought per driver, then upgraded: the share of the prize each level keeps, and what it costs */
const ASH=[0,.3,.4,.5,.6,.7],ACO=[1,3,6,12,24],aShare=c=>ASH[c.al||0],aCost=c=>(c.al||0)>=5?0:Math.round(300*ACO[c.al||0]*(S.ng?NGT.c:1)/10)*10,pct=x=>Math.round(x*100)+'%';
/* training is a run of sessions, each with a chance of a point: easy at first, a real slog near the top */
const chance=v=>v>=CAP?0:clamp(((CAP+2-v)/(CAP-22))**1.7,.012,.95);
const lowStat=c=>DK.filter(k=>c.dr[k]<capOf(c)).sort((a,b)=>c.dr[a]-c.dr[b])[0]||null;
const trStat=c=>c.tr.stat!='auto'&&c.dr[c.tr.stat]<capOf(c)?c.tr.stat:lowStat(c);
const trRate=c=>(CBY[c.id].learn||1)*(1+.1*upN('gym'))*legT();
/* coaches charge what the paddock can bear */
const coachCost=(v,c)=>(v-=c?xOf(c):0,1)&&Math.min(1500,Math.round(160/chance(v)/10)*10)*(lvl()>=15?40:lvl()>=8?4:1)*(S.ng?NGT.c:1);
function coachUp(c,cap,stat,max=99){let n=0,p=0;while(n<max){const k=stat&&c.dr[stat]<capOf(c)?stat:stat?null:lowStat(c),q=k?coachCost(c.dr[k],c):0;if(!k||p+q>cap)break;p+=q;c.dr[k]++;n++}S.cash-=p;return{n,p}}
function trainOne(c,sec,got){c.tr.acc=(c.tr.acc||0)+sec*trRate(c);let g=0;while(c.tr.acc>=IDLE.sess){c.tr.acc-=IDLE.sess;const k=trStat(c);if(!k){c.tr.acc=0;break}if(Math.random()<chance(c.dr[k]-xOf(c))){c.dr[k]++;g++;if(got)got[k]=(got[k]||0)+1}}return g}
function trainAll(sec,mul=1){const o=[];for(const c of S.crew){const got={};trainOne(c,sec*mul,got);for(const k in got)o.push([c.id,got[k],k])}return o}
/* garage upgrades, each level dearer than the last. The two for time away stop before a closed garage out-earns racing */
const UPG=[{id:'shop',n:'Workshop',d:'6% more prize money',b:600},{id:'gym',n:'Training room',d:'Training runs 10% faster',b:500},{id:'lounge',n:'Lounge',d:'15% more events while the game is closed',b:400,max:4},{id:'night',n:'Night crew',d:'10% more money from events while the game is closed',b:350,max:5},{id:'ff8',n:'Faster forward',d:'Adds 8× speed to your races, until you start fresh',b:1500,max:1}];
const upShow=u=>u.id!='ff8'||kit('ff')&&!skipOn();
/* bought once, kept through every fresh start */
const KITS=[{id:'ff',n:'Fast forward',d:'Adds 4× speed to your races',c:2500}];
const upMax=id=>(UPG.find(u=>u.id==id)||{}).max||99,upN=id=>Math.min(upMax(id),(S&&S.up&&S.up[id])||0),upC=u=>upN(u.id)>=upMax(u.id)?1/0:Math.round(u.b*1.6**upN(u.id)/10)*10,shopK=()=>1+.06*upN('shop'),restK=()=>1+.15*upN('lounge');
/* races you send someone to never tire them. Only auto does */
function afterRace(won,c=cur()){c.r++;if(won)c.w++}
/* any car the garage owns, not just the one out front */
const carOf=id=>id==S.frame?{parts:S.parts,eq:S.eq}:(S.cars||{})[id]||{parts:stockParts(),eq:stockEq()};
const crewTime=(m,c,car=carFor(c))=>!car||cls(car)!=(m.t||1)&&car!=S.frame?Infinity:estTime(getTrack(m),carStats(car),c.dr)/pkEst(perk(c,m,car),m);
function bestCrew(m){let b=S.act,t=1e9;S.crew.forEach((c,i)=>{const q=c.ssn?1/0:crewTime(m,c);if(q<t){t=q;b=i}});return b}
/* one score for everything, from lap times, so it holds from the first street race to the club and past it.
   score: a driver in their car over every track in its league. gap: how far ahead of the field they are at one event, track and all.
   The number on a race is the score you'd need there, so yours minus the race is always the real gap */
const RK=700,RANKS=[[900,'S+'],[700,'S'],[570,'A'],[450,'B'],[340,'C'],[220,'D'],[0,'E']],rankOf=n=>RANKS.find(q=>n>=q[0])[1],SCC=new Map();
function score(c=cur(),f=carFor(c)){if(!f)return 0;const n=cls(f),q=carOf(f),k=[f,q.eq,Object.values(q.eq).map(p=>q.parts[p]||1),c.id,c.dr,Math.round(c.fresh/10),S.leg.runs,S.leg.r,S.cleared].map(x=>JSON.stringify(x)).join();if(SCC.has(k))return SCC.get(k);
 const l=RACES.filter(t=>(t.t||1)==n),v=clamp(Math.round(234+l.reduce((a,t)=>a+RK*Math.log(27/(crewTime(t,c,f)/getTrack(t).race.laps)),0)/l.length+(n==3?230:n==2?3:0)),1,9999);if(SCC.size>300)SCC.clear();SCC.set(k,v);return v}
function gap(m,c=cur()){const tr=getTrack(m),/* measured against the podium, the quickest three out there */v=rivals(m.idx,7,m.rv.slice(0,5)).map(q=>estTime(tr,q.car,q.dr)).sort((a,b)=>a-b).slice(0,3),t=crewTime(m,c);return t==Infinity?-999:RK*Math.log(v.reduce((a,q)=>a+q,0)/v.length/t)}
const raceScore=m=>clamp(Math.round(score()-gap(m)),1,9999),ODDS=[[50,'Easy win','g'],[25,'Good odds','g'],[0,'Even match',''],[-25,'Tough','a'],[-1e9,'Bad idea','r']],odds=m=>{const g=S.races||S.leg.runs||S.loan?gap(m):-10;return ODDS.find(q=>g>=q[0])};
const rk=(n,big)=>`<span class="rk ${big?'big':''}"><b>${rankOf(n)}</b>${n}</span>`,oddsTx=m=>{const o=odds(m);return `<em class="od ${o[2]}">${o[1]}</em>`};
/* what one part would add to the car you're looking at */
function partGain(p,lv){if(p.nos)return 0;const e=S.eq[p.slot],l=S.parts[p.id],a=score();S.eq[p.slot]=p.id;S.parts[p.id]=lv;const b=score();S.eq[p.slot]=e;if(l===undefined)delete S.parts[p.id];else S.parts[p.id]=l;return b-a}
function tipped(m,c,car){const tr=getTrack(m),t=crewTime(m,c,car);return rivals(m.idx,7,m.rv).filter(r=>estTime(tr,r.car,r.dr)<t).length}
function quickRace(m,c,car,od=0){const q=carOf(car),R=newRace(m,{id:'p',isP:true,name:CBY[c.id].n,pk:perk(c,m,car),color:S.paint,frame:car,car:carStats(car),dr:c.dr,look:{}},Math.floor(Math.random()*1e9));R.cars.find(k=>k.isP).ord=od;const o=finishRace(R);return{pos:o.findIndex(k=>k.isP),ms:R.ms||0,o}}
const prizeOf=(m,pos)=>Math.round(payOf(m)*PRZ[pos]*m.pay*(m.co&&pos?.25:1)*shopK()*cashK()/10)*10;
const logIt=e=>{S.log=[{t:Date.now(),...e},...(S.log||[])].slice(0,60)};
/* ---- drivers on auto: they race their own car until they are worn out ---- */
const tank=c=>Math.round((6+c.dr.stamina*.2)*restK()),left=c=>Math.max(1,Math.ceil(c.fresh*tank(c)/100-1e-6)),owns=()=>Object.keys(FRAMES).filter(k=>S.owned[k]);
/* a local meet they can do well at, on the street or at the club depending on the car */
function autoMeet(c,f){const n=cls(f),M=makeMatch(null,null,n),lo=n==3?14:n==2?7:0,st=n>1?.8:.6;const ez=n>1&&S.league==n?Math.min(0,S.diff||0):0;/* on Easy they run the easier meets too, for the easier money */let x=n==3?Math.max(15,baseIdx()+ez*PCD):n==2?clamp(baseIdx()+ez*CD,8,20):Math.min(baseIdx(),7.5),m;for(;;x-=st){m={...M,kd:'',tw:null,dl:0,idx:Math.max(lo,x),pay:DPAY[1+ez],repm:(n==3?CK3:n==2?CK:1)*repK()};if(x<=lo||tipped(m,c,f)<2)return m}}
function autoRun(c,f,mode){const A=AU[mode],m=autoMeet(c,f),r=quickRace(m,c,f),g=prizeOf(m,r.pos)*A.k*aShare(c)*(mode=='open'?1:halfK(cashK())/cashK()*(mode=='shut'?1+.1*upN('night'):1)),cash=Math.round(g*(1-(CBY[c.id].cut||0))/10)*10,cred=addRep(Math.min(autoRoom(mode),Math.round(repP(r.pos,m.rv.length+1)*A.cred*aShare(c)*m.repm)));
 S.cash+=cash;c.r++;if(r.pos==0)c.w++;const got={};trainOne(c,IDLE.sess,got);const e={d:c.id,pos:r.pos,n:m.n,cash,cred,ms:r.ms,f,src:mode};logIt(e);e.got=got;return e}
/* busy: you have the front driver out in a race, so their auto waits */
let MATE=null;/* whoever is out there in the second car right now */
function autoStep(sec,mode,busy){const ev=[],me=cur(),rs=c=>{c.fresh=Math.min(100,c.fresh+sec/RSTS*100*restK())};
 for(const c of S.crew){if(c.ssn){delete c.job;c.rest=0;continue}const f=carFor(c);if(mode!='shut')c.rest=0;if(!c.auto||!c.al){delete c.job;c.rest=0;if(!(busy&&(c===me||c===MATE)))rs(c);continue}
  if(c.rest){rs(c);continue}
  if(mode!='shut')rs(c);if(!f){delete c.job;continue}if(busy&&(c===me||c===MATE)||S.races<1)continue;
  c.job={f,p:((c.job||{}).p||0)+sec*(mode=='shut'?restK():1)/AU[mode].ev};
  if(c.job.p>=1-1e-9){c.job.p=Math.min(.99,Math.max(0,c.job.p-1));ev.push(autoRun(c,f,mode));if(mode=='shut')c.fresh-=100/tank(c);if(c.fresh<.5){c.fresh=0;c.rest=1;delete c.job}}}
 return ev}
let AW=null;const awNew=()=>({t:0,ev:[],g:{},out:[],shut:false});
/* one clock for everything. Called every second, and it copes with being asleep for hours */
function fixIdle(o){fixAct2(o);o.up=o.up||{};o.log=o.log||[];o.hist=o.hist||[];/* levels cost more cred than they used to: keep an old save the same way through its level */if(!o.eco){if(o.races){const O=[0,50,130,240,380,550,760,1000],l=o.lv||1,f=O[l]?Math.max(0,(o.rep-O[l-1])/(O[l]-O[l-1])):0;o.rep=Math.round(REPL[l-1]+Math.min(1,f)*((REPL[l]||REPL[l-1])-REPL[l-1]))}o.eco=1}/* one auto switch for the garage became one per driver */if(!o.av){o.av=1;o.crew.forEach((c,i)=>{c.auto=(i==o.act?o.auto:o.c2)?1:0});for(const k of['auto','c2','so','pick','hq','loc'])delete o[k]}if((o.lv||1)<2)o.diff=o.diff==-1?-1:0;for(const m of o.board||[])if(m)delete m.bet;o.co=o.co||{};o.gs=o.gs||{w:0,l:0};if((o.av||0)<2){o.av=2;/* drivers from before auto had levels keep a fair one */for(const c of o.crew)if(c.al===undefined)c.al=o.races?3:0}for(const c of o.crew)c.al=Math.max(c.al||0,CBY[c.id].al||0);delete o.mine;delete o.mineD;if(gateLv(o))o.rep=Math.min(o.rep||0,(REPL[gateLv(o)]||1/0));if(o.bay){o.cash+=9000;delete o.bay}/* Velvet's V12 went pro, and club parts don't fit it any more */if(o.owned.velvet&&!o.vp){const k=kitFor('velvet',15,['aero','cooling']);if(o.frame=='velvet'){o.parts=k.parts;o.eq=k.eq}else o.cars.velvet={...((o.cars||{}).velvet||{paint:RBY.r15.c,cos:{}}),...k};o.leg.vel=1}o.vp=1;/* Ghost's car became a club car */if(!o.gc){o.gc=1;if(o.owned.ghost){const k=GKIT();if(o.frame=='ghost'){o.parts=k.parts;o.eq=k.eq}else{const q=(o.cars=o.cars||{}).ghost;o.cars.ghost={...k,paint:q?q.paint:RBY.r6.c,cos:q?q.cos||{}:{}}}}}o.ord=o.ord||shuf();fixCars(o);{const n=o.loan?1:FRAMES[o.frame].cl||1;if(n!=(o.league||1)){o.league=n;o.board=[];o.gs={w:0,l:0}}}o.tk=o.tk||o.last||Date.now();o.board=(o.board||[]).filter(m=>m&&m.rv&&(m.kd||!o.races));return o}
let IDT=Date.now();if(typeof addEventListener=='function')for(const e of['pointerdown','keydown','wheel'])addEventListener(e,()=>{IDT=Date.now()},{passive:true});
let WOKE=0;/* set once the page has settled its first clock: a long gap after that is a sleeping tab, not a closed game */
let AEV=[];/* auto results waiting to be shown */
function tick(){if(!S)return[];const now=Date.now(),el=clamp((now-(S.tk||now))/1000,0,1e7),fresh=!WOKE;WOKE=1;S.tk=now;if(el<=0)return[];
 const long=el>300,shut=long&&fresh;if(!(document.hidden||tick.back||long)){S.on=(S.on||0)+el;/* open but nobody has touched it for a while: it slows to the pace of a hidden tab, then a closed one */const aw=RUN?0:(now-IDT)/60000,fp=60*(1+lg('shift')/2),md=aw<fp?'open':aw<fp+120?'hid':'shut';AEV.push(...autoStep(el,md,!!RUN));if(!MENU&&$('#modal').hidden&&autoRep()){save();render();note2('Level '+lvT(),S.ng&&lvl()<4?'On your way to your first craft.':'Your car was ready, so you moved up.')}return trainAll(el,IDLE[md])}
 AW=AW||awNew();AW.t+=el;AW.shut=AW.shut||shut;/* two hours at the pace of another tab, then as if closed, 16 hours in all however it was split up */const pr=AW.t-el,sec=Math.min(el,Math.max(0,IDLE.cap-pr)),h=shut?0:Math.min(sec,Math.max(0,7200-pr));if(h)offRun(h,0);if(sec-h>0)offRun(sec-h,1);save();return[]}
function offRun(sec,shut){const add=l=>{for(const[id,n,k]of l){const q=AW.g[id]=AW.g[id]||{};q[k]=(q[k]||0)+n}},mul=(shut?IDLE.shut:IDLE.hid)*(shut?halfK(legT())/legT():1);
 const md=shut?'shut':'hid',st=shut?600:60;while(sec>0){const d=Math.min(sec,st);sec-=d;add(trainAll(d,mul));const was=S.crew.filter(c=>c.rest);const E=autoStep(d,md,!shut&&!!RUN);AW.ev.push(...E);for(const e of E)add(Object.entries(e.got).map(([k,n])=>[e.d,n,k]));for(const c of S.crew)if(c.rest&&!was.includes(c)&&!AW.out.includes(c.id))AW.out.push(c.id)}}
const LOGT=[['won it','took the win'],['came 2nd','just missed out'],['came 3rd','scraped onto the podium'],['came 4th','missed the podium'],['came 5th','got stuck in traffic'],['came last','was nowhere']];
const logLine=e=>{const f=fn(e.d);return `<div class="lg1"><span class="lp p${e.pos}">${POSN[e.pos]}</span><span><b>${f}</b> ${e.ms>=6&&e.pos>2?'binned it at':e.pos==0&&e.ms<=1?'was flawless at':(LOGT[e.pos]||LOGT[5])[Math.abs(Math.round((e.cash||0)/10+(e.ms||0)))%2]+' at'} ${esc(e.n)}${e.f?' in the '+(FRAMES[e.f]||FRAMES.hatch).n:''}</span><b>${e.cash?'+'+money(e.cash):''}</b></div>`};
/* back at the desk */
function awayShow(force){if(!AW||RUN||MENU)return;const a=AW,g=Object.entries(a.g),n=a.ev.length;if(!force&&a.t<180&&!n){AW=null;return}AW=null;NM=null;S.mine=S.mineD=0;render();
 const w=a.ev.filter(e=>e.pos==0).length,sum=a.ev.reduce((x,e)=>x+e.cash,0),rp=a.ev.reduce((x,e)=>x+(e.cred||0),0);
 const back=SLS().filter(q=>ssOver(q)).map(q=>`<div class="note row"><div><h3 class="am">The ${SER[q.s].n} is over</h3><p>${fn(q.id)} came home ${POSN[ssRes(q).pos]}.</p></div><button class="btn wh" data-a="sres" data-i="${q.k}">Results</button></div>`).join('')+S.crew.map((c,i)=>tripOver(c)?`<div class="note row"><div><h3 class="am">${fn(c.id)} is back</h3><p>${tripSum(c).n} races, ${money(tripSum(c).cash)}.</p></div><button class="btn wh" data-a="tripin" data-i="${i}">Collect</button></div>`:'').join('');
 modal(`${back}<h2>While you were ${a.shut?'away':'on another tab'}</h2><p class="dim" style="margin:4px 0 12px">${fmtT(a.t)}${a.t>IDLE.cap?', and the garage worked the first 16 hours':''}. ${n?`${n} event${n>1?'s':''}, ${w} win${w==1?'':'s'}.`:S.crew.some(c=>c.auto&&c.al)||a.t<600?'No events run.':'Nobody was on auto, so nobody raced. Put a driver on auto and they earn while you\'re gone.'}</p>${a.out.length?`<p class="dim" style="margin:-6px 0 12px">${a.out.map(fn).join(', ').replace(/, ([^,]*)$/,' and $1')} drove until they were worn out. More stamina means more events.</p>`:''}
 ${n?`<div class="win" style="padding-top:0"><div class="row"><span>Earned</span><span class="big">+${money(sum)}</span></div>${rp?`<div class="row"><span>Street cred</span><b>+${rp.toLocaleString('en-AU')}</b></div>`:''}${canUp()?`<p class="dim sm" style="margin:4px 0 0">Enough cred for level ${lvT(lvOf(S.rep))}. ${S.ar&&arOn()?'You\'ll move up if the car can handle it':'Rep up when you\'re ready'}.</p>`:''}</div>`:''}
 ${g.map(([id,q])=>`<div class="row awr"><span class="row">${helm(id,34)}${fn(id)}</span><b class="am">${Object.entries(q).map(([k,v])=>'+'+v+' '+DR[k][0].toLowerCase()).join(', ')}</b></div>`).join('')}
 ${(q=>q.length?`<div class="awn"><h3>Needs you</h3>${q.map(needRow).join('')}</div>`:'')(needs().filter(q=>!['sres','tripin'].includes(q[2])).slice(0,2))}
 ${n?`<div class="lgb">${a.ev.slice(-4).reverse().map(logLine).join('')}</div>${n>4?'<button class="lk" data-a="log">See all in the log</button>':''}`:''}
 <div style="height:14px"></div>${goBtn("Back to work",'close')}`)}
/* ---- tonight's board ---- */
/* one safe, one rich, one odd. i: tougher or softer rivals, p: prize, r: cred */
const KD={safe:{t:'Quiet night',i:-.35,p:.7,r:.65,d:'Softer rivals, smaller prize.'},rich:{t:'Big money',i:.2,p:1.45,r:1.15,d:'Tougher rivals, bigger prize.'},odd:{i:0,p:1,r:1}};
const TW={cred:{t:'Double cred',d:'Twice the street cred.'},long:{t:'Long night',d:'Half as many laps again, for 60% more money.'},paint:{t:'Paint on the line',d:'Win and it counts double towards their paint.'}};
function board(){const pk=S.bi<0;if(pk)S.bi=0;if(S.races==0){if(!S.board||S.board.length!=1)S.board=[makeMatch(null)];S.bi=0}else{S.board=(S.board||[]).filter(m=>m&&m.kd!='sea'&&RACES.some(r=>r.id==m.tid&&(r.t||1)==(S.league||1))&&m.life>0);{const D=pinD();for(const k of ['safe','rich','odd'])if(!S.board.some(m=>m.kd==k))S.board.push(makeMatch(S.board,k,S.league||1,D&&!S.board.some(m=>spFits(D,m))?D:null))}S.board.length=3;S.bi=clamp(S.bi||0,0,2)}
 for(const m of S.board)applyDiff(m,S.races?S.diff||0:0);if(pk)S.bi=bestEv();NM=S.board[S.bi];return S.board}
/* what to line up next: the season round if it's a race, otherwise whatever is worth most to you */
function bestEv(){const c=cur();if(!carFor(c))return 0;let b=0,v=-1;S.board.forEach((m,i)=>{const q=(([a,r])=>a*.6+r*.6)(worth(m,tipped(m,c)))*(gap(m)<-25?.4:1);if(q>v){v=q;b=i}});return b}
function boardDone(m){const i=(S.board||[]).findIndex(q=>q.id==m.id);if(i<0)return;S.board.splice(i,1);for(const q of S.board)q.life--;S.bf=(S.bf||0)+1;S.bi=-1;NM=null}
const rollCost=()=>(S.bf||0)>=3||S.races<4?0:Math.max(10,Math.round(payOf({t:S.league,idx:baseIdx()})*.25/10)*10);
/* what a night is worth if it goes about as tipped */
function worth(m,p){const n=m.rv.length,at=f=>.5*f(p)+.25*f(Math.max(0,p-1))+.25*f(Math.min(n,p+1));return[at(k=>prizeOf(m,k))/payOf({t:m.t,idx:baseIdx()}),at(k=>repP(k,n+1))*m.repm/100]}
const gTx=g=>g<.1?'a touch faster':g.toFixed(1)+' s a lap faster',bbN=b=>b.full?b.p.n+', fully tuned':(S.parts[b.p.id]?'Tune ':'Buy ')+b.p.n,gSh=g=>g<.1?'a touch faster':g.toFixed(1)+' s faster';
/* ---- what needs the manager ---- */
function needs(){const o=[];if(!S)return o;const l=lvl(),tr=tutRow();if(tr)o.push(tr);
 if(S.leg.pts&&BON.some(b=>bcost(b)<=S.leg.pts&&!(b.at>S.leg.runs))&&(S.races<4||S.leg.rf))o.push([S.leg.pts+' bonus points to spend','Spend','bonuses','',1]);
 if(S.races<1){if(canUndo())o.push(['Changed your mind? Go back to your old garage','Undo','undo','',0]);return o}
 {const c=S.mk&&S.crew.find(c=>c.id==S.mk),q=c&&c.dr.focus<capOf(c)?coachCost(c.dr.focus,c):0;if(q&&S.cash>=q*2)o.push([fn(c.id)+' made mistakes last race. Coach their focus',money(q)+' a point','coachf','',0])}
 for(const q of SLS())if(ssOver(q))o.push(['The '+SER[q.s].n+' is over','See results','sres',`data-i="${q.k}"`,1]);
 for(const c of S.crew)if(tripOver(c))o.push([fn(c.id)+' is back from the road with '+money(tripSum(c).cash),'Collect','tripin',`data-i="${S.crew.indexOf(c)}"`,1]);
 if(joiner())o.push([fn(joiner())+' wants to join you','Meet them','join','',1]);
 if(canUp())o.push(['Street cred is full','Rep up to '+lvT(l+1),'repup','',1]);
 {const i=S.crew.findIndex(c=>c.al&&carFor(c));if(!S.seenAuto&&i>=0&&!S.crew.some(c=>c.auto&&c.al))o.push([`${fn(S.crew[i].id)} can race alone`,'Turn on','auto',`data-i="${i}"`,1])}
 {const i=S.crew.findIndex(c=>!c.al&&carFor(c));if(i>=0&&S.races>2&&S.cash>=aCost(S.crew[i])&&Object.values(carOf(carFor(S.crew[i])).eq).some(p=>PBY[p].p))o.push([`Teach ${fn(S.crew[i].id)} to race alone, ${money(aCost(S.crew[i]))}`,'Teach','autoup',`data-i="${i}"`,1])}
 if(S.cleared&&!S.licSeen&&!S.ng&&!S.cup2)o.push(['You have a club licence','Open it','licence','',1]);
 if(S.cup2&&!S.proSeen&&!S.ng&&!S.cup3)o.push(['The pros want a word','Open it','procard','',1]);
 if(pro()&&champOpen()&&l>=26)o.push([S.gs.w+S.gs.l?`Zero, ${S.gs.w}–${S.gs.l}. Race ${S.gs.w+S.gs.l+1} of 3 is on`:'Zero will race you, best of three'+(S.ng&&overOn()?'. He has Overdrive too':''),'Race him','showdown','',1]);
 if(seasonOn())for(let k=0;k<slotN();k++)if(!ssAt(k)&&serOpen(serI())&&titles()<SER.length&&!SLS().some(q=>q.s==serI())&&checks(serI(),k).every(c=>c[0])&&(q=>!q||q.m<3)(ssOdds(serI()))){o.push(['You can enter the '+SER[serI()].n,SNM().split(' ').pop(),'steam',`data-i="${k}"`,1]);break}
 if(!S.tpS&&S.races>12&&S.crew.some(canTrip))o.push(['Going away yourself? Send a driver on a trip','Have a look','trips',`data-i="${Math.max(0,S.crew.findIndex(c=>c!==cur()&&canTrip(c)))}"`,0]);
 if(canLaunch())o.push(['Space is open. Tiers 4, 5 and 6','Launch','ngcard','',1]);
 const sg=S.ng&&!S.cleared,stuck=(club()||sg)&&!!S.bl&&(S.bl[S.league]||0)>=2&&(pro()?!S.cup3:!S.cup2);if(stuck)o.push([(pro()?'You\'ve hit a wall':sg?'Ghost has your number':'Velvet has your number')+`. Start fresh for ${ptsNow()} points`,'Have a look','fresh','',1]);
 if(S.league==2&&l>=15&&!S.cup2&&!stuck)o.push([S.gs.w+S.gs.l?`Velvet, ${S.gs.w}–${S.gs.l}. Race ${S.gs.w+S.gs.l+1} of 3 is on`:S.leg.vel?'Velvet will race you':'Velvet will race you, best of three','Race her','showdown','',1]);
 /* the first climb in space can beat you for a long time: say so, once a level, before it stops being fun */
 if(sg&&!stuck&&(S.cl||0)>=6&&S.cw/S.cl<.2&&S.nudge!=l)o.push([`You keep losing up here. Start fresh for ${ptsNow()} points`,'Have a look','fresh','',diffTip()<0?0:1]);
 if(club()&&((S.cl||0)>=6&&S.cw/S.cl<.25||(S.on||0)-(S.lvOn||S.on||0)>2100)&&l>=10&&S.nudge!=l&&!(S.bl&&(S.bl[S.league]||0)>=2))o.push([`Start fresh for ${ptsNow()} points?`,'Have a look','fresh','',0]);
 if(l>=7&&!S.cleared&&!stuck)o.push([S.gs.w+S.gs.l?`Ghost, ${S.gs.w}–${S.gs.l}. Race ${S.gs.w+S.gs.l+1} of 3 is on`:S.leg.runs?'Ghost will race you':'Ghost will race you, best of three','Race him','showdown','',1]);
 {const m=callout();if(m)o.push([`${RBY[m.rv[0]].n.split(' ').pop()} is calling you out for ${money(prizeOf(m,0))}`,'Take it','callout','',1])}
 if(!S.t2&&S.races>3&&mates().length)o.push([fn(mates()[0].id)+' can race alongside '+fn(cur().id),'Send both','two','',1]);
 {const t=diffTip(),d=(S.diff||0)+t;if(t)o.push([t>0?`${S.str} wins in a row. ${DIFFN[d+1]} pays ${Math.round((DPAY[d+1]/DPAY[d]-1)*100)}% more`:`${S.bad} bad results in a row. Rivals are softer on ${DIFFN[d+1]}`,'Try '+DIFFN[d+1],'diff',`data-d="${d}"`,0])}
 const of=S.sp.off.find(k=>{const w=(S.sp.later||{})[k];return w===undefined||S.races-w>=5});if(of)o.push([SPB[of].n+' wants to sponsor you','See offer','offer',`data-i="${of}"`,1]);
 if(S.races>5&&(S.sp.saw||0)!=tier()&&!Object.keys(S.sp.sg).some(k=>SPB[k].t==tier()))o.push([pro()?'The pros have their own rare parts':club()?'The club has its own rare parts':'Sponsors have rare parts to win','Have a look','sheet','data-k="rare"',0]);
 {const i=S.crew.findIndex(c=>!c.ssn&&!carFor(c));if(i>=0)o.push([fn(S.crew[i].id)+' needs a car','Get one','carfor',`data-i="${i}"`,1])}
 const nc=S.cleared?S.licSeen&&!hasC():l>=3&&!STREETC.some(k=>S.owned[k]),cn=S.cleared?FRAMES.sedan.p:Math.min(...STREETC.map(k=>FRAMES[k].p))-tradeIn(),s0=nc?null:saveFor(),b0=nc&&!S.cleared?null:bestBuy(),/* no small change while saving for something that matters */bb=b0&&s0&&!b0.full&&b0.g<.06&&s0.g>b0.g*3&&S.cash<s0.c?null:b0,sv=bb||nc?null:s0;
 /* a real car beats any Kei part, so stop suggesting parts until it is sorted */
 if(nc)o.push([S.cash>=cn?'You can afford a new car':`Saving for a ${S.cleared?'club':'new'} car: ${money(Math.max(0,S.cash))} of ${money(cn)}`,'See cars','seecars','',S.cash>=cn?1:0]);
 if(!nc&&fast()&&anyBuy())o.push(['Better parts for '+(S.crew.length>1?'your cars':'your car'),'Buy all','buyall','',1]);
 else if(bb&&S.cash>=bb.c*5&&S.races>8)o.push([money(S.cash)+' to spend on parts','Upgrade cars','sheet','data-k="upall"',1]);
 else if(!bb&&!nc&&S.crew.length>1&&anyBuy())o.push(['Better parts for your other cars','Upgrade cars','sheet','data-k="upall"',1]);
 else if(bb)o.push([bbN(bb)+(b2=>b2?'':', '+gSh(bb.g))(bb.full),money(bb.c),'qbuy',`data-p="${bb.p.id}"`,1]);
 if(S.crew.length>1&&(S.ng||S.crew.length<SEATS(l))&&cands().length&&S.cash>=feeOf(CBY[cands()[0]]))o.push([S.ng?CBY[cands()[0]].n+' is for hire':'A driver wants to sign with you','Meet them','tohire','',1]);
 const u=UPG.filter(u=>upShow(u)&&upC(u)<=S.cash&&(u.id!='gym'||S.crew.some(c=>DK.reduce((a,k)=>a+c.dr[k],0)/4<capOf(c)-6))).sort((a,b)=>upC(a)-upC(b))[0];const u1=!UPG.some(x=>upN(x.id))&&!bb;if(!nc&&u&&l>=2&&(u1||S.cash>=upC(u)*6||!bb&&!sv&&!(S.crew.length>1&&anyBuy())))o.push([u.n+', '+u.d.toLowerCase(),money(upC(u)),'upg',`data-i="${u.id}"`,u1?1:0]);
 {const i=S.crew.findIndex(c=>c.al&&c.al<5&&S.cash>=aCost(c)*1.3);if(!bb&&!nc&&i>=0)o.push([fn(S.crew[i].id)+' could earn more on auto, for '+money(aCost(S.crew[i])),'Raise','autoup',`data-i="${i}"`,0])}
 {const k=KITS.find(k=>!kit(k.id)&&S.cash>=k.c*1.4);if(k&&!nc&&S.races>6)o.push([k.n+', '+k.d.toLowerCase(),money(k.c),'kit',`data-i="${k.id}"`,0])}
 if(sv)o.push([(S.parts[sv.p.id]?'Saving to tune ':'Saving for ')+sv.p.n+(sv.full&&!S.parts[sv.p.id]?', fully tuned':''),money(sv.c),'tip',`data-s="${sv.p.slot}"`,0]);
 if(canUndo())o.push(['Changed your mind? Go back to your old garage','Undo','undo','',0]);
 /* biggest first: money waiting, then bosses, a new car, a real upgrade, a level, difficulty. Sponsors, small change and coaching wait their turn */
 const w=q=>{const a=q[2];if(q===tr)return-1;return{sres:0,tripin:1,bonuses:2,ngcard:3,showdown:4,procard:5,licence:5,join:6,seecars:q[4]?7:22,carfor:8,buyall:9,qbuy:big1(q)?9:15,sheet:/upall/.test(q[3])?(S.cash>=3*(b0?b0.c:1)?9:15):20,repup:10,diff:11,autoup:q[4]?12:17,auto:12,steam:12,trips:17,callout:13,two:14,tohire:14,fresh:q[4]?6:19,upg:q[4]?9:16,kit:16,offer:18,coachf:21,tip:23,undo:24}[a]??20},big1=q=>!!bb&&bb.g>=.15;
 return o.map((q,i)=>[w(q),i,q]).sort((a,b)=>a[0]-b[0]||a[1]-b[1]).map(q=>q[2])}
/* which way to turn the difficulty, if either. Up only when you'd still have an even race */
function diffTip(){const m=S.board&&S.board[0],d=S.diff||0;if(!m||!(S.cleared||STREETC.some(k=>S.owned[k])))return 0;if((S.bad||0)>=3&&d>-1)return-1;if((S.str||0)>=5&&d<1&&(L=>L.reduce((a,q)=>a+gap(applyDiff({...q},d+1)),0)/L.length>=0)(S.board))return 1;return 0}
/* once a level at 5 and 6, whoever has your number wants you one on one */
function callout(){if(pro())return null;const l=lvl(),cc=club(),k=l==6&&S.co[6]?'6b':l;if(S.leg.runs&&!cc||(cc?[10,12,14,16,18]:[5,6]).includes(l)==false||S.co[k]||lvlF()<(k=='6b'?.7:.3))return null;const v=RIV.filter(v=>(v.t||1)==S.league&&v.lv<=l).sort((a,b)=>{const q=z=>{const r=S.rec[z.id]||{w:0,l:0};return r.l-r.w};return q(b)-q(a)}).find((v,n)=>S.co['v'+k]?v.id==S.co['v'+k]:n==(k=='6b'?1:0)),T=RACES[(cc?[9,12,17]:[0,2,6])[(RIV.indexOf(v)+l)%3]];S.co['v'+k]=v.id;return{...T,tid:T.id,id:'co'+k,n:v.n.split(' ').pop()+'’s call-out',rv:[v.id],co:k,idx:baseIdx()+(cc?0:.75),dl:0,pay:3,repm:2*(cc?CK:1)*repK()}}
function titleSet(){const n=S?needs().filter(q=>q[4]).length:0,t=(n?'('+n+') ':'')+'Rev Rivals';if(document.title!=t)document.title=t}
