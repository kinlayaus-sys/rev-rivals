/* ===== state ===== */
const KEY='revrivals1';
let S=null,tab='career',RUN=null,SPD=2;window.ZOOM=2;const CAMS=['dir','chase','heli','tv'],CAMN={dir:'Auto',chase:'Chase',heli:'High',tv:'TV'};let CAMI=0;
const stockParts=()=>Object.fromEntries(PARTS.filter(p=>!p.p).map(p=>[p.id,1])),stockEq=()=>({engine:'engine0',tyres:'tyres0',susp:'susp0',aero:'aero0',brakes:'brakes0',cooling:'cooling0',nos:'nos0'});
function switchCar(id){S.cars=S.cars||{};S.cars[S.frame]={parts:S.parts,eq:S.eq,paint:S.paint,cos:S.cos};const t=S.cars[id]||{parts:stockParts(),eq:stockEq(),paint:S.paint,cos:{}};S.cos=t.cos||{};S.parts=t.parts;S.eq=t.eq;S.paint=t.paint;S.frame=id}
const newSave=(name,frame)=>fixIdle(fixCrew({v:1,lv:1,name,frame,cash:0,owned:{hatch:1},cars:{},paint:PAINTS[0],parts:stockParts(),
 eq:stockEq(),
 dr:{skill:25,focus:25,stamina:25,nerve:25},crew:null,done:{},rep:0,rec:{},beat:{},cleared:0,sp:newSp(),cos:{},last:Date.now(),races:0}));
function save(){try{S.last=Date.now();localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
function load(){try{const j=localStorage.getItem(KEY);if(j){const o=JSON.parse(j);if(o&&o.v==1){if(!FRAMES[o.frame])o.frame='hatch';o.owned=o.owned||{};o.owned.hatch=1;o.eq.nos=o.eq.nos||'nos0';o.parts.nos0=1;if(!o.lv)o.lv=lvOf(o.rep||0);for(const k in (o.cars||{})){const q=o.cars[k];q.eq.nos=q.eq.nos||'nos0';q.parts.nos0=1}for(const k in o.owned)if(!FRAMES[k])delete o.owned[k];return fixIdle(fixCrew(fixSp(o)))}}}catch(e){console.error(e);/* never lose a garage to a bug */try{localStorage.setItem(KEY+'_bad',localStorage.getItem(KEY))}catch(x){}}return null}
function carStats(id=S.frame){const Q=carOf(id),F=FRAMES[id],c={...F.s};
 for(const[sl]of SLOTS){const p=pv(Q.eq[sl],id);if(!p)continue;const lv=Q.parts[p.id]||1;for(const k in p.s){const v=p.s[k];c[k]+=v>0?v*(1+.2*(lv-1)):v}}
 {const w=S&&S.leg?worksK():1;for(const k of STATS)c[k]=clamp(c[k]*w,1,999)}const np=PBY[Q.eq.nos]||PBY.nos0,nl=Q.parts[np.id]||1;c.nos={fill:np.nos.fill*(1-.1*(nl-1)),boost:np.nos.boost,dur:np.nos.dur};c.tm=F.tm||1;c.am=F.am||1;c.cg=F.cg||1;return c}
const baseStats=()=>({...FRAMES[S.frame].s});
const lookOf=(eq,f=S.frame,cos=S&&eq===S.eq?S.cos:null)=>{const o={};for(const k in eq)o[k]=lookN(eq[k],f);const n=SLOTS.reduce((a,[k])=>a+(o[k]?1:0),0);o.vinyl=n>=2?1+(n-2)%4:0;if(cos&&cos.vin!==undefined)o.vinyl=cos.vin;if(cos&&['liv',...ZN].some(k=>cos[k]))o.cos={...cos};return o};
const me=m=>({ov:m&&overOn()?1:0,id:'p',isP:true,name:CBY[cur().id].n,plate:S.name,pk:m?perk(cur(),m):null,color:S.paint,frame:S.frame,car:carStats(),dr:S.dr,look:lookOf(S.eq)});
/* the second car: another of your drivers, in a car that's allowed in, picked per league and remembered */
const mates=(m=NM)=>!m||m.boss||m.co||!S.races?[]:S.crew.filter(c=>c!==cur()&&!c.ssn&&c.car&&cls(c.car)==(m.t||1)).sort((a,b)=>crewTime(m,a)-crewTime(m,b));
const mateOf=(m=NM)=>mates(m).find(c=>c.id==(S.two||{})[m.t||1])||null;
const mateE=(m,c=mateOf(m))=>{if(!c)return null;const q=carOf(c.car);return{id:'q',isM:true,cid:c.id,name:CBY[c.id].n,plate:fn(c.id),pk:perk(c,m,c.car),color:q.paint,tag:q.paint,frame:c.car,car:carStats(c.car),dr:c.dr,look:lookOf(q.eq,c.car,q.cos||null)}};
/* who lines up: six cars at most, and your second car takes a rival's place */
const field=(m,c=mateOf(m))=>({...m,rv:m.rv.slice(0,c?4:5)});
const lvl=()=>S.lv||1;const upWait=()=>`Beat ${!S.cleared?'Ghost':!S.cup2?'Velvet':'Zero'} first`;const canDown=()=>!!S.upB&&S.upB.r==S.races&&S.cash>=S.upB.c&&S.upB.n==S.crew.length&&lvl()>1;const canUp=()=>lvOf(S.rep)>lvl()&&(!bossLv()||lvl()<bossLv());

const fmtT=s=>{s=Math.max(0,Math.round(s));return s>=3600?Math.floor(s/3600)+'h '+Math.floor(s%3600/60)+'m':s>=60?Math.floor(s/60)+'m '+(s%60)+'s':s+'s'};
const raceTime=t=>(t=Math.round(t*10)/10,Math.floor(t/60))+':'+(t%60).toFixed(1).padStart(4,'0');
function predict(m){const tr=getTrack(m),mt=mateE(m),ents=[me(m),...(mt?[mt]:[]),...rivals(m.idx,7,field(m).rv)];
 const t=ents.map((e,j)=>({j,t:estTime(tr,e.car,e.dr)/(e.pk?pkEst(e.pk,m):1)})).sort((a,b)=>a.t-b.t),pos=t.findIndex(o=>o.j==0);return{pos,pos2:mt?t.findIndex(o=>o.j==1):-1,n:ents.length,gap:t[pos].t-t[0].t}}
function upgradeHints(m){const tr=getTrack(m),c=carStats(),base=lapTime(tr,c);
 return STATS.map(k=>{const d={...c};d[k]+=12;return{k,g:base-lapTime(tr,d)}}).sort((a,b)=>b.g-a.g)}
/* what this track asks for more than most do */
let TWC={};
function trackWants(m){const n=m.t||1,b={spd:60,acc:60,grip:60,aero:40,end:45,brk:50},K=['spd','acc','grip','aero','brk'],f=t=>{const tr=getTrack(t),l=lapTime(tr,b);return K.map(k=>1-lapTime(tr,{...b,[k]:b[k]+12})/l)};if(!TWC[n]){const l=RACES.filter(t=>(t.t||1)==n).map(f);TWC[n]=K.map((k,i)=>l.reduce((a,x)=>a+x[i],0)/l.length)}
 const o=f(m).map((g,i)=>({k:K[i],g:g/TWC[n][i]}));if(m.ty=='end')o.push({k:'end',g:9});return o.sort((a,b)=>b.g-a.g).slice(0,2)}
/* trade-in: the first car you buy gives back half of what went into the Kei, and the Kei goes back to stock */
function tradeIn(){if(S.traded||STREETC.some(k=>S.owned[k]))return 0;const q=S.frame=='hatch'?S.parts:((S.cars||{}).hatch||{}).parts||{};let t=0;for(const id in q){const p=PBY[id]&&pv(id,'hatch');if(!p||!p.p)continue;t+=p.p;for(let l=1;l<q[id];l++)t+=upCost(p,l)}return Math.round(t*.5/10)*10}
const ti_=f=>f.cl>1||f.p<2000?0:tradeIn();
function doTrade(){S.traded=1;if(S.frame=='hatch'){S.parts=stockParts();S.eq=stockEq()}else if((S.cars||{}).hatch){S.cars.hatch.parts=stockParts();S.cars.hatch.eq=stockEq()}}
/* matchmaking: tracks random, opponents by rep */
let NM=null,LASTT=null;
const DIFFN=['Easy','Normal','Hard'],DPAY=[.7,1,1.4],DREP=[.4,1,1.5];
function baseIdx(){const l=lvl(),nx=REPL[l];const f=nx?clamp((S.rep-REPL[l-1])/(nx-REPL[l-1]),0,1):1;const x=l-1+f;return pro()?clamp(x,15,30):club()?clamp(x,8,20):clamp(x,0,7)}
function applyDiff(m,d){const k=KD[m.kd]||{i:0,p:1,r:1};m.dl=d;const c=m.t>=2,dn=S.races?lvl()-raceLv():0,b=baseIdx()-dn;m.idx=m.t==3?Math.max(14.5,b+d*PCD+k.i*2):c?Math.max(7,b-.45+d*CD+k.i*2):clamp(b+d*(d>0?.8:.35)+k.i,dn?0:-9,7.99);/* racing below your level is for drivers who need it: no Hard bonus down there, and it pays less a level */const e=dn&&d>0?1:d+1;m.pay=DPAY[e]*k.p*(m.tw=='long'?1.6:1);if(dn)m.pay*=Math.pow(.8,dn);m.dn=dn;m.repm=(c?[.65,1,1.5][e]*(m.t==3?CK3:CK):DREP[e])*k.r*(m.tw=='cred'?2:1)*repK()*Math.pow(.55,dn);return m}
/* club: CD is how far apart Easy, Normal and Hard sit in levels, CK how much more cred it pays */
const CD=1.35,CK=20,CK3=19;
/* ex: the other events on the board, so tonight never shows the same place twice */
function makeMatch(ex,kd,n=S.league||1,D){
 let T;
 if(S.races==0)T=RACES[0];else{const pool=RACES.filter(t=>(t.t||1)==n&&t.ty!='final'&&!(S.lt||[]).slice(0,2).includes(t.id)&&!(ex||[]).some(q=>q.tid==t.id));const pt=D&&D.ty?RACES.filter(t=>(t.t||1)==n&&t.ty==D.ty&&!(ex||[]).some(q=>q.tid==t.id)):pool;T=pt[Math.floor(Math.random()*pt.length)]||pool[0]}
 let ids;
 if(S.races==0)ids=['r2','r5','r1'];
 else{const pool=RIV.filter(v=>(v.t||1)==n&&v.lv<=(n==3?Math.max(15,lvl()):n==2?Math.max(8,lvl()):lvl()+(S.races>=3&&lvl()<4?1:0))).map(v=>v.id);for(let i=pool.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]]}ids=pool.slice(0,5);if(D&&D.rv&&!ids.slice(0,4).includes(D.rv)){ids=ids.filter(q=>q!=D.rv);ids[Math.min(2,ids.length)]=D.rv}}
 const m={...T,tid:T.id,id:'m'+Math.floor(Math.random()*1e9),rv:ids,boss:false,life:3};if(S.races==0)m.laps=4;else if(ex){m.kd=kd;if(kd=='odd'){const pr=ids.slice(0,4).find(q=>!hasPaint(q));m.tw=['cred','long',pr?'paint':'cred'][Math.floor(Math.random()*3)];if(m.tw=='paint')m.pr=pr;if(m.tw=='long')m.laps=Math.round(m.laps*1.5)}}const q=applyDiff(m,S.races==0?0:S.diff||0);if(S.loan)q.idx=0;return q}
