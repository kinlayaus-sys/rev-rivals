# Rev Rivals notes (29 Dec 2026)
- Parked for later: betting on rivals. Removed: Save/Race/Push, radio replies.
- Tier 2 ("club", daytime): new cars, parts, tracks, more professional rivals; drivers stay; third car slot costs money. Racing on Easy is expected at first.
- Start fresh: only available once club is reached. Back to day one with permanent points; points depend on LEVEL reached (time played), not story progress. Several runs needed to finish tier 2; makes Hard useful in the underground.

## Auto drive (29 Dec)
Auto is per driver (c.auto). Sent races never cost freshness; auto does. Tank = 6 + stamina/5 events. AU in idle.js holds seconds per event and share of prize/cred: open 60 s, hidden 5 min, closed 40 min (no cred). Empty = rests ~20 min, then goes back out (not while closed). Each needs a free car; 2 out at once, 3 with the bay. Old single auto switch, second crew and standing orders are gone. FR0 in crew.js recentres the freshness bonus.

## Drivers and cars are pairs (29 Dec)
c.car per driver, S.frame is the front driver's. pick(i), assign(driver,car), fixCars(), flip(league) in act2.js. Spare cars go to whoever has none. kei2 = $500 second car, same model. Third bay removed. RTG first three values softened for the start; 4th still pays no cred.

## Auto is learnt per driver (29 Dec, supersedes the freshness notes above)
c.al 0-5 (ASH share of prize 30-70%, cred is 0.7 of that, ACO costs x max(300, 60% of fee)). Robbie starts at 1 as his trait, everyone else is taught. No tiring while the game is open or in another tab; fresh/tank only limits closed time.

## GitHub
Kyle said yes (29 Dec) to sending every update to kinlayaus-sys/rev-rivals after the live artifact. Build with /tmp/split.py steps in gh/site: plain files, bump ?v= in index.html, push index.html last.

## 29 December, late: drivers, rare parts, codes
- Second driver joins free at level 5 in their own street car (`y_*`). Third and fourth cost $20,000 and $35,000 and bring a club car (`x_*`). Order is shuffled each run (`S.ord`).
- `parts.js`: ids, prices and levels are shared by every car (old saves keep working), names and numbers come from `VSET` by car. Rare parts are `R` ids, a third better than that car's best, on sale once `S.sp.sg[sponsor]` is set.
- 14 sponsors, one challenge at a time (`S.sp.pin`). Races on auto or more than one level below yours don't count.
- Skip and 4x are bought (`KITS`) and kept in `S.leg.kit`. Saves from before got both free.
- Codes live in `cheats.js`.
- Agents' balance numbers: club in about 1.2 h of pure race time, act 2 1.5 to 2.1 h over 3 to 4 runs. `VETM` caps how fast reruns get, `WALL` is how hard the club pushes back.
- Time away is capped on purpose (Lounge 4, Night crew 5) so a closed garage never out-earns racing.
- Parked: more difference between cars (prices, unlock order), cred while closed.

## 30 Dec: import coupe, a plan per car, top speed and acceleration
- `spd`/`acc` replaced power. profile(): brake zones, accel fades near vmax, KK per track sets how hard corners bite. Re-run /tmp/b8 base.js, curve.js, lv.js after touching vmax/accel/corner formula.
- PLAN (parts.js) = price multiplier and level shift per car and slot. One exclusive part per car, level 6 on the street, about as good as a rare one and dearer.
- HOME 3.5% on a car's home road. Boss races 1 and 3 are on your home road, race 2 on theirs.
- RTG raised for levels 3 to 7 after four gamers said the middle was a walkover. GI_ 6.3 keeps Ghost where he was.
- Hired club drivers bring parts from two levels back, untuned. Racing below your level pays .88 money and .55 cred a level.
- Auto follows Easy at the club. bestBuy never suggests a part that lowers the score.
- Club: VI_ 14.1 gives about four runs. wearRed() has its own club curve, because the old clamp was already full there and endurance did nothing. The Proto has no home road, so its first Velvet race is on her road.
- Not done from the play test: reloading mid-race dodges a loss (left alone, phones kill tabs).

