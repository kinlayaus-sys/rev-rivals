/* ===== act 3: seasons. One driver, one car, a run of long races back to back, on real time.
   The whole season is worked out from its seed the moment it starts, then shown by the clock, so it runs with the game open, hidden or closed ===== */
/* four collections of tracks, one for each kind of pro car, then all of them. need: score, then pro parts fitted. hz: how easily tyres get wrecked */
const SER=[
 {n:'Metro Cup',lv:15,need:[760,3],i:17.3,min:8,laps:48,hz:1,pit:21,purse:250000,tr:['t3r2','t2r2','t3r4','t2r4','t3r7','t2r8'],d:'Six tight city tracks. Suits the Silhouette Coupe.'},
 {n:'Speed Cup',lv:17,need:[830,4],i:18.4,min:12,laps:56,hz:1.2,pit:19,purse:500000,tr:['t3r1','t2r5','t3r8','t2r1','t3r5','t2r6','t2r9'],d:'Seven fast circuits. Suits the Speedbowl Stocker.'},
 {n:'Endurance Cup',lv:20,need:[900,6],i:19.3,min:20,laps:64,hz:1.45,pit:16,purse:1200000,tr:['t2r3','t3r3','t3r1','t2r7','t3r6','t3r8','t3f','t3r9'],d:'Eight long hauls, more laps, shorter stints. Suits Le Grand Hypercar.'},
 {n:'World Tour',lv:23,need:[970,7],i:20.1,min:36,laps:71,hz:1.8,pit:14,purse:2800000,tr:['t3r1','t3r2','t3r3','t3r4','t3r5','t3r6','t3r7','t3r8','t3r9','t3f'],d:'Every pro track, 71 laps each. Start it before bed.'}];
/* the Space League. Runs from the first day in space, in whatever that tier flies: one cup in scrap craft, one in orbital, three in galactic. Race counts match the Earth cups, so a season under way never breaks. cl: class, cm: cred */
const SERE=SER.slice(),SERS=[
 {n:'Nebula Cup',cl:1,lv:5,need:[0,3],i:4.6,min:8,laps:48,hz:1,pit:21,purse:9000,cm:14,tr:['t1r2','t1r1','t1r3','t1r5','t1r6','t1r7'],d:'Six short scraps, in scrap craft. Space starts here.'},
 {n:'Comet Cup',cl:2,lv:11,need:[0,4],i:10.8,min:12,laps:56,hz:1.2,pit:19,purse:45000,cm:14,tr:['t2r2','t2r1','t2r5','t2r4','t2r6','t2r8','t2r9'],d:'Seven orbital circuits. Suits a Dust Skimmer or a Long Reach.'},
 {n:'Void Cup',cl:3,lv:17,need:[0,4],i:18.4,min:20,laps:64,hz:1.45,pit:16,purse:700000,cm:14,tr:['t2r3','t3r3','t3r1','t2r7','t3r6','t3r8','t3f','t3r9'],d:'Eight long hauls through nothing at all. Suits the Manta.'},
 {n:'Galaxy Tour',cl:3,lv:20,need:[0,6],i:19.3,min:36,laps:71,hz:1.8,pit:14,purse:2800000,cm:30,tr:['t3r1','t3r2','t3r3','t3r4','t3r5','t3r6','t3r7','t3r8','t3r9','t3f'],d:'Every galactic track, 71 laps each. Start it before bed.'},
 {n:'Deep Space',cl:3,lv:23,need:[0,7],i:20.1,min:72,laps:96,hz:2.1,pit:14,purse:7000000,cm:60,tr:['t3r3','t3r6','t3r1','t3r9','t3r5','t3r2','t3r8','t3r4','t3r7','t3f'],d:'The long one. Ten races, 96 laps each, half a day out there.'}];