/* Ghost, best of three: a circuit, the back streets, then the final. Different nights suit different drivers */
/* bosses race you on your car's kind of road first, on theirs second, and back on yours to settle it. No car is stuck with a track it hates */
const TURF=[{city:2,end:7,circuit:4,his:8},{city:16,end:11,circuit:9,his:18},{city:22,end:24,circuit:19,his:28}],turf=(t,k)=>RACES[TURF[t][k==1?'his':(FRAMES[S.frame]||{}).hm||(S.frame=='proto'?'his':'circuit')]];
function showdownMatch(){const k=S.gs.w+S.gs.l;if(pro()){const T=turf(2,k);return{...T,tid:T.id,id:'boss',n:['Zero, race 1 of 3','Zero, race 2 of 3','Zero, the decider'][k]||'Zero',rv:['r23'],boss:true,idx:ZI_+(S.ng?4.5+(overOn()?3:0):0),dl:0,pay:S.cup3?.5:4,repm:CK3*repK()}}if(club()){const T=turf(1,k);return{...T,tid:T.id,id:'boss',n:need2()<2?'Velvet, one race':['Velvet, race 1 of 3','Velvet, race 2 of 3','Velvet, the decider'][k]||'Velvet',rv:['r15'],boss:true,idx:velI(),dl:0,pay:S.cup2?.5:2,repm:(S.cup2?.4:2)*CK*repK()}}if(S.leg.runs){const T=turf(0,0);return{...T,tid:T.id,id:'boss',n:'Ghost, one race',b:'',rv:['r6'],boss:true,idx:GI_,dl:0,pay:S.cleared?.75:1.5,repm:2*repK()}}const T=turf(0,k);return{...T,tid:T.id,id:'boss',n:['Ghost, race 1 of 3','Ghost, race 2 of 3','Ghost, the decider'][k]||'Ghost',b:'',rv:['r6'],boss:true,idx:GI_,dl:0,pay:S.cleared?.75:1.5,repm:2}}
/* Velvet comes back a bit quicker every run you beat her, up to a point, so she stays a race */
const velI=()=>VI_+(S.ng?0:Math.min(.9,.3*((S.leg.kl||{}).v||0))),GI_=6.85,VI_=14.1,need2=()=>pro()?2:club()?S.leg.vel?1:2:S.leg.runs?1:2;
const SLOTOF={spd:'Engine',acc:'Engine',grip:'Tyres',aero:'Aero',end:'Cooling & Fuel',brk:'Brakes'};

