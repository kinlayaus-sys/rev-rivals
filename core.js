'use strict';
/* ===== helpers ===== */
const $=s=>document.querySelector(s);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const money=n=>{const a=Math.abs(n);for(const[k,u]of[[1e15,'Q'],[1e12,'T'],[1e9,'B'],[1e7,'M']])if(a>=k)return'$'+(n/(k==1e7?1e6:k)).toFixed(1).replace(/\.0$/,'')+u;return'$'+Math.round(n).toLocaleString('en-AU')};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function rng(seed){let a=seed>>>0;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const hash=(x,y)=>((x*73856093)^(y*19349663)^(x*y*83492791))>>>0;
const hex=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];
const mix=(a,b,t)=>{const A=hex(a),B=hex(b);return '#'+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,'0')).join('')};

/* ===== data ===== */
const STATS=['spd','acc','grip','aero','end','brk'];
const SL={spd:'TOP SPEED',acc:'ACCELERATION',grip:'GRIP',aero:'AERO',end:'ENDURANCE',brk:'BRAKES'};
const SLOTS=[['engine','Engine'],['tyres','Tyres'],['susp','Suspension'],['aero','Aero'],['brakes','Brakes'],['cooling','Cooling & Fuel'],['nos','Nitro Kit']];
const FRAMES={
 hatch:{n:'Kei Hatch',p:0,lv:1,len:8,win:[4,5],bed:0,s:{spd:28,acc:33,grip:34,aero:18,end:30,brk:22},d:'Tiny, cheap and zippy. Everyone starts here.'},
 kei2:{hid:1,n:'Second-hand Kei',p:500,lv:2,len:8,win:[4,5],bed:0,s:{spd:28,acc:33,grip:34,aero:18,end:30,brk:22},d:'Someone else\'s Kei Hatch.'},
 /* the import. Still called gti inside, so old garages keep theirs */
 gti:{hm:'city',kind:'Import',n:'Import Coupe',p:2400,lv:3,tag:'HANDLING',len:9,win:[4,6],bed:0,s:{spd:46,acc:56,grip:50,aero:26,end:38,brk:44},d:'Cheap to build and corners early. Big power comes late.'},
 muscle:{hm:'end',kind:'Muscle',n:'Muscle Coupe',p:2800,lv:3,tag:'TOP SPEED',len:11,win:[5,7],bed:0,s:{spd:68,acc:60,grip:44,aero:25,end:37,brk:35},d:'Big power early. Costs more to make it turn.'},
 ghost:{n:"Ghost's Wedge",p:0,lv:99,slip:1,cl:2,tag:'PINK SLIP',tm:1.2,cg:1.25,am:1.4,len:10,win:[4,6],bed:0,s:{spd:44,acc:55,grip:50,aero:44,end:34,brk:46},d:'Free car, dear parts. Tyres and aero suit it best.'},
 wedge:{hm:'circuit',kind:'Exotic',n:'Exotic Wedge',p:3400,lv:3,tag:'ACCELERATION',len:10,win:[4,6],bed:0,s:{spd:50,acc:60,grip:45,aero:42,end:32,brk:40},d:'Dear to build. The quickest of the three once it is done.'},
 /* act 2, the club. cl:2 means faster everywhere: cg is cornering, tm is top speed */
 sedan:{hm:'end',n:'City Sedan',p:7000,lv:7,cl:2,tag:'HANDLING',tm:1.2,cg:1.25,am:1.4,len:11,win:[4,6],bed:0,s:{spd:50,acc:46,grip:52,aero:34,end:48,brk:47},d:'The cheapest club car to build. Brakes and cooling come early.'},
 rally:{hm:'city',n:'Rally Hatch',p:11500,lv:9,cl:2,tag:'ACCELERATION',tm:1.2,cg:1.25,am:1.4,len:9,win:[4,6],bed:0,s:{spd:46,acc:74,grip:52,aero:36,end:43,brk:47},d:'Suspension and boost come early. Aero is dear.'},
 gt:{hm:'circuit',n:'Grand Tourer',p:17000,lv:12,cl:2,tag:'TOP SPEED',tm:1.2,cg:1.25,am:1.4,len:11,win:[4,6],bed:0,s:{spd:74,acc:54,grip:48,aero:44,end:46,brk:42},d:'Huge engines early. Brakes and suspension cost more.'},
 proto:{n:'Track Prototype',p:38000,lv:14,cl:2,tag:'HANDLING',tm:1.2,cg:1.25,am:1.4,len:11,win:[4,6],bed:0,s:{spd:56,acc:62,grip:66,aero:62,end:38,brk:58},d:'Aero and suspension come cheap. Everything else is dear.'},
 velvet:{n:"Velvet's V12",p:0,lv:99,slip:2,cl:2,tag:'PINK SLIP',tm:1.2,cg:1.25,am:1.4,len:11,win:[4,6],bed:0,s:{spd:78,acc:74,grip:68,aero:60,end:44,brk:60},d:'Won from Velvet. The quickest thing in the city, and it knows it.'}
};
/* some drivers turn up with a car of their own. Nobody else gets the keys */
const SIG={maeve:['gt','Straight Shooter','circuit'],lou:['sedan','Long Hauler','end'],ines:['proto','Ice Box','circuit'],sunny:['rally','Pizza Rocket','city'],dex:['gt','Main Event','city'],nan:['sedan','Retirement Plan','end']};
for(const k in SIG)FRAMES['x_'+k]={...FRAMES[SIG[k][0]],hm:SIG[k][2],n:SIG[k][1],p:0,lv:99,own:k,tm:1.2,cg:1.25,am:1.4,s:{spd:53,acc:59,grip:53,aero:42,end:46,brk:46}};
/* and the street car they drove before that. Whoever joins you first brings this one */
const SIG1={maeve:['muscle','Quarter Miler','circuit'],lou:['gti','Milk Run','end'],ines:['wedge','Cold Front','circuit'],sunny:['gti','Extra Cheese','city'],dex:['wedge','Showreel','city'],nan:['muscle','Sunday Best','end']};
for(const k in SIG1)FRAMES['y_'+k]={...FRAMES[SIG1[k][0]],hm:SIG1[k][2],n:SIG1[k][1],p:0,lv:99,own:k,s:{spd:52,acc:56,grip:47,aero:32,end:36,brk:40}};
let _pl=[];
const P=(slot,id,n,p,u,s,d)=>_pl.push({slot,id,n,p:Math.round(p*(1+p/400)*(1+.15*u)/10)*10,u,s,d});
P('engine','engine0','Stock Motor',0,0,{},'Whatever came with the car.');
P('engine','engine1','Tuned ECU',160,0,{spd:8,acc:8},'A cheeky remap. More power everywhere.');
P('engine','engine2','Turbo Kit',420,2,{spd:16,acc:16,end:-4},'Big power, a bit hard on the engine.');
P('engine','engine3','Torquey V6 Swap',520,3,{spd:12,acc:12,end:6},'Strong and tough. Easy on the engine.');
P('engine','engine4','Built V8',860,5,{spd:26,acc:26,end:-8},'Maximum noise. Maximum power.');
P('tyres','tyres0','Road Tyres',0,0,{},'Budget rubber.');
P('tyres','tyres1','Sport Tyres',140,0,{grip:8},'Sticky street rubber. A solid first upgrade.');
P('tyres','tyres2','Touring Tyres',150,1,{grip:9,end:6},'Cheap, tough and long lasting.');
P('tyres','tyres3','Endurance Compound',280,3,{grip:13,end:10},'Hard-wearing. Great for long races.');
P('tyres','tyres4','Semi-Slicks',380,5,{grip:18,end:-4},'Huge grip. Wears out quick.');
P('susp','susp0','Stock Springs',0,0,{},'Soft and bouncy.');
P('susp','susp1','Lowering Springs',120,0,{grip:4},'Firms things up a little.');
P('susp','susp2','Street Dampers',260,2,{grip:8},'Keeps the tyres planted over bumps.');
P('susp','susp3','Coilovers',320,4,{grip:10,brk:2},'Stiff and sharp.');
P('susp','susp4','Active Suspension',700,7,{grip:8,aero:4,brk:4},'Clever and expensive. Good everywhere.');
P('aero','aero0','Stock Body',0,0,{},'Smooth enough.');
P('aero','aero1','Lip Spoiler',100,0,{aero:6,grip:1},'A little downforce for a little money.');
P('aero','aero2','GT Wing',300,2,{aero:14,spd:-3},'Big wing. Helps at high speed.');
P('aero','aero3','Roof Scoop',200,3,{aero:6,end:8},'Feeds the engine and keeps it cool.');
P('aero','aero4','Underbody Diffuser',600,5,{aero:22},'Glues the car to the road.');
P('brakes','brakes0','Stock Brakes',0,0,{},'They stop. Eventually.');
P('brakes','brakes1','Sport Pads',100,0,{brk:8},'Bite harder.');
P('brakes','brakes2','Big Brake Kit',320,3,{brk:16,end:2},'Late braking into corners.');
P('brakes','brakes3','Carbon Ceramics',500,7,{brk:28},'Race-grade stopping power.');
P('cooling','cooling0','Stock Cooling',0,0,{},'Fine for a Sunday drive.');
P('cooling','cooling1','Big Radiator',120,0,{end:10},'Keeps things cool when the race drags on.');
P('cooling','cooling2','Long-Range Tank',240,3,{end:18,acc:-1},'Fewer worries on long runs. A bit heavy.');
P('cooling','cooling3','Oil Cooler + Intercooler',500,6,{end:22,acc:6},'Cooler engine, more power, longer life.');
P('nos','nos0','Stock Bottle',0,0,{},'A small bottle. Slow to refill.');
_pl[_pl.length-1].nos={fill:70,boost:.24,dur:6};
P('nos','nos1','Hot Shot Kit',150,1,{},'Refills faster and hits harder.');
_pl[_pl.length-1].nos={fill:62,boost:.25,dur:6};
P('nos','nos2','Dual Stage System',400,3,{},'Big boost with a quick refill.');
_pl[_pl.length-1].nos={fill:54,boost:.265,dur:6.4};
P('nos','nos3','Pro Purge Rig',800,5,{},'Race-spec nitrous. Refills fast, burns long.');
_pl[_pl.length-1].nos={fill:47,boost:.28,dur:6.8};
/* club parts only fit club cars, and street parts only fit street cars */
const P2=(slot,n,nm,p,u,s,d,nos)=>{_pl.push({slot,id:slot+'C'+n,n:nm,p,u,s,d,cl:2});if(nos)_pl[_pl.length-1].nos=nos};
P2('engine',1,'Race ECU',2400,6,{spd:9,acc:9},'Mapped on a proper rolling road.');P2('engine',2,'Sequential Gearbox',5200,9,{spd:15,acc:15,end:4},'Shifts before you finish thinking about it.');P2('engine',3,'Race V6',10500,12,{spd:21,acc:21},'Revs like it is angry with you.');P2('engine',4,'Twin-Turbo V8',20000,14,{spd:30,acc:30,end:-5},'More power than the class strictly allows.');
P2('tyres',1,'Track Tyres',2200,6,{grip:9},'Warm them up and they stick.');P2('tyres',2,'Slicks',5000,9,{grip:15,end:-3},'No tread, no worries.');P2('tyres',3,'Enduro Slicks',8800,11,{grip:19,end:8},'Fast on lap one and on lap six.');P2('tyres',4,'Qualifying Slicks',17000,13,{grip:25,end:-6},'Glue, basically.');
P2('susp',1,'Adjustable Dampers',1800,6,{grip:5},'Set it up for tonight\'s track. Today\'s, sorry.');P2('susp',2,'Double Wishbones',4600,10,{grip:9,brk:3},'Keeps the tyres flat on the road.');P2('susp',3,'Pushrod Suspension',9800,13,{grip:11,aero:5},'Looks like a science project. Works like one.');P2('susp',4,'Active Ride',18000,15,{grip:13,aero:7,brk:6},'The car thinks for itself.');
P2('aero',1,'Front Splitter',1800,6,{aero:8},'Nose down, tail tidy.');P2('aero',2,'Club Wing',4200,8,{aero:15,spd:-1},'The biggest one the rules allow.');P2('aero',3,'Flat Floor',9200,11,{aero:21,grip:2},'Sucks the car onto the road.');P2('aero',4,'Full Aero Kit',18000,13,{aero:31},'Splitter, floor, wing, the lot.');
P2('brakes',1,'Race Pads',1500,6,{brk:9},'Useless cold. Brilliant hot.');P2('brakes',2,'Six-Pot Calipers',4000,9,{brk:16},'Six pistons a corner.');P2('brakes',3,'Carbon Discs',8800,12,{brk:24},'They glow, and that is a good thing.');P2('brakes',4,'Brake-by-Wire',15000,14,{brk:33},'Stops before you ask.');
P2('cooling',1,'Race Radiator',1500,6,{end:11},'Keeps its head on hot days.');P2('cooling',2,'Endurance Tank',3800,10,{end:18},'Goes long.');P2('cooling',3,'Dry Sump',8200,13,{end:22,acc:6},'Oil stays put, engine stays happy.');P2('cooling',4,'Full Cooling Pack',14000,15,{end:30,acc:11},'Never gets tired.');
P2('nos',1,'Club Kit',2600,8,{},'Refills quicker than the street stuff.',{fill:58,boost:.26,dur:6.2});P2('nos',2,'Direct Port',7200,11,{},'Straight into the engine.',{fill:50,boost:.28,dur:6.6});P2('nos',3,'Works Bottle',14000,12,{},'Big, blue and barely approved.',{fill:42,boost:.3,dur:7});
const PARTS=_pl,PBY=Object.fromEntries(PARTS.map(p=>[p.id,p]));
const upCost=(p,lv)=>Math.round(p.p*(lv==1?.6:.9)/10)*10;
let CAP=70;/* a permanent bonus can lift it */const spp=v=>30+3*v;
const DR={skill:['Skill','Raw pace. Faster everywhere.'],focus:['Focus','Fewer mistakes and spin-outs.'],stamina:['Stamina','Resists the late-race fade in long races.'],nerve:['Nerve','Cool under pressure in the final laps.']};
const AR={all:{spd:1,acc:1,grip:1,aero:1,end:1,brk:1},power:{spd:1.4,acc:1.15,grip:.9,aero:1,end:.9,brk:.95},grip:{spd:.9,acc:.95,grip:1.3,aero:1.05,end:1,brk:1.1},brake:{spd:.9,acc:1.05,grip:1.05,aero:1,end:1,brk:1.45},mara:{spd:.92,acc:.9,grip:1,aero:.9,end:1.45,brk:1},aero:{spd:.95,acc:1.05,grip:1.05,aero:1.45,end:.9,brk:1}};
const PRZ=[1,.68,.45,.27,.15,.07],REPP=[100,40,18,8,3,0],/* last place never earns cred */repP=(pos,n=6)=>pos>=n-1&&n>1?0:REPP[pos],REPL=[0,150,450,1150,2500,4700,7500,12000,17000,24000,34000,47000,64000,86000,114000,149000,192000,244000,306000,379000,470000,585000,725000,900000,1110000,1360000,1660000,2010000,2420000,2900000];
const lvOf=r=>{let l=0;for(let i=0;i<REPL.length;i++)if(r>=REPL[i])l=i;return l+1};
const POSN=['1st','2nd','3rd','4th','5th','6th'];
/* persistent street rivals: reused across races so they become rivals */
const RIV=[
 {id:'r0',lv:2,n:'Drift Dan',tag:'Sideways Specialist',a:'brake',c:'#8fd42a',c2:'#2f8f46',fr:'muscle',m:1.0,q:['Grip is for cowards.','I only go sideways.','Nice line. Boring, but nice.']},
 {id:'r1',lv:1,n:'Neon Nina',tag:'Night Shift Queen',a:'grip',c:'#ff2e94',c2:'#9b5cff',fr:'wedge',m:1.03,q:['Pink slip? Nah. Just bragging rights.','Catch me if you can.','You drive like you have somewhere to be. Slowly.']},
 {id:'r2',lv:1,n:'Rusty Ray',tag:'Old Banger Hero',a:'all',c:'#c4622d',c2:'#ead9b5',fr:'hatch',m:.97,q:['This old Kei has seen things.','Old school beats new school.','Stuck behind a rust bucket!']},
 {id:'r3',lv:3,n:'Tank Torres',tag:'Straight Line Bully',a:'power',c:'#d81e2c',c2:'#33343d',fr:'muscle',m:1.03,q:['Corners are just suggestions.','Hear that engine? That is your doom.','Brakes are for the weak.']},
 {id:'r4',lv:4,n:'Marathon Mel',tag:'Never gets tired',a:'mara',c:'#1fc7a0',c2:'#3b7bff',fr:'gti',m:1.0,q:['I get faster when you get tired.','Long races are my favourite.','Slow and steady. Mostly steady.']},
 {id:'r5',lv:1,n:'Wing Nut Wes',tag:'Loves big wings',a:'aero',c:'#ffd23f',c2:'#f4f1ff',fr:'gti',m:.99,q:['Look at my wing. Look at it.','Aero is everything.','You can not see me. I am too low.']},
 {id:'r6',lv:99,n:'Kenji "Ghost" Mori',tag:'Rookie Cup Champ',a:'grip',c:'#2ee6fe',c2:'#f4f1ff',fr:"wedge",m:.99,q:['Beat me and you earn the next tier.','Nobody has caught me this season.','I have been waiting for you.']},
 {id:'r7',t:2,lv:8,n:'Moana Quick',tag:'Two-time city champ',a:'grip',c:'#0fa3a3',c2:'#f4f1ea',fr:'sedan',m:1.0,q:['I brought a team. You brought a hatchback.','We have a van just for snacks.','Mind the paint, it is new.']},
 {id:'r8',t:2,lv:8,n:'Tilly Smokes',tag:'Rally school dropout',a:'brake',c:'#ff8fb1',c2:'#5b2a86',fr:'rally',m:.98,q:['Is this the slow lane?','I learnt on gravel. This is cheating.','Do you need a map?']},
 {id:'r9',t:2,lv:8,n:'Pip Okafor',tag:'Runs on spreadsheets',a:'all',c:'#f2b705',c2:'#1d3557',fr:'rally',m:.99,q:['My model gives you eleven per cent.','Your data is embarrassing.','I have a chart about you.']},
 {id:'r10',t:2,lv:8,n:'Big Vern Halloran',tag:'Owns the car yard',a:'power',c:'#1f4fa8',c2:'#e8d8b0',fr:'gt',m:1.01,q:['I will give you two grand for it.','Money cannot buy speed. I checked. It can.','Nice car. Is it a rental?']},
 {id:'r11',t:2,lv:8,n:'Saskia Bright',tag:'Never misses an apex',a:'mara',c:'#dfe4ea',c2:'#e4572e',fr:'sedan',m:1.0,q:['Breathe. You are holding the wheel wrong.','I do this for a living. You can tell.','Consistency is not boring. You are.']},
 {id:'r12',t:2,lv:10,n:'Dice Delgado',tag:'Gambles on everything',a:'power',c:'#6d28d9',c2:'#ffb703',fr:'gt',m:1.02,q:['I bet the house on this. Not my house.','Double or nothing?','Lucky socks on. Sorry in advance.']},
 {id:'r13',t:2,lv:11,n:'Hugo Pemberton',tag:'Daddy bought the team',a:'aero',c:'#14532d',c2:'#d4af37',fr:'proto',m:1.02,q:['Do you know who my father is?','I had it flown in.','One simply does not get overtaken.']},
 {id:'r14',t:2,lv:13,n:'Ada Lindqvist',tag:'Ex-factory driver',a:'brake',c:'#38bdf8',c2:'#0f172a',fr:'proto',m:1.03,q:['I am told you are promising.','You brake where I accelerate.','Good. Someone to lap.']},
 {id:'r15',t:2,lv:99,nk:'Velvet',n:'Vesna “Velvet” Kral',tag:'Runs the club',a:'grip',c:'#7a1030',c2:'#f4f1ea',fr:'velvet',m:1.0,q:['Darling, you are in my parking spot.','I built this club. I can close it.','Do try to make it interesting.']}];
