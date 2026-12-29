/* ===== state ===== */
const KEY='revrivals1';
let S=null,tab='career',RUN=null,SPD=2;window.ZOOM=2;const CAMS=['chase','heli','tv'],CAMN={chase:'Chase',heli:'High',tv:'TV'};let CAMI=0;
const stockParts=()=>Object.fromEntries(PARTS.filter(p=>!p.p).map(p=>[p.id,1])),stockEq=()=>({engine:'engine0',tyres:'tyres0',susp:'susp0',aero:'aero0',brakes:'brakes0',cooling:'cooling0',nos:'nos0'});
function switchCar(id){S.cars=S.cars||{};S.cars[S.frame]={parts:S.parts,eq:S.eq,paint:S.paint,cos:S.cos};const t=S.cars[id]||{parts:stockParts(),eq:stockEq(),paint:S.paint,cos:{}};S.cos=t.cos||{};S.parts=t.parts;S.eq=t.eq;S.paint=t.paint;S.frame=id}
const newSave=(name,frame)=>fixIdle(fixCrew({v:1,lv:1,name,frame,cash:0,owned:{hatch:1},cars:{},paint:PAINTS[0],parts:stockParts(),
 eq:stockEq(),
 dr:{skill:25,focus:25,stamina:25,nerve:25},crew:null,done:{},rep:0,rec:{},beat:{},cleared:0,sp:newSp(),cos:{},last:Date.now(),races:0}));
function save(){try{S.last=Date.now();localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
function load(){try{const j=localStorage.getItem(KEY);if(j){const o=JSON.parse(j);if(o&&o.v==1){if(!FRAMES[o.frame])o.frame='hatch';o.owned=o.owned||{};o.owned.hatch=1;o.eq.nos=o.eq.nos||'nos0';o.parts.nos0=1;if(!o.lv)o.lv=lvOf(o.rep||0);for(const k in (o.cars||{})){const q=o.cars[k];q.eq.nos=q.eq.nos||'nos0';q.parts.nos0=1}for(const k in o.owned)if(!FRAMES[k])delete o.owned[k];return fixIdle(fixCrew(fixSp(o)))}}}catch(e){console.error(e);/* never lose a garage to a bug */try{localStorage.setItem(KEY+'_bad',localStorage.getItem(KEY))}catch(x){}}return null}
function carStats(id=S.frame){const Q=carOf(id),F=FRAMES[id],c={...F.s};
 for(const[sl]of SLOTS){const p=pv(Q.eq[sl],id);if(!p)continue;const lv=Q.parts[p.id]||1;for(const k in p.s){const v=p.s[k];c[k]+=v>0?v*(1+.2*(lv-1)):v}}
 for(const k of STATS)c[k]=clamp(c[k],1,170);const np=PBY[Q.eq.nos]||PBY.nos0,nl=Q.parts[np.id]||1;c.nos={fill:np.nos.fill*(1-.1*(nl-1)),boost:np.nos.boost,dur:np.nos.dur};c.tm=F.tm||1;c.am=F.am||1;c.cg=F.cg||1;return c}
const baseStats=()=>({...FRAMES[S.frame].s});
const lookOf=(eq,f=S.frame,cos=S&&eq===S.eq?S.cos:null)=>{const o={};for(const k in eq)o[k]=lookN(eq[k],f);const n=SLOTS.reduce((a,[k])=>a+(o[k]?1:0),0);o.vinyl=n>=2?1+(n-2)%4:0;if(cos&&cos.vin!==undefined)o.vinyl=cos.vin;if(cos&&['liv',...ZN].some(k=>cos[k]))o.cos={...cos};return o};
const me=m=>({id:'p',isP:true,name:CBY[cur().id].n,plate:S.name,pk:m?perk(cur(),m):null,color:S.paint,frame:S.frame,car:carStats(),dr:S.dr,look:lookOf(S.eq)});
const lvl=()=>S.lv||1;const canDown=()=>!!S.upB&&S.upB.r==S.races&&S.upB.c==S.cash&&S.upB.n==S.crew.length&&lvl()>1;const canUp=()=>lvOf(S.rep)>lvl()&&(lvl()<8||!!S.cleared);

const fmtT=s=>{s=Math.max(0,Math.round(s));return s>=3600?Math.floor(s/3600)+'h '+Math.floor(s%3600/60)+'m':s>=60?Math.floor(s/60)+'m '+(s%60)+'s':s+'s'};
const raceTime=t=>(t=Math.round(t*10)/10,Math.floor(t/60))+':'+(t%60).toFixed(1).padStart(4,'0');
function predict(m){const tr=getTrack(m),ents=[me(m),...rivals(m.idx,7,m.rv)];
 const t=ents.map((e,j)=>({j,t:estTime(tr,e.car,e.dr)/(e.pk?pkEst(e.pk,m):1)})).sort((a,b)=>a.t-b.t),pos=t.findIndex(o=>o.j==0);return{pos,gap:t[pos].t-t[0].t}}
function upgradeHints(m){const tr=getTrack(m),c=carStats(),base=lapTime(tr,c);
 return STATS.map(k=>{const d={...c};d[k]+=12;return{k,g:base-lapTime(tr,d)}}).sort((a,b)=>b.g-a.g)}
/* what this track asks for more than most do */
let TWC={};
function trackWants(m){const n=m.t||1,b={spd:60,acc:60,grip:60,aero:40,end:45,brk:50},K=['spd','acc','grip','aero','brk'],f=t=>{const tr=getTrack(t),l=lapTime(tr,b);return K.map(k=>1-lapTime(tr,{...b,[k]:b[k]+12})/l)};if(!TWC[n]){const l=RACES.filter(t=>(t.t||1)==n).map(f);TWC[n]=K.map((k,i)=>l.reduce((a,x)=>a+x[i],0)/l.length)}
 const o=f(m).map((g,i)=>({k:K[i],g:g/TWC[n][i]}));if(m.ty=='end')o.push({k:'end',g:9});return o.sort((a,b)=>b.g-a.g).slice(0,2)}
/* trade-in: the first car you buy gives back half of what went into the Kei, and the Kei goes back to stock */
function tradeIn(){if(S.traded||STREETC.some(k=>S.owned[k]))return 0;const q=S.frame=='hatch'?S.parts:((S.cars||{}).hatch||{}).parts||{};let t=0;for(const id in q){const p=PBY[id];if(!p||!p.p)continue;t+=p.p;for(let l=1;l<q[id];l++)t+=upCost(p,l)}return Math.round(t*.5/10)*10}
const ti_=f=>f.cl==2||f.p<2000?0:tradeIn();
function doTrade(){S.traded=1;if(S.frame=='hatch'){S.parts=stockParts();S.eq=stockEq()}else if((S.cars||{}).hatch){S.cars.hatch.parts=stockParts();S.cars.hatch.eq=stockEq()}}
/* matchmaking: tracks random, opponents by rep */
let NM=null,LASTT=null;
const DIFFN=['Easy','Normal','Hard'],DPAY=[.7,1,1.4],DREP=[.4,1,1.5];
function baseIdx(){const l=lvl(),nx=REPL[l];const f=nx?clamp((S.rep-REPL[l-1])/(nx-REPL[l-1]),0,1):1;const x=l-1+f;return club()?clamp(x,8,20):clamp(x,0,7)}
function applyDiff(m,d){const k=KD[m.kd]||{i:0,p:1,r:1};m.dl=d;const c=m.t==2,dn=S.races?lvl()-raceLv():0,b=baseIdx()-dn;m.idx=c?Math.max(7,b+d*CD+k.i*2):clamp(b+d*(d>0?.8:.35)+k.i,dn?0:-9,7.99);m.pay=DPAY[d+1]*k.p*(m.tw=='long'?1.6:1);if(dn)m.pay*=Math.pow(.88,dn);m.dn=dn;m.repm=(c?[.65,1,1.5][d+1]*CK:DREP[d+1])*k.r*(m.tw=='cred'?2:1)*legK()*Math.pow(.55,dn);return m}
/* club: CD is how far apart Easy, Normal and Hard sit in levels, CK how much more cred it pays */
const CD=1.35,CK=20;
/* ex: the other events on the board, so tonight never shows the same place twice */
function makeMatch(ex,kd,n=S.league||1,D){
 let T;
 if(S.races==0)T=RACES[0];else{const pool=RACES.filter(t=>(t.t||1)==n&&t.ty!='final'&&!(S.lt||[]).slice(0,2).includes(t.id)&&!(ex||[]).some(q=>q.tid==t.id));const pt=D&&D.ty?RACES.filter(t=>(t.t||1)==n&&t.ty==D.ty&&!(ex||[]).some(q=>q.tid==t.id)):pool;T=pt[Math.floor(Math.random()*pt.length)]||pool[0]}
 let ids;
 if(S.races==0)ids=['r2','r5','r1'];
 else{const pool=RIV.filter(v=>(v.t||1)==n&&v.lv<=(n==2?Math.max(8,lvl()):lvl()+(S.races>=3&&lvl()<4?1:0))).map(v=>v.id);for(let i=pool.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]]}ids=pool.slice(0,3);if(D&&D.rv&&!ids.includes(D.rv))ids[2]=D.rv}
 const m={...T,tid:T.id,id:'m'+Math.floor(Math.random()*1e9),rv:ids,boss:false,life:3};if(S.races==0)m.laps=4;else if(ex){m.kd=kd;if(kd=='odd'){const pr=ids.find(q=>!hasPaint(q));m.tw=['cred','long',pr?'paint':'cred'][Math.floor(Math.random()*3)];if(m.tw=='paint')m.pr=pr;if(m.tw=='long')m.laps=Math.round(m.laps*1.5)}}return applyDiff(m,S.races==0?0:S.diff||0)}
/* Ghost, best of three: a circuit, the back streets, then the final. Different nights suit different drivers */
/* bosses race you on your car's kind of road first, on theirs second, and back on yours to settle it. No car is stuck with a track it hates */
const TURF=[{city:2,end:7,circuit:4,his:8},{city:16,end:11,circuit:9,his:18}],turf=(t,k)=>RACES[TURF[t][k==1?'his':(FRAMES[S.frame]||{}).hm||(S.frame=='proto'?'his':'circuit')]];
function showdownMatch(){const k=S.gs.w+S.gs.l;if(club()){const T=turf(1,k);return{...T,tid:T.id,id:'boss',n:['Velvet, race 1 of 3','Velvet, race 2 of 3','Velvet, the decider'][k]||'Velvet',rv:['r15'],boss:true,idx:VI_,dl:0,pay:S.cup2?.5:2,repm:(S.cup2?.4:2)*CK*legK()}}if(S.leg.runs){const T=turf(0,0);return{...T,tid:T.id,id:'boss',n:'Ghost, one race',b:'',rv:['r6'],boss:true,idx:GI_,dl:0,pay:S.cleared?.75:1.5,repm:2*legK()}}const T=turf(0,k);return{...T,tid:T.id,id:'boss',n:['Ghost, race 1 of 3','Ghost, race 2 of 3','Ghost, the decider'][k]||'Ghost',b:'',rv:['r6'],boss:true,idx:GI_,dl:0,pay:S.cleared?.75:1.5,repm:2}}
const GI_=6.3,VI_=14.1,need2=()=>club()||!S.leg.runs?2:1;
const SLOTOF={spd:'Engine',acc:'Engine',grip:'Tyres',aero:'Aero',end:'Cooling & Fuel',brk:'Brakes'};