/* ===== sheets ===== */
function modal(h,cls=''){SH='';const m=$('#modal'),was=!m.hidden&&m.className==cls+(cls?' in':''),y=was&&m.firstChild?m.firstChild.scrollTop:0;document.body.style.overflow='hidden';RDRAW=2;m.className=was?cls:cls+(cls?' in':'');m.innerHTML='<div class="mbox'+(cls=='full'?' res':'')+'" role="dialog" aria-modal="true">'+h+'</div>';m.hidden=false;m.firstChild.scrollTop=y;document.body.classList.toggle('slotting',cls=='slot');document.body.classList.toggle('pnl',cls=='rm');inert(cls!='slot'&&cls!='rm');if(!was){m.firstChild.tabIndex=-1;m.firstChild.focus({preventScroll:true})}if(was)m.className=cls+' in',m.firstChild.style.animation='none'}
const inert=v=>{for(const q of['#app','#dock','#tabs'])$(q).inert=v};
function closeM(){SH='';PV=null;inert(false);document.body.classList.remove('slotting','pnl');RDRAW=2;$('#modal').hidden=true;document.body.style.overflow=''}
const bar=(v,m,base)=>`<div class="bar"><i class="p" style="width:${clamp(v/m*100,0,100)}%"></i><i style="width:${clamp((base===undefined?v:Math.min(v,base))/m*100,0,100)}%"></i></div>`;
const goBtn=(txt,a,cls='',at='')=>`<button class="go ${cls}" data-a="${a}" ${at}><span>${txt}</span></button>`;
const LBL={spd:'Top speed',acc:'Acceleration',grip:'Grip',aero:'Aero',end:'Endurance',brk:'Brakes'},LBS={spd:'speed',acc:'accel',grip:'grip',aero:'aero',end:'endurance',brk:'brakes'},TYL={circuit:'Street circuit',city:'Downtown',end:'Endurance',final:'Final'};
const WHY={spd:'Faster on the straights',acc:'Quicker out of corners',grip:'Faster through corners',aero:'Steadier in fast corners',end:'Fades less in long races',brk:'Brakes later',nos:'More boost, more often'};
const SLOT4={spd:'engine',acc:'engine',grip:'tyres',aero:'aero',end:'cooling',brk:'brakes'},SLN=Object.fromEntries(SLOTS);SLN.cooling='Cooling & fuel';SLN.nos='Nitro kit';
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
const dvCar=()=>{if(S&&tab=='season'&&seasonOn()){const q0=ssAt(),f=q0?q0.car:entry().car,q=f&&f!=S.frame&&(S.cars||{})[f];return q?{f,p:q.paint,l:lookOf(q.eq,f,q.cos||null),n:S.name.toUpperCase().slice(0,8)}:null}if(!S||tab!='driver')return null;const c=S.crew[DV],f=c&&c!==cur()&&c.car,q=f&&(S.cars||{})[f];return q?{f,p:q.paint,l:lookOf(q.eq,f,q.cos||null),n:S.name.toUpperCase().slice(0,8)}:null};
const SHOW=()=>dvCar()||S?dvCar()||{f:S.frame,p:S.paint,l:pvLook(),n:S.name.toUpperCase().slice(0,8)}:{f:'hatch',p:PAINTS[0],l:{},n:(window.__nm||'').toUpperCase().slice(0,8)||'ROOKIE'};
function hero(t,p,r=''){$('#hero').innerHTML=`<div><h1>${t}</h1>${p?`<p>${p}</p>`:''}</div>${r}`}
function render(){
 const c=S?S.cash:0,ce=$('#cash');ce.textContent=money(c);ce.hidden=!S;if(lastCash!==null&&c>lastCash){ce.classList.remove('up');void ce.offsetWidth;ce.classList.add('up')}lastCash=c;
 document.body.dataset.t=S?tab:'start';$('#rlist').hidden=!S||MENU||tab!='career';$('#rback').hidden=!S||MENU||tab!='garage';RDRAW=2;document.body.classList.toggle('day',!!S&&club());
 if(MENU||!S){renderMenu();return}
 $('#tabs').hidden=false;$('#tab-s').hidden=!seasonOn();if(tab=='season'&&!seasonOn())tab='career';$('#tab-s').classList.toggle('dt',ssOver());
 document.querySelectorAll('#tabs button').forEach(b=>{const on=b.dataset.t==tab;b.classList.toggle('on',on);b.setAttribute('aria-current',on?'page':'false')});
 $('#view').innerHTML=tab=='career'?vCareer():tab=='garage'?vGarage():tab=='rivals'?vRivals():tab=='season'?vSeason():vDriver();
 {const ds=tab=='season'?dockS():'';$('#dock').hidden=tab!='career'&&!ds;if(ds)$('#dock').innerHTML=ds}if(tab!='season')$('#dock').innerHTML=tab=='career'?((L,m)=>goBtn(m?'Send both out':'Send '+fn(cur().id)+' out','go')+(L.length?`<button class="btn big tw2 ${m?'on':''}" data-a="two" aria-pressed="${!!m}">${m?`<b>${fn(m.id)}</b><em>2nd car</em>`:'<b>+</b><em>2nd car</em>'}</button>`:''))(mates(),mateOf()):'';
{const k=SH;if(k&&!$('#modal').hidden)openSheet(k)}maps();
 if(tab=='season')seasonTick();look();thumbs();drawLogos();deskDraw();titleSet()}
function renderStart(){document.title='Rev Rivals';$('#desk').hidden=true;
 $('#tabs').hidden=true;$('#dock').hidden=true;hero('Your garage','One car, one driver, no money.');
 $('#view').innerHTML=`<section class="b"><p style="margin:0 0 14px">You run a garage with one beat-up Kei Hatch and a keen kid called Robbie to drive it. Build the car, train your drivers and send them out to race. Work up to Ghost. Beat him and the garage keeps his car.</p>
 <label for="nm"><b>Name your garage. It goes on the plate</b></label><input class="plate" id="nm" maxlength="14" placeholder="ROOKIE" autocomplete="off" spellcheck="false" value="${esc(window.__nm||'')}">
 ${goBtn('Start career','begin')}</section>`;look()}
/* the rep gauge is a rev counter: win races, wind it to the redline */
/* in space it's an orbit: the ring is the level, the moon is how far round you are */
function orbit(l,f,full){const a=(-90+Math.min(1,f)*360)*Math.PI/180,x=50+Math.cos(a)*41,y=46+Math.sin(a)*41,q=f>=.999?359.9:f*360,e=(-90+q)*Math.PI/180;
 return `<svg class="tach" viewBox="0 0 100 92" role="img" aria-label="Level ${l}"><circle cx="50" cy="46" r="41" fill="#080a1cb0" stroke="#8fa0ff33" stroke-width="2.500"/><ellipse cx="50" cy="46" rx="41" ry="13" fill="none" stroke="#8fa0ff2e" transform="rotate(-24 50 46)"/>${f>.01?`<path d="M50 5A41 41 0 ${q>180?1:0} 1 ${(50+Math.cos(e)*41).toFixed(1)} ${(46+Math.sin(e)*41).toFixed(1)}" fill="none" stroke="${full?'#b58bff':'#6ff0e0'}" stroke-width="4" stroke-linecap="round"/>`:''}<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="5.500" fill="#fff"/><text x="50" y="55" text-anchor="middle" font-size="33" style="font-style:normal;font-weight:700">${l}</text><text x="50" y="70" text-anchor="middle" font-size="12" style="font-style:normal;font-weight:500;fill:#a4abd4">level</text></svg>`}
function tach(l,f,full){if(isNG())return orbit(l,f,full);const A=q=>(140+q*260)*Math.PI/180,pt=(q,r)=>[(50+Math.cos(A(q))*r).toFixed(1),(50+Math.sin(A(q))*r).toFixed(1)].join(' '),arc=(a,b,r)=>`M${pt(a,r)}A${r} ${r} 0 ${(b-a)*260>180?1:0} 1 ${pt(b,r)}`;
 return `<svg class="tach" viewBox="0 0 100 92" role="img" aria-label="Street level ${l}"><circle cx="50" cy="50" r="46" fill="#0b0d12b0"/><path d="${arc(0,1,41)}" stroke="#ffffff26" stroke-width="7" fill="none"/><path d="${arc(.86,1,41)}" stroke="#ff5a45" stroke-width="7" fill="none"/>${f>.01?`<path d="${arc(0,Math.min(1,f),41)}" stroke="${full?'#ff5a45':'#ffa12b'}" stroke-width="7" fill="none"/>`:''}${Array.from({length:9},(_,i)=>`<path d="M${pt(i/8,35)}L${pt(i/8,31)}" stroke="#fff9" stroke-width="1.500"/>`).join('')}<path d="M${pt(f,20)}L${pt(f,40)}" stroke="#fff" stroke-width="3" stroke-linecap="round"/><text x="49" y="62" text-anchor="middle" font-size="36">${l}</text><text x="50" y="82" text-anchor="middle" font-size="13" style="font-weight:600;fill:#a3abb8">level</text></svg>`}
const recOf=id=>S.rec[id]||{w:0,l:0};
function rivalRow(v,q){const rc=recOf(v.id),seen=rc.w+rc.l>0,off=!q&&!seen;
 return `<div class="rv ${off?'off':''}"><canvas class="sp" width="208" height="120" data-f="${v.fr}" data-c="${v.c}" data-v="${1+RIV.indexOf(v)%4}"></canvas><div><b>${esc(v.n)}</b><p>${q&&rc.w>0&&!hasPaint(v.id)&&v.id!='r6'?'Their paint: '+rc.w+' of 5 wins':q?v.tag:seen?'“'+v.q[(rc.w+rc.l)%3]+'”':v.lv>lvl()?'Turns up at level '+lvT(v.lv):'Not raced yet'}</p></div><div class="wl ${rc.w>rc.l?'gr':rc.l>rc.w?'rd':'dim'}">${seen?'You '+rc.w+'–'+rc.l:q?'New':''}</div></div>`}