const BAN={
 r0:{bp:['Bye. Send my regards to fourth.','You brake like a learner.','Watch the master slide past!','Smoke and mirrors, mate.','Too tidy. You need more angle.'],bl:['Hah, lucky. I was cooking the tyres.','You will not keep that up.','Save it, I will go past sideways later.']},
 r1:{bp:['See you at the finish, rookie.','Too slow, sweetheart.','Neon never waits.','Was that you? I thought it was parked.','Mirror, signal, goodbye.'],bl:['Okay, that was clean. Annoying.','Do not get comfortable.','Rude! I am taking that back.']},
 r2:{bp:['Not bad for an old banger, eh?','Sit tight, mate. I will wave as I go.','Experience, mate. Experience.','Passed by a hatchback. Tell your mum.','Is that thing on a lease?'],bl:['Whoa, easy! My suspension is older than you.','You young ones, always in a rush.','Ha! I will catch you at the pits.']},
 r3:{bp:['BOOM. Straight past you!','Power wins again.','Hope you packed a tow rope.','Move it, shopping trolley.','You call that an engine?'],bl:['Cheap shot in the corner!','I will blow you away on the straight.','That will not happen again.']},
 r4:{bp:['Tyres are fresh, are yours?','Steady pace. Steady pass.','See you at the end.','Puffed already?','I have had longer lunches.'],bl:['Plenty of laps left.','Save some for the final stint.','Fine. I will get you later.']},
 r5:{bp:['Downforce, baby!','Did you see my wing? Of course not.','Whoosh!','Your car looks naked, mate.','No wing? No hope.'],bl:['My wing! Mind my wing!','Nobody passes the wing.','Lucky draft.']},
 r6:{bp:['Told you. Nobody catches me.','Rookie Cup champion coming through.','Try to keep up.','I was only warming up.','Your garage sent you out in that?'],bl:['Interesting. You are better than I thought.','Do not get used to that.','Alright, now it is a race.']},
 r7:{bp:['That is what a pit crew gets you.','Coming through, amateurs.','Say hi to my mirrors.'],bl:['Lucky. The van distracted me.','I will have the team look into that.','You will not hold that.']},
 r8:{bp:['Sideways and still quicker.','Wheee. Bye.','You lift too early.'],bl:['Oi. I was enjoying the view.','Too much grip, not enough fun.','Coming back at you.']},
 r9:{bp:['As predicted.','Statistically, goodbye.','That was row fourteen.'],bl:['That is an outlier.','Recalculating.','Noted. In red.']},
 r10:{bp:['Out of the way, champ.','That is torque, son.','I could buy that corner.'],bl:['Enjoy it. I will invoice you.','Got a cheque book, mate?','You wait for the straight.']},
 r11:{bp:['Too wide. Thank you.','Textbook.','You left the door open.'],bl:['Untidy, but fine.','You will run out of tyres.','I can wait.']},
 r12:{bp:['Jackpot.','I had long odds on that.','Never bet against me.'],bl:['House always wins, mate.','Bad beat.','Next hand is mine.']},
 r13:{bp:['Do keep up.','My engineer says hello.','Is that thing insured?'],bl:['This is going in a letter.','How dare you.','Father will hear about this.']},
 r14:{bp:['Braking is a skill.','Watch and learn.','Clean. Simple. Gone.'],bl:['Better. Do that again if you can.','I allowed that.','Interesting line. Wrong, but interesting.']},
 r15:{bp:['Mind the velvet rope, darling.','Members only.','You were saying?'],bl:['Oh, it has teeth.','Do not scratch her.','Enjoy the view while you have it.']}};