/* ===== sheets ===== */
function modal(h,cls=''){SH='';const m=$('#modal'),was=!m.hidden&&m.className==cls+(cls?' in':''),y=was&&m.firstChild?m.firstChild.scrollTop:0;document.body.style.overflow='hidden';m.className=was?cls:cls+(cls?' in':'');m.innerHTML='<div class="mbox'+(cls=='full'?' res':'')+'" role="dialog" aria-modal="true">'+h+'</div>';m.hidden=false;m.firstChild.scrollTop=y;document.body.classList.toggle('slotting',cls=='slot');inert(cls!='slot');if(!was){m.firstChild.tabIndex=-1;m.firstChild.focus({preventScroll:true})}if(was)m.className=cls+' in',m.firstChild.style.animation='none'}
const inert=v=>{for(const q of['#app','#dock','#tabs'])$(q).inert=v};
function closeM(){SH='';PV=null;inert(false);document.body.classList.remove('slotting');$('#modal').hidden=true;document.body.style.overflow=''}
const bar=(v,m,base)=>`<div class="bar"><i class="p" style="width:${clamp(v/m*100,0,100)}%"></i><i style="width:${clamp((base===undefined?v:Math.min(v,base))/m*100,0,100)}%"></i></div>`;
const goBtn=(txt,a,cls='',at='')=>`<button class="go ${cls}" data-a="${a}" ${at}><span>${txt}</span></button>`;
const LBL={spd:'Top speed',acc:'Acceleration',grip:'Grip',aero:'Aero',end:'Endurance',brk:'Brakes'},LBS={spd:'speed',acc:'accel',grip:'grip',aero:'aero',end:'endurance',brk:'brakes'},TYL={circuit:'Street circuit',city:'Downtown',end:'Endurance',final:'Final'};
const WHY={spd:'Faster on the straights',acc:'Quicker out of corners',grip:'Faster through corners',aero:'Steadier in fast corners',end:'Fades less in long races',brk:'Brakes later',nos:'More boost, more often'};
const SLOT4={spd:'engine',acc:'engine',grip:'tyres',aero:'aero',end:'cooling',brk:'brakes'},SLN=Object.fromEntries(SLOTS);SLN.cooling='Cooling & fuel';SLN.nos='NOS kit';
const ic=p=>`<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${p}</svg>`;
const IC={engine:ic('<path d="M9 11h10l3 4h4v9h-4l-2 2H10l-3-3H4v-8h3z"/><path d="M11 11V7m6 4V7M9 6h10M29 16v7"/>'),
 tyres:ic('<circle cx="16" cy="16" r="12.5"/><circle cx="16" cy="16" r="6.5"/><path d="M16 9.5V16l5.6 3.2M16 16l-5.6 3.2"/>'),
 susp:ic('<path d="M16 2v4M16 26v4M9 6h14M9 26h14M10 10l12-3M10 15l12-4M10 20l12-4M10 25l12-4"/>'),
 aero:ic('<path d="M3 9l26-3v5L3 14zM9 13l2 9M23 11.500l-1 10.500M5 23h22l2 4H3z"/>'),
 brakes:ic('<circle cx="15" cy="17" r="11.500"/><circle cx="15" cy="17" r="4"/><path d="M19 4.500a14 14 0 0 1 10 10l-5.500 2a9 9 0 0 0-6.500-6.500z" fill="currentColor"/>'),
 cooling:ic('<path d="M4 7h24v18H4zM10 7v18M16 7v18M22 7v18M4 13h24M4 19h24"/><path d="M8 7V4h5M24 25v3h-5"/>'),
 drv:ic('<path d="M5 20C4 10 9 5 17 5c7 0 11 5 11 12v7H18l-4-4z"/><path d="M15 14h13v5H18z" fill="currentColor"/>'),
 nos:ic('<path d="M11 12c0-3 2-4 5-4s5 1 5 4v15a2 2 0 0 1-2 2h-6a2 2 0 0 1-2-2zM16 8V4M12 4h8"/><path d="M11 17h10v6H11z" fill="currentColor"/>')};
const pips=(lv,n=3)=>`<span class="pip" aria-label="Level ${lv}">${Array.from({length:n},(_,i)=>`<i class="${i<lv?'on':''}"></i>`).join('')}</span>`;

/* ===== views ===== */
let LASTM=null,gtab='parts',lastCash=null;
let PV=null,PV_t=0;
const pvLook=()=>{const l=lookOf(S.eq);if(PV&&PV.p){const p=PBY[PV.p];l[p.slot]=lookN(p.id,S.frame)}if(PV&&PV.s){const d=SPB[PV.s];l.cos={...(l.cos||{}),liv:PV.s,[d.z]:PV.s}}return l};
/* on the Drivers page the car up top is whoever you're looking at */
const dvCar=()=>{if(!S||tab!='driver')return null;const c=S.crew[DV],f=c&&c!==cur()&&c.car,q=f&&(S.cars||{})[f];return q?{f,p:q.paint,l:lookOf(q.eq,f,q.cos||null),n:S.name.toUpperCase().slice(0,8)}:null};
const SHOW=()=>dvCar()||S?dvCar()||{f:S.frame,p:S.paint,l:pvLook(),n:S.name.toUpperCase().slice(0,8)}:{f:'hatch',p:PAINTS[0],l:{},n:(window.__nm||'').toUpperCase().slice(0,8)||'ROOKIE'};
function hero(t,p,r=''){$('#hero').innerHTML=`<div><h1>${t}</h1>${p?`<p>${p}</p>`:''}</div>${r}`}
function render(){
 const c=S?S.cash:0,ce=$('#cash');ce.textContent=money(c);ce.hidden=!S;if(lastCash!==null&&c>lastCash){ce.classList.remove('up');void ce.offsetWidth;ce.classList.add('up')}lastCash=c;
 document.body.dataset.t=S?tab:'start';document.body.classList.toggle('day',!!S&&club());
 if(!S){renderStart();return}
 $('#tabs').hidden=false;
 document.querySelectorAll('#tabs button').forEach(b=>{const on=b.dataset.t==tab;b.classList.toggle('on',on);b.setAttribute('aria-current',on?'page':'false')});
 $('#view').innerHTML=tab=='career'?vCareer():tab=='garage'?vGarage():tab=='rivals'?vRivals():vDriver();
 $('#dock').hidden=tab!='career';$('#dock').innerHTML=tab=='career'?goBtn('Send '+fn(cur().id)+' out','go'):'';
{const k=SH;if(k&&!$('#modal').hidden)openSheet(k)}maps();
 look();thumbs();drawLogos();deskDraw();titleSet()}
function renderStart(){document.title='Rev Rivals';$('#desk').hidden=true;
 $('#tabs').hidden=true;$('#dock').hidden=true;hero('Your garage','One car, one driver, no money.');
 $('#view').innerHTML=`<section class="b"><p style="margin:0 0 14px">You run a garage with one beat-up Kei Hatch and a keen kid called Robbie to drive it. Build the car, train your drivers and send them out to race. Work up to Ghost. Beat him and the garage keeps his car.</p>
 <label for="nm"><b>Name your garage. It goes on the plate</b></label><input class="plate" id="nm" maxlength="14" placeholder="ROOKIE" autocomplete="off" spellcheck="false" value="${esc(window.__nm||'')}">
 ${goBtn('Start career','begin')}</section>`;look()}
/* the rep gauge is a rev counter: win races, wind it to the redline */
function tach(l,f,full){const A=q=>(140+q*260)*Math.PI/180,pt=(q,r)=>[(50+Math.cos(A(q))*r).toFixed(1),(50+Math.sin(A(q))*r).toFixed(1)].join(' '),arc=(a,b,r)=>`M${pt(a,r)}A${r} ${r} 0 ${(b-a)*260>180?1:0} 1 ${pt(b,r)}`;
 return `<svg class="tach" viewBox="0 0 100 92" role="img" aria-label="Street level ${l}"><circle cx="50" cy="50" r="46" fill="#0b0d12b0"/><path d="${arc(0,1,41)}" stroke="#ffffff26" stroke-width="7" fill="none"/><path d="${arc(.86,1,41)}" stroke="#ff5a45" stroke-width="7" fill="none"/>${f>.01?`<path d="${arc(0,Math.min(1,f),41)}" stroke="${full?'#ff5a45':'#ffa12b'}" stroke-width="7" fill="none"/>`:''}${Array.from({length:9},(_,i)=>`<path d="M${pt(i/8,35)}L${pt(i/8,31)}" stroke="#fff9" stroke-width="1.500"/>`).join('')}<path d="M${pt(f,20)}L${pt(f,40)}" stroke="#fff" stroke-width="3" stroke-linecap="round"/><text x="49" y="62" text-anchor="middle" font-size="36">${l}</text><text x="50" y="82" text-anchor="middle" font-size="13" style="font-weight:600;fill:#a3abb8">level</text></svg>`}
const recOf=id=>S.rec[id]||{w:0,l:0};
function rivalRow(v,q){const rc=recOf(v.id),seen=rc.w+rc.l>0,off=!q&&!seen;
 return `<div class="rv ${off?'off':''}"><canvas class="sp" width="208" height="120" data-f="${v.fr}" data-c="${v.c}" data-v="${1+RIV.indexOf(v)%4}"></canvas><div><b>${esc(v.n)}</b><p>${q&&rc.w>0&&!hasPaint(v.id)&&v.id!='r6'?'Their paint: '+rc.w+' of 5 wins':q?v.tag:seen?'“'+v.q[(rc.w+rc.l)%3]+'”':v.lv>lvl()?'Turns up at level '+v.lv:'Not raced yet'}</p></div><div class="wl ${rc.w>rc.l?'gr':rc.l>rc.w?'rd':'dim'}">${seen?'You '+rc.w+'–'+rc.l:q?'New':''}</div></div>`}
/* halfway through 5 and 6 one part turns up ahead of time */
const EARLY=['tyres4','cooling3'],lvlF=()=>{const l=lvl(),a=REPL[l-1],b=REPL[l];return b?clamp((S.rep-a)/(b-a),0,1):1},okP=p=>p.rare?rareOn(p):lvl()>p.u||(lvl()==p.u&&EARLY.includes(p.id)&&lvlF()>=.5);
/* race time over tonight's events, NOS included, for the money. [best you can buy now, best to save for] */
let BBK='',BBV=[null,null];
function buys(){const ts=(S.board&&S.board.length?S.board:club()?[RACES[9],RACES[10],RACES[11]]:[RACES[1],RACES[3],RACES[0]]).map(m=>[getTrack(m),getTrack(m).race.laps]),key=JSON.stringify([S.leg.runs,S.frame,S.eq,S.parts,S.cash,lvl(),lvlF()>=.5,S.act,S.sp.sg,ts.map(t=>t[0].race.id+t[1])]);if(key==BBK)return BBV;BBK=key;
 const T=()=>{const c=carStats(),n=1+c.nos.boost*c.nos.dur/c.nos.fill*.85;return ts.reduce((a,[tr,l])=>a+estTime(tr,c,S.dr)/n/l,0)/ts.length},t0=T();let b=null,s=null;const B=[],Z=[];
 for(const p of partsFor()){const lv=S.parts[p.id]||0,eq=S.eq[p.slot]==p.id;if(!p.p||!okP(p)||eq&&lv>2)continue;const o=S.eq[p.slot],ol=S.parts[p.id],at=n=>{S.eq[p.slot]=p.id;S.parts[p.id]=n;const g=t0-T();S.eq[p.slot]=o;if(ol===undefined)delete S.parts[p.id];else S.parts[p.id]=ol;return g};let to=eq?lv+1:Math.max(1,lv),c=!lv?p.p:eq?upCost(p,lv):0,g=c?at(to):0,full=0;/* new but no better than a tuned one? See what it's worth fully tuned */if(!eq&&g<.015){to=3;full=1;c=0;for(let i=lv;i<3;i++)c+=i?upCost(p,i):p.p;if(!c)continue;g=at(3)}const q={p,c,g,to,full,v:g/Math.sqrt(c),k:p.nos?'nos':Object.entries(p.s).sort((a,b)=>b[1]-a[1])[0][0]};if(g<.015)continue;(c<=S.cash?B:Z).push(q)}
 /* quicker tonight but slower everywhere else is not a good buy */
 const top=L=>L.sort((a,c)=>c.v-a.v).find(q=>q.p.nos||partGain(q.p,q.to)>0)||null;b=top(B);s=top(Z);
 return BBV=[b,s]}
