/* ===== act 3: seasons. One car, two drivers, a run of long races back to back, on real time.
   The whole season is worked out from its seed the moment it starts, then shown by the clock, so it runs with the game open, hidden or closed ===== */
/* four collections of tracks, one for each kind of pro car, then all of them. need: score, then pro parts fitted. hz: how easily tyres get wrecked */
const SER=[
 {n:'Metro Cup',lv:15,need:[760,3],i:17.3,min:8,laps:48,hz:1,pit:21,purse:250000,tr:['t3r2','t2r2','t3r4','t2r4','t3r7','t2r8'],d:'Six tight city tracks. Suits the Silhouette Coupe.'},
 {n:'Speed Cup',lv:17,need:[830,4],i:18.4,min:12,laps:56,hz:1.2,pit:19,purse:500000,tr:['t3r1','t2r5','t3r8','t2r1','t3r5','t2r6','t2r9'],d:'Seven fast circuits. Suits the Speedbowl Stocker.'},
 {n:'Endurance Cup',lv:20,need:[900,6],i:19.3,min:20,laps:64,hz:1.45,pit:16,purse:1200000,tr:['t2r3','t3r3','t3r1','t2r7','t3r6','t3r8','t3f','t3r9'],d:'Eight long hauls, more laps, shorter stints. Suits Le Grand Hypercar.'},
 {n:'World Tour',lv:23,need:[970,7],i:20.1,min:36,laps:71,hz:1.8,pit:14,purse:2800000,tr:['t3r1','t3r2','t3r3','t3r4','t3r5','t3r6','t3r7','t3r8','t3r9','t3f'],d:'Every pro track, 71 laps each. Start it before bed.'}];
const TEAMS=[{n:'Headline Racing',r:'r16',b:'r19',k:'city'},{n:'Interstate',r:'r17',b:'r10',k:'circuit'},{n:'Long Haul',r:'r18',b:'r11',k:'end'},{n:'Thackeray & Sons',r:'r20',b:'r13',k:'circuit'},{n:'House of Vale',r:'r22',b:'r21',k:'all'}];
const SPTS=[10,7,5,3,2,1],SSH=[1,.55,.35,.22,.14,.08],WRECK=4,ZI_=24.6,PCD=1.5;
const pro=()=>S.league==3,titles=()=>(S&&S.leg&&(S.ng?S.leg.tin:S.leg.ti))||0,serI=()=>Math.min(SER.length-1,titles()),serOpen=i=>titles()>=i&&lvl()>=SER[i].lv,champOpen=()=>titles()>=SER.length&&!S.cup3;
const PTY={circuit:'Fast circuit',city:'Technical',end:'Endurance',final:'Final'},tyL=m=>m.t==3?PTY[m.ty]:TYL[m.ty];
/* ---- your pit crew ---- */
const PCL=8,pcN=()=>S.pc||0,pitS=(n=pcN())=>26-2*n,pcC=()=>pcN()>=PCL?0:Math.round(80000*(S.ng?NGT.cost:1)*1.65**pcN()/1000)*1000;
/* ---- who and what goes: two drivers and one pro car, remembered ---- */
const proCars=()=>owns().filter(f=>cls(f)==3),pairSc=(ids,f)=>Math.round(ids.reduce((a,id)=>a+score(S.crew.find(c=>c.id==id),f),0)/ids.length);
function entry(){const T=S.tm3=S.tm3||{ids:[],car:''},L=proCars();if(!L.includes(T.car))T.car=L.map(f=>[score(cur(),f),f]).sort((a,b)=>b[0]-a[0]).map(q=>q[1])[0]||'';
 T.ids=T.ids.filter(id=>S.crew.some(c=>c.id==id)).slice(0,2);if(T.car)for(const c of S.crew.slice().sort((a,b)=>score(b,T.car)-score(a,T.car)))if(T.ids.length<2&&!T.ids.includes(c.id))T.ids.push(c.id);return T}