const cupCl=s=>(SER[s]||{}).cl||3,seasonOn=()=>!!(S&&(S.cup2||S.ng));
/* who drives for the other teams. Pros in the pro cups, locals in the smaller ones */
const TRV={1:['r1','r2','r3','r4','r5'],2:['r7','r8','r9','r10','r11']},tmR=(s,j)=>(TRV[cupCl(s)]||[])[j]||TEAMS[j].r;
const TEAMS=[{n:'Headline Racing',r:'r16',b:'r19',k:'city'},{n:'Interstate',r:'r17',b:'r10',k:'circuit'},{n:'Long Haul',r:'r18',b:'r11',k:'end'},{n:'Thackeray & Sons',r:'r20',b:'r13',k:'circuit'},{n:'House of Vale',r:'r22',b:'r21',k:'all'}];
const SPTS=[10,7,5,3,2,1],SSH=[1,.55,.35,.22,.14,.08],WRECK=4,ZI_=24.6,PCD=1.5;
const pro=()=>S.league==3,titles=()=>(S&&S.leg&&(S.ng?S.leg.tin:S.leg.ti))||0,serI=()=>Math.min(SER.length-1,titles()),serOpen=i=>titles()>=i&&lvl()>=SER[i].lv,champOpen=()=>titles()>=SER.length&&!S.cup3;
const PTY={circuit:'Fast circuit',city:'Technical',end:'Endurance',final:'Final'},tyL=m=>m.t==3?PTY[m.ty]:TYL[m.ty];
/* ---- your pit crew: three people, trained with cash and nothing else ---- */
const STF=[['t','Tyres',n=>'Stops take '+pitS(n)+' seconds'],['p','Recharge',n=>n?'Stints last '+4*n+'% longer':'Makes every stint longer'],['e','Engineer',n=>n?Math.round((1-.93**n)*100)+'% fewer spins':'Cuts the spins']];
const PCL=()=>S.ng?14:8,pcN=k=>(S.pcs||{})[k]||0,pitS=(n=pcN('t'))=>n<=8?26-2*n:Math.round(100*.92**(n-8))/10,pcC=k=>pcN(k)>=PCL()?0:Math.round(60000*1.65**pcN(k)/1000)*1000;
/* ---- who and what goes: one driver and one pro car, remembered. In space you can run two at once ---- */
const SLS=()=>S.sl=S.sl||[],/* a second team from tier 5 */slotN=()=>S.ng&&S.cleared?2:1,sv=()=>Math.min(slotN()-1,S.sv||0),ssAt=(k=sv())=>SLS().find(q=>q.k==k)||null,awayCar=f=>S.crew.some(c=>c.ssn&&c.car==f);
const proCars=(n=cupCl(S.sel3||0))=>owns().filter(f=>cls(f)==n&&!awayCar(f));
/* a quick driver who wrecks every other race is no use here, so spins count against them */
const ssVal=(c,f,q)=>score(c,f)-70*Math.max(0,spinOf(c,q.hz)*q.laps-1);
function entry(k=sv()){S.tm4=S.tm4||[{},{}];const T=S.tm4[k],q=SER[S.sel3||0]||SER[0],L=proCars(),C=S.crew.filter(c=>!c.ssn);if(!L.includes(T.car)||!T.cp)T.car=L.map(f=>[score(cur(),f),f]).sort((a,b)=>b[0]-a[0]).map(q=>q[1])[0]||'';
 if(!C.some(c=>c.id==T.id)||!T.pk)T.id=(T.car?C.filter(c=>fits(T.car,c.id)).sort((a,b)=>ssVal(b,T.car,q)-ssVal(a,T.car,q)):C)[0]?.id||'';return T}
const eDr=T=>S.crew.find(c=>c.id==T.id),proPt=f=>Object.values(carOf(f).eq).filter(p=>PBY[p]&&PBY[p].p&&(PBY[p].cl||1)==cls(f)).length;
/* share of a race they can do before they need to pit and recharge, and how often they lose it */
const stintOf=(c,f)=>clamp((.1+.0045*c.dr.stamina)*(1+(carStats(f).end-60)/400)*(CBY[c.id].w?1.2:1)*(1+.04*pcN('p')),.12,.8);
const spinOf=(c,hz)=>.085*(1-clamp(c.dr.focus/110,0,1))**1.6*hz*(CBY[c.id].e||1)*.93**pcN('e');
/* why you can't go yet, as a list of [done, words] */
const needS=q=>q.need[0]+(S.ng?NGT.need[SER.indexOf(q)]:0);
function checks(s=S.sel3||0,k=sv()){const T=entry(k),q=SER[s],c=eDr(T),n=T.car&&c?score(c,T.car):0,p=T.car?proPt(T.car):0,nd=needS(q),free=S.crew.filter(c=>!c.ssn).length;return[[n>=nd,`Score ${nd}`,T.car?'You have '+n:'No '+(S.ng?LGN()[cupCl(s)].toLowerCase()+' craft':'pro car')],[p>=q.need[1],`${q.need[1]} ${S.ng?LGN()[cupCl(s)].toLowerCase():'pro'} parts fitted`,'You have '+p],[free>1,'Two drivers at home','One goes, one runs the garage']]}
const purse=(s,k)=>Math.round(SER[s].purse*(S.ng?NGT.k:1)*SSH[k]*shopK()*cashK()/1000)*1000;
/* ---- the season itself ---- */
const r3=v=>Math.round(v*1000)/1000;
function makeSeason(s,T=entry(),seed=Math.floor(Math.random()*1e9),k=sv()){const q=SER[s],tr=q.tr.map(id=>RACES.find(t=>t.id==id)),c=eDr(T),car=carStats(T.car);
 const me={L:tr.map(t=>r3(lapTime(getTrack(t),car)/(pace(c.dr)*perk(c,t,T.car).m))),st:r3(stintOf(c,T.car)),sp:r3(spinOf(c,q.hz)),late:CBY[c.id].late||0,pit:pitS()};
 const rs=TEAMS.map((t,j)=>{const R=rng(seed+j*97),lift=[.9,.45,0,-.45,-.9][(j+s*2)%5];return{L:tr.map((x,k)=>{const v=rivals(q.i+lift+.1*k,seed%9973+j*31+k,[tmR(s,j)],s)[0];return r3(lapTime(getTrack(x),v.car)/pace(v.dr)/(1+(t.k==x.ty?.02:0))*1.003)}),st:r3(.33+R()*.1),sp:.017,late:0,pit:q.pit+Math.round(R()*4-2)}});
 return{v:4,s,k,f:ssF(),seed,car:T.car,id:T.id,o:[],t0:Date.now(),T:[me,...rs],tp:Math.max(0,...Object.values(carOf(T.car).eq).filter(p=>PBY[p]&&PBY[p].slot=='tyres').map(p=>PBY[p].p||0))}}