/* halfway through 5 and 6 one part turns up ahead of time */
const EARLY=['tyres4','cooling3'],lvlF=()=>{const l=lvl(),a=REPL[l-1],b=REPL[l];return b?clamp((S.rep-a)/(b-a),0,1):1},okP=p=>p.rare?rareOn(p):lvl()>p.u||(lvl()==p.u&&EARLY.includes(p.id)&&lvlF()>=.5);
/* race time over tonight's events, nitro included, for the money. [best you can buy now, best to save for] */
let BBK='',BBV=[null,null];
function buys(){const ts=(S.board&&S.board.length?S.board:club()?[RACES[9],RACES[10],RACES[11]]:[RACES[1],RACES[3],RACES[0]]).map(m=>[getTrack(m),getTrack(m).race.laps]),key=JSON.stringify([S.leg.runs,S.frame,S.eq,S.parts,S.cash,lvl(),lvlF()>=.5,S.act,S.sp.sg,ts.map(t=>t[0].race.id+t[1])]);if(key==BBK)return BBV;BBK=key;
 const T=()=>{const c=carStats(),n=1+c.nos.boost*c.nos.dur/c.nos.fill*.85;return ts.reduce((a,[tr,l])=>a+estTime(tr,c,S.dr)/n/l,0)/ts.length},t0=T();let b=null,s=null;const B=[],Z=[];
 for(const p of partsFor()){const lv=S.parts[p.id]||0,eq=S.eq[p.slot]==p.id;if(!p.p||!okP(p)||eq&&lv>2)continue;const o=S.eq[p.slot],ol=S.parts[p.id],at=n=>{S.eq[p.slot]=p.id;S.parts[p.id]=n;const g=t0-T();S.eq[p.slot]=o;if(ol===undefined)delete S.parts[p.id];else S.parts[p.id]=ol;return g};let to=eq?lv+1:Math.max(1,lv),c=!lv?p.p:eq?upCost(p,lv):0,g=c?at(to):0,full=0;/* new but no better than a tuned one? See what it's worth fully tuned */if(!eq&&g<.015){to=3;full=1;c=0;for(let i=lv;i<3;i++)c+=i?upCost(p,i):p.p;if(!c)continue;g=at(3)}const q={p,c,g,to,full,v:g/Math.sqrt(c),k:p.nos?'nos':Object.entries(p.s).sort((a,b)=>b[1]-a[1])[0][0]};if(g<.015)continue;(c<=S.cash?B:Z).push(q)}
 /* quicker tonight but slower everywhere else is not a good buy */
 const top=L=>L.sort((a,c)=>c.v-a.v).find(q=>q.p.nos||partGain(q.p,q.to)>0)||null;b=top(B);s=top(Z);
 return BBV=[b,s]}
const bestBuy=()=>buys()[0],saveFor=()=>buys()[1];
/* the garage screens are in garage.js */
/* a new level is a moment: what opened up, and fair warning */
/* what the next level brings, asked before you commit to it */
function levelCard(){const l=lvl()+1,o=[],ps=shopL().filter(p=>p.u+1==l&&!EARLY.includes(p.id)),cs=Object.values(FRAMES).filter(f=>f.lv==l&&!f.slip&&!f.hid&&!f.own&&((f.cl||1)==1||(f.cl==2?S.cleared:S.cup2)));
 if(cs.length)o.push([IC.tyres,cs.length>1?cs.length+' new cars':'A new car',cs.map(f=>f.n).join(', ')]);
 if(l==5&&S.crew.length<2)o.push([IC.drv,'Someone\'s asking about you','A driver wants to join, with their own car']);if((l==9||l==12)&&S.crew.length<SEATS(l))o.push([IC.drv,'A new driver','Take your pick. They bring their own car, ready to race']);if(ps.length)o.push([IC[ps[0].slot],ps.length+' new part'+(ps.length>1?'s':''),ps.map(p=>p.n).join(', ')]);
 if(l==2&&!S.ng)o.push([IC.engine,'Difficulty','Easy pays less, Hard pays more']);if(S.ng){const d=SCREW.find(d=>d.sx==l);if(d)o.push([IC.drv,d.n,'A new driver for hire, better than any from Earth. '+d.td])}if(l==2)o.push([IC.cooling,'Garage upgrades','Tap the workshop, training room, lounge or night desk to build it up']);if(l==7&&!S.cleared)o.push([IC.nos,'Ghost','He\'ll race you now'+(S.leg.runs?'':', best of three')]);if(l==15&&!S.cup2)o.push([IC.nos,'Velvet','The club boss will race you now'+(S.leg.vel?'':', best of three')]);if(S.cup2||S.ng){const s=SER.findIndex((q,i)=>q.lv==l&&i==titles());if(s>=0)o.push([IC.nos,SER[s].n,'A new cup opens on the Season tab'])}if(l==26&&titles()>=SER.length)o.push([IC.nos,'Zero','The champion will race you now, best of three']);if(S.cleared&&l>=8)o.push([IC.cooling,'Worth more fresh','Starting fresh gives more points']);
 modal(`<div class="lvc"><p>Street cred</p><div>Level ${lvT(l)}</div></div><ul class="how lvl">${o.map(([i,t,d])=>`<li><i>${i}</i><span><b>${t}</b>${esc(d)}</span></li>`).join('')}</ul><p class="dim" style="margin:0 0 14px">Rivals step up too.</p><div class="end2"><button class="btn big" data-a="close">Not yet</button>${goBtn('Rep up','repok')}</div>`)}