const proPt=f=>Object.values(carOf(f).eq).filter(p=>PBY[p]&&PBY[p].p&&PBY[p].cl==3).length;
/* share of a race they can do before they need a rest, and how often they lose it */
const stintOf=(c,f)=>clamp((.1+.0045*c.dr.stamina)*(1+(carStats(f).end-60)/400)*(CBY[c.id].w?1.2:1),.12,.62);
const spinOf=(c,hz)=>.085*(1-clamp(c.dr.focus/110,0,1))**1.6*hz*(CBY[c.id].e||1);
/* why you can't go yet, as a list of [done, words] */
function checks(s=S.sel3||0){const T=entry(),q=SER[s],n=T.car&&T.ids.length?pairSc(T.ids,T.car):0,p=T.car?proPt(T.car):0;const nd=q.need[0]+(S.ng?170:0);return[[n>=nd,`Score ${nd}`,T.car?'You have '+n:'No pro car'],[p>=q.need[1],`${q.need[1]} pro parts fitted`,'You have '+p],[S.crew.length>2,'Three drivers','One stays home to run the garage']]}
const purse=(s,k)=>Math.round(SER[s].purse*(S.ng?NGT.purse:1)*SSH[k]*shopK()*cashK()/1000)*1000;
/* ---- the season itself ---- */
const r3=v=>Math.round(v*1000)/1000;
function makeSeason(s,T=entry(),seed=Math.floor(Math.random()*1e9)){const q=SER[s],tr=q.tr.map(id=>RACES.find(t=>t.id==id)),cs=T.ids.map(id=>S.crew.find(c=>c.id==id)),car=carStats(T.car);
 const me={d:cs.map(c=>c.id),L:tr.map(t=>cs.map(c=>r3(lapTime(getTrack(t),car)/(pace(c.dr)*perk(c,t,T.car).m)))),st:cs.map(c=>r3(stintOf(c,T.car))),sp:cs.map(c=>r3(spinOf(c,q.hz))),late:cs.map(c=>CBY[c.id].late||0),pit:pitS()};
 const rs=TEAMS.map((t,j)=>{const R=rng(seed+j*97),lift=[.9,.45,0,-.45,-.9][(j+s*2)%5];return{L:tr.map((x,k)=>{const v=rivals(q.i+lift+.1*k,seed%9973+j*31+k,[t.r])[0],b=lapTime(getTrack(x),v.car)/pace(v.dr)/(1+(t.k==x.ty?.02:0));return[r3(b),r3(b*1.006)]}),st:[r3(.33+R()*.1),r3(.33+R()*.1)],sp:[.016,.018],late:[0,0],pit:q.pit+Math.round(R()*4-2)}});
 return{v:3,s,seed,car:T.car,ids:T.ids.slice(),t0:Date.now(),T:[me,...rs],tp:Math.max(0,...Object.values(carOf(T.car).eq).filter(p=>PBY[p]&&PBY[p].slot=='tyres').map(p=>PBY[p].p||0))}}
/* one long race. Drive until worn out, pit, swap, go again. Every lap of every car, so any moment can be shown */
const SRC=new Map();
function simRound(q,r){const K=q.seed+':'+q.t0+':'+r;if(SRC.has(K))return SRC.get(K);const N=SER[q.s].laps,X=rng(q.seed+r*7919+13),ev=[],E=RACES.find(t=>t.id==SER[q.s].tr[r]).ty=='end'?.82:1;
 const C=q.T.map((t,i)=>{let T=i*.5,d=(r+i)%2,en=1,sp=0,out=0;const day=1+(X()-.5)*.02,cum=[0],who=[d],eng=[1],pits=[];for(let l=1;l<=N;l++){const st=Math.max(4,Math.round(N*t.st[d]*E));T+=t.L[r][d]*day*(1+.028*Math.max(0,1-en/.6))*(1+(X()-.5)*.02)/(1+(l>N*.75?t.late[d]:0));en-=1/st;
   if(X()<t.sp[d]*(en<.15?1.6:1)){sp++;T+=5+X()*3;ev.push([l,i,sp>=WRECK?'wreck':'spin',T,d]);if(sp>=WRECK){cum.push(T);who.push(d);eng.push(Math.max(0,en));out=l;break}}
   if(en<=.001&&N-l>2){T+=t.pit+X()*2-1;d=1-d;en=1;ev.push([l,i,'pit',T,d]);pits.push(l)}cum.push(T);who.push(d);eng.push(Math.max(0,en))}return{cum,who,eng,out,pits,sp,T}});
 const ord=C.map((c,i)=>i).sort((a,b)=>(C[a].out?1e9-C[a].out*1e3:C[a].T)-(C[b].out?1e9-C[b].out*1e3:C[b].T));const o={C,ord,ev:ev.sort((a,b)=>a[3]-b[3]),end:Math.max(...C.filter(c=>!c.out).map(c=>c.T),1),N};if(SRC.size>40)SRC.clear();SRC.set(K,o);return o}