/* a season from before drivers went alone carries on with its first driver */
const ssV3=q=>({v:4,s:q.s,k:0,seed:q.seed,car:q.car,id:q.ids[0],o:[],t0:q.t0,tp:q.tp,T:q.T.map(t=>({L:t.L.map(l=>l[0]),st:t.st[0],sp:t.sp[0],late:t.late[0],pit:t.pit}))});
/* one long race. Drive until worn out, pit, recharge, go again. Every lap of every car, so any moment can be shown.
   Each car has its own run of luck, four draws a lap, so a call you make never changes anyone else's race, or a lap already done */
const SRC=new Map(),PUSH={m:1.026,w:1.5,sp:1.8};
function simRound(q,r){const od=(q.o||[]).filter(o=>o[0]==r),K=q.seed+':'+q.t0+':'+r+':'+od.join();if(SRC.has(K))return SRC.get(K);const N=SER[q.s].laps,ev=[],E=RACES.find(t=>t.id==SER[q.s].tr[r]).ty=='end'?.82:1;
 const C=q.T.map((t,i)=>{const X=rng(q.seed+r*7919+i*104729+13);let T=i*.5,en=1,sp=0,out=0,pu=0;const day=1+(X()-.5)*.02,cum=[0],eng=[1],md=[0],st=Math.max(4,Math.round(N*t.st*E));for(let l=1;l<=N;l++){const a=X(),b=X(),c=X(),d=X();let box=0;if(!i)for(const o of od)if(o[1]==l){if(o[2]=='b')box=1;else pu=o[2]=='p'?1:0}
   T+=t.L[r]*day*(1+.028*Math.max(0,1-en/.6))*(1+(a-.5)*.02)/(1+(l>N*.75?t.late:0))/(pu?PUSH.m:1);en-=(pu?PUSH.w:1)/st;
   if(b<t.sp*(en<.15?1.6:1)*(pu?PUSH.sp:1)){sp++;T+=5+c*3;ev.push([l,i,sp>=WRECK?'wreck':'spin',T]);if(sp>=WRECK){cum.push(T);eng.push(Math.max(0,en));md.push(pu);out=l;break}}
   if((en<=.001&&N-l>2||box)&&l<N){T+=t.pit+d*2-1;en=1;pu=0;ev.push([l,i,'pit',T])}cum.push(T);eng.push(Math.max(0,en));md.push(pu)}return{cum,eng,md,out,sp,T,st}});
 const ord=C.map((c,i)=>i).sort((a,b)=>(C[a].out?1e9-C[a].out*1e3:C[a].T)-(C[b].out?1e9-C[b].out*1e3:C[b].T));/* the clock runs to the rivals' finish, so your calls never move them */const o={C,ord,ev:ev.sort((a,b)=>a[3]-b[3]),end:Math.max(...C.slice(1).filter(c=>!c.out).map(c=>c.T),1)*1.01,N};if(SRC.size>40)SRC.clear();SRC.set(K,o);return o}