const bestBuy=()=>buys()[0],saveFor=()=>buys()[1];
/* whose car you are working on. CF: the driver you are finding a car for */
let CF=-1;
const fleet=()=>S.crew.length<2?'':`<div class="ct flt">${S.crew.map((c,i)=>{const f=carFor(c),on=CF>=0?CF==i:i==S.act;return `<button class="cx ${on?'on':''}" aria-pressed="${on}" data-a="${f?'seat':'carfor'}" data-i="${i}">${f?`<canvas class="sp" width="208" height="120" data-f="${f}"></canvas>`:'<i>+</i>'}<b>${fn(c.id)}</b>${f?'':'<em>No car</em>'}</button>`}).join('')}</div>`;
function vGarage(){
 const f=FRAMES[S.frame],c=carStats(),b=baseStats(),T=S.crew[CF]||cur();
 CF>=0&&gtab=='cars'?hero(fn(T.id),'Needs a car'):hero(f.n,fn(cur().id)+'’s car',`<button data-a="sheet" data-k="rank" aria-label="Car rank ${rankOf(score())}, ${score()}">${rk(score(),1)}</button>`);
 const sws=()=>`<div class="sws" role="group" aria-label="Paint">${PAINTS.map((p,i)=>`<button class="sw ${p==S.paint?'on':''}" aria-label="Paint ${i+1}" style="--c:${p}" data-a="paint" data-c="${p}"></button>`).join('')}</div>${(()=>{const w=RIV.filter(v=>hasPaint(v.id));return `<div class="sws won" role="group" aria-label="Paint won from rivals">${w.map(v=>`<button class="sw pearl ${v.c==S.paint?'on':''}" title="${esc(v.n)}" aria-label="${esc(v.n)}'s paint" style="--c:${v.c}" data-a="paint" data-c="${v.c}"></button>`).join('')}<span>${w.length?w.length+' of 16 pearl paints won':'Beat a rival 5 times to win their pearl paint'}</span></div>`})()}`,sts=()=>`${STATS.map(k=>{const d=Math.round(c[k])-Math.round(b[k]);return `<div class="sb"><span class="dim">${LBL[k]}</span>${bar(c[k],120,b[k])}<span>${d?`<small class="${d<0?'rd':''}">${d>0?'+':'−'}${Math.abs(d)}</small> `:''}${Math.round(c[k])}</span></div>`}).join('')}`;
 let h=fleet()+`<div class="seg" style="margin:2px 0 14px">${[['parts','Parts',0],['cars','Cars',lvl()>=3&&!S.seenCars&&!STREETC.some(k=>S.owned[k])],['style','Style',0],['up','Upgrades',lvl()>1&&UPG.some(u=>upC(u)<=S.cash*.12)]].map(([k,t,d])=>`<button class="${gtab==k?'on':''}" data-a="gt" data-g="${k}">${t}${d?'<i class="dot"></i>':''}</button>`).join('')}</div>`;
 if(gtab=='style')return h+sws()+vStyle();if(gtab=='up')return h+vUp();
 if(gtab=='parts'){const nc=lvl()>=3&&!S.cleared&&!STREETC.some(k=>S.owned[k]),bb=nc?null:bestBuy();if(nc)h+=`<button class="bb" data-a="seecars">${IC.tyres}<span><u>New cars</u><b>Any of them beats a Kei part</b></span><em>See cars</em></button>`;if(bb)h+=`<button class="bb" data-a="slot" data-s="${bb.p.slot}">${IC[bb.p.slot]}<span><u>Best buy</u><b>${esc(bb.p.n)}${bb.full?', fully tuned':''}</b></span><em>${money(bb.c)}</em></button><button class="btn w" style="margin:0 0 3px" data-a="sheet" data-k="upall">Upgrade the whole car</button>`;h+='<div class="pg">';for(const[sl]of SLOTS){const p=pv(S.eq[sl]),lv=S.parts[p.id]||1,fit=!!p.p;
   h+=`<button class="pt ${sl=='nos'?'nos':''} ${fit?'fit':''} ${p.rare?'rare':''}" data-a="slot" data-s="${sl}">${IC[sl]}<b>${SLN[sl]}</b><span>${esc(p.n)}${fit?pips(lv):''}</span></button>`}h+=`</div>${S.races>3?`<button class="btn w rb" style="margin-top:3px" data-a="sheet" data-k="rare">Rare parts, ${SPON.filter(d=>d.t==tier()&&S.sp.sg[d.id]).length} of 7 found</button>`:''}<section class="b" style="border:0"><div class="row" style="margin-bottom:6px"><h3>Car stats</h3><button class="lk" data-a="sheet" data-k="stats">What do these do?</button></div>${sts()}</section>`}
 else{h+=`${S.crew.length>1?`<h3 style="margin:0 0 8px">Pick a car for ${fn(T.id)}</h3>`:''}<div class="crs">`;for(const id of Object.keys(FRAMES).filter(f=>(f!='kei2'||S.owned.kei2)&&(!FRAMES[f].own||S.owned[f]&&FRAMES[f].own==T.id)).filter(f=>cls(f)==(S.league||1)||S.owned[f]||S.cleared&&cls(f)==2).sort((a,b)=>{const w=S.cleared&&!hasC()?2:S.league||1;return(carFor(T)==b)-(carFor(T)==a)||(!!S.owned[b]-!!S.owned[a])*(CF>=0)||(cls(b)==w)-(cls(a)==w)||!!FRAMES[a].slip-!!FRAMES[b].slip})){const f=FRAMES[id],own=S.owned[id],lock=lvl()<f.lv,O=S.crew.find(c=>carFor(c)==id),mine=O===T;
   const btn=mine?`<b class="gr">${fn(T.id)}'s</b>`:f.slip&&!own?`<span class="sm">Beat ${f.slip==2?'Velvet':'Ghost'}</span>`:own?`<button class="btn" data-a="usef" data-f="${id}">${!O?'Use':carFor(T)?'Swap':'Take'}</button>`:lock?`<span class="sm">Needs level ${f.lv}</span>`:`<button class="btn am" data-a="buyf" data-f="${id}" ${S.cash<f.p-ti_(f)?'disabled':''}>${f.p>ti_(f)?money(f.p-ti_(f)):'Swap'}</button>`;
   h+=`<div class="cr ${(lock||f.slip)&&!own?'off':''}"><canvas class="sp" width="780" height="340" data-f="${id}"></canvas><div class="t"><div class="row"><div><h3>${f.n}${O?' '+rk(score(O,id)):''}</h3><p>${O&&!mine?fn(O.id)+'’s car':own&&!O?'Spare':f.hm?`At home ${ {end:'in endurance races',city:'downtown',circuit:'on circuits'}[f.hm]}, ${+(HOME*100).toFixed(1)}% quicker`:{HANDLING:'Best in corners','TOP SPEED':'Best on straights',ACCELERATION:'Best off the line','PINK SLIP':'Won from a rival'}[f.tag]||(id=='kei2'?'Comes with the last owner\'s parts':'Slow, cheap and cheerful')}${!own&&!f.slip&&!lock&&ti_(f)?'. Price includes trading in your Kei\'s parts':''}</p></div><div style="flex:none">${btn}</div></div>${f.p||f.slip?`<p class="cd">${f.d}</p>`:''}</div></div>`}h+='</div>'}
 return h}
function partDelta(p,lv){const ft=pv(S.eq[p.slot]),fl=S.parts[ft.id]||1;/* already fitted: what the next tune adds */if(!p.nos&&ft.id==p.id&&p.p&&fl<3)return Object.entries(p.s).filter(([k,v])=>v>0).map(([k,v])=>[k,Math.round(v*(1+.2*fl))-Math.round(v*(1+.2*(fl-1)))]).filter(e=>e[1]).map(([k,a])=>`<span class="gr">+${a} ${LBS[k]}</span>`).join('');if(!p.nos&&ft.id!=p.id&&ft.p){const g=(q,l,k)=>{const v=q.s[k]||0;return v>0?v*(1+.2*(l-1)):v},o=STATS.map(k=>[k,Math.round(g(p,lv,k)-g(ft,fl,k))]).filter(e=>e[1]);return (o.map(([k,a])=>`<span class="${a>0?'gr':'rd'}">${a>0?'+':'−'}${Math.abs(a)} ${LBS[k]}</span>`).join('')||'<span class="dim">Same as yours</span>')+'<span class="dim">vs yours</span>'}if(p.nos){const f=Math.round(p.nos.fill*(1-.1*(lv-1)));return `<span>Refills in ${f} s</span><span class="gr">+${Math.round(p.nos.boost*100)}% speed</span><span>${p.nos.dur} s burst</span>`}
 return Object.entries(p.s).map(([k,v])=>{const a=Math.round(v>0?v*(1+.2*(lv-1)):v);return `<span class="${a>0?'gr':'rd'}">${a>0?'+':'−'}${Math.abs(a)} ${LBS[k]}</span>`}).join('')||'<span class="dim">Standard fit</span>'}
function slotModal(sl){const l=lvl();window.scrollTo(0,0);
 const bb=bestBuy();let h=`<div class="sh row"><h2>${SLN[sl]}</h2><button class="btn" data-a="close">Done</button></div>${(m=>m<.86?'<p class="gr cue">Cheap on this car</p>':m>1.14?'<p class="am cue">Dear on this car</p>':'')(((PLAN[baseOf(S.frame)]||{})[sl]||[1])[0])}`;
 for(const p of partsFor().filter(x=>x.slot==sl).sort((a,b)=>!!b.rare-!!a.rare)){const lv=S.parts[p.id]||0,eq=S.eq[sl]==p.id,locked=!okP(p);let btn='';
  if(locked)btn=`<span class="dim sm">${l==p.u&&EARLY.includes(p.id)?'Halfway through level '+l:'Needs level '+(p.u+1)}${p.p&&!p.rare?'<br>'+money(p.p):''}</span>`;
  else if(!lv)btn=`<button class="btn am" data-a="buy" data-p="${p.id}" ${S.cash<p.p?'disabled':''}>${money(p.p)}</button>`;
  else if(!eq)btn=`<button class="btn" data-a="equip" data-p="${p.id}">Fit</button>`;
  if(lv&&lv<3&&p.p&&eq)btn=`<button class="btn am" data-a="up" data-p="${p.id}" ${S.cash<upCost(p,lv)?'disabled':''}>Tune ${money(upCost(p,lv))}</button>`;
  if(bb&&bb.full&&bb.p.id==p.id)btn=`<button class="btn am" data-a="qbuy" data-p="${p.id}">Fully tuned<br>${money(bb.c)}</button>`;
  h+=`<div class="prt ${p.rare?'rare':''} ${eq?'on':''} ${locked?'off':''}" data-pv="${p.id}"><div>${bb&&bb.p.id==p.id?'<span class="tag">Best buy</span>':''}${p.rare?'<span class="tag rt">Rare</span>':p.only?`<span class="tag ot">${FRAMES[p.only].n} only</span>`:''}<h3 style="display:inline">${esc(p.n)}</h3>${lv&&p.p?pips(lv):''}<div class="d">${(()=>{const t=lv&&eq&&lv<3&&p.p,fb=bb&&bb.full&&bb.p.id==p.id,g=!locked&&(!eq||t)?partGain(p,fb?3:t?lv+1:lv||1):0;return g?`<b class="${g>0?'gr':'rd'}">${g>0?'+':'−'}${Math.abs(g)} score${fb?' fully tuned':t?' if tuned':''}</b>`:''})()}${partDelta(p,lv||1)}</div><p>${esc(p.d)}</p></div><div>${btn}</div></div>`}
 {const d=SPON.find(d=>d.sl==sl&&d.t==tier());if(d&&!S.sp.sg[d.id]&&S.races>3)h+=`<button class="btn w rb" data-a="sheet" data-k="rare">There's a better one out there</button>`}
 modal(h,'slot')}