const note2=(t,d)=>{toast(3,`<b>${t}</b><span>${d}</span>`);$('#toast').firstChild.hidden=true};
/* the second driver just turns up, car and all. No fee, no menu */
function joinNow(){const id=joiner();if(!id)return;hireGuy(id);save();render();arrive(CBY[id],1);SND.stamp()}
/* a new driver deserves an entrance */
function arrive(d,st){const c=S.crew.find(q=>q.id==d.id),f=carFor(c);modal(`<div class="arr">${f?`<canvas class="sp" width="780" height="440" data-f="${f}"></canvas>`:''}<div class="row">${helm(d.id,84)}<div><p class="dim">${st?'Wants to join you':'Joins the garage'}</p><h2>${d.n}</h2></div></div><p class="aq">“${d.q}”</p>${st?`<p>Word is you run a good garage. ${fn(d.id)} wants in, brings their own car, and doesn't want a cent up front.</p>`:''}${f?`<div class="row"><span>${FRAMES[f].n}</span>${rk(score(c),1)}</div>`:'<p>Needs a craft before they can race.</p>'}<p class="dim" style="margin:8px 0 16px">${d.td}.${c.al?' Already out racing on auto.':' Send them out yourself, or teach them auto for '+money(aCost(c))+'.'}</p></div>${goBtn('Welcome aboard','close')}`);thumbs()}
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

 else if(a=='easy'){S.bad=S.str=0;S.diff=-1;closeM();goHome()}
 else if(a=='vin'){S.cos.vin=+t.dataset.i;if(S.cos.vin<0)delete S.cos.vin;save();render()}
 else if(a=='seecars'){S.seenCars=1;tab='garage';gtab='cars';render();window.scrollTo(0,0);swing()}
 else if(a=='auto'){S.seenAuto=1;const c=S.crew[t.dataset.i===undefined?S.act:+t.dataset.i];c.auto=c.auto?0:1;delete LE[c.id];autoStep(0,'open',false);awake();save();render()}
 else if(a=='league'){const ks=SH=='events';closeM();S.licSeen=1;if(t.dataset.n==2&&!hasC()){save();tab='garage';gtab='cars';render();window.scrollTo(0,0);swing();note2('You need a club car first',`The ${FRAMES.sedan.n} is the cheapest, ${money(FRAMES.sedan.p)}. You have ${money(S.cash)}.`)}else{setLeague(+t.dataset.n);save();goHome();swing();if(ks)openSheet('events')}}
 else if(a=='licence'){closeM();S.licSeen=1;save();licenceCard()}
 else if(a=='fresh'){S.nudge=lvl();freshModal()}
 else if(a=='freshask')freshModal(1);
 else if(a=='freshgo'){const st=+t.dataset.st||0;moveOut(()=>{const g=startFresh(st);MENU=false;save();closeM();goHome();bonusModal(g);swing(1)})}
 else if(a=='bonuses')bonusModal(0);
 else if(a=='bonus'){const b=BON.find(q=>q.id==t.dataset.i),c=bcost(b);S.leg.rf=0;if(c&&S.leg.pts>=c&&!(b.at>S.leg.runs)){S.leg.pts-=c;S.leg.r[b.id]=lg(b.id)+1;setCap();BBK='';save();const T=$('#modal').innerText,w=T.includes('You keep'),u=T.includes('Yours for good, whatever');render();u?unlocksModal():w?freshModal():bonusModal();SND.stamp()}}
 else if(a=='odsw'){S.odOff=S.odOff?0:1;save();bonusModal()}
 else if(a=='loyal'){const L=loyL(),i=L.findIndex(c=>c.id==loyId());S.leg.loy=L[(i+1)%L.length].id;save();const w=$('#modal').innerText.includes('You keep');w?freshModal():bonusModal()}
 else if(a=='undo'){undoFresh();save();goHome()}
 else if(a=='callout'){const m=callout();if(m&&!RUN)startRace(m)}
 else if(a=='log')logModal();
 else if(a=='offer')offerModal(t.dataset.i);
 else if(a=='seestyle'){tab='garage';gtab='style';render();window.scrollTo(0,0);swing()}
 else if(a=='ev'){S.bi=+t.dataset.i;S.mine=1;render()}
 else if(a=='upg'){const u=UPG.find(q=>q.id==t.dataset.i),c=upC(u);if(S.cash>=c){S.cash-=c;S.up[u.id]=upN(u.id)+1;save();render();SND.buy();RBUZZ=performance.now();if(NOWT[u.id]){const P=roomP();if(P)setTimeout(()=>floatAt((roomP()||P).st[u.id].c,NOWT[u.id](upN(u.id)),'am'),420);setTimeout(()=>SND.stamp(),440)}}}
 else if(a=='qbuy'){const b=bestBuy();if(b&&b.p.id==t.dataset.p){const op=!$('#modal').hidden&&$('#modal').className=='slot';S.cash-=b.c;S.parts[b.p.id]=b.to;S.eq[b.p.slot]=b.p.id;save();render();if(op)slotModal(b.p.slot);fitCam(b.p.slot);SND.buy()}}
 else if(a=='keys'){closeM();goHome();swing();setTimeout(()=>{if(tab=='career'&&S&&S.tut==1&&!RUN&&$('#modal').hidden)toEng()},1500)}
 else if(a=='tutcar')toEng();
 else if(a=='tut'){S.tut=9;save();render()}
 else if(a=='togar'){closeM();tab='garage';gtab='parts';render();window.scrollTo(0,0);swing()}
 else if(a=='begin'){const nm=($('#nm').value||'Rookie').trim().slice(0,14)||'Rookie';S=newSave(nm,'hatch');const cm=cheat(nm);if(!cm)loanOut();save();MENU=false;tab='career';render();cm?note2('Code accepted',cm+'.'):howModal();swing()}
 else if(a=='close'){GOT=0;closeM();render();awayShow()}
 else if(a=='go'){if(RUN)return;board();startRace(NM)}
 else if(a=='again'){closeM();NM=applyDiff({...LASTM,tw:null,kd:''},LASTM.dl||0);startRace(NM)}
 else if(a=='arep'){S.ar=S.ar?0:1;if(S.ar&&autoRep()){closeM();note2('Level '+lvT(),S.ng&&lvl()<4?'On your way to your first craft.':'Your car was ready, so you moved up.')}else openSheet('level');save();render()}
 else if(a=='repup'){if(canUp()){closeM();goHome();levelCard()}}
 else if(a=='repok'){if(canUp()){closeM();SND.slam();S.upB={c:S.cash,n:S.crew.length,r:S.races,on:S.lvOn||0,board:S.board,bi:S.bi,bf:S.bf};const st=SEATS(lvl());S.lv=lvl()+1;S.lvOn=S.on||0;S.board=[];S.bi=-1;NM=null;save();goHome();swing(1);if(S.crew.length>1&&SEATS(lvl())>st&&S.crew.length<SEATS(lvl()))openSheet('hire');if(joiner()){joinNow();return}note2('Level '+lvT(),'Changed your mind? Tap the level dial before your next race.')}}
 else if(a=='repback'){if(canDown()){const b=S.upB;delete S.upB;S.lv=lvl()-1;S.lvOn=b.on;S.board=b.board||[];S.bi=b.bi||0;S.bf=b.bf||0;closeM();save();goHome();note2('Back to level '+lvT(),'Rep up again whenever you like.')}}
 else if(a=='reroll'){const c=rollCost();if(S.cash>=c){S.cash-=c;S.bf=0;S.board=[];S.mine=0;NM=null;save();render()}}
 else if(a=='diff'){S.diff=+t.dataset.d;S.str=S.bad=0;save();render()}
 else if(a=='showdown'){if(!RUN){/* send your best */const i=bestCrew(showdownMatch());if(i!=S.act&&S.crew[i].car)pick(i);startRace(showdownMatch())}}
 else if(a=='slot')slotModal(t.dataset.s);
 else if(a=='buyf'){const f=FRAMES[t.dataset.f],ti=ti_(f);if(!f.slip&&!S.owned[t.dataset.f]&&S.cash>=f.p-ti&&lvl()>=f.lv&&(f.cl==3?!!S.cup2:f.cl!=2||S.cleared)){if(ti&&!(f.cl>1)&&!t.dataset.ok&&S.crew.some(c=>!carFor(c))){modal(`<h2>${f.n}</h2><p class="dim" style="margin:4px 0 14px">Keep your Kei as a second car, or trade in its parts and it goes back to stock.</p><div style="display:grid;gap:6px"><button class="btn big" data-a="buyf" data-ok="2" data-f="${t.dataset.f}" ${S.cash<f.p?'disabled':''}>Keep the Kei's parts, ${money(f.p)}</button><button class="btn big" data-a="buyf" data-ok="1" data-f="${t.dataset.f}">Trade them in, ${f.p>ti?money(f.p-ti):'free'}</button><button class="lk" style="text-align:center" data-a="close">Not now</button></div>`);return}if(STREETC.includes(t.dataset.f)&&!STREETC.some(k=>S.owned[k])&&!t.dataset.ok&&!S.cleared){modal(`<h2>${f.n}?</h2><p style="margin:4px 0 8px">${f.d}</p><p class="dim" style="margin:0 0 14px">Your home road will be ${ {end:'endurance races',city:'downtown',circuit:'street circuits'}[f.hm]}. This is the car you'll build to beat Ghost. The others cost full price later.</p><div class="row" style="gap:8px"><button class="btn big" data-a="close">Not yet</button><button class="go" data-a="buyf" data-ok="1" data-f="${t.dataset.f}"><span>Buy it, ${f.p>ti?money(f.p-ti):'swap'}</span></button></div>`);return}const tr=ti&&!(f.cl>1)&&t.dataset.ok!=2;if(!tr&&S.cash<f.p)return;const T=S.crew[CF]||cur(),lg0=S.league,id=t.dataset.f;closeM();S.cash-=f.p-(tr?ti:0);if(tr)doTrade();S.owned[id]=1;(S.cars=S.cars||{})[id]={...newKit(id),paint:SHOWC[id],cos:{}};if(id=='kei2'&&T===cur())fixCars(S);else assign(T,id);CF=-1;save();S.league!=lg0?goHome():render();window.scrollTo(0,0);swing(1);SND.buy()}}
 else if(a=='usef'){if(S.owned[t.dataset.f]){assign(S.crew[CF]||cur(),t.dataset.f);CF=-1;save();render();window.scrollTo(0,0);swing()}}
 else if(a=='autoup'){AI=+t.dataset.i;openSheet('auto')}
 else if(a=='autobuy'){const c=S.crew[+t.dataset.i],p=aCost(c);if(p&&S.cash>=p){S.cash-=p;if(!c.al)c.auto=1;c.al=(c.al||0)+1;autoStep(0,'open',false);awake();save();if(SH=='auto')closeM();render();toast(3,`<b>${fn(c.id)} ${c.al>1?'earns more':'can race alone'}</b><span>${pct(aShare(c))} of every prize on auto.</span>`);{const e=$('#toast');e.firstChild.hidden=true;e.style.animationDuration='3.5s';clearTimeout(toast.t);toast.t=setTimeout(()=>e.hidden=true,3500)}SND.buy()}}
 else if(a=='carfor'){closeM();CF=+t.dataset.i;S.seenCars=1;tab='garage';gtab='cars';render();window.scrollTo(0,0)}
 else if(a=='paint'){S.paint=t.dataset.c;save();render()}
 else if(a=='buy'){const p=pv(t.dataset.p);if(S.cash>=p.p&&okP(p)){S.cash-=p.p;S.parts[p.id]=1;S.eq[p.slot]=p.id;save();render();slotModal(p.slot);fitCam(p.slot);SND.buy()}}
 else if(a=='equip'){const p=pv(t.dataset.p);S.eq[p.slot]=p.id;save();render();slotModal(p.slot);swing(1);SND.buy()}
 else if(a=='up'){const p=pv(t.dataset.p),lv=S.parts[p.id],c=upCost(p,lv);if(lv<3&&S.cash>=c){S.cash-=c;S.parts[p.id]=lv+1;save();render();slotModal(p.slot);swing(1);SND.buy()}}
 else if(a=='seat'){if(SH=='r_dr')closeM();const i=+t.dataset.i;if(S.crew[i].ssn){closeM();if(S.crew[i].trip){tripSheet(i);return}tab='season';{const q=SLS().find(q=>q.id==S.crew[i].id);if(q)S.sv=q.k}render();window.scrollTo(0,0);return}CF=-1;if(!carFor(S.crew[i])){CF=i;tab='garage';gtab='cars';render();window.scrollTo(0,0);return}const l0=S.league;pick(i);DV=S.act;save();render();if((S.league||1)<l0)note2(fn(cur().id)+' races '+(S.league==2?'at the club':'on the street'),'Give them a '+(l0==3?'pro':'club')+' car to keep them '+(l0==3?'with the pros.':'at the club.'))}
 else if(a=='viewdr'){if(SH=='r_dr'){closeM();window.scrollTo(0,0)}DV=+t.dataset.i;tab='driver';render()}
 else if(a=='tohire')joiner()?joinNow():openSheet('hire');
 else if(a=='sheet')openSheet(t.dataset.k);
 else if(a=='room')openSheet('r_'+t.dataset.k);
 else if(a=='home')goHome();
 else if(a=='snd'){$('#snd').click();openSheet('settings')}
 else if(a=='how')howModal();
 else if(a=='hire'){const d=CBY[t.dataset.i];if(S.cash>=feeOf(d)&&cands().includes(d.id)&&(d.sx||S.crew.length<SEATS(lvl()))&&!S.crew.some(c=>c.id==d.id)){hireGuy(d.id);closeM();save();render();arrive(d);SND.stamp()}}
 else if(a=='two'){const L=mates(),m=mateOf(),i=m?L.indexOf(m):-1,k=NM.t||1;S.two=S.two||{};S.t2=1;S.two[k]=i+1<L.length?L[i+1].id:null;save();closeM();goHome()}
 else if(a=='kit'){const k=KITS.find(k=>k.id==t.dataset.i);if(k&&!kit(k.id)&&S.cash>=k.c){S.cash-=k.c;S.leg.kit[k.id]=1;save();render();note2(k.n,'Tap the speed button in a race.');SND.buy()}}
 else if(a=='code'){const v=t.dataset.c||$('#cin').value,m=cheat(v);if(m){save();render()}if(AW&&m){closeM();awayShow(1);return}openSheet('codes');modal(codeSheet(m?[m,1]:['Not a code. Or not yet.',0]),'sht');SH='codes';if(m)SND.buy()}
 else if(a=='join')joinNow();
 else if(a=='rl'){const l=lvl(),lo=pro()?Math.min(15,l):club()?Math.min(8,l):1,v=t.dataset.d?clamp(raceLv()+ +t.dataset.d,lo,l):0;if(v)cur().rl=v;else delete cur().rl;if(v==l&&S.crew.every(q=>q===cur()||score(q)<=score()))delete cur().rl;save();render()}
 else if(a=='cup'){S.sel3=+t.dataset.i;render()}
 else if(a=='sdrv')openSheet('sdrv');
 else if(a=='scar'){if(proCars().length){openSheet('scar');thumbs()}else{closeM();S.seenCars=1;setLeague(cupCl(S.sel3||0));tab='garage';gtab='cars';render();window.scrollTo(0,0)}}
 else if(a=='sset'){const T=entry();if(t.dataset.f){T.car=t.dataset.f;T.cp=1}else{T.id=t.dataset.i;T.pk=1}save();closeM();render();thumbs()}
 else if(a=='pitup'){const k=t.dataset.k,p=pcC(k);if(p&&S.cash>=p){S.cash-=p;(S.pcs=S.pcs||{})[k]=pcN(k)+1;save();render();SND.buy()}}
 else if(a=='sgo'){const s=S.sel3||0,k=sv();if(ssAt(k))return;if(ssStart(s)){save();render();window.scrollTo(0,0);SND.stamp();note2(fn(ssAt(k).id)+' is away','Back in '+hm(ssLen(s))+', even if you close the game.')}else note2('Someone has to mind the garage','The driver who stays home needs a car.')}
 else if(a=='sbuild'){const f=entry().car,c=f&&S.crew.find(c=>carFor(c)==f);closeM();if(c)pick(S.crew.indexOf(c));tab='garage';gtab=f?'parts':'cars';if(f&&!c&&fits(f,cur().id))assign(cur(),f);if(!f)S.seenCars=1;save();render();window.scrollTo(0,0);swing()}
 else if(a=='sres'){const z=ssCollect(t.dataset.i===undefined?undefined:+t.dataset.i);if(z){save();tab='season';render();ssResult(z);SND.stamp()}}
 else if(a=='kg'){S.kg=S.kg>0?0:KGN;S.kgd=0;save();t.outerHTML=kgRow();kgArm()}
 else if(a=='mcont')openGame();
 else if(a=='mnew')newModal();
 else if(a=='munl')unlocksModal();
 else if(a=='mmenu'){save();closeM();MENU=true;tab='career';render();window.scrollTo(0,0);swing()}
 else if(a=='mexit'){save();try{window.close()}catch(x){}setTimeout(()=>note2('Saved','You can close this tab now.'),200)}
 else if(a=='ngcard')S.ng?topCard():launchCard();
 else if(a=='launchgo'){if(launch()){save();closeM();liftOff(()=>{goHome();swing(1);note2('Welcome to space','Everyone else needs a craft of their own.')})}}
 else if(a=='steam'){S.sv=+t.dataset.i;closeM();tab='season';render();window.scrollTo(0,0)}
 else if(a=='scall'){if(ssCall(t.dataset.m)){save();const d=$('#sl-d');if(d)d.dataset.k='';seasonTick()}}
 else if(a=='trips')tripSheet(+t.dataset.i);
 else if(a=='tripgo'){const c=S.crew[TRI];if(tripStart(c,+t.dataset.k)){save();closeM();goHome();note2(fn(c.id)+' is on the road','Back in '+hm(TRIPS[+t.dataset.k].d)+', even if you close the game.');SND.stamp()}}
 else if(a=='tripin'){const c=S.crew[+t.dataset.i],z=tripEnd(c);if(z){save();closeM();render();tripCard(c,z);SND.stamp()}}
 else if(a=='procard'){S.proSeen=1;save();proCard()}
 else if(a=='coachf'){const c=S.crew.find(c=>c.id==S.mk),v=c?c.dr.focus:0,o=c?coachUp(c,Math.max(coachCost(c.dr.focus,c),S.cash*.25),'focus',5):{n:0};S.mk=0;if(o.n){save();if(SH=='needs')openSheet('needs');render();note2(fn(c.id)+'’s focus '+v+' to '+(v+o.n),money(o.p)+' of coaching.');SND.buy()}}
 else if(a=='buyall'){const o=buyAll();if(o.n||o.tr){closeM();save();goHome();note2((o.n?o.n+' upgrade'+(o.n>1?'s':'')+' fitted':'Drivers coached')+', '+money(o.cost),(o.b>o.a?'Score '+o.a+' to '+o.b+'. ':o.n?'Nitro refills faster. ':'')+(o.tr&&o.n?'Drivers coached '+o.tr+' point'+(o.tr>1?'s':'')+'. ':'')+(o.t?'Kept '+money(o.t)+' for a new driver.':''));SND.buy()}}
 else if(a=='planbuy'){const c=S.crew[+t.dataset.i];if(c&&planBuy(c).n){save();render();openSheet('upall');SND.buy()}}
 else if(a=='letgo'){if(t.dataset.ok){const c=S.crew[DV];S.old=S.old||{};S.old[c.id]=c;const A=cur();A.car=S.frame;S.crew.splice(DV,1);const i=S.crew.indexOf(A);seat(i<0?Math.max(0,S.crew.findIndex(q=>q.car)):i);if(cur().car)switchCar(cur().car);else if(S.frame.slice(2)==c.id)switchCar('hatch');for(const k of['x_','y_'])delete S.owned[k+c.id];fixCars(S);flip(cls());delete c.car;delete c.job;DV=S.act;closeM();save();render()}else{t.dataset.ok=1;t.textContent='Sure? You can rehire'}}
 else if(a=='train'){S.crew[DV].tr.stat=t.dataset.k;save();render()}
 else if(a=='coach'){const c=S.crew[DV],k=trStat(c),p=k?coachCost(c.dr[k],c):1e9;if(S.cash>=p){S.cash-=p;c.dr[k]++;save();render();SND.buy()}}
 else if(a=='reset'){e.preventDefault();if(t.dataset.ok){try{localStorage.removeItem(KEY);localStorage.removeItem(UNDO)}catch(x){}closeM();S=NM=LASTT=LASTM=AW=null;skin();gtab='parts';window.__nm='';lastCash=null;tab='career';render();window.scrollTo(0,0);swing()}else{t.dataset.ok=1;t.textContent='Tap again to confirm reset'}}
});
$('#enc').addEventListener('pointerdown',e=>{e.preventDefault();tap()});$('#enc').addEventListener('click',e=>{if(!e.detail)tap()});
document.addEventListener('keydown',e=>{if(e.key=='Enter'&&e.target.id=='nm'){e.preventDefault();e.target.blur();const b=document.querySelector('#view [data-a=begin]');if(b)b.click();return}if(e.key=='Escape'&&!RUN){const b=$('#modal:not([hidden]) [data-a=close]');if(b)b.click()}});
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
$('#spd').addEventListener('click',()=>{SPD=SPD==1?2:SPD==2&&kit('ff')?4:SPD==4&&upN('ff8')?8:1;$('#spd').textContent=SPD+'×'});
$('#vw').addEventListener('click',()=>{MAPV=!MAPV;try{localStorage.setItem('rrview2',MAPV?'2':'3')}catch(e){}camLbl()});
$('#zm').addEventListener('click',()=>{CAMI=(CAMI+1)%CAMS.length;try{localStorage.setItem('rrcam2',CAMI)}catch(e){}camLbl()});
$('#skip').addEventListener('click',()=>{if(RUN&&canSkip(RUN.race)){RUN.sk=!RUN.pl.fin;endRace()}});
{let n=0,t=0;$('.logo').addEventListener('click',()=>{const w=Date.now();n=w-t<700?n+1:1;t=w;if(n>=5&&S&&!RUN){n=0;openSheet('codes')}})}
$('#quit').addEventListener('click',()=>{if(!RUN)return;if(RUN.qc){quitRace()}else{RUN.qc=1;$('#quit').textContent='Sure?';setTimeout(()=>{if(RUN){RUN.qc=0;$('#quit').textContent='Quit'}},2500)}});