/* Short Season: 5% off the clock a level, down to half. Set when a season starts */
const ssF=()=>1-.05*lg('quick');
const ptsFor=(R)=>{const p=[];R.ord.forEach((i,k)=>p[i]=R.C[i].out?0:SPTS[k]);return p};
const ssDur=q=>SER[q.s].min*60*(q.f||1),ssLen=s=>SER[s].tr.length*SER[s].min*60*ssF(),ssLenQ=q=>SER[q.s].tr.length*ssDur(q),ssEl=q=>Math.max(0,(Date.now()-q.t0)/1000),ssOver=(q)=>q===undefined?!!S&&SLS().some(z=>ssOver(z)):!!q&&ssEl(q)>=ssLenQ(q);
/* where everyone is right now */
function ssNow(q){const el=ssEl(q),n=SER[q.s].tr.length,r=Math.min(n-1,Math.floor(el/ssDur(q))),f=Math.min(1,el/ssDur(q)-r),R=simRound(q,r),t=f*R.end;
 const C=R.C.map((c,i)=>{let l=0,h=c.cum.length-1;while(l<h){const m=(l+h+1)>>1;c.cum[m]<=t?l=m:h=m-1}const fin=l>=R.N,out=c.out&&l>=c.out,fr=fin||out?0:(t-c.cum[l])/((c.cum[l+1]||t+1)-c.cum[l]);return{i,l,p:l+fr,fin,out,en:c.eng[l],md:c.md[l],T:c.cum[l]}});
 const ord=C.slice().sort((a,b)=>a.out-b.out||(a.fin&&b.fin?R.C[a.i].T-R.C[b.i].T:b.p-a.p)).map(c=>c.i);
 return{r,f,R,t,C,ord,left:Math.max(0,ssLenQ(q)-el),ev:R.ev.filter(e=>e[3]<=t)}}
/* the table after so many rounds */
function ssTab(q,n){const p=q.T.map(()=>0),b=q.T.map(()=>0);for(let r=0;r<n;r++){const R=simRound(q,r);ptsFor(R).forEach((v,i)=>p[i]+=v);b[R.ord[0]]++}return p.map((v,i)=>({i,p:v,b:b[i]})).sort((a,c)=>c.p-a.p||c.b-a.b||a.i-c.i)}
const ssRes=q=>{const n=SER[q.s].tr.length,tab=ssTab(q,n),pos=tab.findIndex(t=>!t.i),rd=SER[q.s].tr.map((_,r)=>{const R=simRound(q,r);return R.C[0].out?9:R.ord.indexOf(0)}),wr=rd.filter(v=>v==9).length;return{tab,pos,rd,wr}};
const WFEE=.1,ssPay=q=>{const z=ssRes(q),g=purse(q.s,z.pos)*(titles()>q.s?.7:1),fee=Math.min(Math.round(g*.5),Math.round(z.wr*WFEE*(q.tp||0)/10)*10);return{...z,g:Math.round(g),fee,cred:Math.round(REPP[0]*[0,1,CK,CK3][cupCl(q.s)]*repK()*(SER[q.s].cm||[7,11,20,40][q.s])*[1,.6,.4,.28,.2,.12][z.pos])}};
/* how it's likely to go: run it a couple of dozen times */
let OK='',OV=null;
function ssOdds(s){const T=entry(),c=eDr(T);if(!T.car||!c)return null;const k=JSON.stringify([s,T,S.pcs,carOf(T.car),c.dr,S.leg.r]);if(k==OK)return OV;const P=[0,0,0,0,0,0];let w=0;const n=16;for(let i=0;i<n;i++){const q=makeSeason(s,T,i*7717+5);q.t0=i;const z=ssRes(q);P[z.pos]++;w+=z.wr}SRC.clear();let a=0,m=0;while(m<5&&(a+=P[m])<n/2)m++;OK=k;return OV={P,m,win:P[0]/n,w:w/n}}
/* someone has to mind the garage, in a car of their own. Hands the wheel over if this driver is in front */
function leave(c){if(c!==cur())return true;const i=S.crew.findIndex(x=>x!==c&&!x.ssn&&x.car);if(i>=0){pick(i);return c!==cur()}const h=S.crew.find(x=>x!==c&&!x.ssn),f=h&&owns().find(f=>f!=S.frame&&fits(f,h.id)&&!S.crew.some(q=>carFor(q)==f));if(!f)return false;assign(h,f);pick(S.crew.indexOf(h));return c!==cur()}
const offDuty=c=>{c.rest=0;delete c.job;if(S.two)for(const k in S.two)if(S.two[k]==c.id)S.two[k]=null;NM=null;BBK=''};
function ssStart(s){const k=sv(),T=entry(),c=eDr(T);if(ssAt(k)||!c||!serOpen(s)||checks(s).some(c=>!c[0]))return false;if(carFor(c)!=T.car)assign(c,T.car);if(carFor(c)!=T.car||!leave(c))return false;SLS().push(makeSeason(s,T,undefined,k));c.ssn=1;offDuty(c);T.pk=T.cp=0;SRC.clear();return true}
/* paid once, at the end. A wrecked set of tyres comes out of it */
function ssCollect(k){const q=k===undefined?SLS().find(q=>ssOver(q)):ssAt(k);if(!q||!ssOver(q))return null;const z=ssPay(q);S.cash+=z.g-z.fee;z.cw=z.cred;z.cred=addRep(z.cred);const nu=!z.pos&&titles()==q.s;if(nu)S.leg[S.ng?'tin':'ti']=q.s+1;const c=S.crew.find(c=>c.id==q.id);if(c){delete c.ssn;c.fresh=100;c.r+=SER[q.s].tr.length;c.w+=z.rd.filter(v=>!v).length}
 S.bl=typeof S.bl=='object'&&S.bl||{};{const k=cupCl(q.s);S.bl[k]=z.pos?(S.bl[k]||0)+1:0}S.sh=[{s:q.s,pos:z.pos,c:z.g-z.fee},...(S.sh||[])].slice(0,6);S.sl=SLS().filter(x=>x!==q);S.sel3=serI();NM=null;BBK='';return{...z,nu,s:q.s,q}}