/* ===== race screen ===== */
/* nobody turns up in the same colour as you */
const hueOf=h=>{const[r,g,b]=hex(h).map(v=>v/255),M=Math.max(r,g,b),m=Math.min(r,g,b),d=M-m;return{h:!d?0:M==r?((g-b)/d+6)%6*60:M==g?((b-r)/d+2)*60:((r-g)/d+4)*60,s:d,v:M}};
const clash=(a,b,t=16)=>{const x=hueOf(a),y=hueOf(b);if(x.s<.25||y.s<.25)return x.s<.25&&y.s<.25&&Math.abs(x.v-y.v)<.35;const d=Math.abs(x.h-y.h);return Math.min(d,360-d)<t};
function respray(R,pl){/* rivals keep their own colour; only a clash with yours sends them to their spare car */for(const c of R.cars){if(c.isP)continue;const v=RBY[c.e.id];c.e.color=clash(pl.e.color,v.c,20)?v.c2:v.c}}
function startRace(race){ const R=newRace(race,me(race),Math.floor(Math.random()*1e9)),pl=R.cars.find(c=>c.isP);respray(R,pl);
 RUN={race,R,pl,ae:[],cd:cur().id,tm:0,last:performance.now(),over:false,acc:0,tw:0,taps:0};
 closeM();document.body.style.overflow='hidden';$('#race').hidden=false;wipe();SND.whoosh();$('#race').classList.remove('meet');$('#slam').hidden=$('#ls').hidden=true;$('#race').scrollTop=0;
 $('#quit').textContent='Quit';inert(true);$('#enc').focus({preventScroll:true});$('#rname').textContent=race.n;$('#rsub').textContent=race.laps+' laps, '+(race.rv.length==1?'one on one':'four cars')+(race.tw?'. '+TW[race.tw].t:'');$('#tower').innerHTML='';$('#rpos').innerHTML='';$('#rlap').textContent='';if(SPD>2&&!kit('ff'))SPD=2;$('#skip').hidden=!kit('skip');$('#spd').textContent=SPD+'×';camLbl();$('#rfeed').textContent='';
 const rv=RBY[race.rv[Math.floor(Math.random()*race.rv.length)]];setTimeout(()=>{if(RUN&&RUN.R==R)note(R,nk(rv.id)+': "'+(S.leg.runs&&S.races<6?AGAIN[Math.floor(Math.random()*AGAIN.length)]:rv.q[Math.floor(Math.random()*3)])+'"',(R.cars.find(c=>c.e.id==rv.id)||{e:{color:rv.c}}).e.color)},1800);
 placeCars(R);const me_=RUN;/* the garage and the race share a 3D canvas. Keep it covered until the first race frame, or the garage shot shows stretched */
 {const l=$('#rl');l.style.transition='none';l.classList.remove('off');void l.offsetWidth;l.style.transition=''}if(window.G3&&G3.canvas())G3.canvas().style.visibility='hidden';
 /* let the loading card paint before the heavy world build */
 setTimeout(()=>{if(RUN!==me_)return;G3OK=false;try{G3OK=!!(window.G3&&G3.start(R))}catch(e){console.error(e)}if(G3OK){const c=G3.canvas();if(c.parentNode!=$('#rv'))$('#rv').prepend(c)}$('#rc').hidden=G3OK;camLbl();try{drawRace(R,0,SPD)}catch(e){console.error(e)}if(G3OK)G3.canvas().style.visibility='';
  requestAnimationFrame(()=>{if(RUN!==me_)return;$('#rl').classList.add('off');meetInit();RUN.last=performance.now();RUN.raf=requestAnimationFrame(loop)})},40)}
function camLbl(){$('#zm').textContent=CAMN[CAMS[CAMI]];$('#vw').textContent=MAPV?'2D':'3D';if(window.G3)G3.setMode(MAPV?'map':CAMS[CAMI]);$('#zm').disabled=MAPV}
let MAPV=false;
function loop(ts){
 if(!RUN||RUN.over)return;
 const dtr=Math.min(.1,(ts-RUN.last)/1000);RUN.last=ts;RUN.tm+=dtr;
 if(meetTick(dtr)){placeCars(RUN.R);drawRace(RUN.R,RUN.tm,1);hud();RUN.raf=requestAnimationFrame(loop);return}
 const cd0=Math.ceil(RUN.R.cd),go0=RUN.R.go,fa=RUN.fo!=null?RUN.tm-RUN.fo:-1;let rem=dtr*(!RUN.R.go?1:fa>=0&&fa<1.1?.3:photo()?.4:SPD*lesson());const h=1/30;
 while(rem>0){const d=Math.min(h,rem);rem-=d;stepRace(RUN.R,d,0,SPD)}
 if(!go0){if(RUN.R.go)SND.beep(1);else if(Math.ceil(RUN.R.cd)!=cd0&&RUN.R.cd<3)SND.beep(0)}
 placeCars(RUN.R);drawRace(RUN.R,RUN.tm,fa>=0&&fa<1.1?.6:SPD);hud();sound(dtr);
 if(RUN.pl.fin&&RUN.fo==null){RUN.fo=RUN.tm;const r=RUN.pl.rank;slam(POSN[r-1],r==1?'win':'');SND.slam()}
 if(RUN.fo!=null&&RUN.tm-RUN.fo>3.1){endRace();return}
 RUN.raf=requestAnimationFrame(loop)}
/* meet the rivals: only faces you have not raced, and Ghost every time. Any key or click skips */
function photo(){const{R,pl}=RUN,T=R.race.laps*R.tr.L;if(pl.fin||RUN.nph||pl.p<T-46)return false;if(RUN.ph)return true;const n=R.cars.some(c=>!c.isP&&!c.fin&&Math.abs(c.p-pl.p)<9);if(n){RUN.ph=1;slam('Photo finish','nosy');SND.whoosh()}else RUN.nph=1;return n}
function meetInit(){const R=RUN.R;RUN.meet=R.cars.filter(c=>!c.isP&&(c.e.id=='r6'||c.e.id=='r15'||!S.rec[c.e.id]));RUN.mt=0;RUN.mi=-1;R.meet=RUN.meet.length>0&&G3OK&&!MAPV;if(!R.meet)RUN.meet=[];$('#race').classList.toggle('meet',!!R.meet)}
function meetTick(dt){const q=RUN.meet;if(!q||!q.length)return false;const D=1.7;RUN.mt+=dt;const i=Math.floor(RUN.mt/D);if(i>=q.length){meetEnd();return false}
 if(i!=RUN.mi){RUN.mi=i;const c=q[i],v=RBY[c.e.id],rc=S.rec[v.id];$('#mt').innerHTML=`<i style="background:${c.e.color}"></i><div><h2>${esc(v.n)}</h2><p>${v.tag}. ${rc?'You '+rc.w+'–'+rc.l+'.':'First time you\'ve raced.'}</p></div>`;const m=$('#mt');m.hidden=false;m.style.animation='none';void m.offsetWidth;m.style.animation='';SND.whoosh()}
 G3.meet(q[i],(RUN.mt/D)%1);return true}
function meetEnd(){if(!RUN||!RUN.meet||!RUN.meet.length)return;RUN.meet=[];RUN.R.meet=false;$('#race').classList.remove('meet');$('#mt').hidden=true;if(window.G3)G3.meet(null)}
function wipe(){const e=$('#wipe');e.hidden=false;e.style.animation='none';void e.offsetWidth;e.style.animation='';clearTimeout(wipe.t);wipe.t=setTimeout(()=>e.hidden=true,720)}
function slam(t,c=''){const e=$('#slam');e.textContent=t;e.className=c;e.hidden=false;e.style.animation='none';void e.offsetWidth;e.style.animation='';clearTimeout(slam.t);slam.t=setTimeout(()=>e.hidden=true,c=='nosy'||c=='pf'?750:3200)}
function sound(dt){const{R,pl}=RUN,k=RUN.snd=RUN.snd||{r:pl.rank,n:0};const n=pl.nosT>0?1:0;if(n&&!k.n){SND.nos(pl.nosQ==2);if(pl.towOf&&!pl.nosAuto){SND.pass(1);slam('Stole '+nick(pl.towOf.e)+'’s tow','pf')}else slam(['Early','Good','Perfect'][pl.nosQ]&&!pl.nosAuto?(pl.nosQ==0&&pl.nosLate?'Late':['Early','Good','Perfect'][pl.nosQ]):'NOS',pl.nosQ==2?'pf':'nosy')}k.n=n;if(R.go&&!pl.fin&&R.t>3&&pl.sr!=k.r)SND.pass(pl.sr<k.r);k.r=pl.sr;SND.drive(R.rv||.3,pl.v*1.6,pl.mist>0?1:Math.min(1,Math.max(0,Math.abs(R.tr.rk[Math.floor((((pl.p%R.tr.L)+R.tr.L)%R.tr.L)/R.tr.ds)%R.tr.N])*pl.v*pl.v*.028-.55)),n,S.frame)}
function hud(){const {R,pl}=RUN,L=R.tr.L,n=R.cars.length,set=(e,v)=>{if(e.__v!==v){e.__v=v;e.innerHTML=v}};
 set($('#rlap'),'Lap '+clamp(Math.floor(Math.max(0,pl.p)/L)+1,1,R.race.laps)+' of '+R.race.laps);
 set($('#rpos'),(pl.sr||pl.rank)+'<small>/'+n+'</small>');{const nb=$('#enc'),on=pl.nosT>0,rd=!on&&pl.nosM>=1,cl='enc'+(on?' go2':rd?gateNow()?' rdy now':' rdy':'');if(nb.className!=cl)nb.className=cl;$('#mor').style.width=pl.nosM/2*100+'%';set($('#nst'),on?pl.nosAuto?'Boosting':['Boosting','Good bonus','Perfect bonus'][pl.nosQ]:rd?gateTxt():'Filling')}
 gateBar();watch();
 const e=R.feed[0];set($('#rfeed'),e&&R.t-e.t<6?`<span style="--c:${e.col}">${esc(e.txt)}</span>`:'');
 const now=performance.now();if(now-RUN.tw>150){RUN.tw=now;const lead=R.order[0];RUN.gs=(RUN.gs||20)*.9+Math.max(8,lead.v)*.1;
  set($('#tower'),(R.shown||R.order).map((c,i)=>`<div class="tw ${c.isP?'me':''}"><i style="background:${c.e.color}"></i><span>${esc(nick(c.e))}</span><span>${!R.go||i==0?'':c.fin?'':'+'+((lead.p-c.p)/RUN.gs).toFixed(1)}</span></div>`).join(''))}}
