/* ===== the pro cars. Three closed cars share the club builder and get their faces here. The single seater is built from scratch ===== */
import {THREE,clamp,lerp,merge,xf,box,cyl,rbox,geo,LOD} from './util.js';
import {SP} from './spons.js';
import {M,paintMat,tyreGeo,rimGeo,numTex,numOf} from './cars.js';
const PI=Math.PI,V=(x,y,z)=>new THREE.Vector3(x,y,z),S2=[1,-1];
export const PDEF={
 /* silhouette racer: an import coupe shape stretched over a race car. Boxed arches, chimney wing */
 silo:{L:11,W:5.25,sill:.26,R:.92,wr:2.2,wf:8.75,sh:.2,club:1,sd:0,
  top:[[0,2.1],[.6,2.2],[2.1,2.2],[4,2.0],[6.8,1.92],[8.7,2.04],[10,1.62],[11,1.16]],hw:[[0,.94],[1.4,1],[3.2,1],[3.9,.86],[7.0,.85],[7.6,.99],[9.8,1],[11,.86]],endR:.26,flare:.07,
  cab:{r0:1.05,r1:3.5,f1:5.25,f0:7.0,h:3.08,wb:.76,wt:.6,bp:0},face:'silo'},
 /* stock car: a brick with the corners sanded off */
 stock:{L:12,W:4.95,sill:.28,R:.95,wr:2.35,wf:9.35,sh:.4,club:1,sd:0,
  top:[[0,2.3],[1.2,2.42],[3,2.32],[7,2.14],[9.5,2.08],[11.1,1.84],[12,1.36]],hw:[[0,.95],[1.5,1],[3.5,.985],[8,.985],[10,1],[12,.88]],endR:.55,flare:.05,
  cab:{r0:1.7,r1:3.55,f1:5.75,f0:7.6,h:3.42,wb:.87,wt:.69,bp:0},face:'stock'},
 /* endurance hypercar: a teardrop between four fins */
 hyper:{L:12,W:5.35,sill:.22,R:.9,wr:2.05,wf:9.6,sh:.26,mid:1,club:1,sd:0,
  top:[[0,1.66],[1.9,2.04],[3.9,1.66],[6.4,1.34],[8,1.44],[9.6,2.02],[10.9,1.42],[12,.66]],hw:[[0,.97],[1.9,1],[4,.86],[6.6,.83],[9.5,1],[11.1,.95],[12,.84]],endR:.2,flare:.05,
  cab:{r0:2.7,r1:4.9,f1:6.3,f0:8.4,h:2.8,wb:.52,wt:.4,bp:0},face:'hyper'},
 /* the champion's car. No badge, no number, no visible door */
 zero:{L:12.1,W:5.4,sill:.2,R:.93,wr:2.15,wf:9.65,sh:.24,mid:1,club:1,sd:-.02,
  top:[[0,1.54],[1.7,2.06],[3.8,1.82],[6.2,1.54],[8.2,1.52],[9.65,2.04],[11,1.3],[12.1,.58]],hw:[[0,.9],[2,1],[4.6,.8],[7,.78],[9.6,1],[11.3,.88],[12.1,.6]],endR:.16,flare:.06,
  cab:{r0:1.7,r1:4.5,f1:5.95,f0:9.0,h:2.72,wb:.5,wt:.34,bp:0},face:'zero'},
 formula:{L:12.6,W:5.2,sill:.2,R:1.0,wr:1.9,wf:9.6,sh:.2,mid:1,club:1,sd:0,open:1,top:[[0,1.5],[6,2],[12.6,.8]],hw:[[0,.4],[6,.5],[12.6,.2]],endR:.2,cab:{r0:3,r1:4,f1:5,f0:6,h:2.6,wb:.3,wt:.3,bp:0},face:'formula'}};