/* a call from the pit wall. It counts from the next lap. Pushing lasts until the next stop, so nobody burns out while you're away */
function ssCall(c){const q=ssAt();if(!q||ssOver(q))return false;const n=ssNow(q),m=n.C[0],l=m.l+2;if(m.out||m.fin||l>=n.R.N)return false;q.o=(q.o||[]).filter(o=>!(o[0]==n.r&&o[1]>=l));q.o.push([n.r,l,c]);return true}
const ssMode=(q,n)=>{const o=(q.o||[]).filter(o=>o[0]==n.r&&o[1]>n.C[0].l).pop();return o?o[2]:n.C[0].md?'p':'s'};
/* ---- the Season page ---- */
const tmQ=(q,i)=>tmR(q.s,i-1),TNM=(q,i)=>i?TEAMS[i-1].n:S.name,TCL=(q,i)=>{const me=(q.car==S.frame?S.paint:(S.cars[q.car]||{}).paint)||S.paint;if(!i)return me;const v=RBY[tmQ(q,i)];return clash(me,v.c,20)?v.c2:v.c},TDR=(q,i)=>i?nk(tmQ(q,i)):fn(q.id);
const hm=s=>{s=Math.max(0,Math.ceil(s/60));return s>=60?Math.floor(s/60)+' h'+(s%60?' '+s%60+' min':''):s+' min'};
const mapP=(tr,w=300,h=150)=>{let a=1e9,b=1e9,c=-1e9,d=-1e9;for(let i=0;i<tr.N;i++){a=Math.min(a,tr.x[i]);c=Math.max(c,tr.x[i]);b=Math.min(b,tr.y[i]);d=Math.max(d,tr.y[i])}const s=Math.min((w-24)/(c-a),(h-24)/(d-b));return i=>[(tr.x[i]-(a+c)/2)*s+w/2,(tr.y[i]-(b+d)/2)*s+h/2]};
const spinW=v=>v<.6?['Rarely spins','gr']:v<1.5?['Spins sometimes','']:v<2.5?['Spins a lot','am']:['Will wreck tyres','rd'];
const teamSeg=()=>slotN()<2?'':`<div class="seg" role="group" aria-label="Team" style="margin:0 0 12px">${[0,1].map(k=>{const q=ssAt(k);return `<button class="${sv()==k?'on':''}" aria-pressed="${sv()==k}" data-a="steam" data-i="${k}">Team ${k+1}${q?ssOver(q)?', done':', '+fn(q.id):''}</button>`}).join('')}</div>`;
const SNM=()=>S.ng?'Space League':'Season';
function vSeason(){return teamSeg()+(ssAt()?ssLive():ssSetup())}
function ssSetup(){const s=S.sel3=clamp(S.sel3===undefined?serI():S.sel3,0,SER.length-1),q=SER[s],T=entry(),c=eDr(T),op=serOpen(s),done=titles()>s,ck=checks(s);
 hero(SNM(),titles()?`${titles()} of ${SER.length} cups won`:'One driver, one car, a long way');
 const od=T.car&&c&&op?ssOdds(s):null,w=c?spinW(spinOf(c,q.hz)*q.laps):null;
 return `<div class="cups" role="group" aria-label="Pick a cup">${SER.map((c,i)=>`<button class="${i==s?'on':''} ${titles()<i?'lk0':''}" aria-pressed="${i==s}" data-a="cup" data-i="${i}">${titles()>i?'<u>✓</u>':`<u>${i+1}</u>`}<b>${c.n.split(' ')[0]}</b></button>`).join('')}</div>
 <section class="b"><div class="row"><h2>${q.n}</h2><span class="dim">${q.tr.length} races, ${hm(ssLen(s))}</span></div><p class="dim" style="margin:4px 0 10px">${q.d}</p>
 <div class="s2"><div><span>Winner takes</span><b>${money(Math.round(purse(s,0)*(done?.7:1)))}</b></div><div><span>${od?'Likely finish':'Last place takes'}</span><b>${od?POSN[od.m]:money(Math.round(purse(s,5)*(done?.7:1)))}</b></div></div>
 ${!op?`<p class="note" style="margin:10px 0 0">${titles()<s?`Win the ${SER[titles()].n} to open this one.`:`Opens at level ${lvT(q.lv)}.`}</p>`:`<ul class="ck">${ck.map(c=>`<li class="${c[0]?'ok':''}"><i>${c[0]?'✓':'–'}</i><b>${c[1]}</b><span>${c[0]&&c[1]=='Two drivers at home'?'':c[2]}</span></li>`).join('')}</ul>`}</section>
 <section class="b"><h3>Who goes</h3><div class="tm3 t2">${c?`<button data-a="sdrv">${helm(c.id,44)}<b>${fn(c.id)}</b><em>${T.car?Math.round(q.laps*stintOf(c,T.car)):'?'} laps a stint</em><em class="${w[1]}">${w[0]}</em></button>`:'<button data-a="sheet" data-k="sdrv"><i>+</i><b>Driver</b></button>'}<button data-a="scar">${T.car?`<canvas class="sp" width="208" height="120" data-f="${T.car}"></canvas><b>${FRAMES[T.car].n.split(' ')[0]=='Le'?'Hypercar':FRAMES[T.car].n.replace(/^The /,'')}</b><em>${proPt(T.car)} of 7 ${S.ng?LGN()[cupCl(s)].toLowerCase():'pro'} parts</em>`:`<i>+</i><b>${S.ng?LGN()[cupCl(s)]+' craft':'Pro car'}</b><em>See cars</em>`}</button></div>
 <p class="dim sm" style="margin:10px 0 0">They drive until they're worn out, then pit and recharge. ${WRECK} spins in one race wrecks the tyres and that race is lost. They're away until the season ends, and you're paid at the finish.</p></section>${staffBox()}`}