/* a: they are ahead of you. b: they are behind and not happy about it. w: they beat you. l: you beat them */
const SHADE={
 r0:{a:['You still back there? Cute.','I could do this backwards.','Even my smoke is faster than you.'],b:['Letting you have a turn.','I only lose in straight lines.','You are blocking my good side.'],w:['Told you. Sideways and still in front.','Buy some tyres. Then some talent.'],l:['I was distracted by how boring that was.','Fine. Rematch, no witnesses.']},
 r1:{a:['I have done my nails since that last corner.','Is your driver asleep?','Smile, you are in my mirrors.'],b:['Enjoy it while it lasts.','You are only in front because I blinked.','Nice bumper. Shame about the rest.'],w:['Night night, rookie.','I had time to pose at the line.'],l:['Do not put that on the internet.','You got lucky and you know it.']},
 r2:{a:['Beaten by a car with a tape deck.','My nan corners harder than you.','Hear that rattle? That is me winning.'],b:['Slow down, my knee hurts.','Back in my day you would have stalled.','I will get you when the rust wears off.'],w:['Older than you, cheaper than you, faster than you.','Go home and polish something.'],l:['Bits fell off. That is my excuse.','Good drive. Do not let it go to your head.']},
 r3:{a:['Are you towing something?','I have not even used third gear.','Try pressing the other pedal.'],b:['Next straight, you are finished.','You drive like a parking ticket.','Corners do not count!'],w:['Too much engine for you.','Come back with a real motor.'],l:['Too many corners. Not my fault.','I want that engine checked.']},
 r4:{a:['Tired yet? I am not.','You are breathing hard for a passenger.','Pace yourself. Oh, you are.'],b:['You will fade. They always fade.','I can do this all night.','Early lead. Adorable.'],w:['Long night? Not for me.','You ran out of everything at once.'],l:['Double the laps and I win.','Fine, you can have one.']},
 r5:{a:['That is called downforce. Look it up.','Your car is shaped like a fridge.','Can you see round my wing? No.'],b:['The wind changed.','My wing is for looks. And speed. Mostly looks.','You are stealing my air!'],w:['The wing wins again.','Bolt something on that thing, please.'],l:['The wing had an off day.','I need a bigger wing.']},
 r6:{a:['Is this your best car? Honestly?','I have lapped better drivers for fun.','You should have stayed at home.'],b:['Careful. I am still here.','You have my attention. That is bad news.','Do not look back.'],w:['Same time next year?','They told me you were good.'],l:['Hm.','Enjoy it. Everyone gets one.']},
 r7:{a:['My tyre warmers cost more than your car.','Wave to the cameras. I am.','The champagne is already open.'],b:['My crew is laughing. At you, I assume.','Good effort for a one-van outfit.','Careful, that is a sponsor you nearly hit.'],w:['We will send you a team photo.','Someone help them load up.'],l:['I want a recount.','Fine. We go again next Sunday.']},
 r8:{a:['I have done this bit backwards for fun.','You drive like you are carrying soup.','Need a tow? I have rope.'],b:['Bit clean for me, this.','You are going to spin. I can feel it.','Boo. Less grip!'],w:['Slid it, won it.','Try the handbrake sometime.'],l:['It was the wrong sort of dirt. As in, none.','Okay, that was tidy.']},
 r9:{a:['You are down in nine of ten categories.','I modelled this. You lose.','Your lap times look like a phone number.'],b:['Temporary variance.','I am updating the model. Rudely.','Regression to the mean is coming.'],w:['The spreadsheet never lies.','Would you like the pivot table?'],l:['Bad inputs.','I am deleting that row.']},
 r10:{a:['I have trade-ins faster than that.','I will take it off your hands for parts.','Low kilometres, low speed.'],b:['How much for the engine, mate?','That is coming out of your deposit.','I know a bloke who can slow that down.'],w:['Come see me Monday. We will find you a real car.','No refunds.'],l:['Cash or card?','Must be a dodgy one. I will check the plates.']},
 r11:{a:['Your hands are at ten and two. Wrong decade.','Lap after lap after lap. Watch.','You missed that apex by a postcode.'],b:['You are overdriving it.','Your front left disagrees with you.','I will be here when you fade.'],w:['Same pace, every lap. Try it.','Homework: corners.'],l:['Well driven. I hated it.','Luck. I have the data to prove it.']},
 r12:{a:['I put fifty on you coming last.','Odds just moved. Against you.','Feeling lucky? You should not.'],b:['All in on the last corner.','That is a bluff.','I never fold.'],w:['Pay up.','Read them and weep.'],l:['I also had money on you. So, thanks.','Best of five?']},
 r13:{a:['One almost feels bad.','Did you build that yourself? How brave.','My other car is also in front of you.'],b:['Someone get me a faster one.','This was not in the brochure.','Rather rude, that.'],w:['Do pop by the marquee.','Money well spent.'],l:['I was given the wrong tyres. People will be fired.','Beginner’s luck. Yours, obviously.']},
 r14:{a:['You are two tenths slow in every corner. Every one.','I did this in the rain. At night. For work.','I have already debriefed this race.'],b:['Good exit. Do not get attached to it.','You look over your shoulder too much.','I am studying you.'],w:['Come back in a year.','You were nearly a problem.'],l:['Who taught you that?','I would hire you. Do not quote me.']},
 r15:{a:['Everyone behind me is catering, darling.','The dress code is fast.','You may touch the trophy. Briefly.'],b:['Security?','How embarrassing for one of us.','Darling, that is my line.'],w:['Better luck next life.','Start again, sweetheart. They all do.'],l:['Well. The club has a new favourite.','Take the car. I was bored of winning.']}};
