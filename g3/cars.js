/* Cars: lofted bodies with real wheel arches, glasshouse, lights and bolt-on parts.
   Local frame: +X forward, +Y up, +Z right. Origin on the ground at the car's centre. */
import {buildHover} from './hover.js';
import {sideTex,sideUV,bannerTex,hoodTex,SP} from './spons.js';
import {THREE,clamp,lerp,sm,curve,geo,merge,xf,box,cyl,rbox,canvasTex,LOD} from './util.js';
import {PDEF,PTIPS,proFace,buildFormula} from './procars.js';
const PI=Math.PI;
/* u runs 0 (tail) to L (nose) */
export const DEF={
 hatch:{L:8.2,W:3.75,sill:.52,R:.82,wr:1.55,wf:6.65,sh:.2,
  top:[[0,2.02],[1,2.08],[4.8,2.05],[6,1.98],[8.2,1.74]],hw:[[0,.93],[.8,.98],[4,1],[7,.97],[8.2,.9]],endR:.34,
  cab:{r0:.18,r1:.75,f1:4.55,f0:5.85,h:3.5,wb:.9,wt:.76,bp:2.9},face:'round'},
 /* the import: a 90s turbo coupe. Low nose, long fast roof, tail that flicks up */
 gti:{L:10.5,W:4.5,sill:.42,R:.87,wr:2.05,wf:8.35,sh:.24,
  top:[[0,2.12],[.5,2.2],[1.8,2.16],[3.4,2.08],[6.4,2.0],[8.3,1.84],[9.6,1.56],[10.5,1.24]],hw:[[0,.9],[1.2,.975],[2.3,1.0],[4.6,.955],[7.2,.965],[8.5,.985],[9.6,.92],[10.5,.76]],endR:.32,flare:.1,
  cab:{r0:.95,r1:3.45,f1:5.15,f0:6.95,h:3.2,wb:.86,wt:.68,bp:0},face:'import'},
 muscle:{L:11.3,W:4.65,sill:.5,R:.96,wr:2.25,wf:9.0,sh:.26,
  top:[[0,2.04],[1.5,2.2],[2.8,2.24],[4.2,2.08],[7,2.06],[9.5,1.98],[11.3,1.74]],hw:[[0,.9],[1.4,.98],[2.4,1.0],[4.6,.965],[8.6,.99],[10.3,.96],[11.3,.88]],endR:.36,flare:.12,
  cab:{r0:1.35,r1:3.35,f1:5.6,f0:7.05,h:3.22,wb:.86,wt:.7,bp:0},face:'muscle'},
 wedge:{L:10.2,W:4.75,sill:.42,R:.84,wr:2.0,wf:7.95,sh:.2,
  top:[[0,1.92],[1.4,2.02],[3.2,1.98],[5.4,1.9],[7.9,1.84],[9.2,1.42],[10.2,1.04]],hw:[[0,.96],[1.8,1.0],[3.6,.985],[5.2,.95],[8,.955],[9.4,.9],[10.2,.78]],endR:.26,flare:.1,
  cab:{r0:2.1,r1:3.7,f1:5.0,f0:7.2,h:2.92,wb:.84,wt:.62,bp:0},face:'pop'},
 ghost:{L:10.8,W:4.9,sill:.38,R:.88,wr:2.1,wf:8.4,sh:.24,
  top:[[0,2.02],[1.5,2.1],[3.4,2.0],[5.6,1.9],[8.35,1.9],[9.7,1.42],[10.8,.98]],hw:[[0,.95],[1.8,1.0],[3.8,.955],[5.4,.92],[8.4,.965],[10,.88],[10.8,.72]],endR:.3,flare:.26,
  cab:{r0:2.0,r1:3.9,f1:5.15,f0:7.4,h:2.94,wb:.82,wt:.6,bp:0},face:'ghost'},
 /* club cars: each one has its own silhouette, face, tail and one signature (see CLUB CARS below).
    boot: wings and lips mount on a boot, not a hatch roof. sd: stock ride height */
 sedan:{L:10.9,W:4.7,sill:.38,R:.86,wr:2.2,wf:8.75,sh:.2,club:1,boot:1,sd:.04,
  top:[[0,2.2],[1.1,2.26],[2.4,2.22],[6.9,2.16],[8.9,2.1],[10.9,1.88]],hw:[[0,.94],[1.4,.985],[3,.965],[7,.965],[8.8,.985],[10.9,.91]],endR:.26,flare:.06,
  cab:{r0:1.7,r1:2.75,f1:5.7,f0:7.1,h:3.56,wb:.88,wt:.74,bp:4.55},face:'tour'},
 rally:{L:8.7,W:4.6,sill:.6,R:.92,wr:1.72,wf:6.98,sh:.26,club:1,sd:.1,
  top:[[0,2.36],[1.2,2.42],[5,2.36],[7.1,2.26],[8.7,2.0]],hw:[[0,.95],[1.6,.99],[3.4,.96],[5.8,.96],[7.1,.99],[8.7,.9]],endR:.4,flare:.06,
  cab:{r0:.3,r1:.95,f1:4.75,f0:6.05,h:3.86,wb:.89,wt:.75,bp:3.1},face:'rally'},
 gt:{L:11.7,W:5,sill:.32,R:.9,wr:2.15,wf:9.45,sh:.26,club:1,sd:.03,
  top:[[0,2.02],[1.2,2.16],[2.6,2.12],[4.6,1.98],[7.2,1.98],[9.4,2.06],[10.7,1.8],[11.7,1.42]],hw:[[0,.9],[1.9,1],[3.7,.93],[6.8,.925],[9.4,.985],[11.7,.82]],endR:.4,flare:.18,
  cab:{r0:.75,r1:2.6,f1:3.95,f0:5.55,h:3.04,wb:.82,wt:.62,bp:0},face:'gt'},
 proto:{L:10.8,W:5.15,sill:.26,R:.86,wr:2.0,wf:8.55,sh:.22,mid:1,club:1,sd:.02,
  top:[[0,1.8],[1.8,2.04],[3.7,1.82],[5.6,1.5],[7.1,1.6],[8.45,2.04],[9.6,1.56],[10.8,.92]],hw:[[0,.97],[1.9,1],[3.9,.9],[6,.86],[8.5,1],[9.9,.95],[10.8,.86]],endR:.24,flare:.1,
  cab:{r0:2.4,r1:4.5,f1:5.85,f0:7.75,h:2.78,wb:.66,wt:.5,bp:0},face:'proto'},
 velvet:{L:11.7,W:5.15,sill:.27,R:.9,wr:2.25,wf:9.3,sh:.26,mid:1,club:1,sd:.02,
  top:[[0,2.0],[1.5,2.16],[3.4,2.04],[5.6,1.84],[7.8,1.86],[9.2,2.06],[10.6,1.62],[11.7,1.16]],hw:[[0,.93],[1.9,1],[3.9,.92],[6.2,.9],[9.2,1],[10.7,.92],[11.7,.8]],endR:.36,flare:.18,
  cab:{r0:1.5,r1:3.8,f1:5.35,f0:7.85,h:2.86,wb:.8,wt:.56,bp:0},face:'velvet'}
};
Object.assign(DEF,PDEF);
const TIRE_W=.92;
function bodyFns(d){
 const L=d.L,top=curve(d.top),hwc=curve(d.hw),er=d.endR,fl=d.flare||.05;
 const endK=u=>{const e=Math.min(u,L-u);if(e>=er)return 0;return 1-Math.sqrt(Math.max(0,1-(1-e/er)**2))};
 const yTop=u=>top(u)-endK(u)*er*.8,half=u=>d.W/2*hwc(u)-endK(u)*er*.8,yBot=u=>d.sill+endK(u)*er*.5;
 const arch=(u,y)=>{let f=0;for(const w of[d.wr,d.wf]){const q=Math.hypot(u-w,y-d.R)/(d.R+.16);f=Math.max(f,Math.exp(-(((Math.max(q,1)-1)/.4)**2)))}return f};
 /* lateral position of the flank at height y */
 const flank=(u,y)=>{const yt=yTop(u),yb=d.sill,t=clamp((y-yb)/(yt-yb),0,1);const h=half(u);
  let z=h*(1-.075*(1-sm(0,.42,t))-.05*sm(.62,1,t));z+=.028*Math.exp(-(((t-.66)/.045)**2))*(1-Math.min(1,arch(u,y)*1.6));z+=fl*arch(u,y)*(1-endK(u));return z};
 const NS=.62;
 /* q: 0 bottom of flank .. NS shoulder .. 1 centreline */
 const P=(u,q)=>{const yt=yTop(u),yb=yBot(u),r=Math.min(d.sh,(yt-yb)*.4),ys=yt-r;
  if(q<=NS){const y=lerp(yb,ys,q/NS);return[u,y,flank(u,y)]}
  const zs=flank(u,ys),t=(q-NS)/(1-NS);
  if(t<.3){const a=t/.3*PI/2;return[u,ys+Math.sin(a)*r,zs-r*1.5*(1-Math.cos(a))]}
  const s=(t-.3)/.7,z0=zs-r*1.5,crown=.05+.03*d.W/4;return[u,yt+crown*(1-(1-s)*(1-s)),z0*(1-s)]};
 return{L,yTop,half,yBot,flank,P,NS,endK}}
function loft(d){
 const F=bodyFns(d),{L,P,NS}=F,Ra=d.R+.13,us=[];
 const add=(a,b,n,skip)=>{for(let i=skip?1:0;i<=n;i++)us.push([lerp(a,b,i/n),0])};
 for(let i=0;i<=7;i++)us.push([d.endR*(1-Math.cos(i/7*PI/2)),0]);
 const seg=(a,b,n)=>{for(let i=1;i<=n;i++)us.push([lerp(a,b,i/n),0])};
 const nA=LOD.low?7:26,archS=w=>{us.push([w-Ra,1]);for(let i=1;i<nA;i++)us.push([w-Ra*Math.cos(i/nA*PI),1]);us.push([w+Ra,1]);us.push([w+Ra,0])};
 seg(d.endR,d.wr-Ra,LOD.low?3:8);archS(d.wr);seg(d.wr+Ra,d.wf-Ra,LOD.low?6:22);archS(d.wf);seg(d.wf+Ra,L-d.endR,LOD.low?3:8);
 for(let i=6;i>=0;i--)us.push([L-d.endR*(1-Math.cos(i/7*PI/2)),0]);
 const M=LOD.low?10:26,pos=[],nor=[],uv=[],idx=[];
 const low=(u,a)=>{if(!a)return 0;let w=Math.abs(u-d.wr)<Math.abs(u-d.wf)?d.wr:d.wf;const dy=Math.sqrt(Math.max(0,Ra*Ra-(u-w)**2)),y=d.R+dy,yt=F.yTop(u),yb=F.yBot(u),r=Math.min(d.sh,(yt-yb)*.4);return clamp((y-yb)/(yt-r-yb),0,.97)*NS};
 const N=(u,q)=>{const e=.05,a=P(clamp(u-e,0,L),q),b=P(clamp(u+e,0,L),q),c=P(u,Math.max(0,q-.006)),f=P(u,Math.min(1,q+.006));
  const ux=b[0]-a[0]||1e-6,uy=b[1]-a[1],uz=b[2]-a[2],vx=f[0]-c[0],vy=f[1]-c[1],vz=f[2]-c[2];let n=[uy*vz-uz*vy,uz*vx-ux*vz,ux*vy-uy*vx];const l=Math.hypot(...n)||1;n=n.map(v=>v/l);if(q>.99)n=[n[0],Math.abs(n[1]),0];return n};
 for(const side of[1,-1]){const base=pos.length/3;
  us.forEach(([u,a])=>{const q0=low(u,a);for(let j=0;j<=M;j++){const q=lerp(q0,1,j/M),p=P(u,q),n=N(u,q);const s=1;pos.push(p[0]-L/2,p[1],p[2]*side);nor.push(n[0]*s,n[1]*s,n[2]*s*side);uv.push(u/L,p[1])}});
  for(let i=0;i<us.length-1;i++)for(let j=0;j<M;j++){const a=base+i*(M+1)+j,b=a+M+1;side>0?idx.push(a,b,a+1,b,b+1,a+1):idx.push(a,a+1,b,b,a+1,b+1)}}
 /* end caps */
 const half2=(us.length)*(M+1);
 for(const [i,dir] of[[0,-1],[us.length-1,1]]){const b=pos.length/3;for(const side of[1,-1])for(let j=0;j<=M;j++){const k=(side>0?0:half2)+i*(M+1)+j;pos.push(pos[k*3],pos[k*3+1],pos[k*3+2]);nor.push(dir,0,0);uv.push(0,0)}
  for(let j=0;j<M;j++){const a=b+j,c=b+M+1+j;dir>0?idx.push(a,c,a+1,c,c+1,a+1):idx.push(a,a+1,c,c,a+1,c+1)}}
 return{g:geo(pos,nor,uv,idx),F,Ra}}
