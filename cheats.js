/* ===== cheat codes: type one as your garage name, or tap the logo five times. Found ones are remembered on this device ===== */
const CKEY='revrivals_codes',codes=()=>{try{return JSON.parse(localStorage.getItem(CKEY)||'[]')}catch(e){return[]}};
/* a garage that has been at it a while, parked at a level with a sensible second car */
const jump=(l,club_)=>{l=Math.max(l,lvl());S.races=Math.max(S.races,60);S.wins=Math.max(S.wins||0,25);S.tg=S.seenAuto=S.seenCars=1;S.lv=l;S.rep=Math.max(S.rep,REPL[l-1]+10);S.on=Math.max(S.on||0,4800);for(const q of S.crew)for(const k of DK)q.dr[k]=Math.max(q.dr[k],Math.min(CAP,club_?52+2*(l-8):25+5*l));if(S.crew.length<2&&l>=5)hireGuy(around()[0]);if(!S.owned.gti){S.owned.gti=1;(S.cars=S.cars||{}).gti={...kitFor('gti',Math.min(l,7),[],2),paint:SHOWC.gti,cos:{}}}fixCars(S);for(const q of S.crew){q.al=Math.max(2,q.al||0)}if(club_){S.cleared=1;S.licSeen=1;S.clubAt=S.clubAt||4800;if(!S.owned.ghost){S.owned.ghost=1;S.cars.ghost={...GKIT(),paint:RBY.r6.c,cos:{}}}assign(cur(),'ghost');flip(2)}S.board=[];NM=null};
const CODES={
 GHOST:['Straight to the club, in Ghost\'s car',()=>{jump(8,1);S.cash=Math.max(S.cash,5000)}],
 VELVET:['Level 15, ready to race Velvet',()=>{jump(15,1);if(!S.owned.proto){S.owned.proto=1;S.cars.proto={...kitFor('proto',15,[],3),paint:SHOWC.proto,cos:{}}}assign(cur(),'proto');S.cash=Math.max(S.cash,80000)}],
 ZERO:['Into the pro scene, in Velvet\'s car',()=>{jump(16,1);S.cup2=S.proSeen=1;S.leg.vel=1;S.owned.velvet=1;S.cars.velvet={...kitFor('velvet',15,['aero','cooling']),paint:RBY.r15.c,cos:{}};for(const q of S.crew)for(const k of DK)q.dr[k]=Math.max(q.dr[k],Math.min(CAP,64));assign(cur(),'velvet');flip(3);S.cash=Math.max(S.cash,150000)}],
 TOPDOG:['Up one level',()=>{const l=Math.min(30,lvl()+1);if(l>8&&!S.cleared)return'Beat Ghost first, or use his name';if(l>20&&!S.cup2)return'Beat Velvet first, or use a champion\'s name';S.lv=l;S.rep=Math.max(S.rep,REPL[l-1]);S.races=Math.max(S.races,1);S.board=[];NM=null}],
 LUNCHMONEY:['$10,000',()=>{S.cash+=10000}],
 JACKPOT:['$100,000',()=>{S.cash+=100000}],
 FASTFWD:['4× speed in races',()=>{S.leg.kit.ff=1}],
 TELEPORT:['Skip on every track',()=>{S.leg.runs=Math.max(2,S.leg.runs);const w=wonL();for(const t of RACES)w[t.id]=1}],
 PRAWNSTAR:['Every rare part on sale',()=>{for(const d of SPON)S.sp.sg[d.id]=1;S.sp.off=[]}],
 WARDROBE:['Every sponsor look',()=>{S.sp.own=SPON.map(d=>d.id)}],
 NAPTIME:['Eight hours away, right now',()=>{S.races=Math.max(S.races,1);AW=awNew();AW.shut=true;AW.t=28800;offRun(28800,1);return 0}],
PITSTOP:['Brings home everyone who\'s away',()=>{if(!S.crew.some(c=>c.ssn))return'Nobody is away';for(const q of SLS())q.t0=Date.now()-ssLen(q.s)*1000-1000;for(const c of S.crew)if(c.trip)c.trip.t0=Date.now()-c.trip.d*1000-1000;return 0}],
 HOVERBOARD:['Straight to space, with your cash and drivers',()=>{if(S.ng)return'Already up here';if(launchBlock())return'Bring everyone home first';S.races=Math.max(S.races,60);S.cup3=1;S.tg=S.seenAuto=1;launch()}],
 DEJAVU:['10 points for permanent bonuses',()=>{S.leg.pts+=10}],
 HOTPINK:['The old paint job',()=>{S.paint='#ff2e93'}]};
/* returns what happened, or null if it isn't a code */
function cheat(t){const k=String(t||'').toUpperCase().replace(/[^A-Z]/g,''),c=CODES[k];if(!c||!S)return null;const r=c[1]();const f=codes();if(!f.includes(k))try{localStorage.setItem(CKEY,JSON.stringify([...f,k]))}catch(e){}BBK='';save();return typeof r=='string'?r:c[0]}
const codeSheet=msg=>shHead('Codes')+`<div class="row" style="gap:8px;margin:4px 0 6px"><input class="cin" id="cin" maxlength="16" placeholder="Type a code" autocomplete="off" autocapitalize="characters" spellcheck="false" aria-label="Code"><button class="btn wh" data-a="code">Use</button></div><p class="${msg&&msg[1]?'gr':'dim'}" role="status">${msg?esc(msg[0]):'Your garage name works too.'}</p>${codes().filter(k=>CODES[k]).map(k=>`<button class="set" data-a="code" data-c="${k}"><span><b>${k}</b><em>${CODES[k][0]}</em></span><b>Use</b></button>`).join('')}<p class="dim">${(n=>n?n+' more to find.':'You found the lot.')(Object.keys(CODES).length-codes().filter(k=>CODES[k]).length)}</p>`;