const staffBox=()=>`<section class="b"><h3>Pit crew</h3>${STF.map(([k,t,d])=>{const n=pcN(k),p=pcC(k);return `<div class="upg"><div><h3>${t} <span class="dim">${n}</span></h3><p>${d(n)}${p?'. Next: '+d(n+1).toLowerCase():''}</p></div>${p?`<button class="btn" data-a="pitup" data-k="${k}" ${S.cash<p?'disabled':''}>${money(p)}</button>`:'<span class="dim sm">Full</span>'}</div>`}).join('')}</section>`;
const dockS=()=>{const q=ssAt();if(q)return ssOver(q)?goBtn('See the results','sres'):'';const s=S.sel3||0,ck=serOpen(s)&&checks(s);return !ck?'':ck.every(c=>c[0])?goBtn('Start, '+hm(ssLen(s)),'sgo'):ck.slice(0,2).some(c=>!c[0])?goBtn('Build the car','sbuild'):''};
const evW=(q,e,R)=>{const n=TDR(q,e[1]);/* everyone's clock is the leader's lap, so the feed always runs forward */let l=0;for(const c of R.C){let k=0;while(k<c.cum.length&&c.cum[k]<=e[3])k++;l=Math.max(l,k)}return['Lap '+Math.min(l,R.N),e[2]=='pit'?`${e[1]?TNM(q,e[1])+' pit':n+' pits and recharges'}`:e[2]=='wreck'?`${n} wrecks the tyres and is out`:`${n} spins`]};
function ssLive(){const q=ssAt(),c=SER[q.s];if(ssOver(q)){hero(SNM(),c.n+' is over');return `<section class="b"><h2>The ${c.n} is over</h2><p class="dim" style="margin:6px 0 0">${fn(q.id)} is back. See how it went and collect the money.</p></section>`}
 const n=ssNow(q),T=RACES.find(t=>t.id==c.tr[n.r]),tr=getTrack(T),P=mapP(tr);let d='';for(let i=0;i<tr.N;i+=3)d+=(i?'L':'M')+P(i).map(v=>v.toFixed(1)).join(' ');d+='Z';hero(SNM(),c.n+', race '+(n.r+1)+' of '+c.tr.length);
 return `<section class="b slv" data-r="${n.r}"><div class="row"><h2>${T.n}</h2><span class="dim" id="sl-l"></span></div><div class="smap"><svg viewBox="0 0 300 150" aria-hidden="true"><path d="${d}" fill="none" stroke="#2b3140" stroke-width="11" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="#505a6e" stroke-width="1.500" stroke-linejoin="round"/>${q.T.map((_,i)=>i).reverse().map(i=>`<circle id="sd${i}" r="${i?5:7.5}" fill="${TCL(q,i)}" stroke="${i?'#0b0d12':'#fff'}" stroke-width="2"/>`).join('')}</svg><div class="spos" id="sl-p"></div></div>
 <div class="sdr" id="sl-d"></div><div class="seg" id="sl-c" role="group" aria-label="Calls from the pit wall"></div><p class="dim sm" style="margin:6px 0 8px">Pushing is quicker but wears them out and risks a spin. It ends at the next stop. Left alone, they play it safe.</p><div class="stb" id="sl-t"></div><div class="sfe" id="sl-f"></div></section>
 <section class="b"><div class="row"><h3>Races</h3><span class="dim" id="sl-e"></span></div><div class="cal">${c.tr.map((id,i)=>{const t=RACES.find(t=>t.id==id),R=i<n.r?simRound(q,i):null,p=R?R.C[0].out?'Out':POSN[R.ord.indexOf(0)]:'';return `<div class="${i<n.r?'od2':i==n.r?'on':''}"><span>${i+1}</span><b>${t.n}</b><em class="${p=='1st'?'gr':p=='Out'?'rd':''}">${p||(i==n.r?'Now':PTY[t.ty])}</em></div>`}).join('')}</div></section>${staffBox()}`}