/* patch hugging the flank */
function strip(F,d,u0,u1,yf0,yf1,off,side,n=14,m=3){if(LOD.low)n=Math.min(n,4),m=1;const pos=[],uv=[],idx=[];for(let i=0;i<=n;i++){const u=lerp(u0,u1,i/n),a=typeof yf0=='function'?yf0(u):yf0,b=typeof yf1=='function'?yf1(u):yf1;for(let j=0;j<=m;j++){const y=lerp(a,b,j/m);pos.push(u-d.L/2,y,(F.flank(u,y)+off)*side);uv.push(i/n,j/m)}}
 for(let i=0;i<n;i++)for(let j=0;j<m;j++){const a=i*(m+1)+j,b=a+m+1;side>0?idx.push(a,b,a+1,b,b+1,a+1):idx.push(a,a+1,b,b,a+1,b+1)}return geo(pos,null,uv,idx)}
function quadPatch(a,b,c,e,bulge,n=8){if(LOD.low)n=2;/* a,b bottom; c,e top (a-c, b-e) */const pos=[],uv=[],idx=[],nv=new THREE.Vector3().crossVectors(new THREE.Vector3().subVectors(b,a),new THREE.Vector3().subVectors(c,a)).normalize();
 for(let i=0;i<=n;i++)for(let j=0;j<=n;j++){const s=i/n,t=j/n,p=new THREE.Vector3().lerpVectors(new THREE.Vector3().lerpVectors(a,b,s),new THREE.Vector3().lerpVectors(c,e,s),t),k=bulge*(4*s*(1-s)*.75+t*(1-t));p.addScaledVector(nv,k);pos.push(p.x,p.y,p.z);uv.push(s,t)}
 for(let i=0;i<n;i++)for(let j=0;j<n;j++){const q=i*(n+1)+j,r=q+n+1;idx.push(q,r,q+1,r,r+1,q+1)}return geo(pos,null,uv,idx)}
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
function bar(a,b,w,h){const len=a.distanceTo(b),g=rbox(len,h,w,Math.min(w,h)*.3,0,0,0,0,0,0,1),m=new THREE.Matrix4(),x=new THREE.Vector3().subVectors(b,a).normalize(),z=new THREE.Vector3().crossVectors(x,V(0,1,0));if(z.length()<.01)z.set(0,0,1);z.normalize();const y=new THREE.Vector3().crossVectors(z,x);m.makeBasis(x,y,z);m.setPosition(a.clone().add(b).multiplyScalar(.5));return g.applyMatrix4(m)}
/* ---- wheels ---- */
export function tyreGeo(R,w){const p=[],h=w/2,ri=R*.74;const q=[[ri,-h*.8],[R*.8,-h*.98],[R*.93,-h*.97],[R*.985,-h*.82],[R,-h*.6],[R,h*.6],[R*.985,h*.82],[R*.93,h*.97],[R*.8,h*.98],[ri,h*.8]];for(const a of q)p.push(new THREE.Vector2(a[0],a[1]));return xf(new THREE.LatheGeometry(p,LOD.low?12:30),0,0,0,PI/2,0,0)}
export function rimGeo(style,R,w){/* outer face towards +Z */const r=R*.76,h=w/2,out=[];
 const lip=[[r,-h*.8],[r*1.0,h*.8],[r*1.03,h*.9],[r*.95,h*.9],[r*.9,h*.55],[r*.9,-h*.7]].map(a=>new THREE.Vector2(a[0],a[1]));out.push(xf(new THREE.LatheGeometry(lip,LOD.low?10:28),0,0,0,PI/2,0,0));
 const zf=h*.62;const spokes=(n,ww,tw,z,th,twin)=>{for(let i=0;i<n;i++){const a=i/n*PI*2;for(const o of(twin?[-twin,twin]:[0])){const g=rbox(r*.86,ww,th,.02,r*.5,0,0,0,0,0,1);out.push(xf(xf(g,0,o,0),0,0,z,0,-tw,a))}}};
 if(style==0){out.push(cyl(r*.92,r*.92,.08,26,0,0,h*.35,PI/2,0,0));out.push(cyl(r*.5,r*.62,.16,20,0,0,h*.5,PI/2,0,0));out.push(cyl(r*.24,r*.28,.16,14,0,0,h*.64,PI/2,0,0));for(let i=0;i<8;i++){const a=i/8*PI*2;out.push(box(.1,.16,.05,Math.cos(a)*r*.76,Math.sin(a)*r*.76,h*.42,0,0,a))}}
 else if(style==1){spokes(8,r*.17,.1,zf,.13)}
 else if(style==2){spokes(5,r*.34,.12,zf,.15)}
 else if(style==3){spokes(6,r*.1,.06,zf,.13,r*.14)}
 else if(style==5){/* turbine: broad raked vanes */spokes(9,r*.2,.42,zf*.96,.07);out.push(cyl(r*.46,r*.5,.1,20,0,0,zf*.98,PI/2,0,0))}
 else if(style==6){/* race wheel: twelve thin spokes on one big nut */spokes(12,r*.085,.05,zf*.94,.1);out.push(cyl(r*.17,r*.2,.3,6,0,0,zf*1.12,PI/2,0,0))}
 else if(style==7){/* mesh */spokes(8,r*.07,.05,zf,.1,r*.16);out.push(cyl(r*.4,r*.44,.08,20,0,0,zf,PI/2,0,0))}
 else{spokes(10,r*.1,.16,zf*1.04,.12)}
 if(style>0){out.push(cyl(r*.24,r*.28,.2,18,0,0,zf*1.02,PI/2,0,0));out.push(cyl(r*.1,r*.1,.26,10,0,0,zf*1.02,PI/2,0,0))}
 return merge(out)}
/* stock exhausts of the club cars: [z,radius] */
const TIPS={gti:[[-1.25,.21]],sedan:[[-1.42,.13],[1.42,.13]],rally:[[-1.2,.17]],gt:[[-.2,.14],[.2,.14]],proto:[[0,.17]],velvet:[[-.54,.12],[-.2,.12],[.2,.12],[.54,.12]],...PTIPS};
const RIMC=[0x9b9da8,0xf0f0f4,0xc9ccd6,0xb98a3e,0x6a6c78,0xc4c7d0,0x8f929c,0xd6d8de],STOCKR={gti:7,muscle:2,wedge:5,ghost:3};
/* ---- materials ---- */
export const M={};
export function initMats(){
 M.glass=new THREE.MeshPhysicalMaterial({color:0x07090e,roughness:.2,metalness:0,clearcoat:.55,clearcoatRoughness:.12,envMapIntensity:1.9,specularIntensity:.7});
 M.side=new THREE.MeshStandardMaterial({color:0x06080c,roughness:.16,metalness:0,envMapIntensity:.62});
 M.trim=new THREE.MeshStandardMaterial({color:0x0d0d11,roughness:.62,metalness:.1});
 M.carbon=new THREE.MeshPhysicalMaterial({color:0x15161b,roughness:.4,metalness:.2,clearcoat:.8,clearcoatRoughness:.15});
 M.chrome=new THREE.MeshStandardMaterial({color:0xd6d8e2,roughness:.16,metalness:1,envMapIntensity:1.4});
 M.under=new THREE.MeshBasicMaterial({color:0x040406,side:THREE.DoubleSide});
 M.tyre=new THREE.MeshStandardMaterial({color:0x101014,roughness:.86});
 M.disc=new THREE.MeshStandardMaterial({color:0x8d8f99,roughness:.35,metalness:.9});
 M.head=new THREE.MeshStandardMaterial({color:0xffffff,emissive:0xfff0cc,emissiveIntensity:2.0,roughness:.2});
 M.amber=new THREE.MeshStandardMaterial({color:0xff8a1e,emissive:0xff6a00,emissiveIntensity:.8,roughness:.3});
 M.louvre=new THREE.MeshStandardMaterial({color:0x0a0a0d,roughness:.5});
 M.plate=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.5,emissive:0xffffff,emissiveIntensity:.25});
 for(const k of['chrome','carbon','trim','disc'])tame(M[k]);tame(M.glass,2.2,.035);for(const k in M)M[k].userData.shared=true}
/* street light rolling over the bodywork: follow the mirror ray up to lamp height and read the baked light map there */
export const SHEEN={uLM:{value:null},uLK:{value:0},uEX:{value:new THREE.Vector2(1,1)}};
const tame=(m,g=0,sp=.2)=>{m.onBeforeCompile=s=>{if(g){Object.assign(s.uniforms,SHEEN);s.vertexShader='varying vec3 vWq;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvec4 wq_=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nwq_=instanceMatrix*wq_;\n#endif\nvWq=(modelMatrix*wq_).xyz;');s.fragmentShader='varying vec3 vWq;uniform sampler2D uLM;uniform float uLK;uniform vec2 uEX;\n'+s.fragmentShader}
 s.fragmentShader=s.fragmentShader.replace('#include <lights_fragment_end>',`#include <lights_fragment_end>\nreflectedLight.directSpecular=min(reflectedLight.directSpecular,vec3(${sp.toFixed(3)}));\n#ifdef USE_CLEARCOAT\nclearcoatSpecularDirect=min(clearcoatSpecularDirect,vec3(${(sp*1.2).toFixed(3)}));\n#endif\n`+(g?`if(uLK>0.){vec3 v_=normalize(vViewPosition),r_=reflect(-v_,normal);vec3 rw=normalize((vec4(r_,0.)*viewMatrix).xyz);float f_=.10+.90*pow(1.-max(dot(v_,normal),0.),4.);
  float t_=min(max(13.-vWq.y,0.)/max(rw.y,.16),64.);vec2 h_=vWq.xz+rw.xz*t_;vec3 a_=texture2D(uLM,(h_+uEX)/(2.*uEX)).rgb;a_*=a_*1.5;vec3 b_=texture2D(uLM,(vWq.xz+normalize(rw.xz+1e-4)*15.+uEX)/(2.*uEX)).rgb;
  totalEmissiveRadiance+=(a_*smoothstep(-.05,.3,rw.y)*1.5+b_*.55*(1.-smoothstep(.0,.5,abs(rw.y))))*f_*${g.toFixed(2)};}`:''))};m.customProgramCacheKey=()=>'tame'+g+'_'+sp;return m};
const paints={},PEARL=['#8fd42a','#ff2e94','#c4622d','#d81e2c','#1fc7a0','#ffd23f','#2ee6fe','#0fa3a3','#ff8fb1','#f2b705','#1f4fa8','#dfe4ea','#6d28d9','#14532d','#38bdf8','#7a1030','#ff5c39','#00a676','#5b8def','#ff70c0','#8c1c2e','#00b8d4','#e0b020'];
export function paintMat(hex){if(paints[hex])return paints[hex];const c=new THREE.Color(hex),hsl={};c.getHSL(hsl);const R0=new THREE.Color(hex).convertLinearToSRGB();if(Math.max(R0.r,R0.g,R0.b)-Math.min(R0.r,R0.g,R0.b)>.3)c.setHSL(hsl.h,Math.min(1,hsl.s*.95),Math.min(hsl.l,.46));
 /* colours won off rivals are pearl */const pearl=PEARL.includes(hex);const m=new THREE.MeshPhysicalMaterial({color:c,roughness:pearl?.26:.34,metalness:pearl?.62:.42,clearcoat:1,clearcoatRoughness:.045,envMapIntensity:pearl?1.5:1.15,...(pearl?{iridescence:1,iridescenceIOR:1.7,iridescenceThicknessRange:[180,520]}:{})});tame(m,1.9);m.userData.shared=true;return paints[hex]=m}