const RBY=Object.fromEntries(RIV.map(r=>[r.id,r]));
/* layouts in 0..1 space */
const LAY={
 A:{m:'s',p:[[.12,.22],[.45,.1],[.8,.16],[.93,.4],[.78,.52],[.6,.4],[.46,.55],[.58,.78],[.4,.9],[.14,.8],[.07,.5]]},
 B:{m:'r',r:11,p:[[.08,.15],[.42,.15],[.42,.4],[.72,.4],[.72,.15],[.93,.15],[.93,.62],[.68,.62],[.68,.88],[.36,.88],[.36,.64],[.18,.64],[.18,.88],[.08,.88]]},
 C:{m:'s',p:[[.1,.3],[.28,.1],[.48,.3],[.66,.1],[.9,.25],[.84,.5],[.64,.6],[.9,.8],[.6,.92],[.4,.74],[.2,.92],[.07,.66],[.26,.5]]},
 D:{m:'s',p:[[.08,.5],[.18,.14],[.42,.1],[.55,.34],[.74,.1],[.93,.3],[.9,.62],[.7,.9],[.46,.78],[.36,.56],[.22,.86]]},
 O:{m:'r',r:42,p:[[.08,.14],[.92,.14],[.92,.86],[.08,.86]]},
 F:{m:'r',r:14,p:[[.08,.2],[.9,.2],[.9,.62],[.62,.62],[.62,.86],[.08,.86]]},
 G:{m:'r',r:14,p:[[.1,.15],[.92,.15],[.92,.5],[.68,.5],[.68,.9],[.1,.9]]},
 H:{m:'r',r:12,p:[[.08,.15],[.45,.15],[.45,.35],[.7,.35],[.7,.15],[.92,.15],[.92,.55],[.7,.55],[.7,.88],[.3,.88],[.3,.6],[.08,.6]]},
 I:{m:'r',r:14,p:[[.08,.12],[.4,.12],[.4,.4],[.62,.4],[.62,.12],[.92,.12],[.92,.5],[.75,.5],[.75,.88],[.08,.88]]},
 J:{m:'r',r:12,p:[[.08,.1],[.92,.1],[.92,.3],[.3,.3],[.3,.5],[.92,.5],[.92,.9],[.08,.9]]},
 K:{m:'s',p:[[.08,.55],[.14,.25],[.34,.12],[.56,.2],[.76,.1],[.93,.28],[.88,.55],[.93,.8],[.7,.9],[.5,.72],[.3,.88],[.12,.8]]},
 L:{m:'r',r:14,p:[[.08,.12],[.92,.12],[.92,.42],[.56,.42],[.56,.66],[.92,.66],[.92,.9],[.08,.9]]},
 Q:{m:'r',r:16,p:[[.08,.1],[.6,.1],[.6,.34],[.92,.34],[.92,.9],[.46,.9],[.46,.64],[.08,.64]]},
 /* the pro circuits: built for racing, so nothing but curves */
 M:{m:'s',p:[[.5,.1],[.78,.08],[.94,.26],[.9,.52],[.7,.5],[.5,.36],[.33,.5],[.52,.68],[.84,.74],[.8,.95],[.4,.93],[.14,.88],[.06,.6],[.08,.3],[.2,.08]]},
 N:{m:'s',p:[[.4,.08],[.7,.16],[.93,.1],[.95,.45],[.84,.88],[.56,.92],[.42,.64],[.26,.9],[.1,.84],[.06,.5],[.14,.14]]},
 P:{m:'s',p:[[.55,.92],[.3,.76],[.1,.92],[.06,.55],[.07,.2],[.3,.08],[.5,.22],[.68,.07],[.92,.14],[.92,.4],[.68,.4],[.46,.48],[.66,.66],[.93,.7],[.86,.94]]},
 R:{m:'s',p:[[.5,.86],[.32,.93],[.24,.64],[.08,.66],[.06,.35],[.1,.1],[.34,.07],[.46,.32],[.6,.1],[.88,.08],[.95,.35],[.76,.5],[.93,.72],[.82,.94]]},
 S:{m:'s',p:[[.4,.93],[.14,.92],[.17,.62],[.05,.4],[.07,.12],[.3,.07],[.36,.34],[.54,.42],[.6,.13],[.82,.07],[.95,.28],[.8,.5],[.94,.74],[.78,.94],[.58,.74]]},
 T:{m:'s',p:[[.5,.05],[.76,.07],[.9,.2],[.94,.5],[.9,.8],[.76,.93],[.5,.84],[.24,.93],[.1,.8],[.06,.5],[.1,.2],[.24,.07]]},
 E:{m:'s',p:[[.1,.2],[.4,.12],[.62,.28],[.86,.14],[.94,.5],[.76,.62],[.8,.86],[.5,.92],[.36,.72],[.56,.56],[.3,.45],[.1,.7]]}
};
const RACES=[
 {id:'t1r1',n:'Ring Road Sprint',ty:'circuit',lay:'O',laps:6,w:17,wear:.05,diff:1,dirt:null,rv:['r2','r5','r1'],b:'A big ring road loop around downtown. Mostly flat out, so top speed counts.'},
 {id:'t1r2',n:'Harbour Street Run',ty:'city',lay:'B',laps:5,w:16,wear:.07,diff:1.6,dirt:null,fx:1,rv:['r1','r3','r2'],b:'Tight streets and hard braking. Mistakes are costly.'},
 {id:'t1r3',n:'Switchback Street Run',ty:'city',lay:'J',laps:3,w:16,wear:.1,diff:1.4,dirt:null,rv:['r0','r2','r5'],b:'A snake of hairpins through the back streets. Brakes and grip rule.'},
 {id:'t1r4',n:'Highway 9 Night Run',ty:'end',lay:'D',laps:6,w:17,wear:.34,diff:.9,dirt:null,rv:['r4','r3','r1'],b:'A long one. Tyres and engine fade if you are not prepared.'},
 {id:'t1r5',n:'Downtown Club Trophy',ty:'circuit',lay:'G',laps:5,w:17,wear:.06,diff:1.1,dirt:null,fx:1,rv:['r5','r3','r4'],b:'Tight downtown corners with big braking zones.'},
 {id:'t1r6',n:'Neon Docks Sprint',ty:'city',lay:'B',laps:5,w:16,wear:.08,diff:1.7,dirt:null,fy:1,rv:['r1','r5','r3'],b:'Back among the warehouses. Do not clip a wall.'},
 {id:'t1r7',n:'Hilltop Heights Sprint',ty:'circuit',lay:'I',laps:6,w:17,wear:.12,diff:1.2,dirt:null,fy:1,rv:['r0','r4','r2'],b:'Fast stretches linked by tight kinks. Power and grip.'},
 {id:'t1r8',n:'Coastal 200',ty:'end',lay:'D',laps:6,w:17,wear:.4,diff:.9,dirt:null,fx:1,fy:1,rv:['r4','r0','r3'],b:'The toughest endurance test of the season.'},
 {id:'t1f',n:'Rookie Cup Grand Final',ty:'final',lay:'H',laps:6,w:17,wear:.14,diff:1.2,dirt:null,fy:1,fin:1,rv:['r6','r1','r3'],b:'The big one. Rain, neon and no room for mistakes. Podium to move up a tier.'},
 {id:'t2r1',t:2,n:'Riverside Sprint',ty:'circuit',lay:'A',fx:1,laps:6,w:18,wear:.07,diff:1,b:''},
 {id:'t2r2',t:2,n:'Container Port GP',ty:'city',lay:'F',laps:4,w:18,wear:.1,diff:1.2,b:''},
 {id:'t2r3',t:2,n:'Beach Road Classic',ty:'end',lay:'D',fx:1,laps:6,w:18,wear:.34,diff:.9,b:''},
 {id:'t2r4',t:2,n:'Market Square Cup',ty:'city',lay:'I',fx:1,laps:6,w:18,wear:.09,diff:1.3,b:''},
 {id:'t2r5',t:2,n:'Golden Mile',ty:'circuit',lay:'L',laps:5,w:18,wear:.08,diff:1,b:''},
 {id:'t2r6',t:2,n:'Stadium Loop',ty:'circuit',lay:'Q',laps:6,w:18,wear:.07,diff:1,b:''},
 {id:'t2r7',t:2,n:'Headland 300',ty:'end',lay:'K',laps:6,w:18,wear:.4,diff:.9,b:''},
 {id:'t2r8',t:2,n:'Old Town Hairpins',ty:'city',lay:'J',fx:1,laps:3,w:18,wear:.12,diff:1.4,b:''},
 {id:'t2r9',t:2,n:'Parliament Street',ty:'circuit',lay:'G',fy:1,laps:6,w:18,wear:.1,diff:1.1,b:''},
 {id:'t2f',t:2,n:'City Cup Final',ty:'final',lay:'H',fx:1,laps:7,w:18,wear:.16,diff:1.1,fin:1,b:''},
 {id:'t3r1',t:3,n:'Greenbank Park',ty:'circuit',lay:'M',laps:5,w:20,wear:.08,diff:1,b:''},
 {id:'t3r2',t:3,n:'Harbour Lights GP',ty:'city',lay:'S',laps:6,w:19,wear:.1,diff:1.3,b:''},
 {id:'t3r3',t:3,n:'Saltpan 500',ty:'end',lay:'N',laps:7,w:20,wear:.36,diff:.9,b:''},
 {id:'t3r4',t:3,n:'Quarry Hairpins',ty:'city',lay:'P',laps:4,w:19,wear:.11,diff:1.3,b:''},
 {id:'t3r5',t:3,n:'Eastern Speedbowl',ty:'circuit',lay:'T',laps:11,w:21,wear:.08,diff:1,b:''},
 {id:'t3r6',t:3,n:'Pinewood Six Hour',ty:'end',lay:'R',laps:6,w:20,wear:.4,diff:.9,b:''},
 {id:'t3r7',t:3,n:'Snowgum Ridge',ty:'city',lay:'P',fx:1,laps:4,w:19,wear:.1,diff:1.3,b:''},
 {id:'t3r8',t:3,n:'Festival Loop',ty:'circuit',lay:'R',fx:1,laps:5,w:20,wear:.09,diff:1,b:''},
 {id:'t3r9',t:3,n:'Twilight Twelve',ty:'end',lay:'M',fx:1,laps:6,w:20,wear:.38,diff:.9,b:''},
 {id:'t3f',t:3,n:'Grand Final',ty:'final',lay:'N',fx:1,laps:8,w:20,wear:.16,diff:1.1,fin:1,b:''}
];
const NEED_STARS=10;
const payBase=i=>Math.round((i<8?450*Math.pow(1.13,i):2300*Math.pow(1.11,i-8))/10)*10;