/* what a manager wants to know: how the driver is going, and what is riding on it */
function watch(){const{R,pl,race}=RUN,n=performance.now();if(n-(RUN.wt||0)<250)return;RUN.wt=n;const s=(e,v)=>{if(e.__v!==v){e.__v=v;e.innerHTML=v}},c=CBY[RUN.cd],k=(pl.sr||pl.rank)-1;
 s($('#wcd'),`${helm(c.id,46)}<div><b>${fn(c.id)}</b><span>${R.ms?R.ms+' mistake'+(R.ms>1?'s':''):'Clean so far'}</span></div>`);
 s($('#stk'),race.boss?`<div><span>Best of three</span><b>You ${S.gs.w}–${S.gs.l}</b></div><div><span>Riding on it</span><b>${S.cleared?'Bragging rights':'His car'}</b></div>`:`<div><span>${POSN[k]} pays</span><b>${money(prizeOf(race,k))}</b></div>${pinD()?`<div><span>${pinD().n}</span><b>${S.sp.k[pinD().id]||0} of ${pinD().n_}</b></div>`:''}`)}
/* one honest line on why it went that way */
function whyLine(pos,ms,race){if(!pos)return'';if(ms>=4)return`${ms} mistakes cost time. Training focus helps.`;const w=trackWants(race).map(q=>q.k),H=upgradeHints(race),h=H.find(q=>w.includes(q.k))||H[0];return `More ${LBL[h.k].toLowerCase()} would help most on this track.`}
const FINE=matchMedia('(pointer:fine)').matches;
/* the launch strip: the marker slides in, hit it on the orange */
const gateNow=()=>{const g=nextGate(RUN.R,RUN.pl);return !!g&&Math.abs(g.t)<=GW[0]*1.15};
const gateTxt=()=>gateNow()?(FINE?'Space for a bonus':'Tap for a bonus'):'Fires at the blue gate';
/* the first gate slows down once to show the bonus; it never waits for you */
function lesson(){const{R,pl}=RUN;if(S.tg||!R.go||pl.fin||MAPV)return 1;if(RUN.ls&&pl.nosT>0){lessonEnd();return 1}if(pl.nosM<1||pl.nosT>0)return 1;const g=nextGate(R,pl);if(!g||g.t>1.3)return 1;if(!RUN.ls){if(g.t<.2)return 1;RUN.ls=1;const e=$('#ls');e.innerHTML=`<h2>Your driver fires NOS at blue gates</h2><p>${FINE?'Press Space':'Tap the NOS button'} as you go under for a small bonus. Or just watch.</p>`;e.hidden=false}return .3}
function lessonEnd(){if(RUN&&RUN.ls&&!S.tg){S.tg=1;save();setTimeout(()=>$('#ls').hidden=true,900)}}
function gateBar(){const{R,pl}=RUN,e=$('#gate'),g=nextGate(R,pl);const on=R.go&&!pl.fin&&g&&pl.nosM>=1&&pl.nosT<=0&&!MAPV&&Math.abs(g.t)<3.2;e.classList.toggle('on',!!on);if(on){$('#gm').style.transform='translateX('+(-g.t/3.2*100).toFixed(1)+'%)';e.classList.toggle('hot',Math.abs(g.t)<GW[0])}}
function quitRace(){const{race}=RUN;RUN.over=true;cancelAnimationFrame(RUN.raf);RUN=null;SND.quiet();$('#mt').hidden=$('#slam').hidden=$('#ls').hidden=true;inert(false);if(window.G3){G3.meet(null);G3.stop()}$('#race').hidden=true;document.body.style.overflow='';
 /* walking out costs you the event, but never your first race */
 let h='The event is gone.';if(S.races){spDrop();boardDone(race);if(race.co)S.co[race.co]=1;if(race.boss){S.gs.l++;if(S.gs.l>=need2())S.gs={w:0,l:0}}}else h='Have another go when you\'re ready.';S.mine=S.mineD=0;save();goHome();const e=$('#toast');toast(3,'<b>You pulled out</b><span>'+h+'</span>');e.firstChild.hidden=true}