const vinTex={};
/* two-colour wraps: tribal flames, split slash, ribbon, shards */
function vinyl(seed,a,b){const key=seed+a+b;return vinTex[key]||(vinTex[key]=canvasTex(1024,256,(g,w,h)=>{g.clearRect(0,0,w,h);const flame=(x,y,l,p,q)=>{g.beginPath();g.moveTo(x,y);g.bezierCurveTo(x-l*.3,y-p,x-l*.62,y+p*.7,x-l,y-p*.5);g.bezierCurveTo(x-l*.6,y+p*1.15+q,x-l*.3,y-p*.1+q,x,y+q);g.closePath();g.fill()},poly=(...p)=>{g.beginPath();p.forEach((v,i)=>i?g.lineTo(...v):g.moveTo(...v));g.closePath();g.fill()};
 if(seed==0){g.fillStyle=b;flame(1024,60,980,70,64);flame(1024,150,860,-58,-40);flame(900,190,700,40,34);g.fillStyle=a;flame(1024,84,860,58,42);flame(960,150,700,-46,-26);flame(900,120,460,66,24);flame(720,176,500,36,18);flame(600,86,380,-36,-16)}
 else if(seed==1){g.fillStyle=a;poly([1024,0],[700,0],[420,256],[1024,256]);g.fillStyle=b;poly([660,0],[600,0],[320,256],[380,256]);poly([570,0],[540,0],[260,256],[290,256]);poly([510,0],[495,0],[215,256],[230,256]);g.globalCompositeOperation='destination-out';for(let i=0;i<5;i++)poly([980-i*70,40],[960-i*70,40],[880-i*70,120],[900-i*70,120]);g.globalCompositeOperation='source-over'}
 else if(seed==2){g.fillStyle=b;g.beginPath();g.moveTo(1024,20);g.bezierCurveTo(760,0,560,210,0,70);g.bezierCurveTo(520,280,800,130,1024,150);g.fill();g.fillStyle=a;g.beginPath();g.moveTo(1024,48);g.bezierCurveTo(760,30,560,220,60,92);g.bezierCurveTo(520,250,800,100,1024,112);g.fill();flame(960,196,820,-30,-16);flame(700,60,560,34,14)}
 else{g.fillStyle=a;for(const q of[[1024,20,560],[1000,90,760],[940,160,620],[1010,210,420]])poly([q[0],q[1]],[q[0]-q[2],q[1]+34],[q[0]-q[2]*.45,q[1]+46],[q[0],q[1]+44]);g.fillStyle=b;for(const q of[[880,60,640],[820,136,520],[900,196,700]])poly([q[0],q[1]],[q[0]-q[2],q[1]+14],[q[0]-q[2]*.4,q[1]+26],[q[0],q[1]+22])}
 g.globalCompositeOperation='destination-out';const f=g.createLinearGradient(0,0,110,0);f.addColorStop(0,'#000');f.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=f;g.fillRect(0,0,110,h)}))}