/* pro races pay in a different league */
const PK=2.6,/* club money starts with the club, whatever the strength of the field */payOf=m=>(m.t>=2?Math.round(230*Math.pow(1.11,m.idx-8))*10:payBase(Math.min(m.idx,7.99)))*(m.t==3?PK:1)*(isNG()?NGT.k:1);
const TYN={circuit:'STREET',city:'DOWNTOWN',end:'ENDURANCE',final:'FINAL'};
const PAINTS=['#16171c','#2ee6ff','#ffe45e','#9b5cff','#4dff9a','#ff7a3d','#4a7bff','#f4f1ff','#e8453c','#ff2e93','#6b7080'];

/* ===== tracks ===== */
const W=256,H=160,DS=2;
const TRK={};
function densePath(race){
 const lay=LAY[race.lay];let pts=lay.p.map(([x,y])=>[race.fx?1-x:x,race.fy?1-y:y]).map(([x,y])=>[14+x*(W-28),14+y*(H-28)]);
 const n=pts.length,out=[];
 if(lay.m=='s'){
  for(let i=0;i<n;i++){const p0=pts[(i-1+n)%n],p1=pts[i],p2=pts[(i+1)%n],p3=pts[(i+2)%n];
   for(let t=0;t<24;t++){const u=t/24,u2=u*u,u3=u2*u;
    out.push([0,1].map(k=>.5*((2*p1[k])+(-p0[k]+p2[k])*u+(2*p0[k]-5*p1[k]+4*p2[k]-p3[k])*u2+(-p0[k]+3*p1[k]-3*p2[k]+p3[k])*u3)))}}
 }else{
  for(let i=0;i<n;i++){const pv=pts[(i-1+n)%n],v=pts[i],nx=pts[(i+1)%n];
   const lp=Math.hypot(pv[0]-v[0],pv[1]-v[1]),ln=Math.hypot(nx[0]-v[0],nx[1]-v[1]),r=Math.min(lay.r*1.75,lp/2-.5,ln/2-.5);
   const a=[(pv[0]-v[0])/lp,(pv[1]-v[1])/lp],b=[(nx[0]-v[0])/ln,(nx[1]-v[1])/ln],C=[v[0]+(a[0]+b[0])*r,v[1]+(a[1]+b[1])*r];/* corners are all right angles: a real arc */
   for(let t=0;t<=14;t++){const u=t/14*Math.PI/2,s=Math.sin(u),k=Math.cos(u);out.push([C[0]-b[0]*r*k-a[0]*r*s,C[1]-b[1]*r*k-a[1]*r*s])}}
 }
 return out;
}
/* offline solver (tools/lines.js); the results ship in lines.js.
   Curvature of an offset path is k + o'' + k*k*o, so min sum |.|^p inside the road edges is convex. */
function solveLine(k,s,o,lim,N,lam=0,outer=30,inner=2000){const I=i=>(i+N)%N,q=1/(s*s),r=i=>k[i]+(o[I(i-1)]-2*o[i]+o[I(i+1)])*q+k[i]*k[i]*o[i];let w=new Float64Array(N).fill(1);
 for(let u=0;u<outer;u++){for(let it=0;it<inner;it++)for(let e=0;e<N;e++){const i=it%2?N-1-e:e,a=I(i-1),b=I(i+1),c0=k[i]*k[i]-2*q,g=w[a]*q*r(a)+w[i]*c0*r(i)+w[b]*q*r(b)+lam*(-k[i]+(2*o[i]-o[a]-o[b])*q),h=w[a]*q*q+w[i]*c0*c0+w[b]*q*q+lam*2*q+1e-9;o[i]=clamp(o[i]-1.7*g/h,-lim,lim)}
  let m=0;const nw=new Float64Array(N);for(let i=0;i<N;i++){nw[i]=(Math.abs(r(i))+.003)**1.5;m+=nw[i]}for(let i=0;i<N;i++)w[i]=w[i]*.5+.5*nw[i]*N/m}}
function getTrack(race){
 const key=race.tid||race.id;if(TRK[key])return TRK[key];
 const d=densePath(race);
 const wr=a=>{while(a>Math.PI)a-=2*Math.PI;while(a<-Math.PI)a+=2*Math.PI;return a};
 const resamp=(d,N)=>{const m=d.length,cum=[0];for(let i=0;i<m;i++){const a=d[i],b=d[(i+1)%m];cum.push(cum[i]+Math.hypot(b[0]-a[0],b[1]-a[1]))}const L=cum[m];N=N||Math.round(L/DS);const st=L/N,o=[];let j=0;for(let i=0;i<N;i++){const s=i*st;while(cum[j+1]<s)j++;const f=(s-cum[j])/(cum[j+1]-cum[j]||1),a=d[j],b=d[(j+1)%m];o.push([a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f])}return{o,L,st}};
 /* ease the corners in and out, then even up the spacing */
 let q=resamp(d);for(let p=0;p<(LAY[race.lay].m=='s'?46:7);p++){const o=q.o,n=o.length;q.o=o.map((a,i)=>[0,1].map(z=>(o[(i-2+n)%n][z]+2*o[(i-1+n)%n][z]+2*a[z]+2*o[(i+1)%n][z]+o[(i+2)%n][z])/8))}
 q=resamp(q.o);const Lp=q.L,N=q.o.length,step=q.st,x=Float32Array.from(q.o,a=>a[0]),y=Float32Array.from(q.o,a=>a[1]);
 const th=new Float32Array(N),k=new Float32Array(N);
 for(let i=0;i<N;i++){const a=(i-1+N)%N,b=(i+1)%N;th[i]=Math.atan2(y[b]-y[a],x[b]-x[a])}
 for(let i=0;i<N;i++)k[i]=Math.abs(wr(th[(i+2)%N]-th[(i-2+N)%N]))/(4*step);
 /* racing line: the offsets that bend the path least inside the usable road (projected Gauss-Seidel) */
 const lim=race.w/2-1.75,o=new Float64Array(N),nx=Array.from(th,a=>-Math.sin(a)),ny=Array.from(th,a=>Math.cos(a)),I=(i)=>(i+N)%N;
 const baked=typeof LINES!='undefined'&&LINES[race.lay+(race.fx?1:0)+(race.fy?1:0)+race.w];
 if(!baked){const sk=Array.from(th,(a,i)=>wr(th[I(i+1)]-th[I(i-1)])/(2*step));solveLine(sk,step,o,lim,N,race.lam||0);for(let p=0;p<10;p++){const u=Float64Array.from(o);for(let i=0;i<N;i++)o[i]=(u[I(i-1)]+2*u[i]+u[I(i+1)])/4}}
 let ln=baked&&baked.length==N?Float32Array.from(baked,v=>v/50):Float32Array.from(o);
 const X=i=>x[I(i)]+nx[I(i)]*ln[I(i)],Y=i=>y[I(i)]+ny[I(i)]*ln[I(i)],rr=new Float32Array(N),rk=new Float32Array(N),rt=new Float32Array(N);
 for(let i=0;i<N;i++){rt[i]=Math.atan2(Y(i+1)-Y(i-1),X(i+1)-X(i-1));rr[i]=Math.hypot(X(i+1)-X(i-1),Y(i+1)-Y(i-1))/(2*step)}
 {const r0=rt.map((a,i)=>wr(rt[I(i+2)]-rt[I(i-2)])/(4*step*rr[i]));for(let i=0;i<N;i++){let s=0;for(let z=-2;z<=2;z++)s+=r0[I(i+z)];rk[i]=s/5}}
 const dirt=new Uint8Array(N);
 if(race.dirt)for(let i=0;i<N;i++){const f=i/N;dirt[i]=(f>=race.dirt[0]&&f<=race.dirt[1])?1:0}
 const mk=rk.reduce((a,b)=>a+Math.abs(b),0)/N;
 const tr={race,N,mk,ds:step,L:Lp,x,y,th,k,ln,rr,rk,lim,dirt,w:race.w};
 TRK[key]=tr;return tr;
}
/* ===== performance model ===== */
/* top speed is what you reach on a straight, acceleration is how fast you get there out of a corner, grip is corner speed, brakes how late you leave it.
   KK sets how much each track's corners bite, so circuits reward speed and downtown rewards getting going again */
