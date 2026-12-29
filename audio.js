/* ===== sound: all synthesised, starts on the first click ===== */
const SND=(()=>{let a=null,m,eng,lp,o1,o2,o3,sk,skG,wd,wdG,ns,nsG,on=true,buf;try{on=localStorage.getItem('rrsnd')!=='0'}catch(e){}
 const T=()=>a.currentTime,to=(p,v,k=.06)=>p.setTargetAtTime(v,T(),k);
 function init(){if(a||!on)return;const C=window.AudioContext||window.webkitAudioContext;if(!C)return;try{a=new C()}catch(e){return}
  m=a.createGain();m.gain.value=.5;const cp=a.createDynamicsCompressor();m.connect(cp);cp.connect(a.destination);
  buf=a.createBuffer(1,a.sampleRate*2,a.sampleRate);const d=buf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  eng=a.createGain();eng.gain.value=0;lp=a.createBiquadFilter();lp.type='lowpass';lp.frequency.value=500;lp.Q.value=3;const ws=a.createWaveShaper(),cv=new Float32Array(256);for(let i=0;i<256;i++){const x=i/128-1;cv[i]=Math.tanh(x*2.6)}ws.curve=cv;
  const os=(t,g)=>{const o=a.createOscillator(),q=a.createGain();o.type=t;q.gain.value=g;o.connect(q);q.connect(ws);o.start();return o};o1=os('sawtooth',.4);o2=os('sawtooth',.32);o3=os('square',.22);ws.connect(lp);lp.connect(eng);eng.connect(m);
  const nz=(type,f,q)=>{const s=a.createBufferSource();s.buffer=buf;s.loop=true;const b=a.createBiquadFilter();b.type=type;b.frequency.value=f;b.Q.value=q;const g=a.createGain();g.gain.value=0;s.connect(b);b.connect(g);g.connect(m);s.start();return[b,g]};
  [sk,skG]=nz('bandpass',1500,5);[wd,wdG]=nz('lowpass',500,.4);[ns,nsG]=nz('bandpass',2600,.8)}
 const ready=()=>{if(!on)return false;init();if(a&&a.state=='suspended')a.resume().catch(()=>{});return!!a};
 function tone(f,d,v=.25,type='square',f2){if(!ready())return;const o=a.createOscillator(),g=a.createGain();o.type=type;o.frequency.setValueAtTime(f,T());if(f2)o.frequency.exponentialRampToValueAtTime(f2,T()+d);g.gain.setValueAtTime(v,T());g.gain.exponentialRampToValueAtTime(.0008,T()+d);o.connect(g);g.connect(m);o.start();o.stop(T()+d+.02)}
 function hiss(d,v,f0,f1,type='bandpass'){if(!ready())return;const s=a.createBufferSource(),b=a.createBiquadFilter(),g=a.createGain();s.buffer=buf;b.type=type;b.Q.value=.9;b.frequency.setValueAtTime(f0,T());b.frequency.exponentialRampToValueAtTime(f1,T()+d);g.gain.setValueAtTime(.0008,T());g.gain.linearRampToValueAtTime(v,T()+d*.25);g.gain.exponentialRampToValueAtTime(.0008,T()+d);s.connect(b);b.connect(g);g.connect(m);s.start(0,Math.random());s.stop(T()+d+.02)}
 return{get on(){return on},ready,
  toggle(){on=!on;try{localStorage.setItem('rrsnd',on?'1':'0')}catch(e){}if(!on&&a){a.close().catch(()=>{});a=null}else ready();return on},
  /* rv 0..1 revs, v speed, s slip, n nitrous */
  drive(rv,v,s,n,frame){if(!a||!on)return;const base={hatch:62,gti:56,muscle:36,wedge:48,ghost:50,sedan:52,rally:60,gt:34,proto:66,velvet:44}[frame]||50,f=base*(1+rv*2.5)*(1+n*.12);to(o1.frequency,f,.04);to(o2.frequency,f*1.507,.04);to(o3.frequency,f*.5,.04);to(lp.frequency,320+rv*rv*2300+n*900,.05);to(eng.gain,.085+rv*.075,.08);to(wdG.gain,Math.min(.1,v*v*.00005),.2);to(skG.gain,s*.055,.05);to(sk.frequency,1300+s*500,.1);to(nsG.gain,n*.10,.05)},
  quiet(){if(!a)return;for(const g of[eng,wdG,skG,nsG])to(g.gain,0,.12)},
  click(){tone(620,.05,.05,'triangle')},nope(){tone(140,.12,.08,'square')},beep(go){tone(go?1040:520,go?.5:.16,.14,'square')},
  buy(){hiss(.16,.3,2600,900);setTimeout(()=>hiss(.12,.3,3400,1200),110);tone(180,.12,.16,'triangle',90)},
  cash(){tone(1320,.06,.05,'triangle')},nos(p){hiss(p?.7:.45,p?.5:.32,500,5200);tone(70,.4,.4,'sine',38)},pass(up){tone(up?520:300,.09,.08,'triangle',up?780:200)},
  slam(){tone(95,.5,.5,'sine',34);hiss(.3,.25,900,200,'lowpass')},whoosh(){hiss(.5,.2,300,2600)},stamp(){tone(150,.2,.4,'sine',50);hiss(.09,.35,4200,1500)}}})();
