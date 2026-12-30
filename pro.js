/* ===== act 3: championship seasons. Six rounds against the same three rivals, most points wins.
   A title is yours for good, so a fresh start picks up at the next series ===== */
const SER=[
 {n:'Challenge Series',lv:15,i:16.2,tm:[['Headline Racing','r16','r19'],['Long Haul','r17','r18']],d:'Six rounds, three teams, one table.'},
 {n:'Masters Series',lv:18,i:19.5,tm:[['Thackeray & Sons','r20','r17'],['Night Shift','r18','r16']],d:'Quicker cars and longer memories.'},
 {n:'World Series',lv:22,i:22.9,tm:[['House of Vale','r22','r20'],['Slipstream Lab','r21','r19']],d:'The best there are. Zero is watching.'}];
/* both cars score. Three teams of two on the grid, yours included */
const SPTS=[10,7,5,3,2,1],serRv=s=>{const[a,b]=SER[s].tm;return[a[1],b[1],a[2],b[2]]},ZI_=25.4,PCD=1.5;
const pro=()=>S.league==3,titles=()=>(S&&S.leg&&S.leg.ti)||0,serI=()=>Math.min(2,titles()),serOpen=()=>titles()<3&&lvl()>=SER[serI()].lv,champOpen=()=>titles()>=3&&!S.cup3;
/* two of each kind of road, shuffled, never the same kind twice running */
function newSea(s=serI()){const by=k=>{const a=RACES.filter(t=>t.t==3&&t.ty==k);for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a.slice(0,2).map(t=>t.id)};const P=[by('circuit'),by('city'),by('end')],o=[];for(let r=0;r<2;r++){const k=[0,1,2].sort(()=>Math.random()-.5);if(r&&P[k[0]][0]&&k[0]==o.lk)k.reverse();for(const i of k)o.push(P[i][r]);o.lk=k[2]}
 return{v:2,s,r:0,me:0,p:[0,0],cal:[...o]}}
const sea=()=>S.sea&&S.sea.v==2&&S.sea.s==serI()?S.sea:(S.sea=newSea());
function seaMatch(){const q=sea(),T=RACES.find(t=>t.id==q.cal[q.r]);return{...T,tid:T.id,id:'sea'+q.s+q.r,rv:serRv(q.s),boss:false,life:99,kd:'sea',tw:null}}
const seaCash=(s,k)=>Math.round(payOf({t:3,idx:SER[s].i})*[5,1.8,.8][k]*shopK()*cashK()/100)*100;
/* you first on level points: it's your garage */
const seaTab=(q=sea())=>[{id:'me',p:q.me},...q.p.map((p,id)=>({id,s:q.s,p}))].sort((a,b)=>b.p-a.p||(a.id=='me'?-1:b.id=='me'?1:0));
/* after a round. ord: finishing ids, yours is 'me' */
function seaDone(ord){const q=sea();ord.forEach((id,i)=>{if(id=='me')q.me+=SPTS[i];else{const t=SER[q.s].tm.findIndex(t=>t.includes(id));if(t>=0)q.p[t]+=SPTS[i]}});q.r++;const out={s:q.s,r:q.r,tab:seaTab(q),end:q.r>=q.cal.length};
 if(out.end){const k=out.tab.findIndex(t=>t.id=='me');out.pos=k;out.cash=seaCash(q.s,k);S.cash+=out.cash;if(!k)S.leg.ti=Math.max(titles(),q.s+1);S.sea=null}return out}
const seaRows=t=>`<div class="stb">${t.map((q,i)=>{const me=q.id=='me',T=me?null:SER[q.s].tm[q.id],m=me?mateOf({t:3}):0;return `<div class="${me?'me':''}"><span>${i+1}</span><u>${me?`<i style="background:${S.paint}"></i>${m?`<i style="background:${carOf(m.car).paint}"></i>`:''}`:T.slice(1).map(v=>`<i style="background:${RBY[v].c}"></i>`).join('')}</u><b>${me?esc(S.name):T[0]}<small>${me?fn(cur().id)+(m?' and '+fn(m.id):''):T.slice(1).map(nk).join(' and ')}</small></b><em>${q.p}</em></div>`}).join('')}</div>`;
/* the season on the Rivals page: the table, and which roads are left to pick a car for */
function seaCard(){if(titles()>=3)return'';const s=SER[serI()],o=serOpen(),q=sea();
 return `<section class="b sea"><div class="row"><h2>${s.n}</h2><span class="dim">${o?`Round ${q.r+1} of 6`:'Level '+s.lv}</span></div><p class="dim" style="margin:2px 0 8px">${o?'':'Opens at level '+s.lv+'. '}${s.d}${titles()?' Titles won: '+SER.slice(0,titles()).map(q=>q.n.split(' ')[0]).join(' and ')+'.':''} Winner takes ${money(seaCash(serI(),0))}.</p>${seaRows(seaTab(q))}<div class="cal">${q.cal.map((id,i)=>{const T=RACES.find(t=>t.id==id),h=S.crew.find(c=>carFor(c)&&cls(carFor(c))==3&&homeK(carFor(c),T));return `<div class="${i<q.r?'od':i==q.r&&o?'on':''}"><span>${i+1}</span><b>${T.n}</b><em>${h&&i>=q.r?`<span class="hmt">${fn(h.id)}’s road</span>`:tyL(T)}</em></div>`}).join('')}</div></section>`}
/* a new driver never asks to go pro: they take a pro car you own */
const PTY={circuit:'Fast circuit',city:'Technical',end:'Endurance',final:'Final'},tyL=m=>m.t==3?PTY[m.ty]:TYL[m.ty];
function proCard(){modal(`<div class="lvc"><p>You beat Velvet</p><div>Pro</div></div><ul class="how lvl"><li><i>${IC.aero}</i><span><b>Championship seasons</b>Six rounds, three teams, one points table. Both your cars score. Win three series to reach Zero</span></li><li><i>${IC.engine}</i><span><b>Velvet's V12 is yours</b>The pros let it in. Four new cars to save for</span></li><li><i>${IC.drv}</i><span><b>Send two cars</b>Every road suits someone. Any driver can take a pro car</span></li><li><i>${IC.nos}</i><span><b>Titles are for good</b>Fresh starts keep them, so you carry on at the next series</span></li></ul>${goBtn('Go pro','league','','data-n="3"')}`)}