const KK={t1r1:1.2,t1r2:.85,t1r3:1.2,t1r4:.85,t1r5:1,t1r6:.85,t1r7:.7,t1r8:.85,t1f:.9,t2r1:.7,t2r2:1.5,t2r3:.85,t2r4:1,t2r5:.7,t2r6:.85,t2r7:1.2,t2r8:1.2,t2r9:.85,t2f:.9};
const vmax=c=>(4.5+c.spd*.555+c.aero*.03)*(c.tm||1),accel=c=>Math.max(.7,-1.05+c.acc*.098)*(c.am||1);
function profile(tr,c){
 const N=tr.N,ds=tr.ds,v=new Float32Array(N),kk=KK[tr.race.tid||tr.race.id]||1,vt=vmax(c),a=accel(c),b=Math.max(1,-1+c.brk*.125),g=39*Math.sqrt((66+c.grip*1.12+c.aero*.68)*(c.cg||1)/153.5);
 for(let i=0;i<N;i++)v[i]=Math.min(vt,g*Math.pow(.02/Math.max(Math.abs(tr.rk[i])*kk,1e-4),1.1));
 for(let p=0;p<2;p++)for(let i=N-1;i>=0;i--){const j=(i+1)%N;v[i]=Math.min(v[i],Math.sqrt(v[j]*v[j]+2*b*ds*tr.rr[i]))}
 for(let p=0;p<2;p++)for(let i=0;i<N;i++){const j=(i+1)%N;v[j]=Math.min(v[j],Math.sqrt(v[i]*v[i]+2*a*Math.max(.15,1-.95*v[i]*v[i]/vt/vt)*ds*tr.rr[i]))}
 return v;
}
function lapTime(tr,c){const v=profile(tr,c);let t=0;for(let i=0;i<tr.N;i++)t+=tr.ds*tr.rr[i]/v[i];return t}
const pace=d=>.93+d.skill*.0013;
/* LAUNCH: how hard they leave the grid. What it costs to get going is part of the race */
const wearRed=(m,car,dr)=>m.t>=2?clamp((car.end*.65+dr.stamina*.4)/100,0,.95):clamp((car.end*.8+dr.stamina*.5)/100,0,.85);
const LAUNCH=1.6;
function estTime(tr,car,dr){const race=tr.race,red=wearRed(race,car,dr);return race.laps*lapTime(tr,car)/(pace(dr)*(1-race.wear*.5*(1-red)))+vmax(car)*.32/(accel(car)*LAUNCH)}
const RTG=[31.2,34,40.5,57,67.5,74.5,84,92,98],rating=i=>{const a=clamp(Math.floor(i),0,7);return RTG[a]+(RTG[a+1]-RTG[a])*(Math.min(i,8)-a)};
/* club rivals are measured against club cars: C2R at level 8, steeper every level */
/* WALL: from a couple of levels in, club rivals gain pace that parts alone cannot match. Permanent bonuses can */
const WALL=[.03,1.25,1.5],wall=i=>WALL[0]*Math.pow(Math.max(0,i-8-WALL[2]),WALL[1]);
/* pros are measured against pro cars, from level 15 */
const C3R=[63,4.6,.05],rating3=i=>{const x=i-15;return C3R[0]+C3R[1]*x+C3R[2]*x*x},wall3=i=>.032*Math.pow(Math.max(0,i-16.5),1.1);
const C2R=[58,4.45,.1],rating2=i=>{const x=i-8;return C2R[0]+C2R[1]*x+C2R[2]*x*x};
/* the back two on a full grid are a touch slower, so there's always someone to race */
function rivals(idx,seed,ids,cup){const r=rng(seed);return ids.map((id,k)=>{const v=RBY[id],t2=v.t>=2,t3=v.t==3,R=(t3?rating3(idx):t2?rating2(idx):rating(idx))*v.m*(.95+r()*.1)*(k>2?.965-.025*(k-3):1),car={};for(const k of STATS)car[k]=clamp(R*AR[v.a][k]*(.96+r()*.08),8,t3?130:t2?99:125);if(t3){car.tm=1.33;car.cg=1.62;car.am=1.75}else if(t2){car.tm=1.17;car.cg=1.25;car.am=1.4}
 const f=()=>clamp(R*.95*(.95+r()*.1),10,t2?160:90);const t=t3?clamp(1+Math.round((idx-15)/3.5),1,4):t2?clamp(1+Math.round((idx-8)/3.5),1,4):clamp(Math.round(idx/2),0,4),LK={power:{engine:t,nos:0},grip:{tyres:t,susp:t},brake:{brakes:t,susp:Math.max(0,t-1)},mara:{cooling:t,tyres:Math.max(0,t-1)},aero:{aero:t},all:{engine:Math.max(0,t-1),tyres:Math.max(0,t-1)}}[v.a];const look={engine:0,tyres:0,susp:0,aero:0,brakes:0,cooling:0,nos:0,vinyl:1+(RIV.indexOf(v)%4),...LK};return{id:v.id,name:v.n,color:v.c,frame:v.fr,look,car,dr:{skill:f()+(t3?wall3(idx)*770:t2?wall(idx)*770:0)+(isNG()?(cup===undefined?NGT.w(Math.max(0,idx),v.t||1):NGT.sw[cup])*820:0),focus:f(),stamina:f(),nerve:f()}}})}
/* ===== race sim ===== */
const lineAt=(tr,p)=>{const s=(((p%tr.L)+tr.L)%tr.L)/tr.ds,i=Math.floor(s)%tr.N,f=s-Math.floor(s);return tr.ln[i]*(1-f)+tr.ln[(i+1)%tr.N]*f};
/* launch gates: where a boost is worth most, just as the car gets back on the power. Up to three a lap */
function gatesOf(tr,v){const N=tr.N,c=[],w=Math.round(6/tr.ds);for(let i=0;i<N;i++){let ok=1;for(let j=-w;j<=w&&ok;j++)if(v[(i+j+N)%N]<v[i]-1e-6||(j<0&&v[(i+j+N)%N]==v[i]))ok=0;if(!ok)continue;let k=0,m=v[i];while(k<N){const q=v[(i+k+1)%N];if(q<m-.02)break;m=Math.max(m,q);k++;if(k*tr.ds>150)break}c.push({p:i*tr.ds,s:(m-v[i])*k*tr.ds})}
 c.sort((a,b)=>b.s-a.s);const o=[];for(const g of c)if(g.s>8&&o.length<3&&o.every(q=>{const d=Math.abs(q.p-g.p);return Math.min(d,tr.L-d)>=60}))o.push(g);
 /* flat-out ovals never brake: launch out of the two long bends instead */
 if(o.length<2){o.length=0;const K=Array.from(tr.rk,Math.abs),mx=Math.max(...K);for(let i=0;i<N;i++){const a=K[i],b=K[(i+3)%N];if(a>=mx*.55&&b<mx*.55&&o.every(q=>{const d=Math.abs(q.p-i*tr.ds);return Math.min(d,tr.L-d)>=60})&&o.length<3)o.push({p:i*tr.ds,s:1})}}
 return o.map(g=>g.p).sort((a,b)=>a-b)}
