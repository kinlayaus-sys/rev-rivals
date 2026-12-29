/* ===== parts: the same seven slots on every car, but what goes in them depends on what you drive =====
   Tyres and NOS are shared. The rest follows how each kind of car really gets tuned. Same prices and unlock levels
   for everyone, so an old save keeps what it owns. One line per part: name | stats | note */
const VSET={
 /* 660 cc and a snail: boost, then a bigger engine from something else */
 hatch:{engine:['Boost Controller|power 8|The same tiny turbo, told to try harder.','Bigger Turbo|power 16 end -4|Nothing, nothing, nothing, then everything.','1.3 Twin-Cam Swap|power 19 end 4|Twice the engine. No longer strictly a kei.','Superbike Swap|power 25 end -6|Revs to 13,000. So does your pulse.'],
  susp:['Cut Springs|grip 4|Free lowering. Well, nearly.','Kei Cup Dampers|grip 8|From a race series for shoeboxes.','Coilovers|grip 10 brk 2|Stiff and sharp.','Wide-Track Kit|grip 11 brk 3|A wheel at each corner, only more so.'],
  aero:['Lip Spoiler|aero 6 grip 1|A little downforce for a little money.','Oversized Wing|aero 14 power -2|Borrowed off something much larger.','Roof Scoop|aero 6 end 8|Feeds the engine and keeps it cool.','Flat Floor|aero 21|Smooth underneath, like a tea tray.'],
  cooling:['Bigger Radiator|end 10|It has to cool a turbo now.','Second Fuel Tank|end 18 power -1|Doubles the range. Halves the boot.','Front-Mount Intercooler|end 20 power 5|Wider than the grille. Worth it.']},
 /* the import: a small turbo, a lot of clever suspension, and one very big turbo at the end of the list */
 gti:{engine:['Boost Controller|power 7 end 1|Turns a small number into a slightly bigger one.','Front-Mount Turbo Kit|power 14 end -2|Whistles going up, sneezes coming down.','Forged Straight-Six|power 19 end 4|Takes any boost you care to feed it.','Big Single Turbo|power 32 end -6|Wait for it. Wait for it. There.'],
  susp:['Strut Braces|grip 5|Two bars, twenty minutes, much better.','Adjustable Arms|grip 9 brk 1|Every angle you never knew you had.','Coilovers|grip 13 brk 3|Low, stiff and slightly too bouncy.','Time Attack Suspension|grip 16 brk 5|Set up by a man with a clipboard.'],
  aero:['Chin Lip|aero 6 grip 1|First thing to meet every driveway.','Aluminium Wing|aero 14 power -1|Does something at speed. Looks good parked.','Vented Bonnet|aero 7 end 8|Carbon, or carbon enough.','Time Attack Aero|aero 21 grip 1|Plywood, rivets and ambition.'],
  cooling:['Alloy Radiator|end 10|Shiny, thick and always cold.','Baffled Sump|end 17|Keeps the oil where the corners do not want it.','Oil Cooler and Ducting|end 21 power 4|Tidy pipework. Very important.']},
 /* cubic inches: air in, air out, then a blower through the bonnet. The chassis needs all the help it can get */
 muscle:{engine:['Four-Barrel Carb|power 10 end -1|Drinks like it means it.','Headers and Big Cam|power 17 end -3|Shakes the whole street at idle.','Stroker V8|power 21 end 2|More inches. There is no substitute.','Roots Blower|power 32 end -10|Sticks out of the bonnet. So it should.'],
  susp:['Stiffer Leaf Springs|grip 3|Cart technology, but firmer.','Subframe Connectors|grip 8|Stops the body twisting off the line.','Four-Link Rear End|grip 10 brk 2|Finally, both back tyres pull together.','Tubular Front End|grip 12 brk 5|Drops 60 kg off the nose.'],
  aero:['Chin Spoiler|aero 6 grip 1|Keeps the nose down past 160.','Boot Wing|aero 18 power -1|Trophy shelf by day.','Ram-Air Scoop|aero 4 power 5 end 5|The faster it goes, the faster it goes.','Stock-Car Wing|aero 20 power 2|You could hang washing off it.'],
  cooling:['Four-Core Radiator|end 11|Big engine, big bucket of water.','Fuel Cell|end 19 power -1|Goes a long way, at four to the mile.','Oil Cooler and Twin Fans|end 23 power 3|Holds its temper in traffic.']},
 /* low, wide, engine behind you: throats, twin turbos and serious ground effect */
 wedge:{engine:['Straight-Through Exhaust|power 8|Louder than the paint.','Six Throttle Bodies|power 15 end 1|One gulp of air each.','Flat-12 Swap|power 19 end 1|Sounds like a very expensive argument.','Twin-Turbo Kit|power 33 end -8|Built in Munich by people who should know better.'],
  susp:['Lowering Springs|grip 4|Speed bumps are now a lifestyle.','Sports Dampers|grip 8|Keeps the tyres planted over bumps.','Rose-Jointed Arms|grip 11 brk 2|No rubber left anywhere.','Active Suspension|grip 14 aero 7 brk 5|Clever, expensive and always thinking.'],
  aero:['Front Air Dam|aero 11 grip 1|Shovels the air out of the way.','V-Wing|aero 21 power -2|Slows it down a touch. Looks unbelievable.','Side Intakes|aero 14 end 8 power 3|Big enough to lose a cat in.','Ground-Effect Kit|aero 34 grip 2|Sticks itself to the road.'],
  cooling:['Side Radiators|end 10|One either side, both busy.','Long-Range Tanks|end 17|Milan to Monaco without stopping.','Twin Intercoolers|end 20 power 5|Cold air, hot car.']},
 /* ---- the club ---- */
 sedan:{engine:['Race ECU|power 9 end 1|Mapped on a proper rolling road.','Slide Throttles|power 15 end 4|Nothing in the way at full noise.','2.5 Evolution Motor|power 21 end 3|A big four that lives at 8,000.','Turbo Evolution Motor|power 29 end -3|The one they had to ban.'],
  susp:['Adjustable Dampers|grip 6|Set it up for today\'s track.','Touring Car Uprights|grip 11 brk 3|Drops the body and keeps the angles.','Rose-Jointed Everything|grip 13 aero 3|You will feel every painted line.','Works Suspension|grip 15 aero 5 brk 6|Three championships in a crate.'],
  aero:['Adjustable Splitter|aero 8|Pull it out, tighten the bolts, go faster.','Two-Plane Wing|aero 14|The family can still use the boot.','Flat Floor|aero 20 grip 2|Sucks the car onto the road.','Evolution Aero Kit|aero 29 grip 1|Legal, if you read it quickly.'],
  brakes:['Race Pads|brk 9|Useless cold. Brilliant hot.','Six-Pot Calipers|brk 16 end 1|Six pistons a corner.','Water-Cooled Brakes|brk 23 end 4|Plumbed in, like a dishwasher.','Carbon Discs|brk 33|They glow, and that is a good thing.'],
  cooling:['Race Radiator|end 12|Keeps its head on hot days.','Endurance Tank|end 20|Goes long.','Dry Sump|end 25 power 3|Oil stays put, engine stays happy.','24-Hour Cooling Pack|end 30 power 7|Would quite like to do another day.']},
 rally:{engine:['Anti-Lag|power 10 end -1|Bangs, pops and frightens dogs.','Dog Box|power 15 end 4|No clutch, no manners, no waiting.','Group B Turbo|power 23 end -2|They stopped making these for a reason.','Twincharger|power 32 end -5|A supercharger and a turbo. Yes, both.'],
  susp:['Tarmac Springs|grip 6|Lower, stiffer, still a bit muddy.','Twin Dampers|grip 10 brk 3|Two on each back wheel.','Long-Travel Wishbones|grip 13 end 4|Jumps are now optional but encouraged.','Active Diffs|grip 16 brk 5 power 3|Sends the power to whoever is gripping.'],
  aero:['Gravel Splitter|aero 7|Has met several kangaroos.','Big Rear Wing|aero 14|Steers it in the air as well.','Vented Bonnet|aero 17 end 6|Lets the heat out in a hurry.','Group B Wings|aero 27 grip 2|Front, back and probably the roof.'],
  cooling:['Water Spray|end 11|Sprays the intercooler. And the car behind.','Stage Tank|end 17 power 1|Enough to get to the next service.','Dry Sump|end 22 power 4|Oil stays put, engine stays happy.','Water Injection|end 27 power 8|Straight into the engine. On purpose.']},
 gt:{engine:['Race ECU|power 10|Mapped on a proper rolling road.','Straight-Cut Six-Speed|power 16 end 3|Whines all day and never breaks.','Race V12|power 24|Twelve of everything.','Twin-Turbo V12|power 35 end -8|Crosses countries. Bends time.'],
  susp:['Adjustable Dampers|grip 4|Set it up for today\'s track.','Double Wishbones|grip 9 brk 3|Keeps the tyres flat on the road.','Rear Transaxle|grip 11 end 4|Moves the gearbox to the boot, for balance.','Active Ride|grip 13 aero 7 brk 5|The car thinks for itself.'],
  aero:['Front Splitter|aero 8|Nose down, tail tidy.','Ducktail and Dive Planes|aero 15 power 1|Tasteful, until you see the front.','Flat Floor and Diffuser|aero 22 grip 1|All the work is underneath.','Le Mans Body|aero 32|Only the badge is original.'],
  cooling:['Race Radiator|end 12|Keeps its head on hot days.','Endurance Tank|end 19|Goes long.','Dry Sump|end 23 power 4|Oil stays put, engine stays happy.','Night Stint Pack|end 28 power 8|Bigger everything, and driving lights.']},
 proto:{engine:['Race Map|power 9|Every number checked twice.','Sequential Gearbox|power 14 end 5|Shifts before you finish thinking.','Turbo Flat-Six|power 22 end -1|Won everything for about ten years.','Qualifying Turbos|power 33 end -9|Good for one lap. We need six.'],
  susp:['Race Springs|grip 6|Four of them, all furious.','Pushrod Suspension|grip 10 aero 3|Looks like a science project.','Third Spring|grip 12 aero 7|Holds the car up when the air pushes down.','Active Ride|grip 14 aero 9 brk 6|The car thinks for itself.'],
  aero:['Dive Planes|aero 10|Little shelves for the wind.','Low-Drag Wing|aero 16 power 2|Slippery on the straights.','Venturi Tunnels|aero 25 grip 2|The whole floor is a wing.','Long Tail|aero 35|Two metres of extra car, all of it useful.'],
  cooling:['Race Radiator|end 10|Keeps its head on hot days.','Lightweight Tank|end 16 power 2|Thin walls. Very thin walls.','Dry Sump|end 21 power 4|Oil stays put, engine stays happy.','Works Cooling Pack|end 29 power 5|Never gets tired.']},
 ghost:{engine:['Ghost\'s Own Map|power 9 end 1|He left the laptop in the glovebox.','Race Throttle Bodies|power 15 end 3|One gulp of air each.','Race Flat-12|power 22|He was always going to fit this.','Twin-Turbo Flat-12|power 31 end -7|He was told not to fit this.'],
  aero:['Night Splitter|aero 8|Black on black. Mind your shins.','Low Wing|aero 15|Stays out of the mirrors.','Venturi Floor|aero 22 grip 1|Ground effect, street car manners.','Phantom Aero Kit|aero 32|Nobody sees it. Everybody follows it.']},
 velvet:{engine:['Velvet\'s Map|power 9 end 1|Annotated in purple ink.','Close-Ratio Six-Speed|power 15 end 5|Every gear is the right gear.','Race V12|power 23|Hand-built, and she knows whose hands.','Quad-Turbo V12|power 34 end -7|Because three would be silly.']}};