/* ===== boot ===== */
S=load();if(S)setCap();skin();

setInterval(()=>{if(!S||MENU){if(S){tick();save()}return}seasonTick();{const f=RUN||!$('#modal').hidden?[]:firsts();if(f.length){save();render();note2('+'+f.reduce((a,q)=>a+q[1],0)+' bonus points',f.length>1?f.length+' firsts so far':f[0][0])}}const g=tick(),ev=AEV;AEV=[];for(const e of ev)LE[e.d]={e,t:Date.now()};if(ev.length)roomPaid(ev);if(RUN)RUN.ae.push(...ev);if(!RUN){if(ev.length&&$('#modal').hidden&&!GD){render()}else if(g.length&&$('#modal').hidden&&(tab=='driver'||tab=='career')){tab=='driver'?render():deskDraw();for(const[id]of g)document.querySelectorAll(`[data-tb="${id}"]`).forEach(e=>e.parentNode.classList.add('pop'))}else live();if(tab=='career'){const n=needs().length;if(n!=live.n){live.n=n;deskDraw();titleSet()}}}save()},1000);
let HT=0;document.addEventListener('visibilitychange',()=>{if(!S)return;if(document.hidden){tick();HT=Date.now();return}/* back: settle the clock as if still hidden, then finish whatever was on track */tick.back=1;tick();tick.back=0;/* the race carried on without you, no faster than it would have on screen */if(RUN&&HT){let k=clamp((Date.now()-HT)/1000,0,900);if(k>3){meetEnd();if(!RUN.R.go){k-=RUN.R.cd;RUN.R.cd=0}for(k*=SPD;k>0&&!RUN.pl.fin;k-=.05)stepRace(RUN.R,.05,0,SPD);RUN.last=performance.now();if(RUN.pl.fin&&k>8)endRace()}}awayShow()});
window.__rr={get S(){return S},predict,makeMatch,showdownMatch,applyDiff,baseIdx,payBase,carStats,me,rivals,getTrack,lapTime,estTime,newRace,finishRace,stepRace,RACES,FRAMES,PARTS,setS(x){S=x},newSave};
try{MAPV=localStorage.getItem('rrview2')==='2';CAMI=(+localStorage.getItem('rrcam2')||0)%CAMS.length}catch(e){}
/* the stage: one canvas behind every menu. It only draws while something is moving, so a parked menu costs nothing */
const REST={start:1.0,career:Math.PI+.64,garage:Math.PI+.64,driver:1.0,rivals:Math.PI+.64};
let ZM=0,GA=REST.start,GT=null,GD=null,GL=0,GI=0;const CALM=matchMedia('(prefers-reduced-motion:reduce)').matches,THB={},TQ=[];
const restA=()=>REST[S?tab:'start']||REST.career;
function size(){const c=$('#gcar'),r=c.getBoundingClientRect(),d=Math.min(RQ,devicePixelRatio||1,Math.sqrt(1.3e6/(r.width*r.height||1))),w=Math.max(64,Math.round(r.width*d)),h=Math.max(64,Math.round(r.height*d));if(c.width!=w||c.height!=h){c.width=w;c.height=h}}
let RDRAW=1;function turn(){if(!window.G3||RUN)return;if(roomOn()){RDRAW=2;return}$('#rlab').hidden=true;const q=SHOW();try{size();G3.preview($('#gcar'),q.f,q.p,q.l,GA,{day:!!S&&club(),plate:q.n,shift:WIDE()?230/innerWidth:0,zoom:ZM,view:(S?tab:'start')=='driver'||!S?'plate':'hero'})}catch(e){console.error(e)}}
const look=()=>turn();
const FIT={engine:Math.PI+.95,tyres:Math.PI+.18,susp:Math.PI+.2,aero:.85,brakes:Math.PI+.25,cooling:Math.PI+1.2,nos:Math.PI+.12};let FC=0;
function fitCam(sl){const a=FIT[sl],P2=Math.PI*2;let d=((a-GA)%P2+P2*1.5)%P2-Math.PI;GT={a:GA,b:GA+d,t:0,d:.7+Math.abs(d)*.2,z:1};FC=1;clearTimeout(fitCam.t);fitCam.t=setTimeout(()=>{FC=0;if(!RUN&&S)swing()},2600)}
function swing(lap){const a=restA(),P2=Math.PI*2;if(lap){GT={a:GA,b:GA+P2,t:0,d:3.2};return}let d=((a-GA)%P2+P2*1.5)%P2-Math.PI;GT={a:GA,b:GA+d,t:0,d:.4+Math.abs(d)*.32}}
/* what you see in the showroom is the colour you get */
const SHOWC={kei2:'#8fd0c4',gti:'#e8453c',muscle:'#4a7bff',wedge:'#ffe45e',sedan:'#2f6fd6',rally:'#f4f1ea',gt:'#c8102e',proto:'#ff7a1a',silo:'#e8453c',stock:'#1f5fb8',hyper:'#ff7a1a',formula:'#2ee6ff',velvet:'#7a1030',zero:'#c9d0d8',...Object.fromEntries(Object.keys(SIG).flatMap(k=>[['x_'+k,CBY[k].c[0]],['y_'+k,CBY[k].c[0]]]))};
function thumbs(){if(!window.G3)return;TQ.length=0;const gar=f=>!!S&&f!=S.frame&&S.owned[f]&&(S.cars||{})[f];document.querySelectorAll('canvas.sp').forEach(c=>{const f=c.dataset.f,own=f==S?.frame&&!c.dataset.c,G=!c.dataset.c&&gar(f),col=c.dataset.c||(own?S.paint:G?G.paint:f=='ghost'?RBY.r6.c:f=='velvet'?RBY.r15.c:f=='hatch'?'#f4f1ff':SHOWC[f]),lk=c.dataset.v?{vinyl:+c.dataset.v,aero:f=='hatch'?1:2,tyres:2,susp:2}:own?lookOf(S.eq):G?lookOf(G.eq,f,G.cos):{},k=f+col+c.width+JSON.stringify(lk);if(THB[k])c.getContext('2d').drawImage(THB[k],0,0);else TQ.push([c,k,f,col,lk])})}
function thumb1(){const q=TQ.shift();if(!q)return;const[c,k,f,col,lk]=q;if(!THB[k]){const o=document.createElement('canvas');o.width=c.width;o.height=c.height;try{if(!G3.preview(o,f,col,lk,Math.PI+.7,{view:'card',day:isC(f)})){TQ.length=0;return}}catch(e){console.error(e);TQ.length=0;return}THB[k]=o}if(c.isConnected)c.getContext('2d').drawImage(THB[k],0,0);if(!TQ.length&&!GT)turn()}
(function spin(ts){requestAnimationFrame(spin);if(RUN||document.hidden||ts-GL<15)return;const dt=Math.min(.05,(ts-GL)/1000);GL=ts;{const z=ZM+(FC-ZM)*Math.min(1,dt*5);if(Math.abs(z-ZM)>.002){ZM=z;if(!GT)turn()}}if(roomOn()){roomSpin(dt,ts);return}if(GD){if(GD[2]!=GA){GD[2]=GA;turn()}return}if(GT){GT.t+=dt/GT.d;const e=GT.t>=1?1:GT.t<.5?4*GT.t**3:1-(-2*GT.t+2)**3/2;GA=GT.a+(GT.b-GT.a)*e;if(GT.t>=1)GT=null;if(scrollY<innerHeight*.45||WIDE())turn();return}if(TQ.length){thumb1();return}/* on a PC the parked car drifts a little; phones stay still and cool */if(FINE&&!CALM&&WIDE()&&ts-GI>33&&$('#modal').className!='full'){GI=ts;const k=GA;GA=k+Math.sin(ts/2600)*.09;turn();GA=k}})(0);
/* zoom into the car, then open the engines */
function toEng(){closeM();CF=-1;tab='garage';gtab='parts';render();window.scrollTo(0,0);swing();setTimeout(()=>{const b=document.querySelector('#view .pt[data-s=engine]');if(tab=='garage'&&$('#modal').hidden&&b)b.click()},1100)}
/* the room is alive, so it keeps playing: 30 a second while you're about, fewer once you've put it down, none when you can't see it */
let RTS=0,GDM=0,RSL=0;
function roomSpin(dt,ts){if(GT){GT.t+=dt/GT.d;const e=GT.t>=1?1:GT.t<.5?4*GT.t**3:1-(-2*GT.t+2)**3/2;GA=GT.a+(GT.b-GT.a)*e;if(GT.t>=1)GT=null}const full=!$('#modal').hidden&&$('#modal').className.includes('full'),off=full||scrollY>innerHeight*.45&&innerWidth<900;
 if(TQ.length&&!(roomBusyN()&&RTS&&ts-RTS>40)){thumb1();return}if(off&&!RDRAW)return;const idle=ts-RBUZZ>9e4&&Date.now()-IDT>9e4,gap=CALM?1e9:GT||GD||roomBusyN()?15:idle||RSL?90:32;if(!RDRAW&&ts-RTS<gap)return;const q=RTS?Math.min(.1,(ts-RTS)/1000):.03;/* a phone that can't keep up gets a softer picture first, then a calmer one */if(gap<=32&&RTS&&ts-RTS<600&&!TQ.length){RSLOW=RSLOW*.95+(ts-RTS)*.05;if(RSLOW>58){if(RQ>1){RQ=1;RSLOW=30}else RSL=1}else if(RSLOW<40)RSL=0}RTS=ts;if(RDRAW)RDRAW--;if(roomDraw(q)){if(ROK===null)ROK=true}else{ROK=false;turn()}}