function tap(){if(RUN&&RUN.meet&&RUN.meet.length){meetEnd();return}if(!RUN||RUN.over||!RUN.R.go)return;if(fireNos(RUN.R,RUN.pl,false))lessonEnd()}
let ENDT=0;
function endRace(){
 if(!RUN)return;ENDT=performance.now();RUN.over=true;cancelAnimationFrame(RUN.raf);
 wipe();const R=RUN.R,race=RUN.race;if(!R.cars.every(c=>c.fin))finishRace(R);
 const ord=R.cars.slice().sort((a,b)=>a.fin-b.fin),pos=ord.findIndex(c=>c.isP),RUN0=RUN,cash0=S.cash;RUN=null;SND.quiet();$('#mt').hidden=$('#ls').hidden=true;if(window.G3){G3.meet(null);G3.stop()}$('#race').hidden=true;document.body.style.overflow='';
 const oldLv=lvl(),first=S.races==0,pb=payBase(race.idx);
 if(race.co)S.co[race.co]=1;let sw=false,sl=false;if(race.boss){pos?S.gs.l++:S.gs.w++;sw=S.gs.w>=need2();sl=S.gs.l>=need2()}const gsc=S.gs.w+'–'+S.gs.l;if(sw||sl)S.gs={w:0,l:0};
 const prize=(race.boss&&!sw)?Math.round(pb*.15/10)*10:prizeOf(race,pos),rep=(race.boss||race.co)&&pos?0:Math.round(REPP[pos]*race.repm);
 const apB=first?Math.round(pb*.3/10)*10:0;
 let clr=false;if(sw&&(club()?!S.cup2:!S.cleared)){club()?S.cup2=1:S.cleared=1;clr=true}
 if(club()){S.cl=(S.cl||0)*.9+1;S.cw=(S.cw||0)*.9+(pos==0?1:0)}
 if(clr&&club()){S.owned.velvet=1;S.cars.velvet={parts:{...stockParts(),...S.parts},eq:{...S.eq},paint:RBY.r15.c,cos:{}}}else if(clr){S.clubAt=S.on||0;S.owned.ghost=1;(S.cars=S.cars||{}).ghost={...GKIT(),paint:RBY.r6.c,cos:{}}}if(clr)fixCars(S);S.cash+=prize+apB;S.rep+=rep;S.races++;S.wins=(S.wins||0)+(pos==0?1:0);S.str=pos==0&&!race.dl&&!race.boss?(S.str||0)+1:0;LASTT=race.tid;S.lt=[race.tid,...(S.lt||[])].slice(0,3);S.bad=pos>1&&race.dl>=0&&!race.boss&&!race.co?(S.bad||0)+1:0;
 const rl=[];for(const c of ord){if(c.isP)continue;const rc=S.rec[c.e.id]||(S.rec[c.e.id]={w:0,l:0});const beat=ord.indexOf(c)>pos;const w0=rc.w;beat?rc.w+=pos==0&&race.pr==c.e.id&&race.tw=='paint'?2:1:rc.l++;rl.push({w0,n:c.e.name,col:c.e.color,beat,id:c.e.id})}
 const tro=rl.filter(r=>r.id=='r6'||r.id=='r15'?clr:r.w0<5&&S.rec[r.id].w>=5&&!S.leg.paint.includes(r.id)).map(r=>r.id);const spq=spAfter({race,pos,beat:rl.filter(r=>r.beat).map(r=>r.id),np:R.np||0,hn:R.hn||0,pf:R.pf||0,mist:R.ms||0,frame:S.frame,aero0:S.eq.aero=='aero0'});const wk=cur(),cut=Math.round(prize*(CBY[wk.id].cut||0)/10)*10;S.cash-=cut;const got={};trainOne(wk,IDLE.sess*2/trRate(wk),got);const g=Object.entries(got).map(([k,v])=>'+'+v+' '+DR[k][0].toLowerCase()).join(', ');S.mine=S.mineD=0;afterRace(pos==0,wk);boardDone(race);const e2s=Object.values(RUN0.ae.reduce((o,e)=>{const q=o[e.d]=o[e.d]||{d:e.d,n:0,cash:0};q.n++;q.cash+=e.cash;return o},{}));const net=S.cash-cash0;S.hist=[net,...S.hist].slice(0,10);logIt({d:wk.id,pos,n:race.n,cash:net,cred:rep,ms:R.ms||0});LASTM=race;save();
 const newLv=lvOf(S.rep),unl=newLv>oldLv?shopL().filter(p=>p.u+1>oldLv&&p.u+1<=newLv).map(p=>p.n):[];
 const last=ord.length-1,msg=race.boss?(sw?'Your garage beat the best in town.':sl?nk(race.rv[0])+' takes it '+gsc+'. Upgrade and come back.':pos?'Lost that one. '+gsc+'.':'One in the bag. '+gsc+'.'):race.co?(pos?'They had your number tonight.':'Called you out, got beaten.'):pos==0?fn(wk.id)+' won it.':pos==last?'Last home.':pos==1?'So close.':'Beat one of them. Two to go.';
 const t0=ord[0].fin,N=POSN[pos],q=SHOW(),bk=pos?ord[0]:ord[1],sq=SHADE[bk.e.id][pos?'w':'l'],shd=`<p class="shd" style="--c:${bk.e.color}"><b>${esc(nick(bk.e))}</b> “${sq[Math.floor(Math.random()*sq.length)]}”</p>`;
 modal(`<div class="ph"><canvas id="rcar" width="900" height="560"></canvas><div><div class="n">${N[0]}<small>${N.slice(1)}</small></div></div></div><div class="rs"><p class="msg">${race.boss||race.co||!pos?msg:whyLine(pos,R.ms||0,race)}</p>${shd}
 ${ord.map((c,k)=>{const r=c.isP?null:S.rec[c.e.id];return `<div class="fin ${c.isP?'me':''}"><span>${k+1}</span><i style="background:${c.e.color}"></i><span>${esc(c.e.name)}</span><span class="${c.isP?'':'dim'}" style="font-size:14px;font-weight:400">${r?'You '+r.w+'–'+r.l:''}</span><span>${k?'+'+(c.fin-t0).toFixed(1):raceTime(c.fin)}</span></div>`}).join('')}
 <div class="win"><div class="row"><span>Prize money</span><span class="big" data-n="${prize+apB}">+${money(prize+apB)}</span></div>${apB?`<div class="row dim sm"><span>Includes first race bonus</span><span>${money(apB)}</span></div>`:''}${spq.step.map(x=>`<div class="row"><span>${x.d.n} challenge</span><b>${x.b} of ${x.d.n_}</b></div>`).join('')}<div class="row"><span>Street cred</span><b>${rep?'+'+rep:'None'}</b></div>${cut?`<div class="row"><span>${fn(wk.id)}'s cut</span><b class="rd">−${money(cut)}</b></div>`:''}${g?`<div class="row"><span>${fn(wk.id)} trained</span><b>${g}</b></div>`:''}${e2s.map(e=>`<div class="row"><span>${fn(e.d)} on auto, ${e.n} event${e.n>1?'s':''}</span><b class="am">+${money(e.cash)}</b></div>`).join('')}</div>
 ${tro.map(i=>`<div class="note tro"><i style="--c:${RBY[i].c}"></i><div><h3 class="am">You won ${RBY[i].n.split(' ').pop()}'s paint</h3><p>${i=='r6'||i=='r15'?'You beat the boss.':'Five wins over '+esc(RBY[i].n)+'.'} Their pearl colour is in your garage now.</p></div></div>`).join('')}
 ${spq.offers.map(i=>`<div class="note ofr">${spTile(i)}<div><h3>${SPB[i].n} challenge done</h3><p>Sign with them on the home screen and ${PBY[rareId(SPB[i])].n} goes on sale.</p></div></div>`).join('')}
 ${clr?`<div class="note"><h2 class="am">${race.rv[0]=='r15'?'Her car is yours':'His car is yours'}</h2><p>${race.rv[0]=='r15'?'City champion. Velvet\'s V12 is in your garage. Act 3 is still being built.':'You cleared the Rookie Cup. Ghost\'s Wedge is in your garage, and the City Club wants a word.'}</p></div>`:''}
 ${S.bad>=2&&S.diff!=-1?`<div class="note row"><div><h3 class="am">Tough crowd?</h3><p>Easy has smaller prizes and much better odds.</p></div><button class="btn wh" data-a="easy">Try Easy</button></div>`:''}
 ${rl.filter(r=>r.beat&&!hasPaint(r.id)&&S.rec[r.id].w==4).map(r=>`<div class="row sm am"><span>One more win over ${RBY[r.id].n.split(' ').pop()} for their paint</span></div>`).join('')}
 ${nextUp()&&newLv<=oldLv&&!S.bad?`<div class="row dim sm"><span>${nextUp()}</span></div>`:''}
 ${newLv>oldLv?`<div class="note"><h3 class="am">Street cred is full</h3><p>Rep up now, or later from the home screen.${newLv>=3&&oldLv<3?' Three new cars unlock.':unl.length?' It unlocks '+unl.slice(0,3).join(', ')+'.':''} Rivals get tougher too.</p></div>`:''}
 <div class="end">${race.boss?`<button class="btn big" data-a="close">Done</button>`+goBtn(clr&&race.rv[0]=='r6'?'See your licence':sw?'Rematch':sl?'Try again':S.gs.w+S.gs.l==2?'The decider':'Race 2',clr&&race.rv[0]=='r6'?'licence':'showdown','pk'):canUp()?`<button class="btn big" data-a="close">Done</button>`+goBtn('Rep up to level '+(lvl()+1),'repup'):`${bestBuy()?`<button class="btn big" data-a="close">Done</button>`+goBtn('Upgrade','togar'):pos&&!race.co&&race.kd!==''?`<button class="btn big" data-a="close">Done</button>`+goBtn('Go again','again'):goBtn('Done','close')}`}</div></div>`,'full');count();
 setTimeout(()=>{const c=$('#rcar');if(c&&window.G3)try{c.width=Math.min(900,c.clientWidth*2);c.height=Math.round(c.width*c.clientHeight/c.clientWidth);G3.preview(c,q.f,q.p,q.l,pos==0?Math.PI+.6:.95,{plate:q.n,view:'card',day:isC(q.f)})}catch(e){}},30);
 render()}

const nextUp=()=>{const l=lvl(),n=REPL[l];if(!n||canUp())return'';const w=Math.ceil((n-S.rep)/100),u=l+1==3?'three new cars':shopL().filter(p=>p.u+1==l+1).map(p=>p.n).slice(0,2).join(' and ')||(l+1==7?'your shot at Ghost':'');return `${(n-S.rep).toLocaleString('en-AU')} cred to level ${l+1}${u?', which unlocks '+u:''}`};
function count(){const e=$('.win .big');if(!e||matchMedia('(prefers-reduced-motion:reduce)').matches)return;const n=+e.dataset.n,t0=performance.now()+350;let k=-1;(function f(t){if(!e.isConnected)return;const q=clamp((t-t0)/900,0,1),v=Math.round(n*(1-(1-q)**3)/10)*10;e.textContent='+'+money(q>=1?n:v);const s=Math.floor(q*10);if(s!=k&&q>0){k=s;SND.cash()}if(q<1)requestAnimationFrame(f)})(performance.now())}
/* a new level is a moment: what opened up, and fair warning */
/* what the next level brings, asked before you commit to it */
function levelCard(){const l=lvl()+1,o=[],ps=shopL().filter(p=>p.u+1==l&&!EARLY.includes(p.id)),cs=Object.values(FRAMES).filter(f=>f.lv==l&&!f.slip&&!f.hid&&!f.own);
 if(cs.length)o.push([IC.tyres,cs.length>1?cs.length+' new cars':'A cheap second car',cs.map(f=>f.n).join(', ')]);
 if(l==5&&S.crew.length<2)o.push([IC.drv,'Someone\'s asking about you','A driver wants to join, with their own car']);if((l==9||l==12)&&S.crew.length<SEATS(l))o.push([IC.drv,'A new driver','Take your pick. They bring their own car, ready to race']);if(ps.length)o.push([IC[ps[0].slot],ps.length+' new part'+(ps.length>1?'s':''),ps.map(p=>p.n).join(', ')]);
 if(l==2)o.push([IC.engine,'Difficulty','Easy pays less, Hard pays more'],[IC.cooling,'Garage upgrades','In the garage, under Upgrades']);if(l==7&&!S.cleared)o.push([IC.nos,'Ghost','He\'ll race you now'+(S.leg.runs?'':', best of three')]);if(l==15)o.push([IC.nos,'Velvet','The club boss will race you now, best of three']);if(S.cleared&&l>=8)o.push([IC.cooling,'Worth more fresh','Starting fresh gives more points']);
 modal(`<div class="lvc"><p>Street cred</p><div>Level ${l}</div></div><ul class="how lvl">${o.map(([i,t,d])=>`<li><i>${i}</i><span><b>${t}</b>${esc(d)}</span></li>`).join('')}</ul><p class="dim" style="margin:0 0 14px">Rivals step up too.</p><div class="end2"><button class="btn big" data-a="close">Not yet</button>${goBtn('Rep up','repok')}</div>`)}
const note2=(t,d)=>{toast(3,`<b>${t}</b><span>${d}</span>`);$('#toast').firstChild.hidden=true};
/* the second driver just turns up, car and all. No fee, no menu */
function joinNow(){const id=joiner();if(!id)return;hireGuy(id);save();render();arrive(CBY[id],1);SND.stamp()}
/* a new driver deserves an entrance */
function arrive(d,st){const c=S.crew.find(q=>q.id==d.id),f=carFor(c);modal(`<div class="arr"><canvas class="sp" width="780" height="440" data-f="${f}"></canvas><div class="row">${helm(d.id,84)}<div><p class="dim">${st?'Wants to join you':'Joins the garage'}</p><h2>${d.n}</h2></div></div><p class="aq">“${d.q}”</p>${st?`<p>Word is you run a good garage. ${fn(d.id)} wants in, brings their own car, and doesn't want a cent up front.</p>`:''}<div class="row"><span>${FRAMES[f].n}</span>${rk(score(c),1)}</div><p class="dim" style="margin:8px 0 16px">${d.td}.${c.al?' Already out racing on auto.':' Send them out yourself, or teach them auto for '+money(aCost(c))+'.'}</p></div>${goBtn('Welcome aboard','close')}`);thumbs()}
const goHome=()=>{tab='career';NM=null;render();window.scrollTo(0,0)};
/* ===== events ===== */
document.addEventListener('click',e=>{
 const t=e.target.closest('[data-a]');if(!t)return;const a=t.dataset.a;if(t.closest('.awn'))closeM();if(!['buy','up','equip','sign','cos'].includes(a))SND.click();
 if(a=='tab'){CF=-1;if(tab!='driver')DV=S.act;tab=t.dataset.t;closeM();render();window.scrollTo(0,0);swing()}
 else if(a=='gt'){gtab=t.dataset.g;if(gtab!='cars')CF=-1;if(gtab=='cars'&&lvl()>=3)S.seenCars=1;render()}
 else if(a=='tip'){closeM();tab='garage';gtab='parts';render();slotModal(t.dataset.s)}
 else if(a=='sign'){const d=SPB[t.dataset.i],nu=!S.sp.own.includes(d.id);spSign(d.id);save();closeM();tab='garage';gtab=nu?'style':'parts';render();window.scrollTo(0,0);if(nu)swing(1);else slotModal(d.sl);note2(PBY[rareId(d)].n,'In the shop now, under '+SLN[d.sl]+'.');SND.stamp()}
 else if(a=='pin'){const d=SPB[t.dataset.i],s=S.sp;spDrop();s.pin=s.pin==d.id?'':d.id;if(s.pin&&d.fit)S.diff=1;for(const m of S.board)applyDiff(m,S.diff||0);if(s.pin&&S.board.length&&!S.board.some(m=>spFits(d,m)))S.board=S.board.slice(0,2);NM=null;board();if(s.pin){const i=S.board.findIndex(m=>spFits(d,m));if(i>=0)S.bi=i;NM=S.board[S.bi]}save();render();openSheet('rare')}
 else if(a=='later'){(S.sp.later=S.sp.later||{})[t.dataset.i]=S.races;save();closeM();render()}
 else if(a=='cos'){const z=t.dataset.z,on=S.cos[z]==t.dataset.i;if(on)delete S.cos[z];else S.cos[z]=t.dataset.i;save();render();if(!on){SND.stamp();swing(1)}}

 else if(a=='easy'){S.bad=0;S.diff=-1;closeM();goHome()}
 else if(a=='vin'){S.cos.vin=+t.dataset.i;if(S.cos.vin<0)delete S.cos.vin;save();render()}
 else if(a=='seecars'){S.seenCars=1;tab='garage';gtab='cars';render();window.scrollTo(0,0);swing()}
 else if(a=='auto'){S.seenAuto=1;const c=S.crew[t.dataset.i===undefined?S.act:+t.dataset.i];c.auto=c.auto?0:1;delete LE[c.id];autoStep(0,'open',false);awake();save();render()}
 else if(a=='league'){const ks=SH=='events';closeM();S.licSeen=1;if(t.dataset.n==2&&!hasC()){save();tab='garage';gtab='cars';render();window.scrollTo(0,0);swing();note2('You need a club car first',`The ${FRAMES.sedan.n} is the cheapest, ${money(FRAMES.sedan.p)}. You have ${money(S.cash)}.`)}else{setLeague(+t.dataset.n);save();goHome();swing();if(ks)openSheet('events')}}
 else if(a=='licence'){closeM();S.licSeen=1;save();licenceCard()}
 else if(a=='fresh'){S.nudge=lvl();freshModal()}
 else if(a=='freshask')freshModal(1);
 else if(a=='freshgo'){const g=startFresh();save();closeM();goHome();bonusModal(g);swing(1)}
 else if(a=='bonuses')bonusModal(0);
 else if(a=='bonus'){const b=BON.find(q=>q.id==t.dataset.i),c=b.c[lg(b.id)];if(c&&S.leg.pts>=c){S.leg.pts-=c;S.leg.r[b.id]=lg(b.id)+1;setCap();if(b.id=='seed'&&S.races==0)S.cash+=b.v[lg('seed')-1]-(b.v[lg('seed')-2]||0);if(b.id=='loyal'&&S.races==0){try{const o=JSON.parse(localStorage.getItem(UNDO)),k=o.crew[o.act];k.fresh=100;const i=S.crew.findIndex(c=>c.id==k.id);if(i>=0)S.crew[i]=k;else S.crew=[k];seat(0);fixCars(S)}catch(e){}}save();const w=$('#modal').innerText.includes('You keep');render();w?freshModal():bonusModal();SND.stamp()}}
 else if(a=='undo'){undoFresh();save();goHome()}
 else if(a=='callout'){const m=callout();if(m&&!RUN)startRace(m)}
 else if(a=='log')logModal();
 else if(a=='offer')offerModal(t.dataset.i);
 else if(a=='seestyle'){tab='garage';gtab='style';render();window.scrollTo(0,0);swing()}
 else if(a=='ev'){S.bi=+t.dataset.i;S.mine=1;render()}
 else if(a=='upg'){const u=UPG.find(q=>q.id==t.dataset.i),c=upC(u);if(S.cash>=c){S.cash-=c;S.up[u.id]=upN(u.id)+1;save();render();SND.buy()}}
 else if(a=='qbuy'){const b=bestBuy();if(b&&b.p.id==t.dataset.p){const op=!$('#modal').hidden&&$('#modal').className=='slot';S.cash-=b.c;S.parts[b.p.id]=b.to;S.eq[b.p.slot]=b.p.id;save();render();if(op)slotModal(b.p.slot);fitCam(b.p.slot);SND.buy()}}
 else if(a=='togar'){closeM();tab='garage';gtab='parts';render();window.scrollTo(0,0);swing()}
 else if(a=='begin'){const nm=($('#nm').value||'Rookie').trim().slice(0,14)||'Rookie';S=newSave(nm,'hatch');const cm=cheat(nm);save();tab='career';render();cm?note2('Code accepted',cm+'.'):howModal();swing()}
 else if(a=='close'){GOT=0;closeM();render();awayShow()}
 else if(a=='go'){if(RUN)return;board();startRace(NM)}
 else if(a=='again'){closeM();NM=applyDiff({...LASTM,tw:null,kd:''},LASTM.dl||0);startRace(NM)}
 else if(a=='repup'){if(canUp()){closeM();goHome();levelCard()}}
 else if(a=='repok'){if(canUp()){closeM();SND.slam();S.upB={c:S.cash,n:S.crew.length,r:S.races,on:S.lvOn||0,board:S.board,bi:S.bi,bf:S.bf};const st=SEATS(lvl());S.lv=lvl()+1;S.lvOn=S.on||0;S.board=[];NM=null;save();goHome();swing(1);if(S.crew.length>1&&SEATS(lvl())>st&&S.crew.length<SEATS(lvl()))openSheet('hire');if(joiner()){joinNow();return}note2('Level '+lvl(),'Changed your mind? Tap the level dial before your next race.')}}
 else if(a=='repback'){if(canDown()){const b=S.upB;delete S.upB;S.lv=lvl()-1;S.lvOn=b.on;S.board=b.board||[];S.bi=b.bi||0;S.bf=b.bf||0;closeM();save();goHome();note2('Back to level '+lvl(),'Rep up again whenever you like.')}}
 else if(a=='reroll'){const c=rollCost();if(S.cash>=c){S.cash-=c;S.bf=0;S.board=[];S.mine=0;NM=null;save();render()}}
 else if(a=='diff'){S.diff=+t.dataset.d;save();render()}
 else if(a=='showdown'){if(!RUN){/* send your best */const i=bestCrew(showdownMatch());if(i!=S.act&&S.crew[i].car)pick(i);startRace(showdownMatch())}}
 else if(a=='slot')slotModal(t.dataset.s);
 else if(a=='buyf'){const f=FRAMES[t.dataset.f],ti=ti_(f);if(!f.slip&&!S.owned[t.dataset.f]&&S.cash>=f.p-ti&&lvl()>=f.lv&&(f.cl!=2||S.cleared)){if(ti&&f.cl!=2&&!t.dataset.ok&&S.crew.some(c=>!carFor(c))){modal(`<h2>${f.n}</h2><p class="dim" style="margin:4px 0 14px">Keep your Kei as a second car, or trade in its parts and it goes back to stock.</p><div style="display:grid;gap:6px"><button class="btn big" data-a="buyf" data-ok="2" data-f="${t.dataset.f}" ${S.cash<f.p?'disabled':''}>Keep the Kei's parts, ${money(f.p)}</button><button class="btn big" data-a="buyf" data-ok="1" data-f="${t.dataset.f}">Trade them in, ${f.p>ti?money(f.p-ti):'free'}</button><button class="lk" style="text-align:center" data-a="close">Not now</button></div>`);return}if(STREETC.includes(t.dataset.f)&&!STREETC.some(k=>S.owned[k])&&!t.dataset.ok&&!S.cleared){modal(`<h2>${f.n}?</h2><p style="margin:4px 0 8px">${f.d}</p><p class="dim" style="margin:0 0 14px">Your home road will be ${ {end:'endurance races',city:'downtown',circuit:'street circuits'}[f.hm]}. This is the car you'll build to beat Ghost. The others cost full price later.</p><div class="row" style="gap:8px"><button class="btn big" data-a="close">Not yet</button><button class="go" data-a="buyf" data-ok="1" data-f="${t.dataset.f}"><span>Buy it, ${f.p>ti?money(f.p-ti):'swap'}</span></button></div>`);return}const tr=ti&&f.cl!=2&&t.dataset.ok!=2;if(!tr&&S.cash<f.p)return;const T=S.crew[CF]||cur(),lg0=S.league,id=t.dataset.f;closeM();S.cash-=f.p-(tr?ti:0);if(tr)doTrade();S.owned[id]=1;(S.cars=S.cars||{})[id]={...(id=='kei2'?kitFor('kei2',3):{parts:stockParts(),eq:stockEq()}),paint:SHOWC[id],cos:{}};if(id=='kei2'&&T===cur())fixCars(S);else assign(T,id);CF=-1;save();S.league!=lg0?goHome():render();window.scrollTo(0,0);swing(1);SND.buy()}}
 else if(a=='usef'){if(S.owned[t.dataset.f]){assign(S.crew[CF]||cur(),t.dataset.f);CF=-1;save();render();window.scrollTo(0,0);swing()}}
 else if(a=='autoup'){AI=+t.dataset.i;openSheet('auto')}
 else if(a=='autobuy'){const c=S.crew[+t.dataset.i],p=aCost(c);if(p&&S.cash>=p){S.cash-=p;if(!c.al)c.auto=1;c.al=(c.al||0)+1;autoStep(0,'open',false);awake();save();if(SH=='auto')closeM();render();toast(3,`<b>${fn(c.id)} ${c.al>1?'earns more':'can race alone'}</b><span>${pct(aShare(c))} of every prize on auto.</span>`);{const e=$('#toast');e.firstChild.hidden=true;e.style.animationDuration='3.5s';clearTimeout(toast.t);toast.t=setTimeout(()=>e.hidden=true,3500)}SND.buy()}}
 else if(a=='carfor'){closeM();CF=+t.dataset.i;S.seenCars=1;tab='garage';gtab='cars';render();window.scrollTo(0,0)}
 else if(a=='paint'){S.paint=t.dataset.c;save();render()}
 else if(a=='buy'){const p=pv(t.dataset.p);if(S.cash>=p.p&&okP(p)){S.cash-=p.p;S.parts[p.id]=1;S.eq[p.slot]=p.id;save();render();slotModal(p.slot);fitCam(p.slot);SND.buy()}}
 else if(a=='equip'){const p=pv(t.dataset.p);S.eq[p.slot]=p.id;save();render();slotModal(p.slot);swing(1);SND.buy()}
 else if(a=='up'){const p=pv(t.dataset.p),lv=S.parts[p.id],c=upCost(p,lv);if(lv<3&&S.cash>=c){S.cash-=c;S.parts[p.id]=lv+1;save();render();slotModal(p.slot);swing(1);SND.buy()}}
 else if(a=='seat'){const i=+t.dataset.i;CF=-1;if(!carFor(S.crew[i])){CF=i;tab='garage';gtab='cars';render();window.scrollTo(0,0);return}pick(i);DV=S.act;save();render()}
 else if(a=='viewdr'){DV=+t.dataset.i;tab='driver';render()}
 else if(a=='tohire')joiner()?joinNow():openSheet('hire');
 else if(a=='sheet')openSheet(t.dataset.k);
 else if(a=='snd'){$('#snd').click();openSheet('settings')}
 else if(a=='how')howModal();
 else if(a=='hire'){const d=CBY[t.dataset.i];if(S.cash>=feeOf(d)&&cands().includes(d.id)&&S.crew.length<SEATS(lvl())&&!S.crew.some(c=>c.id==d.id)){hireGuy(d.id);closeM();save();render();arrive(d);SND.stamp()}}
 else if(a=='kit'){const k=KITS.find(k=>k.id==t.dataset.i);if(k&&!kit(k.id)&&S.cash>=k.c){S.cash-=k.c;S.leg.kit[k.id]=1;save();render();note2(k.n,k.id=='ff'?'Tap the speed button in a race.':'There\'s a Skip button in your races now.');SND.buy()}}
 else if(a=='code'){const v=t.dataset.c||$('#cin').value,m=cheat(v);if(m){save();render()}if(AW&&m){closeM();awayShow(1);return}openSheet('codes');modal(codeSheet(m?[m,1]:['Not a code. Or not yet.',0]),'sht');SH='codes';if(m)SND.buy()}
 else if(a=='join')joinNow();
 else if(a=='rl'){const l=lvl(),lo=club()?Math.min(8,l):1,v=t.dataset.d?clamp(raceLv()+ +t.dataset.d,lo,l):0;if(v)cur().rl=v;else delete cur().rl;if(v==l&&S.crew.every(q=>q===cur()||score(q)<=score()))delete cur().rl;save();render()}
 else if(a=='planbuy'){const c=S.crew[+t.dataset.i];if(c&&planBuy(c).n){save();render();openSheet('upall');SND.buy()}}
 else if(a=='letgo'){if(t.dataset.ok){const c=S.crew[DV];S.old=S.old||{};S.old[c.id]=c;const A=cur();A.car=S.frame;S.crew.splice(DV,1);const i=S.crew.indexOf(A);seat(i<0?Math.max(0,S.crew.findIndex(q=>q.car)):i);if(cur().car)switchCar(cur().car);else if(S.frame.slice(2)==c.id)switchCar('hatch');for(const k of['x_','y_'])delete S.owned[k+c.id];fixCars(S);flip(cls());delete c.car;delete c.job;DV=S.act;closeM();save();render()}else{t.dataset.ok=1;t.textContent='Sure? You can rehire'}}
 else if(a=='train'){S.crew[DV].tr.stat=t.dataset.k;save();render()}
 else if(a=='coach'){const c=S.crew[DV],k=trStat(c),p=k?coachCost(c.dr[k]):1e9;if(S.cash>=p){S.cash-=p;c.dr[k]++;save();render();SND.buy()}}
 else if(a=='reset'){e.preventDefault();if(t.dataset.ok){try{localStorage.removeItem(KEY);localStorage.removeItem(UNDO)}catch(x){}closeM();S=NM=LASTT=LASTM=AW=null;gtab='parts';window.__nm='';lastCash=null;tab='career';render();window.scrollTo(0,0);swing()}else{t.dataset.ok=1;t.textContent='Tap again to confirm reset'}}
});
$('#enc').addEventListener('pointerdown',e=>{e.preventDefault();tap()});$('#enc').addEventListener('click',e=>{if(!e.detail)tap()});
document.addEventListener('keydown',e=>{if(e.key=='Escape'&&!RUN){const b=$('#modal:not([hidden]) [data-a=close]');if(b)b.click()}});
/* hover to try a part or a sponsor on the car before you commit */
if(FINE)document.addEventListener('mouseover',e=>{const q=e.target.closest('[data-pv],[data-ps]'),k=q?(q.dataset.pv?{p:q.dataset.pv}:{s:q.dataset.ps}):null;if(JSON.stringify(k)==JSON.stringify(PV))return;clearTimeout(PV_t);PV_t=setTimeout(()=>{PV=k;if(!RUN&&S)turn()},k?90:160)});
document.addEventListener('keydown',e=>{if(e.repeat||e.ctrlKey||e.metaKey||e.altKey||e.target.id=='nm')return;
 if(e.code=='KeyM'){$('#snd').click();return}
 if(RUN){if(e.code=='Space'){e.preventDefault();tap()}else if(e.code=='Enter'&&RUN.meet&&RUN.meet.length){e.preventDefault();meetEnd()}else{const b={KeyC:'#zm',KeyV:'#vw',KeyF:'#spd',KeyK:'#skip',Escape:'#quit'}[e.code];if(b)$(b).click()}return}
 if(!S)return;if(e.code=='KeyA'&&tab=='career'&&$('#modal').hidden){const b=document.querySelector(`#team [data-a=auto][data-i="${S.act}"]`);if(b)b.click();return}const i=['Digit1','Digit2','Digit3','Digit4'].indexOf(e.code);if(i>=0&&$('#modal').hidden){document.querySelectorAll('#tabs button')[i].click();return}
 if(e.code=='Enter'||e.code=='Space'){if(e.target.closest&&e.target.closest('button')&&e.target.matches(':focus-visible'))return;if(performance.now()-ENDT<800){e.preventDefault();return}const b=$('#modal').hidden?$('#dock:not([hidden]) .go'):$('#modal .go');if(b){e.preventDefault();if(b.dataset.a!='repok')b.click()}}});