export const PTIPS={silo:[],stock:[],hyper:[[0,.2]],zero:[],formula:[[0,.16]]};
export function proFace(q){const{frame,d,F,L,W,X,top,hw,Ra,B,FX,RX,cs,lk,c,strip,bar}=q,xm=X((d.wr+d.wf)/2),ll=d.wf-d.wr-2*Ra-.1,noRear=!lk('aero')&&!cs.rear,slope=u=>Math.atan2(top(u+.3)-top(u-.3),.6);
 const split=(l,w,y)=>B.carbon.push(rbox(l,.08,W*w,.03,FX-l*.1,y,0)),skirt=(h,o=0)=>{for(const s of S2)B.carbon.push(rbox(ll,h,.36,.04,xm,d.sill+.02,s*(W/2-.12+o)))},diff=(n,h,w)=>{B.carbon.push(rbox(1.0,.08,W*w,.03,RX-.05,.34,0,0,0,-.2));for(let i=0;i<n;i++)B.carbon.push(box(.8,h,.05,RX-.06,.34+h/2,((i+.5)/n-.5)*W*w))};
 const blade=(x,y,sp,ch,m,ep=.5,t=.16)=>{m.push(rbox(ch,.09,sp,.035,x,y,0,0,0,t));for(const s of S2)B.carbon.push(rbox(ch*1.3,ep,.06,.02,x,y-.04,s*sp/2))};
 const fin=(u0,u1,h,m)=>{const sh=new THREE.Shape();sh.moveTo(X(u1),top(u1)-.1);sh.lineTo(X(u1)-.2,h);sh.lineTo(X(u0)+.5,h-.18);sh.lineTo(X(u0),top(u0)+.45);sh.lineTo(X(u0),top(u0)-.1);sh.closePath();const g=new THREE.ExtrudeGeometry(sh,{depth:.07,bevelEnabled:false});g.translate(0,0,-.035);m.push(g)};
 const side=(z,h,n)=>{/* side-exit pipes */for(const s of S2)for(let i=0;i<n;i++){B.chrome.push(cyl(.13,.13,.34,14,X(d.wr+Ra+.5+i*.34),d.sill+.16,s*(W/2+z),PI/2,0,0));B.under.push(cyl(.1,.1,.36,12,X(d.wr+Ra+.5+i*.34),d.sill+.16,s*(W/2+z+.01),PI/2,0,0))}};
 if(frame=='silo'){/* slim lamps, gaping mouth, louvred arches, door blades */
  for(const s of S2){const u=L-.85;B.trim.push(rbox(.9,.2,1.0,.06,X(u)+.18,top(u)-.04,s*W*.32,0,-s*.22,slope(u)));for(const o of[-.24,.1])B.head.push(rbox(.3,.12,.3,.04,X(u)+.42-Math.abs(o)*.2,top(u)-.0,s*W*.32+s*o,0,-s*.22,slope(u)));B.accent.push(rbox(.34,.05,.8,.02,FX+.02,.98,s*W*.3));
   for(const w of[d.wf,d.wr])for(let i=0;i<5;i++)B.louvre.push(box(.12,.05,.62,X(w-.5+i*.25),top(w-.5+i*.25)+.05,s*W*.4,0,0,.3));
   for(let i=0;i<3;i++)B.carbon.push(rbox(ll*.8-i*.5,.05,.42-i*.06,.02,xm-.1*i,d.sill+.12+i*.2,s*(W/2-.2)));
   B.under.push(strip(F,d,d.wr+Ra+.2,d.wr+Ra+1.2,.95,1.6,.02,s,8,3))}
  B.under.push(rbox(.1,.5,W*.6,.08,FX+.02,.74,0));for(let i=0;i<4;i++)B.trim.push(box(.06,.03,W*.58,FX+.07,.58+i*.12,0));split(1.5,1.04,.28);skirt(.14,.1);side(-.02,.1,2);diff(7,.34,.86);
  if(noRear){for(const s of S2)B.carbon.push(rbox(.5,1.05,.08,.02,X(.7),top(.7)+.5,s*W*.22,0,0,-.18));blade(X(.35),top(.4)+1.1,W*.98,.86,B.paint,.6)}
  B.trim.push(rbox(.1,.5,W*.88,.05,RX+.01,1.5,0));for(const s of S2){B.tail.push(rbox(.1,.1,W*.3,.03,RX-.05,1.64,s*W*.27),rbox(.1,.34,.1,.03,RX-.05,1.5,s*W*.42));}B.accent.push(rbox(.08,.07,W*.3,.02,RX-.05,1.42,0));
  if(!cs.roof&&lk('aero')!=3){B.carbon.push(rbox(1.1,.24,.7,.09,X(c.f1)-.6,c.h+.13,0,0,0,-.04));B.under.push(box(.05,.14,.52,X(c.f1)-.04,c.h+.14,0))}}
 if(frame=='stock'){/* stuck-on lamps, a wall of a nose, window net and a tall rear blade */
  for(const s of S2){B.head.push(rbox(.08,.3,.95,.05,FX-.05,1.32,s*W*.31,0,-s*.16,0));B.trim.push(rbox(.06,.38,1.05,.05,FX-.09,1.32,s*W*.31,0,-s*.16,0));B.under.push(rbox(.1,.26,.5,.05,FX+.02,.74,s*W*.34));
   for(let i=0;i<4;i++)B.trim.push(strip(F,d,3.9+i*.4,3.98+i*.4,2.2,2.24,.02,s,1,1))}
  B.under.push(rbox(.1,.36,W*.46,.05,FX+.02,.8,0));for(let i=0;i<8;i++)B.trim.push(box(.05,.36,.04,FX+.07,.8,(i-3.5)*W*.055));split(.9,1.0,.26);skirt(.2,.06);side(.02,.1,1);
  /* window nets */{const q0=B._cab;for(const s of[0,1]){const a=q0.rb[s].clone().lerp(q0.fb[s],.5),b=q0.rb[s].clone().lerp(q0.fb[s],.88),e=q0.rt[s].clone().lerp(q0.ft[s],.42),f=q0.rt[s].clone().lerp(q0.ft[s],.95),z=s?.06:-.06;for(let i=0;i<=4;i++){const p=a.clone().lerp(b,i/4),r=e.clone().lerp(f,i/4);p.z+=z;r.z+=z;B.trim.push(bar(p,r,.05,.03))}for(let i=1;i<4;i++){const p=a.clone().lerp(e,i/4),r=b.clone().lerp(f,i/4);p.z+=z;r.z+=z;B.trim.push(bar(p,r,.05,.03))}}}
  if(noRear)B.carbon.push(rbox(.1,.72,W*.94,.03,X(.18),top(.3)+.36,0,0,0,.24));for(const s of S2)if(noRear)B.trim.push(bar(V(X(.75),top(.7),s*W*.3),V(X(.2),top(.3)+.55,s*W*.3),.05,.05));
  for(const x of[-.18,.18])B.trim.push(rbox(1.6,.12,.06,.02,X(c.r1+1),c.h+.09,x*W));
  B.trim.push(rbox(.08,.42,W*.8,.05,RX+.0,1.62,0));for(const s of S2)for(let i=0;i<2;i++)B.tail.push(rbox(.1,.26,.62,.05,RX-.05,1.62,s*(W*.2+i*.76)));B.trim.push(rbox(.3,.5,W*.84,.12,RX-.02,.72,0))}
 if(frame=='hyper'||frame=='zero'){const z=frame=='zero';
  for(const s of S2){const P=(u,k,y)=>V(X(u),top(u)+y,s*W*k);if(z){B.head.push(bar(P(L-1.9,.44,.05),P(L-.5,.3,.05),.1,.07))}else{for(let i=0;i<3;i++)B.head.push(bar(P(L-1.75+i*.26,.45,.06),P(L-1.55+i*.26,.33,.06),.1,.09));B.trim.push(bar(P(L-1.9,.46,.02),P(L-.8,.36,.02),.34,.05))}
   /* open channel between cockpit and arch */if(!cs.liv)B.under.push(strip(F,d,d.wr+Ra+.3,d.wf-Ra-.5,.5,1.05,.03,s,14,6));B.carbon.push(rbox(ll*.72,.05,.6,.02,xm-.2,.62,s*(W/2-.32)),rbox(.5,.9,.06,.02,X(d.wf-Ra-.35),.9,s*(W/2-.1)));
   for(let i=0;i<5;i++)B.louvre.push(box(.14,.05,.74,X(d.wf-.55+i*.24),top(d.wf-.55+i*.24)+.05,s*W*.39,0,0,.28));
   B.carbon.push(rbox(1.2,.4,.06,.02,FX-.15,.42,s*W*.46),rbox(.9,.05,.5,.02,FX-.5,.78,s*W*.42,0,0,.22))}
  split(1.6,1.0,.24);B.carbon.push(rbox(.8,.06,W*.7,.02,FX-.25,.62,0,0,0,.14));skirt(.14,.04);diff(8,.46,.9);
  const x1=lerp(c.r1,c.f1,.55);if(!cs.roof&&!z){B.carbon.push(rbox(1.3,.34,.6,.12,X(x1),c.h+.15,0,0,0,-.03));B.under.push(rbox(.06,.22,.42,.04,X(x1)+.65,c.h+.17,0))}
  if(z){B.head.push(rbox(.08,.06,W*.56,.02,FX+.04,.47,0));for(let u=c.f0+.2;u<L-.35;u+=.28)B.carbon.push(rbox(.34,.05,.62,.015,X(u),top(u)+.07,0,0,0,slope(u)))}
  fin(.7,c.r1+.5,z?c.h-.05:c.h+.12,z?B.paint:B.carbon);
  B.under.push(box(.08,.8,W*.9,RX-.01,.92,0));if(z){B.tail.push(rbox(.1,.07,W*.94,.02,RX-.06,1.36,0));for(const s of S2)B.tail.push(rbox(.1,.7,.07,.02,RX-.06,1.02,s*W*.46))}else for(const s of S2){B.tail.push(rbox(.1,.09,.95,.03,RX-.06,1.34,s*W*.36),rbox(.1,.09,.95,.03,RX-.06,1.08,s*W*.36),rbox(.1,.34,.09,.03,RX-.06,1.21,s*W*.45))}for(let i=0;i<4;i++)B.trim.push(box(.06,.04,W*.6,RX-.05,.98+i*.1,0));
  if(noRear){const y=z?2.45:2.7;blade(X(.1),y,W*.96,.8,z?B.paint:B.carbon,.9);if(!z)blade(X(-.25)-.1,y+.34,W*.94,.4,B.paint,.1,.3);for(const s of S2)B.carbon.push(bar(V(X(1.2),top(1.2),s*W*.16),V(X(.2),y+.05,s*W*.16),.08,.3))}}}