const roomBusyN=()=>!!(window.G3&&G3.roomBusy&&G3.roomBusy());
document.addEventListener('pointerdown',e=>{GDM=0;if(e.target.id=='gcar'&&roomOn()&&!['garage','season'].includes(tab))return;if(e.target.id=='gcar'){GT=null;GD=[e.clientX,GA,GA]}});document.addEventListener('pointermove',e=>{if(GD)GA=GD[1]+(e.clientX-GD[0])*.012});for(const k of['pointerup','pointercancel'])document.addEventListener(k,()=>{GD=null});
addEventListener('scroll',()=>{$('#top').classList.toggle('sol',scrollY>120)},{passive:true});
{let w=WIDE();addEventListener('resize',()=>{if(RUN)return;if(w!=WIDE()){w=WIDE();render()}else turn()})}
{let h=0;document.addEventListener('input',e=>{if(e.target.id=='nm'){window.__nm=e.target.value;clearTimeout(h);h=setTimeout(turn,260)}})}
render();
if(S)tick();
GA=restA()+.9;swing();
document.fonts&&Promise.all(['italic 900 40px Saira','italic 700 40px Saira'].map(f=>document.fonts.load(f))).then(()=>{if(window.G3&&G3.refresh){G3.refresh();drawLogos();turn()}}).catch(()=>{});