$('#race').addEventListener('click',e=>{if(RUN&&!e.target.closest('button'))meetEnd()});
const sndL=()=>{$('#snd').textContent=SND.on?'Sound on':'Sound off'};$('#snd').addEventListener('click',()=>{SND.toggle();sndL();if(!RUN)SND.quiet()});sndL();
document.addEventListener('visibilitychange',()=>{if(document.hidden)SND.quiet();else awake()});
document.addEventListener('pointerdown',()=>SND.ready(),{once:true});
$('#spd').addEventListener('click',()=>{SPD=SPD==1?2:SPD==2&&kit('ff')?4:1;$('#spd').textContent=SPD+'×'});
$('#vw').addEventListener('click',()=>{MAPV=!MAPV;try{localStorage.setItem('rrview2',MAPV?'2':'3')}catch(e){}camLbl()});
$('#zm').addEventListener('click',()=>{CAMI=(CAMI+1)%CAMS.length;try{localStorage.setItem('rrcam',CAMI)}catch(e){}camLbl()});
$('#skip').addEventListener('click',()=>{if(RUN&&kit('skip'))endRace()});
{let n=0,t=0;$('.logo').addEventListener('click',()=>{const w=Date.now();n=w-t<700?n+1:1;t=w;if(n>=5&&S&&!RUN){n=0;openSheet('codes')}})}
$('#quit').addEventListener('click',()=>{if(!RUN)return;if(RUN.qc){quitRace()}else{RUN.qc=1;$('#quit').textContent='Sure?';setTimeout(()=>{if(RUN){RUN.qc=0;$('#quit').textContent='Quit'}},2500)}});