/* once a second: only what moves */
function seasonTick(){const q=S&&ssAt();if(!q||tab!='season'||RUN)return;const el=document.querySelector('.slv');if(!el){return}if(ssOver(q)||+el.dataset.r!=ssNow(q).r){render();return}
 const n=ssNow(q),c=SER[q.s],T=RACES.find(t=>t.id==c.tr[n.r]),tr=getTrack(T),P=mapP(tr),me=n.C[0],ld=n.C[n.ord[0]],pos=n.ord.indexOf(0);
 n.C.forEach(k=>{const e=$('#sd'+k.i),[x,y]=P(Math.floor((k.p%1)*tr.N)%tr.N);e.setAttribute('cx',x);e.setAttribute('cy',y);e.style.opacity=k.out||k.fin?.25:1});
 $('#sl-l').textContent='Lap '+Math.min(c.laps,ld.l+1)+' of '+c.laps;$('#sl-p').innerHTML=me.out?'<b class="rd">Out</b>':`<b>${pos+1}<small>${POSN[pos].slice(-2)}</small></b>`;$('#sl-e').textContent='Done in '+hm(n.left);
 const md=ssMode(q,n),off=me.out||me.fin||me.l+2>=c.laps,D=`${helm(q.id,40)}<div><b>${me.out?'Tyres wrecked, out of this one':me.fin?fn(q.id)+' brought it home':fn(q.id)+(md=='b'?' is coming in':md=='p'?' is pushing':' is driving')}</b><span class="tb"><i style="width:${Math.round(me.en*100)}%;background:${me.en<.25?'var(--am)':'var(--gr)'}"></i></span></div><em>${me.out||me.fin?'':Math.max(0,Math.ceil(me.en*n.R.C[0].st/(md=='p'?PUSH.w:1)))+' laps<br>to a stop'}</em>`,k=Math.round(me.en*50)+md+off+me.fin+me.out,dv=$('#sl-d');if(dv.dataset.k!=k){dv.dataset.k=k;dv.innerHTML=D;$('#sl-c').innerHTML=[['p','Push'],['s','Steady'],['b','Pit now']].map(([m,t])=>`<button class="${md==m?'on':''}" aria-pressed="${md==m}" data-a="scall" data-m="${m}" ${off?'disabled':''}>${t}</button>`).join('')}
 const tb=ssTab(q,n.r),pt=i=>tb.find(t=>t.i==i).p,gapT=k=>k.out?'Out':k.i==n.ord[0]?'Leads':(g=>g>=1?'+'+Math.floor(g)+' lap'+(g>=2?'s':''):'+'+(g*q.T[k.i].L[n.r]).toFixed(1))(ld.p-k.p);
 $('#sl-t').innerHTML=n.ord.map((i,k)=>`<div class="${i?'':'me'}"><span>${k+1}</span><u><i style="background:${TCL(q,i)}"></i></u><b>${esc(TNM(q,i))}<small>${TDR(q,i)}, ${gapT(n.C[i])}</small></b><em>${pt(i)}</em></div>`).join('');
 $('#sl-f').innerHTML=n.ev.slice(-3).reverse().map(e=>{const w=evW(q,e,n.R);return `<p class="${e[1]?'':'us'}"><span>${w[0]}</span>${w[1]}</p>`}).join('')}