## 30 Dec, later: the pro scene (act 3)
- `prodata.js` = cars, people, parts. `pro.js` = seasons, table, titles. `garage.js` was split out of ui.js (GitHub files must stay under 64 KB). `g3/procars.js` = car bodies (the single seater has its own builder), `g3/park.js` = circuits. New lines: `node tools/lines3.js`.
- club() means anywhere past the street, pro() is league 3. Titles live in `S.leg.ti` and survive fresh starts, `S.leg.vel` = beat Velvet once, so reruns race her once, not three times. Reruns ALWAYS start on the street (Kyle, 30 Dec: blasting through it with a boosted car is the point) and get RERUN 5% pace there. Street Pass (8 points, after 5 resets) is the only way to skip it, and it asks each time, `S.leg.champ` = beat Zero.
- Seasons: SER (level, strength, rivals), 10/6/3/1, quitting is last. Pro cars get 7.5% on their own kind of road (homeOf), others 3.5%.
- Balance sims: /tmp/b8 act3.js (whole act), road.js (best car per road), lv.js (street win rates, picks races like a player; RARE=1 adds rares). Act 3 about 2.3 h over 2 to 4 runs. Street Normal 60 to 70%, Ghost near even first time.
- buyAll leaves a new driver's fee alone (tin). Below-level racing: .8 money and .55 cred a level, no Hard bonus.
- Not done: seasons that run while away, two cars in one race, rival teams. All asked for by testers. Act 4, drift and drag later.