const ptsFor=(R)=>{const p=[];R.ord.forEach((i,k)=>p[i]=R.C[i].out?0:SPTS[k]);return p};
const ssDur=q=>SER[q.s].min*60,ssLen=s=>SER[s].tr.length*SER[s].min*60,ssEl=q=>Math.max(0,(Date.now()-q.t0)/1000),ssOver=(q=S&&S.ssn)=>!!q&&ssEl(q)>=ssLen(q.s);
/* where everyone is right now */
function ssNow(q=S.ssn){const el=ssEl(q),n=SER[q.s].tr.length,r=Math.min(n-1,Math.floor(el/ssDur(q))),f=Math.min(1,el/ssDur(q)-r),R=simRound(q,r),t=f*R.end;
 const C=R.C.map((c,i)=>{let l=0,h=c.cum.length-1;while(l<h){const m=(l+h+1)>>1;c.cum[m]<=t?l=m:h=m-1}const fin=l>=R.N,out=c.out&&l>=c.out,fr=fin||out?0:(t-c.cum[l])/((c.cum[l+1]||t+1)-c.cum[l]);return{i,l,p:l+fr,fin,out,d:c.who[l],en:c.eng[l],T:c.cum[l]}});
 const ord=C.slice().sort((a,b)=>a.out-b.out||(a.fin&&b.fin?R.C[a.i].T-R.C[b.i].T:b.p-a.p)).map(c=>c.i);
 return{r,f,R,t,C,ord,left:Math.max(0,ssLen(q.s)-el),ev:R.ev.filter(e=>e[3]<=t)}}
/* the table after so many rounds */
function ssTab(q,n){const p=q.T.map(()=>0),b=q.T.map(()=>0);for(let r=0;r<n;r++){const R=simRound(q,r);ptsFor(R).forEach((v,i)=>p[i]+=v);b[R.ord[0]]++}return p.map((v,i)=>({i,p:v,b:b[i]})).sort((a,c)=>c.p-a.p||c.b-a.b||a.i-c.i)}
const ssRes=q=>{const n=SER[q.s].tr.length,tab=ssTab(q,n),pos=tab.findIndex(t=>!t.i),rd=SER[q.s].tr.map((_,r)=>{const R=simRound(q,r);return R.C[0].out?9:R.ord.indexOf(0)}),wr=rd.filter(v=>v==9).length;return{tab,pos,rd,wr}};
const WFEE=.1,ssPay=q=>{const z=ssRes(q),g=purse(q.s,z.pos)*(titles()>q.s?.7:1),fee=Math.min(Math.round(g*.5),Math.round(z.wr*WFEE*(q.tp||0)/10)*10);return{...z,g:Math.round(g),fee,cred:Math.round(REPP[0]*CK3*repK()*[7,11,20,40][q.s]*[1,.6,.4,.28,.2,.12][z.pos])}};
/* how it's likely to go: run it a couple of dozen times */
let OK='',OV=null;
function ssOdds(s){const T=entry();if(!T.car||T.ids.length<2)return null;const k=JSON.stringify([s,T,pcN(),carOf(T.car),T.ids.map(id=>S.crew.find(c=>c.id==id).dr),S.leg.r]);if(k==OK)return OV;const P=[0,0,0,0,0,0];let w=0;const n=16;for(let i=0;i<n;i++){const q=makeSeason(s,T,i*7717+5);q.t0=i;const z=ssRes(q);P[z.pos]++;w+=z.wr}SRC.clear();let a=0,m=0;while(m<5&&(a+=P[m])<n/2)m++;OK=k;return OV={P,m,win:P[0]/n,w:w/n}}
function ssStart(s){const T=entry();if(S.ssn||!serOpen(s)||checks(s).some(c=>!c[0]))return false;const A=S.crew.find(c=>c.id==T.ids[0]),B=S.crew.find(c=>c.id==T.ids[1]);if(carFor(A)!=T.car)assign(A,T.car);
 /* someone has to mind the garage, in a car of their own */
 if(T.ids.includes(cur().id)){const i=S.crew.findIndex(c=>!T.ids.includes(c.id)&&c.car);if(i<0){const h=S.crew.find(c=>!T.ids.includes(c.id)),f=owns().find(f=>f!=T.car&&fits(f,h.id)&&!S.crew.some(c=>carFor(c)==f));if(!f&&!B.car)return false;if(f)assign(h,f);else{const g=B.car;if(!fits(g,h.id))return false;B.car=null;assign(h,g)}pick(S.crew.indexOf(h))}else pick(i)}
 if(T.ids.includes(cur().id))return false;
 S.ssn=makeSeason(s,T);for(const c of[A,B]){c.ssn=1;c.rest=0;delete c.job}if(S.two)for(const k in S.two)if(T.ids.includes(S.two[k]))S.two[k]=null;NM=null;BBK='';SRC.clear();return true}