/* ---------------- single seater ---------------- */
export function hull(sec,n=LOD.low?8:18){/* sections [x,yc,halfW,halfH,power], nose to tail */const pos=[],ix=[],m=sec.length;for(const[x,y,w,h,e=2.6]of sec)for(let j=0;j<=n;j++){const a=j/n*PI*2,ca=Math.cos(a),sa=Math.sin(a);pos.push(x,y+Math.sign(sa)*Math.abs(sa)**(2/e)*h,Math.sign(ca)*Math.abs(ca)**(2/e)*w)}
 for(let i=0;i<m-1;i++)for(let j=0;j<n;j++){const a=i*(n+1)+j,b=a+n+1;ix.push(a,a+1,b,b,a+1,b+1)}
 for(const[i,f]of[[0,1],[m-1,-1]]){const o=pos.length/3,s=sec[i];pos.push(s[0],s[1],0);for(let j=0;j<n;j++){const a=i*(n+1)+j;f>0?ix.push(o,a+1,a):ix.push(o,a,a+1)}}
 const g=geo(pos,null,null,ix);return g}
export const smooth=(sec,k=LOD.low?1:5)=>{const o=[];for(let i=0;i<sec.length-1;i++){const p=q=>sec[clamp(i+q,0,sec.length-1)];for(let t=0;t<k;t++){const u=t/k;o.push([0,1,2,3,4].map(z=>{const a=p(-1)[z]??2.6,b=p(0)[z]??2.6,c=p(1)[z]??2.6,e=p(2)[z]??2.6;return z==0?lerp(b,c,u):.5*(2*b+(c-a)*u+(2*a-5*b+4*c-e)*u*u+(3*b-a-3*c+e)*u*u*u)}))}}o.push(sec[sec.length-1].concat(sec[sec.length-1].length<5?[2.6]:[]));return o};
export function buildFormula(color,look={},plateTxt='',hero=0){const d=PDEF.formula,L=d.L,W=d.W,lk=k=>look[k]||0,cs=look.cos||{},X=u=>u-L/2,ae=lk('aero'),en=lk('engine'),co=lk('cooling'),ty=lk('tyres'),ns=lk('nos'),br=lk('brakes'),B={paint:[],carbon:[],accent:[],trim:[],chrome:[],glass:[],head:[],tail:[],nos:[],skin:[]};
 /* monocoque from nose tip to gearbox */
 B.paint.push(hull(smooth([[X(12.5),.82,.18,.12],[X(11.6),.92,.3,.2],[X(10.2),1.12,.42,.32],[X(8.6),1.28,.54,.46,3],[X(7.2),1.3,.68,.56,3],[X(6.3),1.28,.74,.56,3]])));
 B.carbon.push(hull(smooth([[X(6.35),1.05,.76,.4,3],[X(5.2),1.0,.8,.42,3],[X(4.6),1.0,.78,.44,3]])));/* cockpit tub */
 /* engine cover and airbox behind the driver's head, then a fin */
 const ab=.12*Math.min(en,3);B.paint.push(hull(smooth([[X(4.9),1.95+ab*.5,.3+ab*.3,.62+ab*.4,2.4],[X(4.2),1.75,.46,.86+ab*.3,2.3],[X(3.0),1.5,.5,.72,2.3],[X(1.8),1.25,.34,.5,2.3],[X(.7),1.1,.16,.26,2.2]])));
 B.trim.push(cyl(.24+ab*.3,.24+ab*.3,.1,16,X(4.93),2.18+ab,0,0,0,PI/2));{const sh=new THREE.Shape();sh.moveTo(X(4.0),2.3);sh.lineTo(X(1.4),2.42);sh.lineTo(X(1.0),1.5);sh.lineTo(X(3.6),1.8);sh.closePath();const g=new THREE.ExtrudeGeometry(sh,{depth:.05,bevelEnabled:false});g.translate(0,0,-.025);B.accent.push(g)}
 /* sidepods */
 const sw=.06*Math.min(co,3);for(const s of S2){const pod=hull(smooth([[X(7.0),1.15,.28,.36,3.4],[X(6.2),1.1,.52+sw,.46,3.6],[X(4.6),1.0,.56+sw,.46,3.2],[X(3.0),.84,.36,.34,2.6],[X(2.0),.7,.12,.2,2.2]]));pod.translate(0,0,s*1.12);B.paint.push(pod);B.trim.push(rbox(.1,.5,.7+sw,.12,X(7.02),1.18,s*1.14));
  for(let i=0;i<Math.max(2,co*2);i++)B.trim.push(box(.12,.04,.5,X(5.4)-i*.26,1.5-i*.015,s*1.2,0,0,.4))}
 /* floor and diffuser */
 B.carbon.push(rbox(6.6,.1,3.7,.03,X(4.6),.34,0),rbox(1.7,.08,2.5,.03,X(8.6),.36,0),rbox(1.3,.08,2.4,.03,X(1.0),.5,0,0,0,-.3));for(let i=-2;i<=2;i++)B.carbon.push(box(1.1,.42,.05,X(.9),.5,i*.5));
 for(const s of S2)B.carbon.push(rbox(1.7,.5,.05,.02,X(7.9),.62,s*1.2),rbox(3.2,.16,.05,.02,X(4.4),.46,s*1.86));
 /* front wing: more elements as aero goes up */
 for(let i=0;i<2+Math.min(ae,3);i++)(i%2?B.accent:B.carbon).push(rbox(.62-i*.05,.06,W*.94-i*.22,.02,X(12.35)-i*.36,.4+i*.1,0,0,0,.1+i*.09));for(const s of S2){B.paint.push(rbox(1.5,.36,.07,.03,X(11.95),.47,s*W*.47),rbox(.5,.2,.07,.03,X(11.5),.66,s*W*.47));B.carbon.push(rbox(.3,.34,.07,.02,X(12.0),.66,s*.22))}
 /* rear wing */
 if(cs.rear!='none'){const y=2.55+(ae>=4?.16:0),sp=W*.72;for(let i=0;i<2+(ae>=2)+(ae>=4);i++)(i==0?B.paint:i%2?B.accent:B.carbon).push(rbox(.9-i*.18,.08,sp,.03,X(.35)-i*.36,y+i*.17,0,0,0,.14+i*.2));for(const s of S2)B.paint.push(rbox(1.7,1.25,.07,.03,X(.05),y-.28,s*sp/2));for(const s of[.16,-.16])B.carbon.push(rbox(.3,1.2,.07,.02,X(.7),y-.65,s,0,0,-.12));B.carbon.push(rbox(.5,.07,sp*.9,.02,X(.3),1.16,0,0,0,.2))}
 /* halo, driver, mirrors */
 {const t=(p,r,m)=>m.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p),LOD.low?8:26,r,LOD.low?5:9));t([V(X(4.95),1.95,-.62),V(X(5.8),2.28,-.6),V(X(6.7),2.34,-.3),V(X(6.95),2.34,0),V(X(6.7),2.34,.3),V(X(5.8),2.28,.6),V(X(4.95),1.95,.62)],.075,B.carbon);B.carbon.push(cyl(.05,.07,.72,8,X(7.0),2.0,0,0,0,-.2));
  B.accent.push(new THREE.SphereGeometry(.36,18,12).translate(X(5.25),2.02,0));B.glass.push(new THREE.SphereGeometry(.37,18,8,-PI*.42+PI,PI*.84,PI*.36,PI*.2).rotateY(PI).translate(X(5.25)+.01,2.02,0));B.trim.push(rbox(.9,.3,.9,.12,X(5.5),1.62,0));for(const s of S2){B.paint.push(rbox(.18,.2,.36,.06,X(7.0),1.78,s*.98));B.trim.push(cyl(.025,.025,.4,6,X(7.0),1.64,s*.8,1.1*s,0,0))}}
 /* wishbones */
 const track=2.12,bar=(a,b,r)=>{const g=new THREE.CylinderGeometry(r,r,a.distanceTo(b),6),q=new THREE.Quaternion().setFromUnitVectors(V(0,1,0),b.clone().sub(a).normalize());g.applyQuaternion(q);g.translate((a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2);B.carbon.push(g)};
 for(const[w,z,ys]of[[d.wf,.42,[.86,1.34]],[d.wr,.36,[.8,1.3]]])for(const s of S2)for(const y of ys)for(const o of[-.75,.75])bar(V(X(w+o),y,s*z),V(X(w),y+.05,s*(track-.4)),.045);
 /* rain light, exhaust, number */
 B.trim.push(rbox(.5,.3,.3,.06,X(.35),1.02,0));B.tail.push(rbox(.1,.26,.24,.04,X(.08),1.02,0));B.chrome.push(xf(new THREE.CylinderGeometry(.17,.2,.5,16,1,true),X(.55),1.34,0,0,0,PI/2));
 if(ns)for(const s of ns>1?S2:[1]){B.nos.push(cyl(.13,.13,1.3,14,X(4.4),.68,s*1.78,0,0,PI/2),new THREE.SphereGeometry(.13,10,7).translate(X(4.4)+.65,.68,s*1.78),new THREE.SphereGeometry(.13,10,7).translate(X(4.4)-.65,.68,s*1.78))}
 const G=new THREE.Group(),body=new THREE.Group();G.add(body);let pm=paintMat(cs.liv?SP[cs.liv].c[1]:color);if(hero){pm=pm.clone();pm.userData={};pm.emissive=pm.color.clone();pm.emissiveIntensity=hero}
 const lum=pm.color.getHSL({}).l,acc=cs.liv?SP[cs.liv].c[0]:color=='#e8453c'||color=='#ff2e93'?'#f4f1ff':lum>.6?'#e8453c':'#f4f1ff',tailM=new THREE.MeshStandardMaterial({color:0x5a0508,emissive:0xff1020,emissiveIntensity:1.6,roughness:.3});
 const mt={paint:pm,carbon:M.carbon,accent:paintMat(acc),trim:M.trim,chrome:M.chrome,glass:M.glass,head:M.head,tail:tailM};for(const k in mt){if(!B[k].length)continue;const m=new THREE.Mesh(merge(B[k]),mt[k]);m.castShadow=k!='tail';m.receiveShadow=k=='paint';body.add(m)}
 if(B.nos.length)body.add(new THREE.Mesh(merge(B.nos),new THREE.MeshStandardMaterial({color:ns>=3?0xd9a520:0x1766ff,metalness:.6,roughness:.25,emissive:ns>=3?0x5a3a00:0x0a3aa0,emissiveIntensity:.9})));
 if(plateTxt){/* number on the fin and the nose */const g=S2.map(s=>{const q=new THREE.PlaneGeometry(.78,.78);if(s<0)q.rotateY(PI);q.translate(X(2.35),2.0,s*.36);return q}),q=new THREE.PlaneGeometry(.72,.86);q.rotateX(-PI/2);q.rotateY(PI/2);q.rotateZ(-.2);q.translate(X(9.5),1.615,0);g.push(q);const m=new THREE.Mesh(merge(g),new THREE.MeshStandardMaterial({map:numTex(look.num||numOf(plateTxt),1),transparent:true,depthWrite:false,roughness:.5,polygonOffset:true,polygonOffsetFactor:-3}));m.renderOrder=2;body.add(m)}
 /* wheels stand out in the air, fat at the back */
 const tw=[1.14,1.18,1.22,1.26,1.32][ty],st=[1,1,2,3,4][ty],band=[0x8d8f99,0xf4f1ea,0xffd23f,0xff5a3a,0x46e08a][ty],tg=new THREE.InstancedMesh(tyreGeo(d.R,tw),M.tyre,4),rg=new THREE.InstancedMesh(rimGeo(st,d.R,tw),new THREE.MeshStandardMaterial({color:cs.wheel?SP[cs.wheel].c[cs.wheel=='mossback'?3:0]:0x2a2a33,metalness:.7,roughness:.42}),4),bg=new THREE.InstancedMesh(new THREE.TorusGeometry(d.R*.84,.035,6,LOD.low?14:40).translate(0,0,tw*.49),new THREE.MeshStandardMaterial({color:band,roughness:.6}),4),cg=new THREE.InstancedMesh(rbox(d.R*.3,d.R*.6,.2,.05,d.R*.38,0,-tw*.1),new THREE.MeshStandardMaterial({color:[0x55565e,0xe01a2c,0xffc21a,0x18d0ff][Math.min(br,3)],roughness:.4}),4);
 for(const m of[tg,rg,bg,cg]){m.frustumCulled=false;m.castShadow=m==tg;G.add(m)}
 const wp=[[d.wr,1],[d.wr,-1],[d.wf,1],[d.wf,-1]].map(([u,s])=>({x:X(u),z:s*track,s,f:u==d.wf}));
 const car={group:G,body,d,frame:'formula',drop:0,spin:0,steer:0,tailM,tips:[[X(.3),1.34,0]],wheels(){const m=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler(),p=new THREE.Vector3(),one=new THREE.Vector3(1,1,1),fr=new THREE.Vector3(1,1,.76),sp=new THREE.Quaternion(),ax=new THREE.Vector3(0,0,1);
   wp.forEach((w,i)=>{e.set(0,(w.f?-this.steer:0)+(w.s<0?PI:0),0);q.setFromEuler(e);p.set(w.x,d.R,w.z);m.compose(p,q,w.f?fr:one);cg.setMatrixAt(i,m);sp.setFromAxisAngle(ax,w.s<0?this.spin:-this.spin);q.multiply(sp);m.compose(p,q,w.f?fr:one);for(const k of[tg,rg,bg])k.setMatrixAt(i,m)});for(const k of[tg,rg,bg,cg])k.instanceMatrix.needsUpdate=true},
  dispose(){G.traverse(o=>{if(o.isMesh){o.geometry.dispose();if(!o.material.userData.shared)o.material.dispose()}})}};
 car.wheels();return car}