## Planned after pro (Kyle, 30 Dec 10:45)
- Start screen: Continue, New Game, Unlocks (see and spend legacy points there), Exit (saves, back to start screen: a page can't close its tab).
- After beating Zero: F1-style podium/trophy cutscene, "New Game+ unlocked". Can keep playing the run to farm rep/resets.
- New Game+: same progression, all new art: hovercars (Wipeout feel, junkers up to F1-style hovers), space tracks. MUCH harder: about double the resets per tier, dearer parts, no difficulty option, reset unlocked from the start, "you love to grind". Unlocks and titles carry over. Normal New Game stays available.
- Build ONLY the street tier first, let him see it, then decide on the rest.
- 10:53 update: no need to prompt him; build ALL of New Game+ (street, club, pro hovers), then have fan agents critique the art (street-scene fan, amateur/club racing fan, F1 fan, spaceship fan) and do another art pass.
- 11:12: "Keep going" toggle on results: 5 races then stops (built).
- NG+ art built: g3/hover.js (craft), g3/space.js (28 space themes by track id), g3/sky.js, g3/hangar.js; switch with G3.setNG(1). Game rules still to build: ng.js, start screen, podium.

## v17: the fans' art pass
Four critics (street, club, F1/endurance, spaceship) reviewed a v16 snapshot. Rules that came out of it:
- Race numbers come from the driver's name (numOf) and are on doors, back glass, stock car roofs, formula fin and nose. Zero has none on purpose. A sponsor door keeps only the glass number.
- raceDay() in world.js holds marshals, brake boards, tyre walls, catch fence and pop-up pits. t3r2 counts as a circuit. Fence uses fade:1 because the chase camera can sit outside it.
- Night streets have a trade each (DIST): little Tokyo, docks, motel strip.
- Hovercraft always burn; boost adds the blue plume. Street craft are junk (rust map), pro craft are clean.
- Space decks and walls clamp specular, or a low sun whites out the picture.

## v19: driving
- steer() in core.js plans a lane every 0.22 s from a cost (racing line, moving, other cars, no crossing sides, corridor 1.15 s ahead). c.cap lifts behind a car or when squeezed at the wall. c.held gives lost road back so results match v18 (checked over 725 races at three strengths).
- Drift is looks only (main.js, v.dr): street .37, club .17, pro .07 rad, scaled by DRF per frame, less with a car alongside. Pivot is the front axle.
- Overlap test: /tmp/b8/pass.js style sim, 69 s a race in v18, about 1.3 s now.

## v20: contact causes mistakes
Total mistakes a race match v19 (17 / 10.5 / 13 by tier). SOLO .68 of the old corner chance stays random; the rest needs rub (car within CL and 2.75 sideways in the last .12 s) at RUB per tier. 12% of tangles spin against 6% alone, 20% take both cars. Focus, nerve on the last lap, orders and perks scale both.

## v21: resets add up honestly (Kyle, 30 Dec 13:15)
- The VET catch-up (x3 to x4.5 on reruns until Ghost) is gone. He saw $2.1k for a first race at "+30%". Never hide a multiplier: bonus screen shows "All up, you earn".
- Big Money and Big Name: no cap, 15% a level for ten, then 5%. Works Tuning: no cap, +2% on every stat for five, then +1% (in carStats, replaces legP pace). Cost bcost(): 1 to 5 for ten levels, then +1 every five. Higher Ceiling no longer needs 2 resets.
- Act 2 in sims about 4.4 h active, up from 3.4 h.
- An audit agent then compared code with what the game says. Fixed: club pay is by tier not strength; "Win on Hard" sponsor jobs count any win in NG+; an empty reset isn't a run and never overwrites undo; NG+ points at levels 3 to 7 cut to 2, 5, 9, 14, 22 (no farming); no hidden Easy in NG+; closed-garage % is the real one; hidden tab shares the 16 h cap; away cred is what you really got; "Rep up" text waits for the boss; plus small ones. NGT.w lowered (.062/.112/.182) because Works Tuning is gentler: Ghost about 6 resets, Velvet 13, about 9.5 h.
- Known, left alone: moving the phone clock forward pays; naming yourself Ghost, Velvet or Zero enters the code.

## v22: rep up by itself (Kyle, 30 Dec 13:55)
Toggle on the level sheet (S.ar), open after the first reset or in New Game+, off until chosen. autoRep() moves up only when repReady(): the best car's gap halfway through the next level is -15 or better. His worry was logging back in stuck in losing races. Manual rep up is still there. Away panel shows the levels gained.
- 14:22 (Kyle): the per-level cred cap is gone, spare cred carries over (gateLv: only stops at 8 until Ghost, 20 until Velvet). Points for levels 18 to 30 raised (34 up to 262), one-off "firsts" (FIRST, S.leg.ms, S.leg.top) pay at once.

## v22: the long climb (Kyle, 30 Dec 14:41 to 15:08)
- New Game+ is gone ("silly"). Beating Zero opens the launch: tiers 4 to 6, levels 31 to 60, same run. S.ng=1 from launch() until the next reset. Inside, levels run 1 to 30 again; anything shown goes through lvT(). Tier names LGN(): Scrap, Orbital, Galactic.
- Carried over: cash, drivers with training, garage upgrades, pit crew, bonuses, paints. Left behind: cars, parts, sponsors' rare parts. Old NG+ runs are converted in fixAct2 (o.sx).
- NGT: k 250 prizes, c 3,000 costs, W rival gain by level (from /tmp/b8/cal6.js), sw and need for the Space League. Season rivals use sw, not W.
- SCREW: eight space drivers, each trains past Earth's cap by x. swapOut() is who they replace. capOf(c) is the cap, never CAP alone.
- Points: ptsAt past 30 is 262 + 8d + .22d². One rate for everything (PTK).
- Perks (pk) turn up at resets 10, 12, 14, 16: Overdrive, Salvage, Night Shift, Loyalty. Overdrive bursts are .55 strength and each adds 30% mistakes.
- Seasons: one driver, S.sl list (v4), slot k; two slots in space. simRound gives each car its own luck, so a call (q.o: [race, lap, p/s/b]) never changes the past or anyone else. Pit crew S.pcs t/p/e, cash only.
- Trips: trips.js, c.ssn=2 with c.trip. Everything settled on leaving, shown by the clock. 70% of the prize, 30% cred, best when the game is closed.
- Skip: after 2 resets, on tracks won (S.leg.won, wonN in space), never bosses. Race Radio refunded. 8x is the ff8 upgrade, per run.
- Auto rep up runs only with the game on screen. Autos bank two levels at most (autoRoom), four overnight with Night Shift.
- Big Name pays a third of its bonus as money. Long Shift is 30 minutes a level.
- Director camera: G_mode 'dir' (Auto button), direct() picks shots, G.mode is what's on screen now. Cars in the way fade whole (uNC), never in slices.
- Results: c.lost is real seconds lost to mistakes, measured against what the car could do there.
- needs() is ranked at the end: money waiting, bosses, new car, big upgrade, rep up, difficulty, then sponsors, coaching.
- Space interface: body.ng at the end of head.html, orbit() dial, SairaW upright wide face (font/wide.css).
- Whole-career sim: /tmp/b8/full2.js (races at 62 s). The old full.js gave up a run too early after a boss, so its reset counts were too high.

## v23: pace (Kyle, 30 Dec 15:50 to 15:59)
He went through street and club in about 20 minutes with Skip: "too much cash and rep per race", "tap tap tap 7k (2 racers)".
- A skipped race pays half the money and cred (SKP), both cars. The result says so.
- Every point adds 0.5%, was 1.5% (PTK). Big Money and Big Name are 10% a level for ten, then 3%, was 15 and 5 (BGK). Space costs came down with them, c 3,000 to 900.
- No rep up past a boss: bossLv() 7 Ghost, 15 Velvet, 26 Zero. A save already past one stays where it is.
- Sims playing his way (4x, Skip when open, two cars, /tmp/b8/time.js): Ghost 80 min on a clean start, 23 min on the first reset, 7 to 9 min once Skip opens. Velvet falls about reset 14. Total prize bonus by reset 10 about 3.7x, was about 10x.
- Without Skip: Zero about reset 12, 27 to 31 h. Zero in space about reset 17, 44 to 50 h.

## v24: nudges, not sweeps (Kyle, 30 Dec 16:28 to 16:31)
"Going from 1.5 to .5 is too big ... let's just do nudges rather than big sweeps." Points are back to 1.5% each, Big Money and Big Name to 15 then 5, space costs to 3,000. The only pace change left is that a skipped race pays 75% (SKP). Boss stops stay. Change one pace number at a time from here.
- Starting further up (Kyle, 16:36): beat a boss in five runs (S.leg.kl, counted once a run) and a new run can start at the next area. STARTS, startAt(), startList() in act2.js. "A reasonable build but nothing great": the boss's car, 2 to 4 drivers at 72 to 94% of their cap, some cash. S.s0 is the level started at; points only count past it, and a run with none isn't a reset, or it could be farmed. Old saves get credit from past runs (fixKills).
- Sims at v24 numbers. With Skip: Velvet at run 8 or 9, Zero at run 11 or 12, about 16 h. Without: Velvet at run 4 to 6, Zero at run 7 to 9, about 21 h. Most of that is waiting on seasons.

## v25: seasons in space (Kyle, 30 Dec 16:45)
- The Space League opens in tier 4 with one team, "so they don't lose a feature". Tier 5 adds the second (slotN), which carries through tier 6. SERE and SERS are the two lists, skin() swaps them into SER. Each space cup has a class (cl): scrap, orbital, then three galactic. sw, need from /tmp/b8/cal8.js.
- Deep Space is a fifth cup: ten races, 12 hours. Zero in space wants all five.
- Short Season (quick): 5% off the clock a level, ten levels, 50% at most, 335 points in all. "It's gotta cost a bit, so at that reset you really have to make a call." Shown once Velvet has been beaten. q.f is fixed when a season starts.

## v26: the living garage
- Home is now a room (`g3/room.js`, `living.js`). `roomState()` reads the save and `G3.roomSet()` shows it, so the room can only show what is true. `roomFocus()` decides where the camera is from the tab and open panel: room, station, car, driver or trophy room. All tabs share it. The start screen still uses `preview()`.
- Tabs: Garage (`career`), Car (`garage`), Team (`driver`), Season, Rivals. Code ids didn't change. Upgrades left the Car tab: tap the station, or the List button. Pit crew lives in Team and the pit wall.
- Workshop and Training have five looks (levels 1, 3, 6, 10, 15), one small extra per level between, and brass tiles past 15. Lounge and Night crew change every level.
- Trev (tyres), Jules (recharge) and Mei (engineer) are the pit crew.
- Cars on auto are out for the second half of each event and return with the money.
- Trophy room: cups, boss plates, paints, fresh starts, last team (`leg.photo`). Never reset. Also behind the Rivals tab.
- `moveOut()` empties the room before a fresh start. Tap skips it. Reduced motion skips it.
- If 3D fails, `ROK` goes false and `turn()` falls back to the old turntable, with everything still in List.
- Velvet: `velI()` is 14.1 plus .3 for each earlier run she was beaten in, up to 15.0. Kyle wanted the club smoothed "medium". Cups being easy after the first and middle resets blurring together are intended: you're meant to move on.
- Fixed: Home only offers a cup with a podium in it, the first race after a reset shows real odds, trips say when cred was full, two-car camera shots keep both cars in on a phone.

## v27 (live 30 Dec, 21:10)
- Auto rep up no longer waits for a better car on space levels 1 and 2, because the first craft opens at level 33 (space level 3). It used to stall there.
- Space Zero is +4.5 stronger (29.1). Earth Zero is unchanged at 24.6. First race is about 75 to 90% for a player who resets, was 100%.
- Tier 5 was over in about 25 minutes because its rivals barely gained on you. NGT.W tier 5 now climbs to .56 and settles at .5 (was .45 and .35). Balancer's player, four careers each way from the launch: time racing in tier 5 0.23 to 0.58 h before, 0.63 to 1.06 h after, one or two resets there, whole game still 8.2 to 8.7 h because tier 6 gets shorter. .58 was a wall (five resets).
- Tier 4 now offers "Start fresh" on Home when you've won under a fifth of your last dozen or so races (once a level), or lost to space Ghost twice running. Before, the prompt only existed past the first tier.

## Next up (Kyle, 30 Dec 21:03, for 31 Dec). Not built yet
- (Done in v28) Small, out-of-the-way tips for a new player: you earn money even when you lose, so do a couple of races, then buy parts. Early races should be ones you can win (Kyle, 21:05).
- Done in v27: tier 4 gain .36/.325 to .33/.27; perks at resets 4, 6, 8, 10 (were 10, 12, 14, 16), with the list shown from reset 4. Nebula Cup left at 4.6, easing it changed nothing.
- To check: does losing on Hard in tier 4 pay better than winning on Normal?

## v28 (31 Dec): the first night
- Brand new games only: Ghost lends you his car (`S.loan`, `loanOut()`), race one is a win every time, then he takes it back (`loanBack()`) and you have the Kei and $585. Rivals in that race run at `LOANI` 2.6, so it looks like a race. Beating Ghost for real is how you keep that car. Kyle's idea, after a friend's first race on v27 was a loss in the Kei.
- `tutRow()` puts one line in the usual Home strip: buy an engine (Show me zooms into the car), go and race it, every finish pays. Gone by race five. Never after a fresh start.

## v29 (31 Dec)
- Keep going (5 races, 8 s between them) is pinned above the buttons on the results page, and shows from the first race after a reset. In six-car races it had been pushed under the buttons and Kyle thought it was gone. Still not offered after a boss race.

## v30 (31 Dec): twelve fixes from Jas, Dom and the critic, all approved by Kyle
- Space garage: cool light, a landing pad, stars and a planet all around. Moving out clears the screen first. Darker fade behind cash and settings on close-ups. Results backdrop follows the race, not the car. Trophy room counts every paint and the current run's level.
- First night: "Hand back the keys" goes on to the engine by itself. The "every finish pays" tip only shows when nothing is affordable. A rep up re-picks the race (S.bi=-1). The first room upgrade is suggested once there's no part worth buying.
- Overdrive says what it does. Space Zero gets +3 (32.1) if you have Overdrive switched on, and Home says so. Tier 5 home road bonus 3.5% to 7.5%, same as pro cars.
- Parked: one tier 5 cup split into technical and endurance halves, one team each (Dom). Hard pays last place about half as much again as Normal; could pay the bonus for a podium only.

## v31, 1 Jan 2027: the phone on its side
- Kyle: sideways was "horrible, the UI is just all over itself". Cause: a Pixel 8 is 915 wide sideways and the desktop layout started at 900 whatever the height. Desktop now also needs more than 520 of height (`WIDE()` and the media queries must agree).
- Sideways: picture, cash, name and level on the left 42%, everything to tap on the right, tabs bottom right. Results: car and place left, money first on the right. All cards fill the right side with their buttons pinned.
- Test at 915x360, 915x330, 915x290 (inside the Claude app), 740x320 and 915x170 (keyboard up), not just 860 wide.
- UI critic (Mara): 2/10 before, 7/10 before her fixes. Her four broken items are fixed. Waiting on Kyle: dial and Nitro cover the car in the chase view, gap before Quit, training above the auto pay buttons, shorter pop-ups.