/* paid once, at the end. A wrecked set of tyres comes out of it */
function ssCollect(){const q=S.ssn;if(!q||!ssOver(q))return null;const z=ssPay(q);S.cash+=z.g-z.fee;z.cred=addRep(z.cred);const nu=!z.pos&&titles()==q.s;if(nu)S.leg[S.ng?'tin':'ti']=q.s+1;for(const c of S.crew)if(c.ssn){delete c.ssn;c.fresh=100;c.r+=SER[q.s].tr.length;c.w+=z.rd.filter(v=>!v).length}
 S.bl=typeof S.bl=='object'&&S.bl||{};S.bl[3]=z.pos?(S.bl[3]||0)+1:0;S.sh=[{s:q.s,pos:z.pos,c:z.g-z.fee},...(S.sh||[])].slice(0,6);S.ssn=null;S.sel3=serI();NM=null;BBK='';return{...z,nu,s:q.s}}
/* ---- the Season page ---- */
const TNM=(q,i)=>i?TEAMS[i-1].n:S.name,TCL=(q,i)=>{const me=(q.car==S.frame?S.paint:(S.cars[q.car]||{}).paint)||S.paint;if(!i)return me;const v=RBY[TEAMS[i-1].r];return clash(me,v.c,20)?v.c2:v.c},TDR=(q,i,d)=>i?nk(d?TEAMS[i-1].b:TEAMS[i-1].r):fn(q.ids[d]);
const hm=s=>{s=Math.max(0,Math.ceil(s/60));return s>=60?Math.floor(s/60)+' h'+(s%60?' '+s%60+' min':''):s+' min'};
const mapP=(tr,w=300,h=150)=>{let a=1e9,b=1e9,c=-1e9,d=-1e9;for(let i=0;i<tr.N;i++){a=Math.min(a,tr.x[i]);c=Math.max(c,tr.x[i]);b=Math.min(b,tr.y[i]);d=Math.max(d,tr.y[i])}const s=Math.min((w-24)/(c-a),(h-24)/(d-b));return i=>[(tr.x[i]-(a+c)/2)*s+w/2,(tr.y[i]-(b+d)/2)*s+h/2]};
const spinW=v=>v<.6?['Rarely spins','gr']:v<1.5?['Spins sometimes','']:v<2.5?['Spins a lot','am']:['Will wreck tyres','rd'];
function vSeason(){return S.ssn?ssLive():ssSetup()}
function ssSetup(){const s=S.sel3=clamp(S.sel3===undefined?serI():S.sel3,0,SER.length-1),q=SER[s],T=entry(),op=serOpen(s),done=titles()>s,ck=checks(s),ok=op&&ck.every(c=>c[0]);
 hero('Season',titles()?`${titles()} of ${SER.length} cups won`:'Two drivers, one car, no tapping');
 const od=T.car&&T.ids.length>1&&op?ssOdds(s):null;
 return `<div class="cups" role="group" aria-label="Pick a cup">${SER.map((c,i)=>`<button class="${i==s?'on':''} ${titles()<i?'lk0':''}" aria-pressed="${i==s}" data-a="cup" data-i="${i}">${titles()>i?'<u>✓</u>':`<u>${i+1}</u>`}<b>${c.n.split(' ')[0]}</b></button>`).join('')}</div>
 <section class="b"><div class="row"><h2>${q.n}</h2><span class="dim">${q.tr.length} races, ${hm(ssLen(s))}</span></div><p class="dim" style="margin:4px 0 10px">${q.d}</p>
 <div class="s2"><div><span>Winner takes</span><b>${money(Math.round(purse(s,0)*(done?.7:1)))}</b></div><div><span>${od?'Likely finish':'Last place takes'}</span><b>${od?POSN[od.m]:money(Math.round(purse(s,5)*(done?.7:1)))}</b></div></div>
 ${!op?`<p class="note" style="margin:10px 0 0">${titles()<s?`Win the ${SER[titles()].n} to open this one.`:`Opens at level ${q.lv}.`}</p>`:`<ul class="ck">${ck.map(c=>`<li class="${c[0]?'ok':''}"><i>${c[0]?'✓':'–'}</i><b>${c[1]}</b><span>${c[0]&&c[1]=='Three drivers'?'':c[2]}</span></li>`).join('')}</ul>`}</section>
 <section class="b"><h3>Your team</h3><div class="tm3">${[0,1].map(k=>{const c=S.crew.find(c=>c.id==T.ids[k]);if(!c)return `<button data-a="sheet" data-k="sdrv" data-n="${k}"><i>+</i><b>Driver</b></button>`;const w=spinW(spinOf(c,q.hz)*q.laps);return `<button data-a="sdrv" data-n="${k}">${helm(c.id,44)}<b>${fn(c.id)}</b><em>${T.car?Math.round(q.laps*stintOf(c,T.car)):'?'} laps a stint</em><em class="${w[1]}">${w[0]}</em></button>`}).join('')}<button data-a="scar">${T.car?`<canvas class="sp" width="208" height="120" data-f="${T.car}"></canvas><b>${FRAMES[T.car].n.split(' ')[0]=='Le'?'Hypercar':FRAMES[T.car].n.replace(/^The /,'')}</b><em>${proPt(T.car)} of 7 pro parts</em>`:'<i>+</i><b>Pro car</b><em>See cars</em>'}</button></div>
 <div class="upg" style="margin-top:8px"><div><h3>Pit crew <span class="dim">${pcN()}</span></h3><p>${pitS()} second stops${pcC()?`. Next: ${pitS(pcN()+1)} seconds`:', the best there is'}</p></div>${pcC()?`<button class="btn" data-a="pitup" ${S.cash<pcC()?'disabled':''}>${money(pcC())}</button>`:'<span class="dim sm">Full</span>'}</div>
 <p class="dim sm" style="margin:10px 0 0">They drive until they're worn out, then pit and swap. ${WRECK} spins in one race wrecks the tyres and that race is lost. Both drivers and the car are away until the season ends, and you're paid at the finish.</p></section>`}