const GW=[.22,.65];/* perfect and good, in seconds of real time either side */
/* nearest gate and how far off it is, in the player's own seconds: + still to come, - gone by */
function nextGate(R,c){if(!R.gates.length)return null;const L=R.tr.L,s=((c.p%L)+L)%L;let b=null;for(const g of R.gates){let d=g-s;if(d>L/2)d-=L;if(d<-L/2)d+=L;const t=d/Math.max(8,c.v)/(R.spF||1);if(t>-GW[1]&&(!b||t<b.t))b={p:g,t}}return b}
const SOLO=.68,RUB=[0,31,17,13];
const RN={bait:.7,boost:.145,dur:6,tow:1.02,towT:3};
function newRace(race,player,seed){
 const tr=getTrack(race),idx=race.idx!=null?race.idx:RACES.indexOf(race),ents=[player,...(race.mt?[race.mt]:[]),...rivals(idx,seed,race.rv)];
 const est=ents.map(e=>({e,t:estTime(tr,e.car,e.dr)/(e.pk?pkEst(e.pk,race):1)*(1+(Math.random()-.5)*.03)})).sort((a,b)=>a.t-b.t);
 const cars=est.map((o,gp)=>{const e=o.e,s=gp%2?4:-4;const p0=-(gp+1)*9,sl=lineAt(tr,p0);return{e,isP:!!e.isP,isM:!!e.isM,own:!!(e.isP||e.isM),off:s-sl,offV:0,bias:(gp%2?.35:-.35)*(1+.3*Math.min(gp,3)),prof:profile(tr,e.car),p:-(gp+1)*9,v:0,lane:s,form:0,mist:0,spin:0,fin:null,a:accel(e.car)*LAUNCH/1.3,b:9+e.car.brk*.3,x:0,y:0,ang:0,rank:gp+1,nos:e.car.nos||{fill:75,boost:.2,dur:5},nosM:e.isP||e.isM?1:0,nosQ:0,nosT:0,full:0,lastLead:0,day:1+(Math.random()-.5)*.035}});
 const pc=cars.find(c=>c.isP),gates=pc?gatesOf(tr,pc.prof):[];
 /* rivals carry a smaller bottle and use it on the launch arrows: one shot early in the career, up to three later */
 if(gates.length)for(const c of cars){if(c.own)continue;c.nos={fill:1e9,boost:RN.boost,dur:RN.dur};const n=idx<.8?1:idx<4?2:3,a=[];for(let l=0;l<race.laps;l++)for(const g of gates)if(l*tr.L+g>70)a.push(l*tr.L+g);c.gt=a;c.shots=n;c.gi=0}
 return{race,tr,cars,gates,spF:1,t:0,go:false,cd:3.4,feed:[],lead:null,order:cars.slice(),sparks:[]};
}
/* a rival's own colour, even on the days they bring the spare car */
const tagC=e=>e.tag||e.color;
const BNK={r6:'Ghost',r15:'Velvet',r23:'Zero'},nick=e=>BNK[e.id]?BNK[e.id]:e.isP||e.isM?e.name.split(' ')[0]:e.name.split(' ').pop();
function rivalSay(R,c,key){const b=BAN[c.e.id];if(!b||R.t-(c.say||-99)<6||R.t-(R.lastSay||-99)<2.5)return;c.say=R.t;R.lastSay=R.t;const l=b[key];note(R,nick(c.e)+': "'+l[Math.floor(Math.random()*l.length)]+'"',tagC(c.e))}
function note(R,txt,col){R.feed.unshift({t:R.t,txt,col:col||'#3be8ff'});if(R.feed.length>6)R.feed.pop()}
/* [boost, burn time] for off the mark, good, perfect, automatic */
const NQ=[[1,1],[1.1,1.04],[1.2,1.1],[1,1]];
function fireNos(R,c,auto){if(!c||!c.own||c.nosM<1||c.nosT>0||c.fin)return false;c.nosAuto=!!auto;const g=nextGate(R,c),t=g?Math.abs(g.t):9,q=auto?0:t<=GW[0]?2:t<=GW[1]?1:0;c.nosQ=q;c.nosLate=!!g&&g.t<0;c.nosT=c.nos.dur/2*(auto?NQ[3][1]:NQ[q][1]);c.nosD=c.nosT;if(c.e.ov)c.odn=(c.odn||0)+1;else c.nosM-=q==2?.9:1;if(c.isM)return true;if(q==2)R.pf=(R.pf||0)+1;
 /* a good launch while a rival ahead is lit up steals their tow */
 const v=q?R.cars.find(r=>!r.own&&!r.fin&&(r.fl||r.nosT>0)&&r.p-c.p>-4&&r.p-c.p<45):null;c.towOf=null;if(v){c.tow=RN.towT;c.towOf=v;R.tw=(R.tw||0)+1}c.full=0;R.hn=(R.hn||0)+1;note(R,v?'Stole a tow from '+nick(v.e)+'!':auto?'NITRO!':q==2?'Perfect launch!':q?'Good launch':'Off the mark','#2ee6ff');return true}
/* driver orders: save, race, push. m pace, e mistakes, w wear, n nitro refill */
const ORD=[{n_:'Save',m:.992,e:.6,w:.8,n:1.1},{n_:'Race',m:1,e:1,w:1,n:1},{n_:'Push',m:1.011,e:1.45,w:1.3,n:.95}];
function order(R,c,o){if(!R.go||c.fin||c.ord===o||R.t<(c.ordT||0))return false;c.ord=o;c.ordT=R.t+1.5*(R.spF||1);return true}
/* ---- where to put the car. Everyone looks for the clearest strip of road: near the racing line when alone, round the car ahead in good time,
   side by side with room to spare, and back to the line only once clear. All in offsets from the line, so a pack flows through a bend together ---- */
const CW=3.3;/* a car's length and the width it needs beside another, with a little air */
function steer(R,c,dt,idx){const CL=R.cl||(R.cl=[0,6,6.5,6.9][+String(R.race.tid||R.race.id)[1]]||6.2),{tr,cars}=R,here=lineAt(tr,c.p),lim=tr.lim,near=[.35,.75,1.15].map(t=>lineAt(tr,c.p+c.v*t));c.cap=999;if(c.tg===undefined)c.tg=c.off;
 if(c.p<24){c.tg=c.off;c.lane=clamp(here+c.off,-lim,lim);return}
 const home=c.mist>0&&!c.spin?-Math.sign(tr.rk[idx]||1)*lim*.8-here:c.fin?c.off*.98:c.bias;
 c.think=(c.think||0)-dt;let hot=0,push=0;const N_=[];
 for(const q of cars){if(q===c)continue;const g=q.p-c.p;if(g>34||g<-14)continue;const rel=c.v-q.v;let w=0;
  if(Math.abs(g)<CL)w=1;
  else if(g>0){w=Math.max(clamp(1-(g-CL)/Math.max(rel,.5)/3.2,0,1)*(rel>0?1:0),clamp(1-(g-CL)/7,0,1)*.45)}
  else if(rel<0)w=clamp(1-(-g-CL)/-rel/1.4,0,1)*.5;
  if(w>.02)N_.push([q,g,w]);
  /* being squeezed to the wall by a car that is ahead: give up the corner and tuck in behind */
  if(g>.3&&g<CL){const sd=c.off>q.off?1:-1,rm=Math.min(...[here,near[0],near[1]].map(l=>sd>0?lim-l-q.off:q.off+lim+l));if(rm<CW*.86)c.cap=Math.min(c.cap,q.v*(.84+.12*g/CL))}
  /* close enough to swap paint */
  if(Math.abs(g)<CL-.2&&Math.abs(c.off-q.off)<2.75&&!(q.mist>0))c.rub={q,t:R.t};
  /* door to door: hold your own strip */
  if(Math.abs(g)<CL+.4){const d=c.off-q.off,o=3.25-Math.abs(d);if(o>0){const e=Math.abs(d)>.3?Math.sign(d):(c.tg-(q.tg||0)||c.e.id>q.e.id?1:-1)>0?1:-1;push+=e*o*45*clamp((CL+.4-Math.abs(g))/1.2,0,1)}}if(w>.6)hot=1;
  /* close behind and lined up: match them */
  if(g>0&&g<CL+Math.max(0,rel)*.55&&Math.abs(c.off-q.off)<2.6&&g>1.2)c.cap=Math.min(c.cap,q.v*(g<CL?.97:1)+Math.max(0,g-CL)*1.1)}
 if(c.think<=0||hot&&c.think<.1){c.think=.22;
  let lo=-lim-here,hi=lim-here;for(const l of near){const a=Math.max(lo,-lim-l),b=Math.min(hi,lim-l);if(b-a>CW*1.05){lo=a;hi=b}}const n=Math.max(2,Math.round((hi-lo)/.45));let best=1e9,bo=c.tg;
  for(let i=0;i<=n+1;i++){const o=i>n?clamp(c.tg,lo,hi):lo+(hi-lo)*i/n;let k=.09*(o-home)**2+.10*Math.abs(o-c.tg)+(i>n?0:.12);
   for(const[q,g,w]of N_){const qo=g>-CL&&q.tg!==undefined?(q.off+q.tg)/2:q.off,x=clamp(1-Math.abs(o-qo)/CW,0,1);k+=w*7*x*(2-x);
    /* no swapping sides through a car that is alongside, and no diving across a nose */
    if(Math.abs(g)<CL+1.2&&(o-q.off)*(c.off-q.off)<0)k+=w*14}
   if(k<best){best=k;bo=o}}
  c.tg=bo}
 /* critically damped, with a cap on how fast it slides across, so the car leans over instead of hopping */
 const w=hot?2.6:1.35,mv=1.2+c.v*.17;c.offV+=(w*w*clamp(c.tg-c.off,-3.4,3.4)-2*w*c.offV+push)*dt;c.offV=clamp(c.offV,-mv,mv);c.off+=c.offV*dt;
 const l=clamp(here+c.off,-lim,lim);if(l!==here+c.off){c.off=l-here;c.offV*=.5}c.lane=l}