/* the best of each kind. Nobody sells one until a sponsor puts in a word */
const RPART={engine:['Tiger Prawn Motor','Built in a van at 3 am. Do not ask about the smell.'],tyres:['Gekko Setae Compound','A million tiny hairs a tyre. Sticks to ceilings.'],susp:['Womblok Wide Track','Digs in and will not be moved.'],aero:['Skyplank Zero','Weighs nothing. Works everywhere.'],brakes:['Eight-Arm Calipers','Every arm has a grip on it.'],cooling:['Koi Pond Cooler','Calm, clear and always cold.'],nos:['Fizzgor Black Label','Not sold in shops. Not sold anywhere.'],
 engineC:['Gruntle Works Motor','You feel this one before you hear it.'],tyresC:['Mossback Forever Tyres','One set. The whole career, nearly.'],suspC:['Springaroo Bounders','Up, down, and never out of line.'],aeroC:['Kitefin Mk II','Flies the car, only downwards.'],brakesC:['Halt Family Reserve','Four generations of stopping.'],coolingC:['Frozen Burrito Pack','Still solid in the middle after six laps.'],nosC:['Moojet Double Cream','Whipped to order.']};
{const F=(sl,c,u,cl)=>{const top=PARTS.filter(p=>p.slot==sl&&p.p&&(p.cl||1)==cl).sort((a,b)=>b.p-a.p)[0],[n,d]=RPART[sl+c],p={slot:sl,id:sl+c+'R',n,p:Math.round(top.p*(cl==2?.55:1.1)/50)*50,u,s:{},d,rare:1};if(cl==2)p.cl=2;if(sl=='nos')p.nos=cl==2?{fill:37,boost:.32,dur:7.4}:{fill:43,boost:.295,dur:7.1};PARTS.push(p);PBY[p.id]=p};
 for(const[sl]of SLOTS){F(sl,'',2,1);F(sl,'C',7,2)}}