/* the small strip on Home while they're away */
const ssStrip=()=>SLS().filter(q=>!ssOver(q)).map(q=>{const n=ssNow(q),p=n.ord.indexOf(0);return `<button class="sst" data-a="steam" data-i="${q.k}"><span><b>${SER[q.s].n}</b><em>Race ${n.r+1} of ${SER[q.s].tr.length}, ${n.C[0].out?'out of this one':'running '+POSN[p]}</em></span><b>${hm(n.left)}</b></button>`}).join('')+tripStrip();
/* where the season got away, from what happened in it */
const ssWhy=z=>{const q=z.q,n=SER[q.s].tr.length;let sp=0,g=0;for(let r=0;r<n;r++){const R=simRound(q,r),m=R.C[0];sp+=m.sp;if(!m.out)g+=(m.T-R.C[R.ord[0]].T)/R.N}g/=n;return z.wr?`${z.wr} wreck${z.wr>1?'s':''} cost you ${z.wr>1?'those races':'that race'}. Focus and an engineer stop the spins.`:sp*6/n/SER[q.s].laps>g*.5?`${sp} spins cost about ${sp*6} seconds. Focus and an engineer help.`:`You were ${Math.max(.1,g).toFixed(1)} s a lap off. The car needs more speed.`};
function ssResult(z){const q=z.q,c=SER[z.s];modal(`<div class="lvc"><p>${c.n}</p><div>${POSN[z.pos]}</div><p>${z.pos?z.pos<3?'On the podium. Win it to open the next one.':'Not yet. '+ssWhy(z):z.nu?z.s<SER.length-1?'The cup is yours for good. '+SER[z.s+1].n+' is next.':'You hold every cup. Zero has noticed.':'Won it again.'}</p></div>
 <div class="srd">${z.rd.map((v,i)=>`<span class="${v==9?'x':!v?'w':''}">${v==9?'Out':POSN[v]}</span>`).join('')}</div>
 <div class="win"><div class="row"><span>Prize money</span><span class="big">+${money(z.g)}</span></div>${z.fee?`<div class="row"><span>Tyre repairs, ${z.wr} wreck${z.wr>1?'s':''}</span><b class="rd">−${money(z.fee)}</b></div>`:''}<div class="row"><span>Street cred</span><b>+${z.cred.toLocaleString('en-AU')}${z.cw>z.cred?`, ${upWait().toLowerCase()} for more`:''}</b></div></div>
 <div class="stb">${z.tab.map((t,k)=>`<div class="${t.i?'':'me'}"><span>${k+1}</span><u><i style="background:${TCL(q,t.i)}"></i></u><b>${esc(TNM(q,t.i))}</b><em>${t.p}</em></div>`).join('')}</div><div style="height:12px"></div>${goBtn('Done','close')}`)}
function proCard(){if(S.ng){modal(`<div class="lvc"><p>You beat Velvet, again</p><div>Galactic</div></div><ul class="how lvl"><li><i>${IC.aero}</i><span><b>Tier 6</b>The quickest craft anyone has built, and the last tier there is</span></li><li><i>${IC.nos}</i><span><b>Space League</b>The last three cups need galactic craft, and the longest runs half a day</span></li><li><i>${IC.engine}</i><span><b>Velvet's Nightjar is yours</b>League legal and ready to race</span></li><li><i>${IC.drv}</i><span><b>Zero is up here too</b>Win every cup and he'll come out</span></li></ul>${goBtn('Go galactic','league','','data-n="3"')}`);return}modal(`<div class="lvc"><p>You beat Velvet</p><div>Pro</div></div><ul class="how lvl"><li><i>${IC.aero}</i><span><b>Seasons</b>On their own tab. Long races, back to back, that run while you're away</span></li><li><i>${IC.drv}</i><span><b>One driver, one car</b>They pit to recharge when they're worn out. Stamina means fewer stops, focus means fewer spins</span></li><li><i>${IC.engine}</i><span><b>Velvet's V12 is yours</b>The pros let it in. Pro parts cost a fortune, and you need some to enter</span></li><li><i>${IC.nos}</i><span><b>Cups are for good</b>Win one to open the next. Fresh starts keep them</span></li></ul>${goBtn('Go pro','league','','data-n="3"')}`)}