function stepRace(R,dt,morale,spF){
 const {tr,race}=R,L=tr.L,tot=race.laps*L;
 if(!R.go){R.cd-=dt;if(R.cd<=0){R.go=true}return}
 R.t+=dt;R.spF=spF||1;banter(R);
 const ord=R.cars.slice().sort((a,b)=>(a.fin&&b.fin)?a.fin-b.fin:a.fin?-1:b.fin?1:b.p-a.p);
 R.order=ord;
 ord.forEach((c,i)=>c.rank=i+1);
 {const key=ord.map(c=>c.e.id).join();if(key!=R.ok){R.ok=key;R.ot=R.t}if(!R.shown||R.t-R.ot>=.35*(R.spF||1)||R.t<1||ord.some(c=>c.fin)){R.shown=ord;ord.forEach((c,i)=>{if(c.isP&&R.t>2&&i+1<c.sr&&c.nosT>0)R.np=(R.np||0)+c.sr-i-1;c.sr=i+1})}}
 if(R.lead!==ord[0]&&ord[0].p>25&&(R.ldc!==ord[0]?(R.ldc=ord[0],R.ldt=R.t,!R.lead):R.t-R.ldt>1.6*R.spF&&R.t-(R.lds||-99)>7*R.spF)){R.lds=R.lead?R.t:-99;if(R.lead)note(R,ord[0].own?nick(ord[0].e)+' takes the lead!':ord[0].e.name+' takes the lead!',ord[0].own?'#ffd23f':'#9a97b0');R.lead=ord[0]}
 for(let oi=0;oi<ord.length;oi++){const c=ord[oi],dr=c.e.dr,car=c.e.car;
  const prog=clamp(c.p/tot,0,1),idx=Math.floor((((c.p%L)+L)%L)/tr.ds)%tr.N;
  if(c.shots>0&&c.gi<c.gt.length&&!c.fin){const g=c.gt[c.gi],d=g-c.p,q=R.cars.find(k=>k.isP),gap=q?c.p-q.p:999;
   /* they decide as an arrow comes up, and like doing it with you on their tail */
   if(c.go===undefined&&d<c.v*1.5*(R.spF||1))c.go=Math.random()<(gap>-2&&gap<42&&q.nosM>.9?RN.bait:c.shots/(c.gt.length-c.gi));
   c.fl=!!c.go;if(d<=0){const go=c.go;c.gi++;c.go=undefined;c.fl=false;if(go&&!(c.mist>0)){c.shots--;c.nosT=c.nosD=c.nos.dur/2;c.nosQ=1;if(q&&!q.fin&&Math.abs(q.p-c.p)<60)note(R,nick(c.e)+' hits the nitro!',tagC(c.e))}}}else c.fl=false;
  if(c.tow>0)c.tow-=dt;
  if(c.nosT>0)c.nosT-=dt;if(c.own&&c.nosM<2)c.nosM=Math.min(2,c.nosM+dt/(c.nos.fill/2)*(c.isP?ORD[(c.ord||0)+1].n:1));
  /* idle first: the driver uses nitro at the gates unaided. You get first go; if you leave it, he fires as the window closes */
  if(c.own&&c.nosM>=1&&c.nosT<=0&&!c.fin&&c.p>0){const g=nextGate(R,c);if(g?g.t<-GW[1]*.6:c.nosM>=2)fireNos(R,c,true)}
  const od=c.isP&&!c.fin?c.ord||0:0,O=ORD[od+1],rq=c.rd&&R.t<c.rd.till?c.rd:null;if(c.isP&&!c.fin)R.eff=(R.eff||0)+od*dt;let pk=c.e.pk,m=pace(dr)*c.day*O.m*(rq?rq.m:1)*(pk?pk.m*(prog>.75?1+pk.late:1):1);c.wp=(c.wp||0)+Math.max(0,prog-(c.pg||0))*O.w*(rq?rq.w:1)*(pk?pk.w:1);c.pg=prog;
  c.form=clamp(c.form+(Math.random()-.5)*1.2*dt-c.form*.6*dt,-.035,.035);
  m*=1+c.form*(1.3-dr.focus/100);
  const red=wearRed(race,car,dr);m*=1-race.wear*c.wp*(1-red);
  if(c.mist>0){c.mist-=dt;m*=c.spin?.3:.62}
  else if(c.p>0&&!c.fin){
   /* mistakes: some come from nowhere, in corners. More come from racing door to door. SOLO and RUB are set so a race has as many as it always did */
   const nv=(c.odn?Math.min(5,1+.3*c.odn):1)*race.diff*.025*(1.4-dr.focus/100)*O.e*(rq?rq.e:1)*(pk?pk.e:1)*(c.p>tot-L&&c.rank<=3?1+.6*(1-dr.nerve/100):1),cn=Math.min(3,Math.max(0,Math.abs(tr.rk[idx])/tr.mk-.4)*1.5),
    rb=c.rub&&R.t-c.rub.t<.12?c.rub.q:null,solo=R.t<9?0:nv*cn*SOLO,/* nobody throws it away off the line on their own */rub=rb?nv*(RUB[+String(race.tid||race.id)[1]]||17):0;
   if(Math.random()<(solo+rub)*dt){const by=Math.random()*(solo+rub)<rub?rb:null;c.spin=Math.random()<(by?.12:.06);c.mist=c.spin?1.5:.9;c.by=by;if(c.isP)R.ms=(R.ms||0)+1;if(by){R.tg=(R.tg||0)+1;/* knocked apart */{const e=c.off>by.off?1:-1;c.offV+=e*2.2;by.offV-=e*1.4}/* now and then it takes both */if(!(by.mist>0)&&!by.fin&&Math.random()<.2){by.spin=false;by.mist=.7;by.by=c;if(by.isP)R.ms=(R.ms||0)+1}}
    if(c.own)note(R,nick(c.e)+(by?c.spin?' spun after tangling with '+nick(by.e)+'!':' tangled with '+nick(by.e)+'!':c.spin?' spun out!':' ran wide!'),'#ff5a5a');
    else if(by&&by.own)note(R,nick(c.e)+' tangled with '+nick(by.e)+(c.spin?' and spun!':'!'),'#9a97b0');
    else if(c.spin)note(R,c.e.name+' spun out!','#9a97b0')}}
  if(c.tow>0)m*=RN.tow;
  if(c.nosT>0)m*=1+c.nos.boost*(c.nosAuto?NQ[3][0]:NQ[c.nosQ][0])*(c.e.ov?.55:1);
  const ah=oi>0?ord[oi-1]:null;
  if(ah&&!c.fin){const gap=ah.p-c.p;if(gap>0&&gap<24)m*=1+.025*(1-gap/24)}
  if(c.own&&!c.fin&&c.p>0){/* what a mistake really costs: every moment slower than the car could go there, until it is back up to speed */if(c.mist>0)c.rec=2.5;else if(c.rec>0)c.rec-=dt;if(c.rec>0){const cl=c.prof[idx]*m/(c.mist>0?c.spin?.3:.62:1);if(c.v<cl*.98)c.lost=(c.lost||0)+(1-c.v/cl)*dt;else if(!(c.mist>0))c.rec=0}}
  steer(R,c,dt,idx);
  /* never drive through the car in front: lift until there is a way round */
  let target=c.prof[idx]*m*(c.fin?.7:1);const want_=target;if(c.held>0&&c.cap>90&&!c.fin&&!(c.mist>0))target*=1+Math.min(.12,c.held*.10);if(c.p>=30&&!c.fin)target=Math.min(target,c.cap);
  if(target>c.v)c.v=Math.min(target,c.v+c.a*(c.nosT>0?2.4:1.3)*dt);else c.v=Math.max(target,c.v-c.b*2*dt);
  /* road lost sitting behind someone comes back as a run at the pass, so clean driving costs a fast car nothing */
  if(c.p>=30&&!c.fin){if(c.cap<want_)c.held=Math.min(20,(c.held||0)+(want_-Math.min(want_,c.v))*dt);else if(c.held>0)c.held=Math.max(0,c.held-Math.max(.02,c.v-want_)*dt)}
  c.p+=c.v*dt/tr.rr[idx];
  if(!c.fin&&c.p>=tot){c.fin=R.t;if(c.isP)note(R,'CHEQUERED FLAG!','#ffd23f')}
 }
}
function banter(R){const pl=R.cars.find(c=>c.isP);if(!pl||pl.fin||pl.p<12)return;R.rel=R.rel||{};
 if(R.t>12&&R.t-(R.lastSay||0)>13){const o=R.cars.filter(x=>!x.own&&!x.fin),x=o[Math.floor(Math.random()*o.length)];if(x){const q=x.p>pl.p?SHADE[x.e.id].a:SHADE[x.e.id].b;R.lastSay=R.t;note(R,nick(x.e)+': "'+q[Math.floor(Math.random()*q.length)]+'"',tagC(x.e))}}
 for(const c of R.cars){if(c.own||c.fin||c.p<12)continue;const now=c.p>pl.p,pv=R.rel[c.e.id];R.rel[c.e.id]=now;
  if(pv!==undefined&&pv!==now&&R.t>5)rivalSay(R,c,now?'bp':'bl')}}
function placeCars(R){const tr=R.tr,N=tr.N;
 for(const c of R.cars){const s=(((c.p%tr.L)+tr.L)%tr.L)/tr.ds,i0=Math.floor(s)%N,i1=(i0+1)%N,f=s-Math.floor(s);
  const x=tr.x[i0]+(tr.x[i1]-tr.x[i0])*f,y=tr.y[i0]+(tr.y[i1]-tr.y[i0])*f;
  const ia=(i0+N-1)%N,ib=(i1+1)%N,a=Math.atan2(tr.y[ib]-tr.y[ia],tr.x[ib]-tr.x[ia]);
  c.ang=a;c.x=x-Math.sin(a)*c.lane;c.y=y+Math.cos(a)*c.lane}}
function finishRace(R){R.autoN=true;let g=0;while(R.cars.some(c=>!c.fin)&&g++<8000)stepRace(R,.1,0,1);
 return R.cars.slice().sort((a,b)=>(a.fin||1e9)-(b.fin||1e9))}