const numT={};
/* a driver's number never changes: it comes from the name */
export const numOf=t=>{let h=7;for(const c of t||'')h=(h*31+c.charCodeAt(0))%9973;return 2+h%97};
export const numTex=(n,bare)=>numT[n+(bare?'b':'')]||(numT[n+(bare?'b':'')]=canvasTex(256,256,g=>{g.clearRect(0,0,256,256);g.textAlign='center';g.textBaseline='middle';if(!bare){g.fillStyle='#f7f5ef';g.beginPath();g.arc(128,128,124,0,7);g.fill();g.strokeStyle='#14151a';g.lineWidth=7;g.beginPath();g.arc(128,128,114,0,7);g.stroke()}const s=String(n);g.font=`italic 900 ${s.length>1?bare?200:148:bare?230:180}px Saira,"Arial Black",Impact,sans-serif`;if(bare){g.lineWidth=26;g.lineJoin='round';g.strokeStyle='#14151a';g.strokeText(s,122,138,216);g.fillStyle='#f7f5ef'}else g.fillStyle='#14151a';g.fillText(s,bare?122:123,bare?138:136,bare?216:186)}));
const plateTex={};
export function plate(txt){return plateTex[txt]||(plateTex[txt]=canvasTex(128,48,(g,w,h)=>{g.fillStyle='#f4f1e4';g.fillRect(0,0,w,h);g.strokeStyle='#223';g.lineWidth=4;g.strokeRect(3,3,w-6,h-6);g.fillStyle='#5a1030';g.font='bold 32px Arial, sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(txt,w/2,h/2+2,w-18)}))}
/* ---- assemble ---- */
export function buildCar(frame,color,look={},plateTxt='REV 88',hero=0){if(LOD.ng)return buildHover(frame,color,look,plateTxt=='REV 88'?'':plateTxt,hero);frame={kei2:'hatch',x_maeve:'gt',x_lou:'sedan',x_ines:'proto',x_sunny:'rally',x_dex:'gt',x_nan:'sedan',y_maeve:'muscle',y_lou:'gti',y_ines:'wedge',y_sunny:'gti',y_dex:'wedge',y_nan:'muscle'}[frame]||frame;if(frame=='formula')return buildFormula(color,look,plateTxt,hero);
 const d=DEF[frame]||DEF.hatch,L=d.L,W=d.W,club=!!d.club,ht=d.cab.bp&&!d.boot,{g:shell,F,Ra}=loft(d),c=d.cab,B={paint:[shell],glass:[],trim:[],carbon:[],chrome:[],head:[],tail:[],amber:[],under:[],louvre:[],accent:[],neon:[]};
 const X=u=>u-L/2,lk=k=>look[k]||0,cs=look.cos||{},top=u=>F.yTop(u),hw=u=>F.half(u),beltY=u=>top(u)+.02;
 const ty=lk('tyres'),tw=TIRE_W*(1+[0,.08,.14,.2,.34][ty]);
 /* underbody + arch liners */
 B.under.push(box(L*.94,.1,W*.86,0,d.sill+.05,0));
 for(const w of[d.wr,d.wf])for(const s of[1,-1]){const g=new THREE.CylinderGeometry(Ra,Ra,W*.3,22,1,true,-PI/2,PI);B.under.push(xf(g,X(w),d.R,s*(W/2-W*.17),PI/2,0,0,1,1,1));B.under.push(xf(new THREE.CircleGeometry(Ra,22),X(w),d.R,s*(W/2-W*.31),0,s>0?0:PI,0))}
 /* arch lips */
 for(const w of[d.wr,d.wf])for(const s of[1,-1]){const pos=[],idx=[],n=22;for(let i=0;i<=n;i++){const a=i/n*PI,u=w-Ra*Math.cos(a),y=d.R+Ra*Math.sin(a),z=F.flank(u,Math.max(y,d.sill));pos.push(X(u),y,(z+.015)*s,X(w-(Ra-.09)*Math.cos(a)),d.R+(Ra-.09)*Math.sin(a),(z-.05)*s)}for(let i=0;i<n;i++){const q=i*2;s>0?idx.push(q,q+2,q+1,q+1,q+2,q+3):idx.push(q,q+1,q+2,q+1,q+3,q+2)}(frame=='rally'?B.trim:B.paint).push(geo(pos,null,null,idx))}
 /* ---- glasshouse ---- */
 {const y0r=top(c.r0)-.03,y0f=top(c.f0)-.03,wb=W/2*c.wb,wt=W/2*c.wt,h=c.h,hR=h-.06,wbf=Math.min(wb,hw(c.f0)*.93),wbr=Math.min(wb,hw(c.r0)*.95),hf=h-.1;
  const rb=[V(X(c.r0),y0r,-wbr),V(X(c.r0),y0r,wbr)],rt=[V(X(c.r1),hR,-wt),V(X(c.r1),hR,wt)],fb=[V(X(c.f0),y0f,-wbf),V(X(c.f0),y0f,wbf)],ft=[V(X(c.f1),hf,-wt),V(X(c.f1),hf,wt)];
  B.glass.push(quadPatch(fb[1],fb[0],ft[1],ft[0],.14));B.glass.push(quadPatch(rb[0],rb[1],rt[0],rt[1],.1));
  B.side=[quadPatch(rb[1],fb[1],rt[1],ft[1],.05),quadPatch(fb[0],rb[0],ft[0],rt[0],.05)];
  /* roof skin */
  {const pos=[],uv=[],idx=[],nu=LOD.low?6:14,nv=LOD.low?6:14,ov=.1;for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++){const s=i/nu*2-1,t=j/nv*2-1,es=Math.sign(s)*(1-(1-Math.abs(s))**1.6),et=Math.sign(t)*(1-(1-Math.abs(t))**1.6);const x=lerp(X(c.r1)-ov,X(c.f1)+ov,(es+1)/2),z=et*(wt+.05),rim=Math.max(Math.abs(es),Math.abs(et));const y=h+.07*(1-et*et)+.03*(1-es*es)-.0-.17*sm(.86,1,rim)-(es>0?.04*es:0);pos.push(x,y,z);uv.push(i/nu,j/nv)}
   for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const a=i*(nv+1)+j,b=a+nv+1;idx.push(a,a+1,b,b,a+1,b+1)}(frame=='velvet'?B.carbon:B.paint).push(geo(pos,null,uv,idx))}
  const pw=.17;for(const s of[0,1]){const sg=s?1:-1,o=V(0,0,sg*.02);const P1=(a,b,w,m)=>m.push(bar(a.clone().add(o),b.clone().add(o).add(V(0,-.05,0)),.12,w));
   P1(fb[s],ft[s],pw,frame=='velvet'?B.carbon:B.paint);P1(rb[s],rt[s],pw*(c.bp?1.5:1.9),B.paint);
   /* C pillar panel for coupes */
   if(!c.bp||frame=='hatch'||club){const k=frame=='sedan'?.2:c.bp?.16:.3;const a=rb[s].clone(),b=rb[s].clone().lerp(fb[s],k*.9),e=rt[s].clone(),f=rt[s].clone().lerp(ft[s],k*.55);for(const v of[a,b,e,f])v.z+=sg*.045;B.paint.push(sg>0?quadPatch(a,b,e,f,.03,4):quadPatch(b,a,f,e,.03,4))}
   /* belt + drip mouldings */
   const m0=rb[s].clone(),m1=fb[s].clone();m0.y+=.03;m1.y+=.03;B.trim.push(bar(m0,m1,.07,.07));
   if(c.bp){const t=(c.bp-c.r0)/(c.f0-c.r0),a=rb[s].clone().lerp(fb[s],t),t2=clamp((c.bp-c.r1)/(c.f1-c.r1),0,1),b=rt[s].clone().lerp(ft[s],t2);a.z+=sg*.05;b.z+=sg*.05;B.trim.push(bar(a,b,.06,.2))}
   /* mirrors */
   const mp=rb[s].clone().lerp(fb[s],.86);B.paint.push(rbox(.24,.27,.42,.07,mp.x,mp.y+.3,mp.z+sg*.34));B.trim.push(box(.12,.1,.3,mp.x+.02,mp.y+.14,mp.z+sg*.14));B.chrome.push(box(.02,.19,.32,mp.x-.13,mp.y+.3,mp.z+sg*.34))}
  /* wipers + windscreen base */
  B.trim.push(bar(V(X(c.f0)+.02,y0f+.05,-wbf*.95),V(X(c.f0)+.02,y0f+.05,wbf*.95),.16,.08));
  for(const z of[-.55,.35]){const a=fb[0].clone().lerp(fb[1],.5+z*.36),b=a.clone().lerp(ft[0].clone().lerp(ft[1],.5+(z+.62)*.36),.42);a.x+=.12;a.y+=.08;b.x+=.12;b.y+=.12;B.trim.push(bar(a,b,.045,.04))}
  B._cab={rb,rt,fb,ft,wt,h}}
 /* ---- panel gaps, sills, mouldings ---- */
 const du0=c.bp?c.bp-.12:Math.max(c.r1-.25,d.wr+Ra+.12),du1=Math.min(c.f0+(frame=='gt'?.35:-.15),d.wf-Ra-.1);
 for(const s of[1,-1]){for(const u of[du0,du1])B.trim.push(strip(F,d,u-.022,u+.022,d.sill+.18,u=>top(u)-d.sh*.7,.006,s,1,8));
  B.trim.push(strip(F,d,du0,du1,d.sill+.16,d.sill+.2,.006,s));
  if(frame=='hatch'&&true)B.trim.push(strip(F,d,.95+0,1.0,1.4,1.4,.01,s,1,1));
  /* door handle */const uh=du0+.5;B.trim.push(xf(rbox(.42,.1,.08,.03),X(uh),top(uh)-.42,s*(F.flank(uh,top(uh)-.42)+.02)));
  if(frame!='wedge'&&frame!='ghost'&&frame!='gti'&&!club&&!cs.liv){B.trim.push(strip(F,d,d.wr+Ra+.05,d.wf-Ra-.05,1.18,1.3,.035,s));B.trim.push(strip(F,d,d.wf+Ra+.05,L-.35,1.18,1.3,.035,s,8));B.trim.push(strip(F,d,.35,d.wr-Ra-.05,1.18,1.3,.035,s,8))}
  /* sill skirt */B.trim.push(strip(F,d,d.wr+Ra,d.wf-Ra,d.sill-.02,d.sill+.17,.012,s));
  if(frame=='gti'){B.paint.push(strip(F,d,d.wr+Ra+.05,d.wf-Ra-.05,d.sill-.04,d.sill+.24,.07,s));if(!cs.liv){/* side repeater and arch vent */B.amber.push(xf(rbox(.2,.09,.04,.02),X(d.wf-Ra-.32),1.42,s*(F.flank(d.wf-Ra-.32,1.42)+.02)));for(let i=0;i<3;i++){const u=d.wf-Ra-.62+i*.13;B.under.push(strip(F,d,u,u+.07,1.02,1.26,.02,s,1,2))}}}}
 /* hood cut lines */
 const hoodLine=(u0,u1,z)=>{const n=8;for(let i=0;i<n;i++){const a=lerp(u0,u1,i/n),b=lerp(u0,u1,(i+1)/n);B.trim.push(bar(V(X(a),top(a)+.052,z),V(X(b),top(b)+.052,z),.035,.02))}};
 if(!d.mid)for(const s of[1,-1])hoodLine(c.f0+.12,L-.5,s*W*.36);
 /* ---- bumpers ---- */
 const bump=(end,y,h,mat,ext)=>{if(end<0){y+=.12;h*=.82}const u=end>0?L-.35:.35,w=hw(u)*2+.12;mat.push(rbox(.46,h,w,.1,X(end>0?L+.02+ext:-.02-ext),y,0));for(const s of[1,-1])mat.push(rbox(1.0,h,.16,.06,X(end>0?L-.42:.42),y,s*(w/2-.05)))};
 if(frame=='hatch'){bump(1,.92,.42,B.trim,.05);bump(-1,.95,.42,B.trim,.05);B.chrome.push(box(.03,.06,W*.8,X(L)+.3,.98,0));B.chrome.push(box(.03,.06,W*.8,X(0)-.3,1.0,0))}
 if(frame=='gti'){/* body-coloured bumpers with one big mouth */B.paint.push(rbox(.5,.4,W*.76,.16,X(L)-.02,.98,0));for(const s of[1,-1]){B.paint.push(rbox(1.15,.74,.2,.09,X(L-.52),.8,s*(hw(L-.5)-.02),0,s*.26,0),rbox(.5,.46,.52,.12,X(L)-.07,.62,s*W*.33));B.under.push(cyl(.15,.15,.06,16,X(L)+.18,.62,s*W*.33,0,0,PI/2));B.head.push(cyl(.11,.11,.06,16,X(L)+.2,.62,s*W*.33,0,0,PI/2))}B.under.push(rbox(.3,.36,W*.56,.05,X(L)-.02,.62,0));for(let i=0;i<3;i++)B.trim.push(box(.05,.03,W*.55,X(L)+.13,.52+i*.1,0));B.trim.push(rbox(.5,.08,W*.86,.03,X(L)+.05,.38,0));B.paint.push(rbox(.42,.62,W*.9,.14,X(0)+.02,.86,0));B.trim.push(rbox(.3,.16,W*.7,.04,X(0)-.08,.52,0))}
 if(frame=='muscle'){bump(1,.92,.34,B.chrome,.05);bump(-1,.98,.34,B.chrome,.05)}
 if(frame=='wedge'||frame=='ghost'||club){B.trim.push(rbox(.5,.16,W*.76,.05,X(L)-.1,.5,0));if(frame!='proto')B.trim.push(rbox(.24,.5,W*.86,.08,X(0)-.02,.78,0))}
 /* ---- faces ---- */
 const FX=X(L),RX=X(0),lamp=(z,y,w,h,round)=>{for(const s of[1,-1]){if(round){B.chrome.push(cyl(w*.58,w*.58,.1,22,FX-.01,y,s*z,0,0,PI/2));B.head.push(cyl(w*.48,w*.48,.12,22,FX+.07,y,s*z,0,0,PI/2))}else{B.trim.push(rbox(.1,h+.1,w+.1,.03,FX-.01,y,s*z));B.head.push(rbox(.1,h,w,.03,FX+.08,y,s*z))}}};
 const slats=(y0,y1,w,n,x)=>{B.under.push(box(.06,y1-y0,w,x,(y0+y1)/2,0));for(let i=0;i<n;i++)B.trim.push(box(.09,.035,w,x+.02,lerp(y0,y1,(i+.5)/n),0))};
 if(d.face=='round'){lamp(W*.33,1.48,.58,.58,true);slats(1.28,1.62,W*.44,4,FX+.0);B.chrome.push(box(.05,.05,W*.45,FX+.03,1.63,0));for(const s of[1,-1])B.amber.push(rbox(.1,.14,.34,.03,FX+.27,.98,s*W*.36));B.chrome.push(cyl(.09,.09,.06,14,FX+.05,1.45,0,0,0,PI/2))}
 if(d.face=='import'){const uh=L-.62;for(const s of[1,-1]){/* slim lamps raked back into the wing, with an amber corner */B.trim.push(rbox(.5,.25,1.02,.06,X(uh)+.22,1.4,s*W*.275,0,-s*.24,-.3));B.head.push(rbox(.46,.17,.62,.05,X(uh)+.31,1.41,s*W*.245,0,-s*.24,-.3));B.amber.push(rbox(.42,.17,.24,.05,X(uh)+.17,1.41,s*W*.355,0,-s*.24,-.3))}B.under.push(rbox(.08,.1,W*.3,.03,FX+.02,1.27,0));B.chrome.push(cyl(.08,.08,.05,16,FX+.05,1.27,0,0,0,PI/2))}
 if(d.face=='muscle'){slats(1.18,1.66,W*.8,6,FX-.01);for(const s of[1,-1]){for(const z of[.34,.235])B.head.push(rbox(.1,.3,.42,.04,FX+.09,1.42,s*W*z));B.amber.push(rbox(.1,.14,.36,.03,FX+.24,.92,s*W*.4))}B.chrome.push(box(.08,.05,W*.82,FX+.03,1.68,0));B.chrome.push(box(.08,.05,W*.82,FX+.03,1.15,0))}
 if(d.face=='pop'||d.face=='ghost'){const uh=L-1.55;for(const s of[1,-1]){const z=s*W*.3,y=top(uh);if(d.face=='pop'){/* pods hinge at the back under a thin lid */B.trim.push(rbox(.98,.03,1.04,.01,X(uh)-.02,y+.045,z,0,0,-.26),rbox(.66,.24,.84,.05,X(uh)-.02,y+.11,z,0,0,-.06));B.paint.push(rbox(.82,.06,.92,.025,X(uh)-.04,y+.26,z,0,0,.12));B.head.push(rbox(.09,.17,.72,.04,X(uh)+.31,y+.14,z,0,0,-.08))}else{/* slim fixed lamps raked along the wing */const P=(u,k,q)=>V(X(u),top(u)+q,s*W*k);B.trim.push(bar(P(L-2.0,.425,.03),P(L-.62,.24,.03),.5,.08));B.head.push(bar(P(L-1.55,.385,.09),P(L-.78,.26,.09),.15,.07));B.head.push(bar(P(L-1.95,.43,.09),P(L-1.68,.4,.09),.13,.07));B.carbon.push(rbox(.5,.08,1.1,.03,FX-.05,.42,s*W*.3))}B.amber.push(rbox(.1,.11,.5,.03,FX-.02,.68,s*W*.26))}
  /* side strakes / intake */
  /* a sponsor's door art replaces the side vents */if(!cs.liv)for(const s of[1,-1]){const gh=d.face=='ghost',u0=d.wr+Ra+.12,u1=u0+(gh?2.9:1.35);B.under.push(strip(F,d,u0,u1,gh?u=>lerp(.72,1.12,(u-u0)/(u1-u0)):.86,1.42,.008,s,gh?12:6,2));for(let i=0;i<(gh?5:4);i++)B.paint.push(strip(F,d,u0-.05,gh?u1-i*.1:u1+.35,.9+i*(gh?.12:.14)-(gh?.1:0),.955+i*(gh?.12:.14)-(gh?.1:0),.06,s,gh?14:8,1))}
  /* engine deck louvres */for(let i=0;i<6;i++){const u=lerp(.55,c.r0+.05,i/6);B.louvre.push(box(.2,.05,W*.5,X(u),top(u)+.1,0,0,0,.28))}}
 /* ---- tail ---- */
 const tl=(y,z,w,h)=>{for(const s of[1,-1]){B.trim.push(rbox(.1,h+.1,w+.1,.03,RX+.01,y,s*z));B.tail.push(rbox(.1,h,w,.03,RX-.03,y,s*z))}};
 if(frame=='hatch')tl(1.5,W*.36,.5,.5);if(frame=='gti'){/* one light right across the back */B.trim.push(rbox(.12,.42,W*.84,.06,RX+.01,1.55,0));B.tail.push(rbox(.1,.13,W*.78,.04,RX-.05,1.64,0));for(const s of[1,-1]){B.tail.push(rbox(.1,.15,W*.24,.04,RX-.05,1.45,s*W*.27));B.amber.push(rbox(.1,.09,.3,.03,RX-.06,1.45,s*W*.12))}if(!cs.rear&&lk('aero')!=2&&lk('aero')!=4)B.paint.push(rbox(.5,.12,W*.8,.05,X(.16),top(.2)+.17,0,0,0,.22))}
 if(frame=='muscle'){B.trim.push(rbox(.1,.5,W*.84,.04,RX+.0,1.5,0));for(const s of[1,-1])for(let i=0;i<3;i++)B.tail.push(rbox(.1,.32,.44,.04,RX-.04,1.5,s*(W*.14+i*.54)))}
 if(frame=='wedge'){B.trim.push(rbox(.1,.44,W*.86,.04,RX,1.4,0));for(const s of[1,-1]){B.tail.push(rbox(.1,.26,1.15,.04,RX-.04,1.4,s*W*.29))}for(let i=0;i<5;i++)B.trim.push(box(.1,.03,W*.8,RX-.08,1.26+i*.07,0))}
 if(frame=='ghost'){B.trim.push(rbox(.1,.5,W*.84,.04,RX,1.45,0));for(const s of[1,-1])for(const z of[.36,.235]){B.chrome.push(cyl(.25,.25,.07,20,RX-.03,1.44,s*W*z,0,0,PI/2));B.tail.push(cyl(.215,.215,.12,20,RX-.04,1.44,s*W*z,0,0,PI/2));B.trim.push(cyl(.1,.1,.14,14,RX-.045,1.44,s*W*z,0,0,PI/2))}}
 /* hatch seams */
 if(c.bp&&!club){B.trim.push(box(.02,.03,W*.72,RX-.005,1.2,0));for(const s of[1,-1])B.trim.push(box(.02,.8,.03,RX-.005,1.6,s*W*.445*.98*.0+s*W*.2*0))}
 /* exhausts */
 const en=lk('engine'),ex=(z,r)=>{B.chrome.push(xf(new THREE.CylinderGeometry(r,r,.5,16,1,true),RX-.08,.56,z,0,0,PI/2));B.under.push(cyl(r*.86,r*.86,.4,14,RX-.08,.56,z,0,0,PI/2))};
 const tips=en<2?(TIPS[frame]||[[-W*.28,.11]]):en==2?[[-W*.28,.18]]:en==3?[[-W*.28,.15],[W*.28,.15]]:[[-W*.32,.16],[-W*.24,.16],[W*.24,.16],[W*.32,.16]];tips.forEach(t=>ex(...t));
 /* ================= upgrades ================= */
 const mid=u=>top(u)+.06,midEng=frame=='wedge'||frame=='ghost'||!!d.mid,hu=midEng?1.25:lerp(c.f0,L,.42);
 if(en==1){for(const s of[1,-1])for(let i=0;i<4;i++){const u=hu-.45+i*.26;B.louvre.push(box(.17,.05,.62,X(u),mid(u)+.02,s*.62,0,0,-.3))}}
 if(en==2){const g=rbox(1.7,.34,1.35,.12,X(hu),mid(hu)+.1,0,0,0,midEng?.05:-.06);B.paint.push(g);B.under.push(box(.06,.18,1.1,X(hu)+(midEng?1:1)*.85,mid(hu)+.1,0))}
 if(en==3){B.carbon.push(rbox(2.1,.22,1.9,.09,X(hu),mid(hu)+.05,0,0,0,-.03));for(const s of[1,-1]){B.carbon.push(rbox(1.0,.3,.55,.08,X(hu)+.2,mid(hu)+.2,s*.55));B.under.push(box(.05,.18,.42,X(hu)+.71,mid(hu)+.2,s*.55))}}
 if(en==4){const y=mid(hu);B.carbon.push(rbox(1.9,.12,1.5,.05,X(hu),y+.04,0));B.chrome.push(rbox(1.35,.42,.8,.08,X(hu),y+.28,0));for(let i=0;i<6;i++)B.chrome.push(box(.05,.36,.86,X(hu)-.55+i*.22,y+.3,0));B.chrome.push(cyl(.22,.22,.12,18,X(hu)+.76,y+.26,0,0,0,PI/2));B.accent.push(rbox(.95,.3,.7,.1,X(hu),y+.64,0));B.under.push(box(.05,.2,.52,X(hu)+.48,y+.66,0));for(const s of[1,-1])for(let i=0;i<4;i++)B.chrome.push(cyl(.07,.07,.4,10,X(hu)-.45+i*.3,y+.16,s*.62,.8*s,0,0))}
 const ae=lk('aero');
 const wing=(y,x,sp,ch,mat,ep)=>{mat.push(rbox(ch,.09,sp,.035,x,y,0,0,0,.16));for(const s of[1,-1]){B.carbon.push(rbox(ch*1.15,ep,.06,.02,x,y-.05,s*sp/2));}};
 const du=midEng?.5:(ht?.2:.55),dy=ht?c.h:top(du);
 if(ae==1&&!cs.rear){if(ht)B.paint.push(rbox(.75,.1,W*c.wt*1.0,.04,X(c.r1)-.42,c.h-.0,0,0,0,.12));else B.paint.push(rbox(.55,.2,W*.86,.07,X(.28),top(.4)+.16,0,0,0,.35))}
 if((ae==2||ae==4)&&!cs.rear&&frame=='stock'){/* a taller blade, not a wing */B.carbon.push(rbox(.1,ae==4?1.25:.95,W*.96,.03,X(.16),top(.3)+(ae==4?.62:.47),0,0,0,.2));B[ae==4?'accent':'paint'].push(rbox(.12,.14,W*.97,.03,X(.16)-(ae==4?.26:.2),top(.3)+(ae==4?1.22:.92),0,0,0,.2));for(const s of[1,-1])B.carbon.push(rbox(.7,ae==4?1.0:.7,.06,.02,X(.45),top(.4)+.4,s*W*.47),rbox(1.5,.1,.06,.02,X(c.r1+1),c.h+.14,s*W*.24))}else if((ae==2||ae==4)&&!cs.rear&&(frame=='hyper'||frame=='zero')){const z=frame=='zero',y=z?2.3:2.75;for(let i=0;i<(ae==4?3:2);i++)B[i==1?'paint':'carbon'].push(rbox(z?1.1-i*.3:.8-i*.12,.08,W*(z?1.0:.96),.03,X(.12)-i*(z?.36:.3),y+i*(z?.1:.3),0,0,0,.12+i*.1));for(const s of[1,-1])B.carbon.push(rbox(1.5,z?.7:1.15,.06,.02,X(-.05),y+(z?-.1:.05),s*W*.49));for(const s of[.16,-.16])B.carbon.push(rbox(.34,y-top(.9),.08,.02,X(.75),(y+top(.9))/2,s*W,0,0,-.2))}else if((ae==2||ae==4)&&!cs.rear){const y=(ht?c.h+.38:top(du)+(ae==4?1.35:1.05)),x=ht?X(c.r1)-.35:X(.35),sp=W*(ae==4?1.02:.9);wing(y,x,sp,.85,ae==4?B.accent:B.carbon,ae==4?.55:.36);if(ae==4)wing(y-.24,x+.35,sp*.96,.4,B.carbon,.1);
  const y0=ht?c.h-.12:top(.6);for(const s of[1,-1])B.carbon.push(rbox(.3,y-y0,.07,.02,x+.12,(y+y0)/2,s*sp*.3,0,0,-.12))}
 if(ae==3){const x=X(lerp(c.r1,c.f1,.72));if(!cs.roof){B.carbon.push(rbox(1.3,.32,.95,.12,x,c.h+.18,0,0,0,-.05));B.under.push(box(.05,.18,.72,x+.64,c.h+.2,0))}if(!cs.rear)B.paint.push(ht?rbox(.6,.1,W*c.wt,.04,X(c.r1)-.35,c.h,0,0,0,.12):rbox(.5,.16,W*.82,.06,X(.28),top(.4)+.12,0,0,0,.3))}
 if(ae>=1){{const by=midEng?.66:.74;if(frame!='gti')B.paint.push(rbox(.4,by-.34,W*.84,.07,FX+.04,(by+.36)/2+.02,0));B.carbon.push(rbox(ae>=2?.85:.65,.09,W*.92,.03,FX+.12,.4,0))}}
 if(ae>=2)for(const s of[1,-1]){B.carbon.push(rbox(.55,.06,.4,.02,X(L-.35),.86,s*(hw(L-.4)+.12),0,0,.2));if(!cs.skirt)B.carbon.push(rbox(d.wf-d.wr-2*Ra-.06,.24,.44,.05,X((d.wf+d.wr)/2),d.sill+.04,s*(W/2-.15)))}
 if(ae==4){B.carbon.push(rbox(.9,.08,W*.8,.03,RX-.1,.36,0,0,0,-.2));for(let i=-2;i<=2;i++)B.carbon.push(box(.8,.3,.05,RX-.08,.44,i*W*.15))}
 const co=lk('cooling');
 if(co>=1){for(let i=0;i<3;i++)B.louvre.push(rbox(.1,.05,W*.42,.02,FX+(midEng?-.02:.34),.62+i*.1,0))}
 if(co>=2)for(const s of[1,-1]){const u=d.wf-Ra-.55;for(let i=0;i<3;i++)B.under.push(strip(F,d,u+i*.16,u+i*.16+.09,1.38,1.68,.03,s,1,2))}
 if(co>=3){B.chrome.push(rbox(.14,.42,W*.56,.04,FX+(midEng?.02:.3),.62,0));for(let i=0;i<9;i++)B.under.push(box(.02,.36,.03,FX+(midEng?.1:.38),.62,-W*.24+i*W*.06))}
 const ns=lk('nos'),nb=[];if(ns>=1){for(const s of ns>=2?[1,-1]:[1]){const xm=X((d.wr+d.wf)/2)-.35,z=s*(W/2+.06),y=d.sill+.3;nb.push(cyl(.17,.17,1.7,16,xm,y,z,0,0,PI/2),new THREE.SphereGeometry(.17,12,8).translate(xm+.85,y,z),new THREE.SphereGeometry(.17,12,8).translate(xm-.85,y,z));B.chrome.push(cyl(.06,.06,.34,8,xm+1.1,y,z,0,0,PI/2));for(const e of[-.5,.5])B.trim.push(cyl(.185,.185,.12,14,xm+e,y,z,0,0,PI/2))}
  /* purge vents by the windscreen */for(const s of[1,-1])B.chrome.push(cyl(.05,.05,.3,8,X(c.f0)+.35,top(c.f0+.3)+.14,s*W*.3))}
 /* frame signature touches */
 if(frame=='muscle'&&!cs.liv){for(const s of[1,-1]){const z=s*.52,n=16;const line=(u0,u1,yf,nn)=>{const pos=[],idx=[];for(let i=0;i<=nn;i++){const u=lerp(u0,u1,i/nn);pos.push(X(u),yf(u),z-.24,X(u),yf(u),z+.24)}for(let i=0;i<nn;i++){const q=i*2;idx.push(q,q+1,q+2,q+1,q+3,q+2)}B.stripe=(B.stripe||[]);B.stripe.push(geo(pos,null,null,idx))};if(en<2)line(c.f0+.1,L-.32,u=>top(u)+.085,n);line(c.r1-.02,c.f1+.02,u=>c.h+.115,8);line(.36,c.r0-.05,u=>top(u)+.085,8)}}
 /* ================= sponsor pieces: looks only ================= */
 const K={};let zs='';const kp=(id,g)=>{const k=zs+':'+id.replace('ink','');(K[k]=K[k]||[]).push(g)};
 if(cs.rear=='fizzgor'){zs='fizzgor';/* ducktail */const w=ht?W*c.wt*1.06:W*.9,x=ht?X(c.r1)-.72:X(0)-.12,y=ht?c.h-.1:top(.5)+.02,h=ht?.42:.5,l=ht?.95:.95,sh=new THREE.Shape();sh.moveTo(l,0);sh.quadraticCurveTo(l*.45,h*.12,0,h);sh.lineTo(-.06,h-.05);sh.lineTo(.1,-.06);sh.closePath();const g=new THREE.ExtrudeGeometry(sh,{depth:w,bevelEnabled:false,curveSegments:8});g.translate(x,y,-w/2);kp('ink1',g);kp('ink0',box(.05,.05,w,x-.02,y+h-.02,0))}
 if(cs.rear=='skyplank'||cs.rear=='pelicargo'){zs=cs.rear;/* swan-neck wing: the necks hold the blade from above */const x=ht?X(c.r1)-.5:X(.42),y=ht?c.h+.62:top(.4)+1.45,sp=W*.98,y0=ht?c.h-.1:top(.6);kp('ink1',rbox(.9,.09,sp,.035,x,y,0,0,0,.15));kp('ink0',box(.06,.1,sp,x-.44,y+.07,0));for(const s of[1,-1]){const z=s*sp*.27;const pt=[V(x+.75,y0,z),V(x+.62,y+.24,z),V(x+.28,y+.36,z),V(x+.06,y+.06,z)];for(let i=0;i<3;i++)B.carbon.push(bar(pt[i],pt[i+1],.07,i?.12:.2));kp('ink2',rbox(1.15,.55,.06,.02,x,y-.06,s*sp/2))}}
 if(cs.roof=='niteprawn'){zs='niteprawn';/* roof rack and the esky */const x0=X(c.r1)+.25,x1=X(c.f1)-.2,y=c.h+.3,z=W*c.wt/2*.86;for(const s of[1,-1]){B.trim.push(bar(V(x0,y,s*z),V(x1,y,s*z),.09,.09));for(const x of[x0+.15,x1-.15])B.trim.push(box(.1,.3,.1,x,y-.15,s*z))}for(let i=0;i<4;i++)B.trim.push(box(.09,.07,z*2,lerp(x0+.1,x1-.1,i/3),y,0));const ex=lerp(x0,x1,.42),ew=Math.min(.75,(x1-x0)*.5);kp('ink1',rbox(ew,.42,.95,.06,ex,y+.26,z*.1));kp('ink2',rbox(ew+.06,.13,1.0,.05,ex,y+.52,z*.1));kp('ink0',rbox(.05,.1,.34,.02,ex+ew/2+.03,y+.42,z*.1))}
 if(cs.roof=='zapkoi'){zs='zapkoi';/* light bar */const w=W*c.wt*.88,x=X(c.f1)-.22,y=c.h+.3;B.trim.push(rbox(.2,.27,w,.07,x,y,0));for(let i=0;i<6;i++)kp('lamp',cyl(.105,.105,.07,14,x+.1,y,(i-2.5)*w/6.3,0,0,PI/2));for(const s of[1,-1])B.trim.push(box(.12,.22,.08,x-.03,y-.18,s*w*.36));kp('ink2',box(.05,.03,w*.96,x+.1,y+.14,0))}
 if(cs.arch=='womblok')for(const w of[d.wr,d.wf])for(const s of[1,-1]){zs='womblok';/* bolt-on arches */const n=LOD.low?6:22,pos=[],ix=[],R1=Ra-.02,R2=Ra+.27;for(let i=0;i<=n;i++){const a=(8+164*i/n)*PI/180,cs_=Math.cos(a),sn=Math.sin(a),pt=(r,z)=>pos.push(X(w)+cs_*r,d.R+sn*r,z*s),f0=F.flank(clamp(w+cs_*R2,.1,L-.1),d.R+sn*R2),o=W/2+.36;pt(R2+.02,f0-.02);pt(R2-.04,Math.max(f0+.05,o-.14));pt(R1+.1,o);pt(R1,o);pt(R1,W/2-.1)}const q=5;for(let i=0;i<n;i++)for(let j=0;j<q-1;j++){const a=i*q+j,b=a+q;s>0?ix.push(a,b,a+1,b,b+1,a+1):ix.push(a,a+1,b,b,a+1,b+1)}const g=geo(pos,null,null,ix);kp('archs',g);if(!LOD.low)for(let i=0;i<6;i++){const a=(24+132*i/5)*PI/180;B.chrome.push(cyl(.045,.045,.07,8,X(w)+Math.cos(a)*(Ra+.17),d.R+Math.sin(a)*(Ra+.17),s*(W/2+.27),PI/2,0,0))}}
 if(cs.skirt)for(const s of[1,-1]){zs=cs.skirt;/* side skirts with side-exit pipes */const l=d.wf-d.wr-2*Ra-.08,xm=X((d.wf+d.wr)/2),y=d.sill-.06;kp('ink1',rbox(l,.3,.26,.05,xm,y,s*(W/2+.03)));kp('ink0',rbox(l+.02,.05,.3,.02,xm,y-.14,s*(W/2+.06)));for(const e of[-1,1])kp('ink0',rbox(.42,.34,.05,.02,xm+e*(l/2-.2),y+.06,s*(W/2+.18)));for(const k of[0,.24])B.chrome.push(cyl(.09,.09,1.15,14,xm-l*.12,y+.0+k*.0,s*(W/2+.17+k*.62),0,0,PI/2));for(const k of[0,.24])B.under.push(cyl(.07,.07,.02,12,xm-l*.12-.58,y,s*(W/2+.17+k*.62),0,0,PI/2))}
 const tube=(pts,r,n=LOD.low?8:26)=>new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),n,r,LOD.low?5:9);
 if(cs.rear=='kitefin'||cs.rear=='pengwind'){zs=cs.rear;/* double-deck wing */const x=ht?X(c.r1)-.45:X(.42),y0=ht?c.h-.1:top(.6),y=ht?c.h+.42:top(.4)+.95,sp=W*.96;kp('ink0',rbox(.8,.08,sp,.03,x,y,0,0,0,.12));kp('ink1',rbox(.62,.07,sp*.94,.03,x-.12,y+.4,0,0,0,.24));for(const s of[1,-1]){kp('ink2',rbox(1.0,.78,.06,.02,x-.04,y+.14,s*sp/2));B.carbon.push(rbox(.3,y-y0,.08,.02,x+.1,(y+y0)/2,s*sp*.28,0,0,-.12))}}
 if(cs.roof=='brrrito'){zs='brrrito';/* dinner, strapped down */const x=X(lerp(c.r1,c.f1,.5)),y=c.h+.4,l=Math.min(1.7,Math.abs(c.f1-c.r1)*.95),n=LOD.low?8:22;kp('ink2',cyl(.36,.33,l,n,x,y,0,0,0,PI/2));kp('ink2',new THREE.SphereGeometry(.355,n,10).translate(x-l/2,y,0));B.chrome.push(cyl(.375,.385,l*.46,n,x+l*.29,y,0,0,0,PI/2),new THREE.SphereGeometry(.375,n,10).translate(x+l*.5,y,0));for(let i=0;i<5;i++)kp('ink3',new THREE.SphereGeometry(.15+.05*(i%2),8,6).translate(x-l/2+.08+i*l*.11,y+.3,(i%2?-1:1)*.09));for(const e of[-.28,.2])B.trim.push(box(.09,.12,.95,x+e*l,c.h+.09,0));for(const e of[-.28,.2])B.trim.push(cyl(.392,.392,.06,n,x+e*l,y,0,0,0,PI/2))}
 if(cs.nose=='stoptopus'){zs='stoptopus';/* two arms wrapped round the front, tips curled */const x=FX+.24,w=W*.4;for(const s of[1,-1]){const p=[V(FX-.05,.5,s*w*.5),V(x+.05,.62,s*w*.3),V(x+.08,.98,s*w*.25),V(x+.08,1.2,s*w*.62),V(x+.02,1.12,s*w*1.0),V(x,.86,s*w*1.02),V(x+.04,.8,s*w*.82),V(x+.06,.93,s*w*.76)];kp('ink0',tube(p,.085));for(let i=0;i<5;i++)kp('ink1',new THREE.SphereGeometry(.05,8,6).translate(x+.15,[.72,.9,1.08,1.19,1.18][i],s*w*[.28,.25,.32,.5,.72][i]))}kp('ink0',tube([V(x,.6,-w*.95),V(x+.1,.56,-w*.4),V(x+.1,.56,w*.4),V(x,.6,w*.95)],.085))}
 if(cs.nose=='halt'){zs='halt';/* a pair of big old spot lamps either side of the family crest */const x=FX+.2,y=.96;B.chrome.push(tube([V(FX-.1,.62,-W*.36),V(x,.66,-W*.3),V(x,.66,W*.3),V(FX-.1,.62,W*.36)],.05));for(const s of[1,-1]){const z=s*W*.24;B.chrome.push(cyl(.3,.2,.24,LOD.low?8:22,x-.02,y,z,0,0,-PI/2));B.head.push(cyl(.255,.255,.05,LOD.low?8:22,x+.11,y,z,0,0,PI/2));kp('ink1',box(.03,.06,.5,x+.14,y,z),box(.03,.5,.06,x+.14,y,z));B.trim.push(box(.06,.3,.06,x-.04,.78,z))}kp('ink0',rbox(.07,.36,.32,.05,x+.02,.9,0));kp('ink1',rbox(.05,.24,.2,.04,x+.05,.91,0))}
 if(cs.horn=='moojet'){zs='moojet';const u=L-(midEng?.95:.75),x=X(u),y=top(u)+.06;kp('ink1',rbox(.34,.16,.62,.06,x,y+.05,0));for(const s of[1,-1]){kp('ink0',tube([V(x,y+.1,s*.24),V(x+.02,y+.14,s*.62),V(x+.04,y+.3,s*.98),V(x-.02,y+.62,s*1.06)],.075));kp('ink2',new THREE.SphereGeometry(.082,8,6).translate(x-.02,y+.64,s*1.06))}}
 if(cs.aerial){zs=cs.aerial;/* long, bendy and entirely pointless */const x=ht?X(c.r1)+.1:X(.7),y=ht?c.h:top(.7),z=W*(ht?c.wt*.4:.36),t=V(x-.75,y+2.5,z);B.trim.push(cyl(.07,.09,.16,10,x,y+.06,z));B.chrome.push(cyl(.05,.05,.3,8,x-.01,y+.24,z));B.trim.push(tube([V(x,y+.1,z),V(x-.08,y+1,z),V(x-.35,y+1.9,z),t],.022));kp('ink0',rbox(.95,.42,.03,.01,t.x-.42,t.y-.26,z,0,0,.12));kp('ink2',rbox(.95,.1,.036,.01,t.x-.42,t.y-.26,z,0,0,.12));B.trim.push(new THREE.SphereGeometry(.05,8,6).translate(t.x,t.y,t.z))}
 /* ================= CLUB CARS: face, tail and signature of each ================= */
 function clubCar(){const xm=X((d.wr+d.wf)/2),ll=d.wf-d.wr-2*Ra-.1,S2=[1,-1],slope=u=>Math.atan2(top(u+.3)-top(u-.3),.6),noRear=!lk('aero')&&!cs.rear;
  const deck=()=>{for(let i=0;i<6;i++){const u=lerp(.55,c.r0+.05,i/6);B.louvre.push(box(.2,.05,W*.5,X(u),top(u)+.1,0,0,0,.28))}};
  const splitter=(l,w,y)=>B.carbon.push(rbox(l,.08,W*w,.03,FX-l*.1,y,0)),skirt=(h,m)=>{for(const s of S2)m.push(rbox(ll,h,.32,.04,xm,d.sill+.02,s*(W/2-.1)))};
  const diff=(n,h,w,x)=>{B.carbon.push(rbox(.8,.08,W*w,.03,RX-.02,.38,0,0,0,-.18));for(let i=0;i<n;i++)B.carbon.push(box(x,h,.05,RX-.04,.36+h/2,((i+.5)/n-.5)*W*w))};
  /* bolt-on arch over wheel w. o: how proud it stands, e: 1 round, .42 boxy */
  const ring=(w,rx,ry,o,e,mat)=>{if(cs.arch=='womblok')return;const n=LOD.low?7:20,pi=[],po=[],y0=d.sill+.06;pi.push([Ra,y0]);po.push([rx,y0]);for(let i=0;i<=n;i++){const a=i/n*PI,q=Math.cos(a),r=Math.sin(a);pi.push([Ra*q,d.R+Ra*r]);po.push([Math.sign(q)*rx*Math.abs(q)**e,d.R+ry*Math.max(0,r)**e])}pi.push([-Ra,y0]);po.push([-rx,y0]);
   for(const s of S2){const fz=k=>F.flank(clamp(w+po[k][0],.05,L-.05),Math.min(po[k][1],top(w+po[k][0])-d.sh))-.04;const bands=[k=>[[...po[k],fz(k)],[po[k][0]*.985,d.R+(po[k][1]-d.R)*.985,o]],k=>[[po[k][0]*.985,d.R+(po[k][1]-d.R)*.985,o],[pi[k][0],pi[k][1],o]],k=>[[pi[k][0],pi[k][1],o],[pi[k][0],pi[k][1],W/2-.2]]];
    for(const f of bands){const pos=[],ix=[];for(let k=0;k<pi.length;k++)for(const v of f(k))pos.push(X(w)+v[0],v[1],v[2]*s);for(let k=0;k<pi.length-1;k++){const a=k*2;s>0?ix.push(a,a+2,a+1,a+1,a+2,a+3):ix.push(a,a+1,a+2,a+1,a+3,a+2)}mat.push(geo(pos,null,null,ix))}}};
  /* ---- sedan: four-door touring racer. Boxy blisters, joined-up lamps, wing plinths on the boot ---- */
  if(frame=='sedan'){for(const w of[d.wr,d.wf])ring(w,Ra+.2,Ra+.1,W/2+.2,.42,B.paint);
   B.under.push(box(.06,.42,W*.86,FX+.0,1.36,0));for(let i=0;i<3;i++)B.trim.push(box(.08,.035,W*.36,FX+.04,1.25+i*.11,0));B.chrome.push(box(.07,.035,W*.86,FX+.04,1.585,0));
   for(const s of S2){for(const z of[.225,.325])B.head.push(rbox(.1,.24,.36,.04,FX+.05,1.4,s*W*z));B.head.push(rbox(.1,.36,.07,.02,FX+.05,1.36,s*W*.41),rbox(.1,.06,W*.225,.02,FX+.05,1.19,s*W*.312));B.amber.push(rbox(.1,.1,.3,.02,FX+.05,.92,s*W*.4));B.under.push(box(.06,.3,.62,FX+.03,.8,s*W*.36));
    /* rear door */const u=d.wr+Ra+.2;B.trim.push(strip(F,d,u-.022,u+.022,d.sill+.7,u=>top(u)-d.sh*.7,.006,s,1,6));B.trim.push(xf(rbox(.42,.1,.08,.03),X(u+.42),top(u+.4)-.42,s*(F.flank(u+.4,top(u)-.42)+.02)))}
   slats(.62,1.02,W*.46,4,FX+.05);B.accent.push(rbox(.26,.09,.2,.02,FX+.22,.6,W*.26));splitter(1.0,.98,.36);skirt(.16,B.carbon);for(const s of S2)for(const z of[.225,.325])B.trim.push(box(.03,.27,.045,FX+.11,1.4,s*W*z,.7,0,0),box(.03,.27,.045,FX+.11,1.4,s*W*z,-.7,0,0));
   /* tail: hooks of light at the corners */B.trim.push(rbox(.08,.62,W*.88,.04,RX+.01,1.42,0));B.paint.push(rbox(.1,.5,W*.4,.04,RX-.01,1.42,0));for(const s of S2){B.tail.push(rbox(.1,.46,.13,.03,RX-.05,1.42,s*W*.405),rbox(.1,.11,.92,.03,RX-.05,1.6,s*W*.315),rbox(.1,.11,.6,.03,RX-.05,1.25,s*W*.345));B.amber.push(rbox(.1,.1,.34,.02,RX-.04,1.42,s*W*.32))}
   if(noRear){B.paint.push(rbox(.5,.1,W*.84,.04,X(.26),top(.4)+.08,0,0,0,.24));for(const s of S2)B.carbon.push(rbox(.62,.16,.12,.03,X(.72),top(.7)+.1,s*W*.27))}diff(6,.24,.8,.6)}
  /* ---- rally: short and tall on gravel tyres. Lamp pod, roof vent, mud flaps ---- */
  if(frame=='rally'){for(const w of[d.wr,d.wf])ring(w,Ra+.2,Ra+.2,W/2+.24,1,B.trim);
   for(const s of S2){const z=s*W*.325;B.trim.push(rbox(.12,.56,.98,.08,FX-.01,1.38,z));B.head.push(rbox(.1,.32,.34,.05,FX+.06,1.42,z-s*.2),rbox(.1,.32,.34,.05,FX+.06,1.42,z+s*.2),rbox(.1,.05,.8,.02,FX+.06,1.16,z));B.under.push(box(.06,.3,.5,FX+.05,.86,s*W*.38));
    for(const w of[d.wr,d.wf])B.accent.push(box(.05,.66,.8,X(w-Ra-.12),.52,s*(W/2-.13),0,0,.08));
    for(let i=0;i<4;i++){const u=c.f0+.55+i*.2;if(en<1)B.louvre.push(box(.13,.05,.7,X(u),top(u)+.07,s*.7,0,0,-.3))}}
   slats(1.2,1.56,W*.3,3,FX+.02);slats(.72,1.04,W*.5,3,FX+.05);B.chrome.push(rbox(.9,.06,W*.56,.02,FX-.12,.5,0,0,0,.3));B.accent.push(rbox(.26,.1,.2,.02,FX+.24,.66,-W*.28));
   /* four-lamp pod on the nose */{const y=2.02,x=FX+.12;B.trim.push(rbox(.1,.09,W*.62,.03,x-.12,y-.24,0));for(let i=0;i<4;i++){const z=(i-1.5)*.68;B.trim.push(cyl(.3,.24,.26,LOD.low?8:18,x-.06,y,z,0,0,-PI/2));B.head.push(cyl(.245,.245,.06,LOD.low?8:18,x+.07,y,z,0,0,PI/2))}for(const s of S2)B.trim.push(bar(V(x-.1,y-.2,s*W*.24),V(FX-.4,top(L-.4)-.05,s*W*.24),.07,.07))}
   /* roof vent */if(!cs.roof&&lk('aero')!=3){const x=X(c.f1)-.62;B.trim.push(rbox(.86,.2,.92,.07,x,c.h+.14,0,0,0,-.05));B.under.push(box(.04,.11,.74,x+.43,c.h+.15,0))}
   if(noRear)B.paint.push(rbox(.62,.09,W*c.wt*.98,.03,X(c.r1)-.3,c.h-.02,0,0,0,.1));skirt(.18,B.trim);
   /* tail: tall stacks */for(const s of S2){B.trim.push(rbox(.1,.92,.56,.06,RX+.0,1.5,s*W*.38));for(let i=0;i<3;i++)(i==1?B.amber:B.tail).push(rbox(.1,i==1?.16:.27,.42,.04,RX-.05,1.79-i*.29,s*W*.38))}B.trim.push(box(.03,.03,W*.6,RX-.01,1.16,0),rbox(.08,.1,.7,.03,RX-.03,1.3,0));diff(4,.2,.6,.4)}
  /* ---- gt: all bonnet. Laid-back round lamps, chrome-ringed mouth, gills, big round tail lamps ---- */
  if(frame=='gt'){const dk=(m,u,z,r,h,o)=>{const a=slope(u);m.push(xf(new THREE.CylinderGeometry(r,r,h,LOD.low?8:20),X(u)-Math.sin(a)*o,top(u)+.02+Math.cos(a)*o,z,0,0,a))};
   for(const s of S2){const z=s*W*.33,u=L-1.12,a=slope(u);B.trim.push(rbox(1.24,.14,.66,.07,X(u),top(u)+.02,z,s*.12,0,a));dk(B.chrome,u-.28,z,.27,.12,.05);dk(B.head,u-.28,z,.22,.14,.07);dk(B.chrome,u+.28,z,.24,.12,.05);dk(B.head,u+.28,z,.19,.14,.07);
    /* gills */const u1=d.wf-Ra-.22;B.under.push(strip(F,d,u1-1.05,u1,.86,1.5,.03,s,10,8));for(let i=0;i<3;i++)B.paint.push(strip(F,d,u1-.92+i*.34,u1-.78+i*.34,.84,1.58,.07,s,2,3));B.chrome.push(strip(F,d,u1-1.7,u1+.05,1.6,1.65,.05,s,6,1));
    if(en<1)for(let i=0;i<5;i++){const q=c.f0+1.3+i*.24;B.louvre.push(box(.15,.05,.5,X(q),top(q)+.06,s*.95,0,0,-.3))}}
   B.under.push(rbox(.1,.44,W*.54,.05,FX+.02,.84,0));for(const y of[.62,1.06])B.chrome.push(rbox(.08,.05,W*.56,.02,FX+.06,y,0));for(const s of S2)B.chrome.push(rbox(.08,.48,.05,.02,FX+.06,.84,s*W*.28));B.chrome.push(rbox(.06,.04,W*.54,.02,FX+.07,.84,0),cyl(.13,.13,.05,16,FX+.1,.84,0,0,0,PI/2));
   for(const s of S2)B.amber.push(rbox(.08,.08,.36,.02,FX+.0,.84,s*W*.36));splitter(.8,.92,.34);skirt(.14,B.carbon);
   B.trim.push(rbox(.08,.6,W*.86,.04,RX+.01,1.38,0));for(const s of S2)for(const z of[.35,.21]){const n=LOD.low?8:22;B.chrome.push(cyl(.29,.29,.08,n,RX-.02,1.38,s*W*z,0,0,PI/2));B.tail.push(cyl(.255,.255,.12,n,RX-.03,1.38,s*W*z,0,0,PI/2));B.trim.push(cyl(.14,.14,.14,n,RX-.035,1.38,s*W*z,0,0,PI/2));B.tail.push(cyl(.07,.07,.16,n,RX-.04,1.38,s*W*z,0,0,PI/2))}
   if(noRear)B.paint.push(rbox(.66,.13,W*.86,.05,X(.24),top(.4)+.1,0,0,0,.36));diff(4,.2,.6,.5)}
  /* ---- proto: endurance racer. Bubble cockpit, scoop into a shark fin, spats, stacked lamps ---- */
  if(frame=='proto'){
   for(const s of S2){for(let i=0;i<3;i++){const u=9.42+i*.3,z=s*W*.385;if(!i){const a=slope(9.75);B.trim.push(rbox(1.24,.12,.5,.05,X(9.72),top(9.72)+.03,z,0,0,a))}(i==2?B.amber:B.head).push(rbox(.2,.13,.36,.05,X(u),top(u)+.09,z,0,0,slope(u)))}
    for(let i=0;i<4;i++){const u=8.0+i*.24;B.louvre.push(box(.15,.05,.8,X(u),top(u)+.06,s*W*.36,0,0,.25))}
    const u0=d.wr+Ra+.42;/* sponsor doors own the flank */if(!cs.liv)B.under.push(strip(F,d,u0,u0+1.7,.62,1.3,.03,s,14,8));if(!cs.liv)B.carbon.push(strip(F,d,u0+1.5,u0+1.72,.5,1.5,.1,s,2,3));
    B.carbon.push(rbox(.7,.05,.36,.02,FX-.45,.86,s*(hw(L-.45)+.1),0,0,.22),box(.5,.22,.05,FX+.1,.42,s*W*.2),rbox(1.1,.34,.06,.02,FX-.1,.42,s*W*.485))}
   {const u=L-1.25;B.under.push(rbox(.62,.05,W*.36,.02,X(u),top(u)+.1,0,0,0,slope(u)));B.carbon.push(rbox(.12,.08,W*.4,.03,X(u+.38),top(u+.38)+.1,0,0,0,slope(u)))}
   splitter(1.3,1.0,.27);skirt(.14,B.carbon);if(noRear){wing(2.52,RX+.32,W*.96,.8,B.carbon,.6);for(const s of S2)B.carbon.push(rbox(.42,2.45-top(.7),.07,.02,RX+.5,(2.45+top(.7))/2,s*W*.2,0,0,-.16))}
   /* scoop and fin */const own=cs.roof||lk('aero')==3,x1=lerp(c.r1,c.f1,.62);if(!own){B.paint.push(rbox(1.5,.32,.86,.12,X(x1),c.h+.15,0,0,0,-.03));B.under.push(rbox(.06,.2,.64,.04,X(x1)+.74,c.h+.16,0))}
   {const e=en>=2?2.7:1.05,p=[[x1-.6,c.h-.02],[x1-.72,c.h+(own?.1:.28)],[e+1.1,c.h+.02],[e+.62,c.h-.1],[e,top(e)-.05],[c.r0,top(c.r0)]],sh=new THREE.Shape();p.forEach((q,i)=>i?sh.lineTo(X(q[0]),q[1]):sh.moveTo(X(q[0]),q[1]));sh.closePath();const g=new THREE.ExtrudeGeometry(sh,{depth:.07,bevelEnabled:false});g.translate(0,0,-.035);B.carbon.push(g);}
   /* open tail: mesh, light blades, tunnel */B.under.push(box(.08,.86,W*.9,RX-.01,.98,0));for(let i=0;i<4;i++)B.trim.push(box(.08,.04,W*.72,RX-.05,1.1+i*.1,0));for(const s of S2){B.tail.push(rbox(.1,.66,.1,.03,RX-.06,1.16,s*W*.425),rbox(.1,.09,.5,.03,RX-.06,1.45,s*W*.37));B.carbon.push(rbox(.62,.5,.06,.02,RX-.02,.56,s*W*.45))}B.tail.push(rbox(.1,.16,.4,.03,RX-.07,1.22,0));diff(7,.42,.84,.8)}
  /* ---- velvet: the boss. Black roof, slit eyes, bladed grille, diagonal blade down the flank, one thin red line ---- */
  if(frame=='velvet'){for(const s of S2){const P=(u,z,y)=>V(X(u),top(u)+y,s*z);B.trim.push(bar(P(L-1.5,W*.43,.0),P(L-.62,W*.2,.05),.34,.12));B.head.push(bar(P(L-1.44,W*.42,.06),P(L-.64,W*.21,.11),.16,.1));
    /* flank: intake cut by a bright blade */const a=d.wr+Ra+.14,b=a+1.75,ln=u=>lerp(.62,1.62,(u-a)/(b-a));if(!cs.liv)B.under.push(strip(F,d,a,b,ln,u=>1.6,.03,s,16,8));if(!cs.liv)B.chrome.push(strip(F,d,a,b,u=>ln(u)-.13,ln,.06,s,12,1));B.chrome.push(strip(F,d,d.wr+Ra+.08,d.wf-Ra-.08,d.sill+.17,d.sill+.21,.03,s,8,1));
    B.under.push(box(.06,.2,.66,FX-.02,.74,s*W*.35))}
   B.under.push(box(.08,.36,W*.5,FX+.0,.76,0));for(let i=0;i<11;i++)B.chrome.push(box(.06,.34,.035,FX+.06,.76,(i-5)*W*.045));splitter(.9,.96,.31);skirt(.14,B.carbon);deck();
   B.trim.push(rbox(.08,.62,W*.88,.04,RX+.01,1.42,0));for(const s of S2){B.tail.push(bar(V(RX-.06,1.66,s*W*.425),V(RX-.06,1.5,0),.07,.08));B.tail.push(rbox(.1,.3,.06,.02,RX-.05,1.5,s*W*.425))}for(let i=0;i<4;i++)B.trim.push(box(.06,.03,W*.7,RX-.04,1.18+i*.075,0));
   if(noRear)B.carbon.push(rbox(.4,.07,W*.8,.03,X(.22),top(.4)+.06,0,0,0,.2));diff(4,.26,.74,.7)}}
 /* stripped for racing: cage tubes showing through the glass */
 if(club&&frame!='velvet'&&!PDEF[frame]&&!LOD.low){const q=B._cab,on=(a,b,e,f,s,t,k)=>{const n=new THREE.Vector3().crossVectors(b.clone().sub(a),e.clone().sub(a)).normalize();return a.clone().lerp(b,s).lerp(e.clone().lerp(f,s),t).addScaledVector(n,k*(4*s*(1-s)*.75+t*(1-t))+.02)},ln=(a,b,e,f,k,p,r)=>{for(let i=0;i<4;i++){const z=j=>on(a,b,e,f,lerp(p[0],r[0],j/4),lerp(p[1],r[1],j/4),k);B.chrome.push(bar(z(i),z(i+1),.065,.05))}};ln(q.rb[1],q.fb[1],q.rt[1],q.ft[1],.05,[.14,.92],[.4,.1]);ln(q.fb[0],q.rb[0],q.ft[0],q.rt[0],.05,[.86,.92],[.6,.1]);if(frame!='proto')ln(q.rb[0],q.rb[1],q.rt[0],q.rt[1],.1,[.06,.5],[.94,.5]);for(const s of[1])B.accent.push(rbox(.26,.09,.2,.02,X(0)-.16,.62,W*.3))}
 if(club)clubCar();if(PDEF[frame])proFace({frame,d,F,L,W,X,top,hw,Ra,B,FX,RX,cs,lk,c,strip,bar});
 /* ---- group ---- */
 const G=new THREE.Group(),bodyG=new THREE.Group();G.add(bodyG);let pm=paintMat(color);if(hero){pm=tame(pm.clone(),1.9);pm.userData={};pm.emissive=pm.color.clone();pm.emissiveIntensity=hero}
 const tailM=new THREE.MeshStandardMaterial({color:0x5a0508,emissive:0xff1020,emissiveIntensity:1.6,roughness:.3});
 const lum=pm.color.getHSL({}).l,accentC=frame=='gti'||frame=='hatch'?0xe01a2c:0xe01a2c;
 const mats={paint:pm,glass:M.glass,side:M.side,trim:M.trim,carbon:M.carbon,chrome:M.chrome,head:M.head,tail:tailM,amber:M.amber,under:M.under,louvre:M.louvre,accent:paintMat(color=='#e8453c'||color=='#ff2e93'?'#f4f1ff':'#e8453c'),stripe:new THREE.MeshPhysicalMaterial({color:lum>.6?0x15151a:0xf2f0ea,roughness:.4,clearcoat:1,clearcoatRoughness:.05,side:THREE.DoubleSide})};
 for(const k in mats){if(!B[k]||!B[k].length)continue;const g=merge(B[k]),m=new THREE.Mesh(g,mats[k]);m.castShadow=k=='paint'||k=='glass'||k=='carbon'||k=='trim'||k=='under';m.receiveShadow=k=='paint';bodyG.add(m)}
 for(const k in K){const[sp,ink]=k.split(':');let mt;if(ink=='archs'){mt=cs.liv?tame(new THREE.MeshPhysicalMaterial({color:SP[cs.liv].c[['womblok','moojet'].includes(cs.liv)?0:1],roughness:.36,clearcoat:1,clearcoatRoughness:.08}),1.2):tame(pm.clone(),1.9);mt.userData={};mt.side=THREE.DoubleSide}else if(ink=='lamp')mt=new THREE.MeshStandardMaterial({color:0xffffff,emissive:0xbff4ff,emissiveIntensity:1.7,roughness:.2});else mt=tame(new THREE.MeshPhysicalMaterial({color:SP[sp].c[+ink],roughness:.36,metalness:.1,clearcoat:.9,clearcoatRoughness:.1}),1);const m=new THREE.Mesh(merge(K[k]),mt);m.castShadow=true;bodyG.add(m)}
 if(nb.length){const m=new THREE.Mesh(merge(nb),new THREE.MeshStandardMaterial({color:ns>=3?0xd9a520:0x1766ff,metalness:.6,roughness:.25,emissive:ns>=3?0x5a3a00:0x0a3aa0,emissiveIntensity:.9}));bodyG.add(m)}
 {const pl=new THREE.Mesh(new THREE.PlaneGeometry(.95,.34),new THREE.MeshStandardMaterial({map:plate(plateTxt),emissiveMap:plate(plateTxt),emissive:0xffffff,emissiveIntensity:.35,roughness:.5}));pl.position.set(RX-(frame=='wedge'||frame=='ghost'||club?.16:.3),frame=='wedge'||frame=='ghost'||club?.86:.96,0);if(frame=='hatch'){pl.position.set(RX-.09,1.36,0)}if(frame=='gti')pl.position.set(RX-.22,1.0,0);if(frame=='muscle')pl.position.set(RX-.32,.98,0);pl.rotation.y=-PI/2;bodyG.add(pl)}
 if((look.num||club)&&frame!='zero'&&!LOD.low){/* race number: doors, back glass, and the roof of the big cars */const nn=look.num||numOf(plateTxt),gs=[],uc=(Math.max(du0,d.wr+Ra+.1)+Math.min(du1,d.wf-Ra-.1))/2+(PDEF[frame]?.1:0),big=frame=='stock',h1=top(uc)-d.sh-.02,h0=Math.max(d.sill+.24,h1-(big?1.5:1.2)),hr=(h1-h0)/2;
  if(!cs.liv)for(const s of[1,-1]){const g=strip(F,d,uc-hr,uc+hr,h0,h1,.075,s,8,4);if(s<0){const u=g.attributes.uv.array;for(let i=0;i<u.length;i+=2)u[i]=1-u[i]}gs.push(g)}
  if(!['proto','silo','hyper'].includes(frame)){const q=B._cab,a=q.rb[0],b=q.rb[1],e=q.rt[0],f=q.rt[1],nv=new THREE.Vector3().crossVectors(b.clone().sub(a),e.clone().sub(a)).normalize(),wd=b.z-a.z,ht_=a.distanceTo(e),k=Math.min(.3,ht_*.31/wd*(cs.liv?.7:1)),pos=[],uv=[],ix=[],m=6,t0=.5+(cs.liv?-.12:0),kt=k*wd/ht_;for(let i=0;i<=m;i++)for(let j=0;j<=m;j++){const s=.5+(i/m*2-1)*k,t=t0+(j/m*2-1)*kt,p=a.clone().lerp(b,s).lerp(e.clone().lerp(f,s),t).addScaledVector(nv,.1*(4*s*(1-s)*.75+t*(1-t))+.06);pos.push(p.x,p.y,p.z);uv.push(i/m,j/m)}for(let i=0;i<m;i++)for(let j=0;j<m;j++){const z=i*(m+1)+j,y=z+m+1;ix.push(z,y,z+1,y,y+1,z+1)}gs.push(geo(pos,null,uv,ix))}
  if(big&&!cs.roof){const g=new THREE.PlaneGeometry(1.75,1.75);g.rotateX(-PI/2);g.rotateY(-PI/2);g.translate(X((c.r1+c.f1)/2),c.h+.125,0);gs.push(g)}
  if(gs.length){const m=new THREE.Mesh(merge(gs),new THREE.MeshStandardMaterial({map:numTex(nn,big),transparent:true,roughness:.45,polygonOffset:true,polygonOffsetFactor:-3,depthWrite:false,side:THREE.DoubleSide}));m.renderOrder=2;bodyG.add(m)}}
 if(cs.liv)livery();
 else if(look.vinyl){const vc=new THREE.Color(color).getHSL({}),dark=vc.l>.62||(vc.h>.1&&vc.h<.52),sd=(look.vinyl-1)%4,A=dark?'#14151a':'#f2efe8',Bc=dark?(vc.s<.2?'#e0242c':'#f2efe8'):vc.h>.5&&vc.h<.72?'#ffb52e':vc.s<.2?'#e0242c':'#14151a';const vm=new THREE.MeshPhysicalMaterial({map:vinyl(sd,A,Bc),transparent:true,roughness:.34,clearcoat:1,clearcoatRoughness:.06,polygonOffset:true,polygonOffsetFactor:-2,depthWrite:false});tame(vm,1.4);
  const gs=[];for(const s of[1,-1])gs.push(strip(F,d,.45,L-.55,u=>{let y=d.sill+.22;for(const w of[d.wr,d.wf]){const q=Ra*Ra-(u-w)**2;if(q>0)y=Math.max(y,d.R+Math.sqrt(q)+.03)}return y},u=>top(u)-d.sh*.9,.014,s,84,5));
  /* and across the bonnet, unless a scoop already owns it */
  if(en<2){const p=[],uv=[],ix=[],n=18,q=9,u0=c.f0+.2,u1=L-.45,zw=u=>hw(u)*.86;for(let i=0;i<=n;i++)for(let j=0;j<=q;j++){const u=lerp(u0,u1,i/n),v=j/q*2-1;p.push(X(u),F.P(u,1)[1]-(.05+.03*W/4)*v*v+.012,v*zw(u));uv.push(i/n*.72+.28,j/q)}for(let i=0;i<n;i++)for(let j=0;j<q;j++){const a=i*(q+1)+j,b=a+q+1;ix.push(a,a+1,b,b,a+1,b+1)}if(!midEng&&frame!='muscle')gs.push(geo(p,null,uv,ix))}
  const m=new THREE.Mesh(merge(gs),vm);m.renderOrder=1;bodyG.add(m)}
 function livery(){const id=cs.liv,mk=t=>tame(new THREE.MeshPhysicalMaterial({map:t,transparent:true,roughness:.36,clearcoat:1,clearcoatRoughness:.07,polygonOffset:true,polygonOffsetFactor:-2,depthWrite:false}),1.2),add=(g,m)=>{const q=new THREE.Mesh(g,m);q.renderOrder=1;bodyG.add(q)};
  const belt=top((du0+du1)/2)-d.sh-.02,gs=[];for(const s of[1,-1]){const g=strip(F,d,.36,L-.36,u=>{let y=F.yBot(u)+.02;for(const w of[d.wr,d.wf]){const q=Ra*Ra-(u-w)**2;if(q>0)y=Math.max(y,d.R+Math.sqrt(q)+.03)}return y},u=>top(u)-d.sh*.9,.014,s,96,6),p=g.attributes.position,uv=g.attributes.uv;for(let i=0;i<p.count;i++){const q=sideUV(L,p.getX(i)+L/2,p.getY(i),s);uv.setXY(i,q[0],q[1])}gs.push(g)}add(merge(gs),mk(sideTex(id,frame,d,Ra,du0,du1,belt)));
  /* bonnet badge, read from the front */if(en<2||midEng){const zz=midEng?Math.min(.78,W*.3-.56):W*.21,um=midEng?L-1.35:lerp(c.f0,L,en==1?.8:.56),ul=Math.min(zz,midEng?.75:(L-c.f0)*.38),p=[],uv=[],ix=[],n=10;for(let i=0;i<=n;i++)for(let j=0;j<=n;j++){const u=um-ul+2*ul*i/n,v=j/n*2-1,z=v*zz,hv=z/(hw(u)||1);p.push(X(u),F.P(u,1)[1]-(.05+.03*W/4)*hv*hv+.016,z);uv.push(1-j/n,1-i/n)}for(let i=0;i<n;i++)for(let j=0;j<n;j++){const a=i*(n+1)+j,b=a+n+1;ix.push(a,a+1,b,b,a+1,b+1)}add(geo(p,null,uv,ix),mk(hoodTex(id)))}
  /* windscreen banners */{const q=B._cab,ban=(a,b,e,f,bulge,k0,k1)=>{const pos=[],uv=[],ix=[],n=14,m=3,nv=new THREE.Vector3().crossVectors(b.clone().sub(a),e.clone().sub(a)).normalize();for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){const s=lerp(.045,.955,i/n),t=lerp(k0,k1,j/m),p=a.clone().lerp(b,s).lerp(e.clone().lerp(f,s),t);p.addScaledVector(nv,bulge*(4*s*(1-s)*.75+t*(1-t))+.02);pos.push(p.x,p.y,p.z);uv.push(i/n,j/m)}for(let i=0;i<n;i++)for(let j=0;j<m;j++){const a=i*(m+1)+j,b=a+m+1;ix.push(a,b,a+1,b,b+1,a+1)}return geo(pos,null,uv,ix)};
   add(merge([ban(q.fb[1],q.fb[0],q.ft[1],q.ft[0],.14,.8,.97),ban(q.rb[0],q.rb[1],q.rt[0],q.rt[1],.1,.74,.95)]),mk(bannerTex(id)))}}
 /* dark arch liners, so you never see daylight through a wheel well */
 {const L_=[],hz=Math.max(.3,W/2-tw+.06);for(const u of[d.wr,d.wf]){const g=new THREE.CylinderGeometry(Ra+.04,Ra+.04,hz*2,20,1,false,-PI/2,PI);g.rotateX(-PI/2);g.translate(X(u),d.R,0);L_.push(g);const t=new THREE.CylinderGeometry(Ra+.03,Ra+.03,W*.80,20,1,true,-PI/2,PI);t.rotateX(-PI/2);t.translate(X(u),d.R,0);L_.push(t)}bodyG.add(new THREE.Mesh(merge(L_),M.under))}
 /* wheels: instanced x4 */
 const br=lk('brakes'),st=ty?ty:club?6:STOCKR[frame]||0,tg=new THREE.InstancedMesh(tyreGeo(d.R,tw),M.tyre,4),rg=new THREE.InstancedMesh(rimGeo(st,d.R,tw),new THREE.MeshStandardMaterial({color:cs.wheel?SP[cs.wheel].c[cs.wheel=='mossback'?3:0]:RIMC[st],metalness:cs.wheel=='gekko'?.25:.7,roughness:.42,envMapIntensity:.85}),4);
 const dg=new THREE.InstancedMesh(merge([cyl(d.R*(br>=2?.58:.48),d.R*(br>=2?.58:.48),.07,24,0,0,tw*.08,PI/2,0,0),/* polished lip */xf(new THREE.LatheGeometry([[.70,.30],[.74,.455],[.775,.475],[.775,.44]].map(q=>new THREE.Vector2(q[0]*d.R,q[1]*tw)),LOD.low?10:30),0,0,0,PI/2,0,0)]),M.disc,4);
 const calC=[0x55565e,0xe01a2c,0xffc21a,0x18d0ff][br],cg=new THREE.InstancedMesh(rbox(d.R*.3,d.R*.62,.2,.05,d.R*.42,0,tw*.12),new THREE.MeshStandardMaterial({color:calC,roughness:.4,metalness:.3,emissive:calC,emissiveIntensity:br?.25:0}),4);
 for(const m of[tg,rg,dg,cg]){m.frustumCulled=false;m.castShadow=m==tg;G.add(m)}
 const stance=(W/2)-tw/2+.13+(ty>=2?.12:0),drop=[d.sd??(frame=='hatch'?.05:.02),-.03,-.06,-.1,-.13][lk('susp')];
 const wp=[[d.wr,1],[d.wr,-1],[d.wf,1],[d.wf,-1]].map(([u,s])=>({x:X(u),z:s*(stance+(u==d.wr?.02:0)),s,f:u==d.wf}));
 const car={group:G,body:bodyG,d,frame,drop,spin:0,steer:0,tailM,tips:tips.map(t=>[RX-.45,.5+drop,t[0]]),
  wheels(){const m=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler(),p=new THREE.Vector3(),one=new THREE.Vector3(1,1,1),sp=new THREE.Quaternion(),ax=new THREE.Vector3(0,0,1);
   const cm=lk('susp')>=3?.055:0;wp.forEach((w,i)=>{e.set(w.f?0:-cm*w.s,(w.f?-this.steer:0)+(w.s<0?PI:0),0);q.setFromEuler(e);p.set(w.x,d.R,w.z);m.compose(p,q,one);dg.setMatrixAt(i,m);cg.setMatrixAt(i,m);sp.setFromAxisAngle(ax,w.s<0?this.spin:-this.spin);q.multiply(sp);m.compose(p,q,one);tg.setMatrixAt(i,m);rg.setMatrixAt(i,m)});
   for(const k of[tg,rg,dg,cg])k.instanceMatrix.needsUpdate=true},
  dispose(){G.traverse(o=>{if(o.isMesh){o.geometry.dispose();if(!o.material.userData.shared)o.material.dispose()}})}};
 /* proto: smooth covers on the rear wheels (they never steer, and a plain disc needs no spin) */if(frame=='proto'){const g=[1,-1].map(s=>cyl(d.R*.6,d.R*.66,.06,LOD.low?10:28,X(d.wr),d.R,s*(stance+.02+tw/2+.01),s*PI/2,0,0));g.push(...[1,-1].map(s=>cyl(d.R*.16,d.R*.2,.12,10,X(d.wr),d.R,s*(stance+.02+tw/2+.03),s*PI/2,0,0)));G.add(new THREE.Mesh(merge(g),pm))}
 bodyG.position.y=drop;car.wheels();return car}