const dockS=()=>S.ssn?ssOver()?goBtn('See the results','sres'):'':(s=>serOpen(s)&&checks(s).every(c=>c[0])?goBtn('Start, '+hm(ssLen(s)),'sgo'):serOpen(s)&&checks(s).slice(0,2).some(c=>!c[0])?goBtn('Build the car','sbuild'):'')(S.sel3||0);
const evW=(q,e)=>{const n=TDR(q,e[1],e[4]),l='Lap '+e[0];return e[2]=='pit'?[l,`${e[1]?TNM(q,e[1]):'You'} pit. ${n} takes over`]:e[2]=='wreck'?[l,`${n} wrecks the tyres and is out`]:[l,`${n} spins`]};
function ssLive(){const q=S.ssn,c=SER[q.s];if(ssOver(q)){hero('Season',c.n+' is over');return `<section class="b"><h2>The ${c.n} is over</h2><p class="dim" style="margin:6px 0 0">${fn(q.ids[0])} and ${fn(q.ids[1])} are back. See how they did and collect the money.</p></section>`}
 const n=ssNow(q),T=RACES.find(t=>t.id==c.tr[n.r]),tr=getTrack(T),P=mapP(tr);let d='';for(let i=0;i<tr.N;i+=3)d+=(i?'L':'M')+P(i).map(v=>v.toFixed(1)).join(' ');d+='Z';hero('Season',c.n+', race '+(n.r+1)+' of '+c.tr.length);
 return `<section class="b slv" data-r="${n.r}"><div class="row"><h2>${T.n}</h2><span class="dim" id="sl-l"></span></div><div class="smap"><svg viewBox="0 0 300 150" aria-hidden="true"><path d="${d}" fill="none" stroke="#2b3140" stroke-width="11" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="#505a6e" stroke-width="1.500" stroke-linejoin="round"/>${q.T.map((_,i)=>i).reverse().map(i=>`<circle id="sd${i}" r="${i?5:7.5}" fill="${TCL(q,i)}" stroke="${i?'#0b0d12':'#fff'}" stroke-width="2"/>`).join('')}</svg><div class="spos" id="sl-p"></div></div>
 <div class="sdr" id="sl-d"></div><div class="stb" id="sl-t"></div><div class="sfe" id="sl-f"></div></section>
 <section class="b"><div class="row"><h3>Races</h3><span class="dim" id="sl-e"></span></div><div class="cal">${c.tr.map((id,i)=>{const t=RACES.find(t=>t.id==id),R=i<n.r?simRound(q,i):null,p=R?R.C[0].out?'Out':POSN[R.ord.indexOf(0)]:'';return `<div class="${i<n.r?'od2':i==n.r?'on':''}"><span>${i+1}</span><b>${t.n}</b><em class="${p=='1st'?'gr':p=='Out'?'rd':''}">${p||(i==n.r?'Now':PTY[t.ty])}</em></div>`}).join('')}</div></section>`}