/* ===== boot ===== */
S=load();if(S)setCap();

setInterval(()=>{if(!S)return;const g=tick(),ev=AEV;AEV=[];for(const e of ev)LE[e.d]={e,t:Date.now()};if(RUN)RUN.ae.push(...ev);if(!RUN){if(ev.length&&$('#modal').hidden&&!GD){render()}else if(g.length&&$('#modal').hidden&&(tab=='driver'||tab=='career')){tab=='driver'?render():deskDraw();for(const[id]of g)document.querySelectorAll(`[data-tb="${id}"]`).forEach(e=>e.parentNode.classList.add('pop'))}else live();if(tab=='career'){const n=needs().length;if(n!=live.n){live.n=n;deskDraw();titleSet()}}}save()},1000);
let HT=0;document.addEventListener('visibilitychange',()=>{if(!S)return;if(document.hidden){tick();HT=Date.now();return}/* back: settle the clock as if still hidden, then finish whatever was on track */tick.back=1;tick();tick.back=0;/* the race carried on without you, no faster than it would have on screen */if(RUN&&HT){let k=clamp((Date.now()-HT)/1000,0,900);if(k>3){meetEnd();if(!RUN.R.go){k-=RUN.R.cd;RUN.R.cd=0}for(k*=SPD;k>0&&!RUN.pl.fin;k-=.05)stepRace(RUN.R,.05,0,SPD);RUN.last=performance.now();if(RUN.pl.fin&&k>8)endRace()}}awayShow()});
window.__rr={get S(){return S},predict,makeMatch,showdownMatch,applyDiff,baseIdx,payBase,carStats,me,rivals,getTrack,lapTime,estTime,newRace,finishRace,stepRace,RACES,FRAMES,PARTS,setS(x){S=x},newSave};
try{MAPV=localStorage.getItem('rrview2')==='2';CAMI=(+localStorage.getItem('rrcam')||0)%CAMS.length}catch(e){}
/* the stage: one canvas behind every menu. It only draws while something is moving, so a parked menu costs nothing */
const REST={start:1.0,career:Math.PI+.64,garage:Math.PI+.64,driver:1.0,rivals:Math.PI+.64};
let ZM=0,GA=REST.start,GT=null,GD=null,GL=0,GI=0;const CALM=matchMedia('(prefers-reduced-motion:reduce)').matches,THB={},TQ=[];
const restA=()=>REST[S?tab:'start'];
function size(){const c=$('#gcar'),r=c.getBoundingClientRect(),d=Math.min(2,devicePixelRatio||1,Math.sqrt(1.3e6/(r.width*r.height||1))),w=Math.max(64,Math.round(r.width*d)),h=Math.max(64,Math.round(r.height*d));if(c.width!=w||c.height!=h){c.width=w;c.height=h}}
function turn(){if(!window.G3||RUN)return;const q=SHOW();try{size();G3.preview($('#gcar'),q.f,q.p,q.l,GA,{day:!!S&&club(),plate:q.n,shift:innerWidth>=900?230/innerWidth:0,zoom:ZM,view:(S?tab:'start')=='driver'||!S?'plate':'hero'})}catch(e){console.error(e)}}
const look=()=>turn();
const FIT={engine:Math.PI+.95,tyres:Math.PI+.18,susp:Math.PI+.2,aero:.85,brakes:Math.PI+.25,cooling:Math.PI+1.2,nos:Math.PI+.12};let FC=0;
function fitCam(sl){const a=FIT[sl],P2=Math.PI*2;let d=((a-GA)%P2+P2*1.5)%P2-Math.PI;GT={a:GA,b:GA+d,t:0,d:.7+Math.abs(d)*.2,z:1};FC=1;clearTimeout(fitCam.t);fitCam.t=setTimeout(()=>{FC=0;if(!RUN&&S)swing()},2600)}
function swing(lap){const a=restA(),P2=Math.PI*2;if(lap){GT={a:GA,b:GA+P2,t:0,d:3.2};return}let d=((a-GA)%P2+P2*1.5)%P2-Math.PI;GT={a:GA,b:GA+d,t:0,d:.4+Math.abs(d)*.32}}
/* what you see in the showroom is the colour you get */
const SHOWC={kei2:'#8fd0c4',gti:'#e8453c',muscle:'#4a7bff',wedge:'#ffe45e',sedan:'#2f6fd6',rally:'#f4f1ea',gt:'#c8102e',proto:'#ff7a1a',...Object.fromEntries(Object.keys(SIG).flatMap(k=>[['x_'+k,CBY[k].c[0]],['y_'+k,CBY[k].c[0]]]))};
function thumbs(){if(!window.G3)return;TQ.length=0;const gar=f=>!!S&&f!=S.frame&&S.owned[f]&&(S.cars||{})[f];document.querySelectorAll('canvas.sp').forEach(c=>{const f=c.dataset.f,own=f==S?.frame&&!c.dataset.c,G=!c.dataset.c&&gar(f),col=c.dataset.c||(own?S.paint:G?G.paint:f=='ghost'?RBY.r6.c:f=='velvet'?RBY.r15.c:f=='hatch'?'#f4f1ff':SHOWC[f]),lk=c.dataset.v?{vinyl:+c.dataset.v,aero:f=='hatch'?1:2,tyres:2,susp:2}:own?lookOf(S.eq):G?lookOf(G.eq,f,G.cos):{},k=f+col+c.width+JSON.stringify(lk);if(THB[k])c.getContext('2d').drawImage(THB[k],0,0);else TQ.push([c,k,f,col,lk])})}
function thumb1(){const q=TQ.shift();if(!q)return;const[c,k,f,col,lk]=q;if(!THB[k]){const o=document.createElement('canvas');o.width=c.width;o.height=c.height;try{if(!G3.preview(o,f,col,lk,Math.PI+.7,{view:'card',day:isC(f)})){TQ.length=0;return}}catch(e){console.error(e);TQ.length=0;return}THB[k]=o}if(c.isConnected)c.getContext('2d').drawImage(THB[k],0,0);if(!TQ.length&&!GT)turn()}
(function spin(ts){requestAnimationFrame(spin);if(RUN||document.hidden||ts-GL<15)return;const dt=Math.min(.05,(ts-GL)/1000);GL=ts;{const z=ZM+(FC-ZM)*Math.min(1,dt*5);if(Math.abs(z-ZM)>.002){ZM=z;if(!GT)turn()}}if(GD){if(GD[2]!=GA){GD[2]=GA;turn()}return}if(GT){GT.t+=dt/GT.d;const e=GT.t>=1?1:GT.t<.5?4*GT.t**3:1-(-2*GT.t+2)**3/2;GA=GT.a+(GT.b-GT.a)*e;if(GT.t>=1)GT=null;if(scrollY<innerHeight*.45||innerWidth>=900)turn();return}if(TQ.length){thumb1();return}/* on a PC the parked car drifts a little; phones stay still and cool */if(FINE&&!CALM&&innerWidth>=900&&ts-GI>33&&$('#modal').className!='full'){GI=ts;const k=GA;GA=k+Math.sin(ts/2600)*.09;turn();GA=k}})(0);
document.addEventListener('pointerdown',e=>{if(e.target.id=='gcar'){GT=null;GD=[e.clientX,GA,GA]}});document.addEventListener('pointermove',e=>{if(GD)GA=GD[1]+(e.clientX-GD[0])*.012});for(const k of['pointerup','pointercancel'])document.addEventListener(k,()=>{GD=null});
addEventListener('scroll',()=>{$('#top').classList.toggle('sol',scrollY>120)},{passive:true});
{let w=WIDE();addEventListener('resize',()=>{if(RUN)return;if(w!=WIDE()){w=WIDE();render()}else turn()})}
{let h=0;document.addEventListener('input',e=>{if(e.target.id=='nm'){window.__nm=e.target.value;clearTimeout(h);h=setTimeout(turn,260)}})}
render();
if(S){tick();awayShow()}
GA=restA()+.9;swing();
document.fonts&&Promise.all(['italic 900 40px Saira','italic 700 40px Saira'].map(f=>document.fonts.load(f))).then(()=>{if(window.G3&&G3.refresh){G3.refresh();drawLogos();turn()}}).catch(()=>{});