/* what makes each car its own project. [price, levels earlier or later] for each slot; anything not listed is standard */
const PLAN={
 gti:{susp:[.6,-2],brakes:[.6,-2],tyres:[.8,0],engine:[1.3,0],aero:[.9,0]},
 muscle:{engine:[.5,-2],nos:[.75,-1],cooling:[.8,-1],tyres:[1.15,0],susp:[1.45,0],brakes:[1.4,0]},
 wedge:{aero:[.55,-2],tyres:[1.15,0],engine:[1.3,0],susp:[1.2,0],brakes:[1.2,0],cooling:[1.2,0],nos:[1.2,0]},
 ghost:{tyres:[.8,-1],aero:[.8,-1],engine:[1.35,0],susp:[1.2,0],brakes:[1.2,0],cooling:[1.2,0],nos:[1.2,0]},
 sedan:{brakes:[.55,-2],cooling:[.55,-2],tyres:[.85,0],susp:[.8,-1],engine:[.95,0],aero:[.9,0]},
 rally:{susp:[.6,-2],engine:[.85,-2],aero:[1.35,0],brakes:[.9,0]},
 gt:{engine:[.6,-2],nos:[.75,-1],susp:[1.35,0],brakes:[1.35,0]},
 proto:{aero:[.6,-2],susp:[.7,-2],engine:[1.3,0],tyres:[1.15,0],cooling:[1.2,0],nos:[1.2,0]}};