/* once a second: only what moves */
function seasonTick(){const q=S&&S.ssn;if(!q||tab!='season'||RUN)return;const el=document.querySelector('.slv');if(!el){return}if(ssOver(q)||+el.dataset.r!=ssNow(q).r){render();return}
 const n=ssNow(q),c=SER[q.s],T=RACES.find(t=>t.id==c.tr[n.r]),tr=getTrack(T),P=mapP(tr),me=n.C[0],ld=n.C[n.ord[0]],pos=n.ord.indexOf(0);
 n.C.forEach(k=>{const e=$('#sd'+k.i),[x,y]=P(Math.floor((k.p%1)*tr.N)%tr.N);e.setAttribute('cx',x);e.setAttribute('cy',y);e.style.opacity=k.out||k.fin?.25:1});
 $('#sl-l').textContent='Lap '+Math.min(c.laps,ld.l+1)+' of '+c.laps;$('#sl-p').innerHTML=me.out?'<b class="rd">Out</b>':`<b>${pos+1}<small>${POSN[pos].slice(-2)}</small></b>`;$('#sl-e').textContent='Done in '+hm(n.left);
 const dc=S.crew.find(k=>k.id==q.ids[me.d]);const D=`${helm(dc.id,40)}<div><b>${me.out?'Tyres wrecked, out of this one':me.fin?fn(dc.id)+' brought it home':fn(dc.id)+' is driving'}</b><span class="tb"><i style="width:${Math.round(me.en*100)}%;background:${me.en<.25?'var(--am)':'var(--gr)'}"></i></span></div><em>${me.out||me.fin?'':Math.max(0,Math.ceil(me.en*q.T[0].st[me.d]*c.laps*(T.ty=='end'?.82:1)))+' laps<br>to go'}</em>`;const dv=$('#sl-d');if(dv.dataset.k!=me.d+':'+Math.round(me.en*50)+me.fin+me.out){dv.dataset.k=me.d+':'+Math.round(me.en*50)+me.fin+me.out;dv.innerHTML=D}
 const tb=ssTab(q,n.r),pt=i=>tb.find(t=>t.i==i).p,gapT=k=>k.out?'Out':k.i==n.ord[0]?'Leads':(g=>g>=1?'+'+Math.floor(g)+' lap'+(g>=2?'s':''):'+'+(g*q.T[k.i].L[n.r][0]).toFixed(1))(ld.p-k.p);
 $('#sl-t').innerHTML=n.ord.map((i,k)=>`<div class="${i?'':'me'}"><span>${k+1}</span><u><i style="background:${TCL(q,i)}"></i></u><b>${esc(TNM(q,i))}<small>${TDR(q,i,n.C[i].d)}, ${gapT(n.C[i])}</small></b><em>${pt(i)}</em></div>`).join('');
 $('#sl-f').innerHTML=n.ev.slice(-3).reverse().map(e=>{const w=evW(q,e);return `<p class="${e[1]?'':'us'}"><span>${w[0]}</span>${w[1]}</p>`}).join('')}