/* one part each that fits nothing else. fx changes how the car drives: am off the line, cg in corners, tm flat out */
{const O=(only,slot,n,p,u,s,fx,d)=>{const q={slot,id:slot+'X_'+only,n,p,u,s,d,only,fx};if(FRAMES[only].cl==2)q.cl=2;PARTS.push(q);PBY[q.id]=q};
 O('gti','susp','Drift Angle Kit',2200,5,{grip:17,brk:4},{cg:.055},'More steering lock than sense.');
 O('muscle','tyres','Drag Radials',2100,5,{grip:19},{am:.45},'Leaves. Then you hear it.');
 O('wedge','aero','Active Aero',2200,5,{aero:36,grip:2},{cg:.022,tm:.006},'Flaps that move by themselves. Mostly when asked.');
 O('ghost','engine','Kenji\'s Notebook',18000,11,{power:29},{tm:.012,cg:.012},'Every shift point, every corner, in very small writing.');
 O('sedan','brakes','Works Brake Bias',7600,10,{brk:24},{cg:.02},'A little knob on the dash. Do not lend it out.');
 O('rally','susp','Hydraulic Handbrake',9400,11,{grip:15,brk:4},{am:.5,cg:.012},'Pull for corners.');
 O('gt','engine','Long-Leg Gearset',11000,12,{power:28,end:2},{tm:.012},'Still has a gear left. Always has a gear left.');
 O('proto','aero','Fan Car Kit',11500,14,{aero:32},{cg:.02},'Hoovers itself to the road. Banned almost everywhere.')}
const baseOf=f=>f=='kei2'?'hatch':f[1]=='_'?(f[0]=='x'?SIG:SIG1)[f.slice(2)][0]:f,VC=new Map();
/* a part as it is on one car. Rare parts beat that car's best by a third, with none of the drawbacks */
function pv(id,f=S.frame){const b=baseOf(f),k=b+id;if(VC.has(k))return VC.get(k);const p=PBY[id];if(!p)return p;let o=p;const n=+(/(\d+)$/.exec(id)||[0,0])[1],q=((VSET[b]||{})[p.slot]||[])[n-1];
 if(p.rare){if(!p.nos){const s={};for(const t of PARTS.filter(t=>t.slot==p.slot&&t.p&&!t.rare&&!t.only&&(t.cl||1)==(p.cl||1))){const v=pv(t.id,f).s,g=Object.values(v).reduce((a,x)=>a+Math.max(0,x),0);if(g>=(s.g||0)){for(const z in s)delete s[z];Object.assign(s,v,{g})}}delete s.g;if(p.slot=='tyres'){for(const z in s)delete s[z];Object.assign(s,p.cl?{grip:30,end:5}:{grip:22,end:4})}for(const z in s)s[z]>0?s[z]=Math.ceil(s[z]*1.32):delete s[z];const x={brakes:'grip',cooling:'power',susp:'aero'}[p.slot];if(x)s[x]=(s[x]||0)+(p.slot=='brakes'?8:5);o={...p,s}}}
 else if(q&&(p.cl||1)==(FRAMES[b].cl||1)){const[nm,st,d]=q.split('|'),w=st.split(' '),s={};for(let i=0;i<w.length;i+=2)s[w[i]]=+w[i+1];o={...p,n:nm,s,d}}
 {const m=(PLAN[b]||{})[p.slot];if(m&&p.p&&!p.only)o={...o,p:Math.round(o.p*m[0]/10)*10,u:p.rare?p.u:Math.max(p.cl?6:0,o.u+m[1]),m:m[0]}}
 VC.set(k,o);return o}
/* what a part looks like on the car. Only a V8 gets the blower through the bonnet */
const lookN=(id,f)=>{const p=PBY[id];if(!p||!p.p)return 0;const n=p.only?3:p.rare?({brakes:3,cooling:3,nos:3}[p.slot]||4):+(/(\d+)$/.exec(id)||[0,0])[1];return p.slot=='engine'&&baseOf(f)!='muscle'?[0,1,2,2,3][n]:n};