/* the small strip on Home while they're away */
const ssStrip=()=>{const q=S.ssn;if(!q)return'';if(ssOver(q))return'';const n=ssNow(q),p=n.ord.indexOf(0);return `<button class="sst" data-a="tab" data-t="season"><span><b>${SER[q.s].n}</b><em>Race ${n.r+1} of ${SER[q.s].tr.length}, ${n.C[0].out?'out of this one':'running '+POSN[p]}</em></span><b>${hm(n.left)}</b></button>`};
function ssResult(z){const q=z.q,c=SER[z.s];modal(`<div class="lvc"><p>${c.n}</p><div>${POSN[z.pos]}</div><p>${z.pos?z.pos<3?'On the podium. Win it to open the next one.':'Not yet. More speed, more stamina, fewer spins.':z.nu?z.s<SER.length-1?'The cup is yours for good. '+SER[z.s+1].n+' is next.':'You hold every cup. Zero has noticed.':'Won it again.'}</p></div>
 <div class="srd">${z.rd.map((v,i)=>`<span class="${v==9?'x':!v?'w':''}">${v==9?'Out':POSN[v]}</span>`).join('')}</div>
 <div class="win"><div class="row"><span>Prize money</span><span class="big">+${money(z.g)}</span></div>${z.fee?`<div class="row"><span>Tyre repairs, ${z.wr} wreck${z.wr>1?'s':''}</span><b class="rd">−${money(z.fee)}</b></div>`:''}<div class="row"><span>Street cred</span><b>+${z.cred.toLocaleString('en-AU')}</b></div></div>
 <div class="stb">${z.tab.map((t,k)=>`<div class="${t.i?'':'me'}"><span>${k+1}</span><u><i style="background:${TCL(q,t.i)}"></i></u><b>${esc(TNM(q,t.i))}</b><em>${t.p}</em></div>`).join('')}</div><div style="height:12px"></div>${goBtn('Done','close')}`)}
function proCard(){modal(`<div class="lvc"><p>You beat Velvet</p><div>Pro</div></div><ul class="how lvl"><li><i>${IC.aero}</i><span><b>Seasons</b>On their own tab. Long races, back to back, that run while you're away</span></li><li><i>${IC.drv}</i><span><b>Two drivers, one car</b>They swap when they're worn out. Stamina means fewer stops, focus means fewer spins</span></li><li><i>${IC.engine}</i><span><b>Velvet's V12 is yours</b>The pros let it in. Pro parts cost a fortune, and you need some to enter</span></li><li><i>${IC.nos}</i><span><b>Cups are for good</b>Win one to open the next. Fresh starts keep them</span></li></ul>${goBtn('Go pro','league','','data-n="3"')}`)}
