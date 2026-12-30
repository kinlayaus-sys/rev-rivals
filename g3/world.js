/* Static world: distance field, light map, road, kerbs, barriers, city, coast, sky */
import {city,coast,halos,raceDay,sky,startArea} from './scenery.js';
import {THREE,clamp,lerp,sm,rng,geo,merge,xf,box,cyl,rbox,canvasTex,LOD} from './util.js';
import {buildCar,DEF} from './cars.js';
import {park} from './park.js';
import {spaceWorld} from './space.js';
const PI=Math.PI,OX=128,OZ=80;
export const EXT={x:360,z:280},SC=2;/* world units per sim unit */
export const U={time:{value:0},lm:{value:null},lk:{value:1},refl:{value:null},reflB:{value:null},reflM:{value:new THREE.Matrix4()},wet:{value:0},df:{value:null},focus:{value:new THREE.Vector3()},fade:{value:0},hw:{value:6.5},res:{value:new THREE.Vector2(1,1)}};
const TC={};const cached=(k,f)=>{if(!TC[k]){TC[k]=f();TC[k].userData.keep=1}return TC[k]};
const NOISE=`float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*vn(p);p=p*2.03+17.;a*=.5;}return s;}`;
const DITHER=`float bay(vec2 p){vec2 q=mod(floor(p),4.);float x=q.x,y=q.y;return fract((x*2.+y*3.+floor(mod(x+y,2.))*8.+x*y)*.0625+h21(q)*.05);}`;
/* adds world position, baked street light and (optionally) camera-to-car fade to a standard material */
export function lit(mat,o={}){mat.onBeforeCompile=s=>{Object.assign(s.uniforms,{uT:U.time,uLM:U.lm,uLK:U.lk,uFo:U.focus,uFd:U.fade,uDF:U.df,uHW:U.hw,uRf:U.refl,uRb:U.reflB,uRM:U.reflM,uWet:U.wet},o.uniforms||{});
  s.vertexShader='varying vec3 vWp;uniform float uT;uniform mat4 uRM;varying vec4 vRc;\n'+(o.vpars||'')+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n'+(o.vert||'')).replace('#include <project_vertex>',`#include <project_vertex>
   vec4 w_=vec4(transformed,1.);
   #ifdef USE_INSTANCING
   w_=instanceMatrix*w_;
   #endif
   w_=modelMatrix*w_;vWp=w_.xyz;vRc=uRM*w_;`+(o.vend||''));
  s.fragmentShader='varying vec3 vWp;varying vec4 vRc;uniform sampler2D uLM,uDF,uRf,uRb;uniform float uLK,uT,uFd,uHW,uWet;uniform vec3 uFo;\n'+NOISE+'\n'+DITHER+'\n'+(o.fpars||'')+'\n'+s.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n'+(o.fade?`if(uFd>.5){vec3 a_=cameraPosition,b_=uFo-a_;float t_=clamp(dot(vWp-a_,b_)/dot(b_,b_),0.,1.);float d_=length(vWp-(a_+b_*t_));if(t_<.93&&d_<13.&&bay(gl_FragCoord.xy)>smoothstep(5.,13.,d_)*1.02+.04)discard;}`:'')+(o.frag||''))
   .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n'+(o.rough||'')).replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n'+(o.norm||''))
   .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
   vec3 lm_=texture2D(uLM,(vWp.xz+vec2(${EXT.x}.,${EXT.z}.))/vec2(${EXT.x*2}.,${EXT.z*2}.)).rgb;lm_*=lm_*1.6+.4;
   totalEmissiveRadiance+=diffuseColor.rgb*lm_*uLK*exp(-max(vWp.y-1.,0.)*${(o.lf||.11).toFixed(3)});`+(o.emis||''))};
 if(o.nospec){const p=mat.onBeforeCompile;mat.onBeforeCompile=s=>{p(s);s.fragmentShader=s.fragmentShader.replace('#include <lights_fragment_end>','#include <lights_fragment_end>\nreflectedLight.directSpecular=min(reflectedLight.directSpecular,vec3(.035));')}}
 mat.customProgramCacheKey=()=>o.key||'lit';return mat}
/* ---------- track helper ---------- */
export function makeTrack(tr,hill){const N=tr.N,P=[];
 const H=hill?(x,z)=>hill*(Math.sin(x*.0105+1.3)*Math.cos(z*.0135)*.6+Math.sin(x*.0235+z*.0155)*.4+.55):()=>0;
 for(let i=0;i<N;i++){const x=(tr.x[i]-OX)*SC,z=(tr.y[i]-OZ)*SC,a=tr.th[i];P.push({x,z,a,nx:-Math.sin(a),nz:Math.cos(a)})}
 /* signed curvature, smoothed */
 const wr=a=>{while(a>PI)a-=2*PI;while(a<-PI)a+=2*PI;return a},k0=P.map((p,i)=>wr(P[(i+3)%N].a-P[(i-3+N)%N].a)/(6*tr.ds*SC));P.forEach((p,i)=>{let s=0;for(let q=-3;q<=3;q++)s+=k0[(i+q+N)%N];p.k=s/7});
 const Q=2,nx=EXT.x,nz=EXT.z,df=new Float32Array(nx*nz);
 /* coarse-to-fine nearest segment */
 const segD=(x,z,i)=>{const a=P[i],b=P[(i+1)%N],dx=b.x-a.x,dz=b.z-a.z,t=clamp(((x-a.x)*dx+(z-a.z)*dz)/(dx*dx+dz*dz),0,1);return Math.hypot(x-a.x-dx*t,z-a.z-dz*t)};
 const C=8,cx=Math.ceil(nx/C),cz=Math.ceil(nz/C);
 for(let j=0;j<cz;j++)for(let i=0;i<cx;i++){const x=(i+.5)*C*Q-EXT.x,z=(j+.5)*C*Q-EXT.z;const ds=P.map((p,q)=>[Math.hypot(p.x-x,p.z-z),q]);let mn=1e9;for(const d of ds)if(d[0]<mn)mn=d[0];const near=[];for(const d of ds)if(d[0]<mn+C*Q*1.5+5)near.push(d[1]);
  for(let b=0;b<C;b++)for(let a=0;a<C;a++){const X=i*C+a,Z=j*C+b;if(X>=nx||Z>=nz)continue;let m=1e9;for(const q of near){const v=segD((X+.5)*Q-EXT.x,(Z+.5)*Q-EXT.z,q);if(v<m)m=v}df[Z*nx+X]=m}}
 const D=(x,z)=>{const fx=clamp((x+EXT.x)/Q-.5,0,nx-1.001),fz=clamp((z+EXT.z)/Q-.5,0,nz-1.001),i=fx|0,j=fz|0,u=fx-i,v=fz-j;return (df[j*nx+i]*(1-u)+df[j*nx+i+1]*u)*(1-v)+(df[(j+1)*nx+i]*(1-u)+df[(j+1)*nx+i+1]*u)*v};
 const hf=new Uint16Array(nx*nz);for(let i=0;i<hf.length;i++)hf[i]=THREE.DataUtils.toHalfFloat(df[i]);
 const tex=new THREE.DataTexture(hf,nx,nz,THREE.RedFormat,THREE.HalfFloatType);tex.minFilter=tex.magFilter=THREE.LinearFilter;tex.needsUpdate=true;
 const FN=4,F=[];{const th=[0];for(let i=1;i<=N;i++)th.push(th[i-1]+wr(P[i%N].a-P[i-1].a));const A=i=>P[0].a+(i<0?th[N+i]-th[N]:i>N?th[i-N]+th[N]:th[i]);const cr=(a,b,c,d,t)=>.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t);
  for(let i=0;i<N;i++)for(let k=0;k<FN;k++){const t=k/FN,q=j=>P[(i+j+N)%N],a=cr(A(i-1),A(i),A(i+1),A(i+2),t);F.push({x:cr(q(-1).x,q(0).x,q(1).x,q(2).x,t),z:cr(q(-1).z,q(0).z,q(1).z,q(2).z,t),a,nx:-Math.sin(a),nz:Math.cos(a),k:lerp(q(0).k,q(1).k,t),ln:cr(tr.ln[(i-1+N)%N],tr.ln[i],tr.ln[(i+1)%N],tr.ln[(i+2)%N],t)*SC})}}
 /* racing line: heading and curvature of the path itself, smoothed so cars never twitch */
 const M=F.length,ds1=tr.ds*SC/FN;{const X=F.map(f=>f.x+f.nx*f.ln),Z=F.map(f=>f.z+f.nz*f.ln);let a=F.map((f,i)=>{const p=(i-3+M)%M,q=(i+3)%M;return wr(Math.atan2(Z[q]-Z[p],X[q]-X[p])-f.a)});for(let r=0;r<3;r++)a=a.map((v,i)=>{let s=0;for(let e=-9;e<=9;e++)s+=a[(i+e+M)%M];return s/19});F.forEach((f,i)=>f.la=a[i]);
  let k=F.map((f,i)=>{const p=(i-6+M)%M,q=(i+6)%M;return wr(F[q].a+F[q].la-F[p].a-F[p].la)/(12*ds1)});for(let r=0;r<2;r++)k=k.map((v,i)=>{let s=0;for(let e=-6;e<=6;e++)s+=k[(i+e+M)%M];return s/13});F.forEach((f,i)=>f.lk=k[i])}
 const at=s=>{const q=((s/ds1)%M+M)%M,i=q|0,f=q-i,a=F[i],b=F[(i+1)%M],an=a.a+wr(b.a-a.a)*f;return{x:lerp(a.x,b.x,f),z:lerp(a.z,b.z,f),a:an,nx:-Math.sin(an),nz:Math.cos(an),k:lerp(a.k,b.k,f),ln:lerp(a.ln,b.ln,f),la:lerp(a.la,b.la,f),lk:lerp(a.lk,b.lk,f)}};
 return{N,P,F,FN,D,tex,at,L:tr.L*SC,ds:tr.ds*SC,hw:tr.w/2*SC,H}}
/* sweep a profile [[offset,y],...] along the track; off>0 = right side. Drops parts that would cut across the road */
function sweep(T,prof,side,o={}){const pos=[],uv=[],idx=[],n=T.N*T.FN,m=prof.length;let ok=[];
 for(let i=0;i<=n;i++){const p=T.F[i%n];let good=!o.when||o.when((i%n)/T.FN,p);const far=Math.max(...prof.map(q=>q[0]));
  const x0=p.x+p.nx*side*far,z0=p.z+p.nz*side*far;if(good&&T.D(x0,z0)<far*.955-.05)good=false;ok.push(good);
  for(let j=0;j<m;j++){const x=p.x+p.nx*side*prof[j][0],z=p.z+p.nz*side*prof[j][0];pos.push(x,T.H(p.x+p.nx*side*far,p.z+p.nz*side*far)+prof[j][1],z);uv.push(i*T.ds/T.FN,o.v?o.v[j]:j/(m-1))}}
 for(let i=0;i<n;i++){if(!ok[i]||!ok[i+1])continue;for(let j=0;j<m-1;j++){const a=i*m+j,b=a+m;side>0?idx.push(a,b,a+1,b,b+1,a+1):idx.push(a,a+1,b,b,a+1,b+1)}}
 if(!idx.length)return null;const g=geo(pos,null,uv,idx);return o.flat?g.toNonIndexed():g}
const flatN=g=>{if(!g)return g;const q=g.index?g.toNonIndexed():g;q.computeVertexNormals();return q};
/* ---------- textures ---------- */
function roadTex(hw,coast,pro){const w=1024,h=2048,R=rng(5),WU=hw*2,LU=WU*2;
 const col=cached('road2'+hw+coast+(pro?'p':''),()=>canvasTex(w,h,g=>{g.fillStyle=coast?'#34343a':'#2b2c31';g.fillRect(0,0,w,h);
  const id=g.getImageData(0,0,w,h),d=id.data;for(let i=0;i<d.length;i+=4){const n=(R()-.5)*20+(R()<.014?30:0);d[i]+=n;d[i+1]+=n;d[i+2]+=n}g.putImageData(id,0,0);
  /* polished wheel tracks in each of the four lanes */
  for(const c of[.155,.385,.615,.845])for(const q of[-.034,.034]){const x=(c+q)*w,gr=g.createLinearGradient(x-30,0,x+30,0);gr.addColorStop(0,'rgba(8,8,12,0)');gr.addColorStop(.5,'rgba(8,8,12,.30)');gr.addColorStop(1,'rgba(8,8,12,0)');g.fillStyle=gr;g.fillRect(x-30,0,60,h)}
  /* resurfaced trenches and tar seams */
  if(!pro)for(const [x,y,a,b] of[[.05,.1,.2,.05],[.52,.56,.2,.035],[.28,.8,.2,.06]]){g.fillStyle='rgba(14,14,18,.28)';g.fillRect(x*w,y*h,a*w,b*h);g.strokeStyle='rgba(5,5,8,.45)';g.lineWidth=3;g.strokeRect(x*w,y*h,a*w,b*h)}
  g.strokeStyle='rgba(6,6,9,.6)';for(let k=0;k<(pro?0:9);k++){g.lineWidth=1.5+R()*2;g.beginPath();let x=R()*w,y=R()*h;g.moveTo(x,y);for(let i=0;i<14;i++){x+=(R()-.5)*34;y+=18+R()*24;g.lineTo(x,y)}g.stroke()}
  if(!pro)for(const [x,y] of[[.385,.3],[.155,.62],[.73,.88]]){g.fillStyle='#17171b';g.beginPath();g.arc(x*w,y*h,23,0,7);g.fill();g.strokeStyle='#45454c';g.lineWidth=3;g.stroke();g.lineWidth=2;for(let i=-3;i<=3;i++){g.beginPath();g.moveTo(x*w-18,y*h+i*5.4);g.lineTo(x*w+18,y*h+i*5.4);g.stroke()}}
  const paint=(x,y,a,b,c)=>{g.fillStyle=c;g.fillRect(x,y,a,b);for(let i=0;i<a*b/60;i++){g.fillStyle='rgba(38,38,44,.6)';g.fillRect(x+R()*a,y+R()*b,1+R()*3,1+R()*4)}};
  paint(w*(pro?.012:.028),0,pro?14:9,h,'#e8e5dc');paint(w*(pro?.975:.963),0,pro?14:9,h,'#e8e5dc');if(pro){/* rubber on the racing surface */for(let i=0;i<14;i++){const x=w*(.2+R()*.6);g.fillStyle='rgba(10,10,13,.10)';g.fillRect(x,0,20+R()*46,h)}return}paint(w*.4905,0,8,h,'#d9a02e');paint(w*.5025,0,8,h,'#d9a02e');
  for(const x of[.266,.728])for(let i=0;i<4;i++)paint(w*x,(i+.2)*h/4,8,h/4*.38,'#cfcabd')},{repeat:true}));
 return{col,LU}}
/* every street has its own trade: 0 mixed, 1 little Tokyo, 2 docks and tyre shops, 3 motel strip */
const DIST={11:0,22:2,33:1,55:1,66:2,77:3,99:0,322:2},NM=[null,['\u30e9\u30fc\u30e1\u30f3','\u5c45\u9152\u5c4b','\u30ab\u30e9\u30aa\u30b1','\u5bff\u53f8','\u30bf\u30a4\u30e4','\u85ac\u5c40','\u30b2\u30fc\u30e0','\u4e2d\u53e4\u8eca','\u9280\u5ea7','\u5b9a\u98df','\u55ab\u8336','24\u6642\u9593','\u9152','\u30db\u30c6\u30eb','\u6574\u5099','\u30d1\u30c1\u30f3\u30b3','\u725b\u4e3c','\u6d17\u8eca','\u30ec\u30b3\u30fc\u30c9','\u767e\u8ca8\u5e97'],['TYRES','PANEL BEATERS','DIESEL','FISH MARKET','TOOL HIRE','ENGINES','24 HR','COLD STORE','EXHAUSTS','DOCK CAFE','SPARES','WRECKERS','DYNO','ROPE & CHAIN','BAR','BRAKES','TOWING','SCRAP CASH','WELDING','FUEL'],['MOTEL','VACANCY','THE FLAMINGO','POOL','COCKTAILS','SUNSET INN','DINER','CABANA','BOWL','OCEAN VIEW','THE PALMS','LOUNGE','SURF SHOP','ICE CREAM','CASINO','ROLLER RINK','MILKSHAKES','STARLITE','TIKI BAR','DRIVE-IN']],NB=[null,['\u30e9\u30fc\u30e1\u30f3','\u5c45\u9152\u5c4b','\u5bff\u53f8','\u30ab\u30e9\u30aa\u30b1','\u30db\u30c6\u30eb','\u30bf\u30a4\u30e4','\u55ab\u8336\u5e97','\u4e2d\u53e4\u8eca'],['TYRES','DIESEL','DYNO','SPARES','TOWING','BRAKES','WELD','FUEL'],['MOTEL','POOL','PALMS','TIKI','INN','DINER','BOWL','CASINO']];
function signTex(K=0){const names=NM[K]||['RAMEN','CLUB 88','ARCADE','NOODLE','VIDEO','HOTEL','PAWN','24 HR','TYRES','DINER','BAR','KARAOKE','LAUNDRY','TURBO','NEON','DISCO','SUSHI','CAFE','MOTEL','TAPES'],cols=[['#ff2e93','#2ee6ff','#ffd23f','#ff6a3d','#7dff9a','#b06bff'],['#ff3a3a','#f6f1e6','#ffd23f','#ff3a3a','#5fe0ff','#7dff9a'],['#ffb23a','#f6f1e6','#ff5a2a','#5fd0ff','#ffd23f','#7dff9a'],['#ff7ac0','#4af0e0','#ffe08a','#ff9a7a','#8ad0ff','#ff5fa8']][K],W=2048,H=1024;
 const f=['900 italic 96px "Arial Black",Impact,sans-serif','700 100px "Trebuchet MS",sans-serif','900 104px Impact,"Arial Narrow",sans-serif','italic 700 104px Georgia,serif'];
 return{n:names.length,tex:cached('sign'+K,()=>canvasTex(W,H,g=>{g.fillStyle='#05050a';g.fillRect(0,0,W,H);names.forEach((t,i)=>{const cx=(i%4)*512,cy=Math.floor(i/4)*204.8,c=cols[(i*5+i%3)%6],c2=cols[(i*5+i%3+2)%6],st=i%3;g.save();g.beginPath();g.rect(cx+2,cy+2,508,200);g.clip();
   if(st==1){g.fillStyle=c;g.fillRect(cx+4,cy+4,504,197);g.fillStyle='#0a0a12'}else{g.fillStyle='#0a0914';g.fillRect(cx+4,cy+4,504,197);g.strokeStyle=c2;g.lineWidth=7;g.shadowColor=c2;g.shadowBlur=22;g.strokeRect(cx+20,cy+20,472,164);g.fillStyle=c;g.shadowColor=c;g.shadowBlur=26}
   g.font=f[i%4];g.textAlign='center';g.textBaseline='middle';g.fillText(t,cx+256,cy+107,430);if(st!=1){g.shadowBlur=0;g.globalAlpha=.65;g.fillStyle='#fff';g.fillText(t,cx+256,cy+107,430)}g.restore()})}))}}
function bladeTex(K=0){const cols=[['#ff2e93','#2ee6ff','#ffd23f','#ff6a3d'],['#ff3a3a','#f6f1e6','#ffd23f','#5fe0ff'],['#ffb23a','#f6f1e6','#ff5a2a','#5fd0ff'],['#ff7ac0','#4af0e0','#ffe08a','#ff9a7a']][K];return cached('blade'+K,()=>canvasTex(1024,512,g=>{g.fillStyle='#05050a';g.fillRect(0,0,1024,512);const w=NB[K]||['BAR','HOTEL','RAMEN','CLUB','NEON','PAWN','SUSHI','CAFE'];w.forEach((t,i)=>{const x=i*128,c=cols[i%4];g.fillStyle=i%2?'#0b0a16':c;g.fillRect(x+4,4,120,504);g.strokeStyle=c;g.lineWidth=6;g.strokeRect(x+12,12,104,488);g.fillStyle=i%2?c:'#0b0a12';const fs=Math.min(96,440/t.length);g.font=`900 ${fs}px "Arial Black",Impact,sans-serif`;g.textAlign='center';g.textBaseline='middle';[...t].forEach((q,k)=>g.fillText(q,x+64,256+(k-(t.length-1)/2)*fs*1.02))})}))}
/* the same two atlases for daylight: painted boards and ordinary shops, no neon */
const DAYC=[['#f4efe2','#1d3557'],['#14532d','#f4efe2'],['#b3261e','#fff6e6'],['#1f4e8c','#ffffff'],['#f2b632','#2a1d10'],['#2b2d33','#f2ede0'],['#e9e4d6','#8a1f2b'],['#0f6b6b','#f4efe2']];
function signDay(){const names=['BAKERY','GROCER','CHEMIST','BOOKS','CAFE','HOTEL','BARBER','FLORIST','TYRES','DELI','BANK','OPTICS','LAUNDRY','GALLERY','NEWS','CINEMA','SUSHI','TAILOR','MARKET','HARDWARE'],f=['700 92px "Trebuchet MS",sans-serif','italic 700 100px Georgia,serif','900 88px "Arial Black",Impact,sans-serif','700 96px Georgia,serif'];
 return{n:20,tex:cached('signd',()=>canvasTex(2048,1024,g=>{names.forEach((t,i)=>{const cx=(i%4)*512,cy=Math.floor(i/4)*204.8,[a,b]=DAYC[(i*3+(i>>3))%8];g.fillStyle=a;g.fillRect(cx,cy,512,205);g.strokeStyle=b;g.lineWidth=6;g.strokeRect(cx+16,cy+16,480,172);g.fillStyle=b;g.font=f[i%4];g.textAlign='center';g.textBaseline='middle';g.fillText(t,cx+256,cy+106,420)})}))}}
function bladeDay(){return cached('bladed',()=>canvasTex(1024,512,g=>{['CAFE','HOTEL','BOOKS','BANK','DELI','PARKING','SUSHI','CINEMA'].forEach((t,i)=>{const x=i*128,[a,b]=DAYC[(i*3+1)%8];g.fillStyle=a;g.fillRect(x,0,128,512);g.strokeStyle=b;g.lineWidth=5;g.strokeRect(x+12,12,104,488);g.fillStyle=b;const fs=Math.min(88,440/t.length);g.font=`700 ${fs}px "Trebuchet MS",sans-serif`;g.textAlign='center';g.textBaseline='middle';[...t].forEach((q,k)=>g.fillText(q,x+64,256+(k-(t.length-1)/2)*fs*1.02))})}))}
/* ---------- themes ---------- */
export const THEMES={
 t1r1:{city:1,env:'night',seed:11,sky:['#02040b','#071226','#1c2b3c','#c9792c'],fog:['#1c2836',.0042],sun:['#7fa6d8',.55,[-.5,.8,.35]],hemi:['#34567c','#2c1c0e',.75],lk:2.7,wet:1,pal:0,stars:1,lamp:'#ffa646',neon:.8},
 t1r2:{city:1,env:'night',seed:22,sky:['#01070c','#04222b','#0f4a4c','#7fae5a'],fog:['#113236',.0043],sun:['#7fd0d0',.55,[.5,.7,.3]],hemi:['#2f6f74','#1c2410',.75],lk:2.7,wet:1,pal:1,docks:1,stars:1,lamp:'#ffb35a',neon:.8},
 t1r3:{city:1,env:'night',seed:33,sky:['#04050c','#101432','#2c2348','#a8452e'],fog:['#1a1a2a',.0050],sun:['#8088d0',.45,[-.3,.9,.2]],hemi:['#3a4480','#301610',.75],lk:3,wet:1.1,rain:1,pal:2,lamp:'#ff9640',neon:1},
 t1r4:{env:'moon',seed:44,sky:['#01040d','#061630','#123254','#3f7288'],fog:['#0d2138',.0023],sun:['#a8c8ff',1.5,[-.35,.55,-.62]],hemi:['#3c6499','#141a12',.75],lk:2.8,wet:.9,hill:8,stars:1,moon:1,seaC:['#03101f','#0f3d52'],pastel:0,lamp:'#ffae52'},
 t1r5:{city:1,env:'night',seed:55,sky:['#040410','#16103a','#3a1c52','#d8622e'],fog:['#221d3a',.0042],sun:['#9a90e0',.55,[.4,.8,-.4]],hemi:['#4a4492','#321a10',.75],lk:2.8,wet:1,pal:3,stars:1,lamp:'#ffa040',neon:1},
 t1r6:{city:1,env:'night',seed:66,sky:['#010806','#06201c','#1a4034','#c0a03a'],fog:['#122a22',.0040],sun:['#8ae0c0',.5,[-.6,.7,-.2]],hemi:['#2f6a58','#241c0c',.75],lk:2.8,wet:1.05,pal:1,docks:1,stars:1,lamp:'#ffbe4a',neon:.7},
 t1r7:{city:1,env:'night',seed:77,sky:['#030716','#0c1c48','#274478','#ff9a4a'],fog:['#1e2e4c',.0036],sun:['#9ab8ff',.8,[-.75,.42,-.45]],hemi:['#4668a8','#2e2014',.85],lk:2.6,wet:.9,pal:4,stars:1,lamp:'#ffac50',neon:.9},
 t1r8:{env:'dusk',seed:88,sky:['#070b24','#1c2458','#7a3a5c','#ff7a30'],fog:['#43304a',.0021],sun:['#ff9050',1.9,[.34,.20,-.86]],hemi:['#5a64b0','#44281c',1.15],lk:2.2,wet:.85,hill:8,sunset:1,seaC:['#0e1838','#8a4450'],pastel:1,lamp:'#ffb560',lit:.5},
 t1f:{city:1,env:'night',seed:99,sky:['#020309','#0a1030','#22204a','#ff6a22'],fog:['#171a2a',.0042],sun:['#8a9ae0',.5,[.3,.85,.3]],hemi:['#3c4c94','#30180c',.75],lk:3.2,wet:1.15,rain:1,pal:5,lamp:'#ff9a3a',neon:1.1},
 /* ---- act 2: the club races in daylight. Dry roads, so no mirror pass: lighter on a phone too ---- */
 t2r1:{day:1,city:1,env:'day',seed:211,sky:['#1f6fd0','#4f9be6','#a9d3f2','#e9f3f8'],fog:['#b9d4e6',.0017],sun:['#fff1d6',3.4,[-.5,.72,.42]],hemi:['#a9cdf2','#8a7c66',1.5],lk:0,wet:0,pal:6,lamp:'#ffffff',neon:.2,lit:.03},
 t2r2:{day:1,city:1,env:'day',seed:222,sky:['#2a78c8','#6aaee6','#c2dcec','#f6ead2'],fog:['#cddbe0',.0019],sun:['#ffe9c0',3.5,[.62,.55,.35]],hemi:['#b2cdec','#94805e',1.45],lk:0,wet:0,pal:7,docks:1,lamp:'#ffffff',neon:.2,lit:.03},
 t2r3:{day:1,env:'day',seed:233,sky:['#1668c8','#3f97e4','#9fd4f4','#eef6f6'],fog:['#bcdcec',.0011],sun:['#fff3da',3.6,[-.4,.75,-.5]],hemi:['#b0d6f6','#7f8a5a',1.5],lk:0,wet:0,hill:8,seaC:['#0b5c94','#38c0c8'],pastel:1,lamp:'#ffffff',lit:.03},
 t2r4:{day:1,city:1,env:'day',seed:244,sky:['#3a7fc4','#86b8e0','#d2dfe6','#f3ece0'],fog:['#d0d8dc',.0022],sun:['#fff0dc',2.9,[.3,.85,-.4]],hemi:['#bcd0e4','#8f8878',1.6],lk:0,wet:0,pal:8,lamp:'#ffffff',neon:.2,lit:.04},
 t2r5:{day:1,city:1,env:'day',seed:255,sky:['#2b62b4','#6f9cdc','#e6c8a8','#ffcf86'],fog:['#e2c8a6',.0019],sun:['#ffcf8a',3.6,[-.72,.34,.4]],hemi:['#a8bce6','#a07a50',1.25],lk:0,wet:0,pal:6,lamp:'#ffffff',neon:.25,lit:.06},
 t2r6:{day:1,city:1,env:'day',seed:266,sky:['#1f74d4','#58a4ea','#b4daf4','#eef6fa'],fog:['#bed8e8',.0016],sun:['#fff4de',3.5,[.45,.78,.3]],hemi:['#aed0f4','#887a64',1.5],lk:0,wet:0,pal:7,lamp:'#ffffff',neon:.2,lit:.03},
 t2r7:{day:1,env:'day',seed:277,sky:['#2a5fae','#7fa4d8','#f0c79a','#ffd694'],fog:['#ecd2ae',.0013],sun:['#ffc67a',3.4,[.6,.32,-.6]],hemi:['#a6bce8','#8a7a4a',1.25],lk:0,wet:0,hill:9,seaC:['#17527e','#c89a6a'],pastel:1,lamp:'#ffffff',lit:.05},
 t2r8:{day:1,city:1,env:'day',seed:288,sky:['#4a86bc','#92bcd8','#d6e2e6','#eef0ea'],fog:['#ced8da',.0024],sun:['#fff6e6',2.7,[-.3,.9,-.2]],hemi:['#c2d4e2','#8c8a80',1.7],lk:0,wet:0,pal:8,docks:1,lamp:'#ffffff',neon:.2,lit:.04},
 t2r9:{day:1,city:1,env:'day',seed:299,sky:['#1a6ad0','#4c9ae8','#a6d2f4','#eaf4f8'],fog:['#b6d2e6',.0015],sun:['#fff2d4',3.6,[.52,.7,-.45]],hemi:['#aacef4','#8a7e68',1.5],lk:0,wet:0,pal:6,lamp:'#ffffff',neon:.2,lit:.03},
 t2f:{day:1,city:1,env:'day',seed:300,sky:['#24509c','#5f86d0','#f2b98a','#ffc070'],fog:['#e8bd92',.0018],sun:['#ffb866',3.8,[-.66,.27,-.55]],hemi:['#9cb0e6','#a0704a',1.2],lk:0,wet:0,pal:7,lamp:'#ffffff',neon:.4,lit:.1},
 /* ---- act 3: the pro circuits ---- */
 t3r1:{day:1,gnd:'green',env:'day',seed:311,sky:['#1b6fd6','#52a0ea','#aed8f4','#eaf5fa'],fog:['#c0dcec',.0012],sun:['#fff3da',3.5,[-.5,.7,.45]],hemi:['#aed2f6','#6f8a4a',1.5],lk:0,wet:0,lamp:'#ffffff',hillC:['#4f7f45','#8fae8e'],hillH:55},
 t3r2:{city:1,env:'night',seed:322,sky:['#020510','#081a34','#17405c','#3f8fb0'],fog:['#12283c',.0036],sun:['#a8d0ff',.7,[.5,.7,.3]],hemi:['#3c6a9a','#1c2028',.85],lk:3.1,wet:1.1,rain:1,pal:1,docks:1,lamp:'#d8ecff',neon:1},
 t3r3:{day:1,gnd:'salt',env:'day',seed:333,sky:['#3a62b0','#86a0d6','#f0c8a4','#ffd9a0'],fog:['#f0d6b4',.0014],sun:['#ffcf90',3.7,[.62,.34,-.5]],hemi:['#b8c4e8','#b89a70',1.35],lk:0,wet:0,lamp:'#ffffff',hillC:['#a8805e','#d0a888'],hillH:70},
 t3r4:{day:1,gnd:'quarry',env:'day',seed:344,sky:['#2a6fc4','#6eaade','#cfe0e6','#f4ead8'],fog:['#dccab0',.0015],sun:['#ffeccb',3.5,[.4,.72,.5]],hemi:['#b4cce8','#a0683c',1.4],lk:0,wet:0,lamp:'#ffffff',hillC:['#8f3f22','#c4683a'],hillH:120,step:1},
 t3r5:{gnd:'green',env:'night',seed:355,sky:['#02030c','#070f2c','#182a54','#4a5a9a'],fog:['#121a34',.0022],sun:['#b8ccff',.9,[-.4,.8,.3]],hemi:['#5a72b8','#22382a',1.35],lk:4,wet:0,stars:1,lamp:'#e8f2ff',hillC:['#101a22','#1c2a3c'],hillH:45},
 t3r6:{day:1,gnd:'green',env:'day',seed:366,sky:['#2b58a8','#7898d0','#f0be8c','#ffcc80'],fog:['#ecc89c',.0019],sun:['#ffc070',3.7,[-.66,.3,-.5]],hemi:['#a4b8e6','#7a7038',1.25],lk:0,wet:0,lamp:'#ffffff',hillC:['#5a7040','#b09a68'],hillH:75},
 t3r7:{day:1,gnd:'alpine',env:'day',seed:377,sky:['#4f8cc4','#94bcdc','#dce8ee','#f4f6f6'],fog:['#d6e2e8',.0011],sun:['#fff8ec',3.0,[.35,.78,-.45]],hemi:['#c8dcec','#7c8a80',1.7],lk:0,wet:0,lamp:'#ffffff',hillC:['#5f7a70','#ffffff'],hillH:170,snow:1},
 t3r8:{day:1,gnd:'green',env:'day',seed:388,sky:['#1f78dc','#5aaaf0','#bce0f6','#f0f7fa'],fog:['#c6e0ee',.0012],sun:['#fff4de',3.6,[.5,.74,.36]],hemi:['#b4d6f8','#74904c',1.55],lk:0,wet:0,lamp:'#ffffff',hillC:['#58884c','#9cba98'],hillH:50},
 t3r9:{gnd:'green',env:'dusk',seed:399,sky:['#0a0e2c','#2a2a68','#96446a','#ff8a3a'],fog:['#4a3450',.0020],sun:['#ff9a58',1.7,[.4,.22,-.8]],hemi:['#6a70b8','#3a3020',1.15],lk:2.6,wet:0,sunset:1,lamp:'#fff0d8',hillC:['#2a2440','#6a4058'],hillH:70},
 t3f:{gnd:'salt',env:'night',seed:400,sky:['#03030a','#120c30','#3a1a50','#c8582e'],fog:['#241a34',.0020],sun:['#c0a8ff',.9,[.3,.85,.3]],hemi:['#7264b8','#5a3a22',1.4],lk:4,wet:0,stars:1,lamp:'#fff4e0',hillC:['#2a1a28','#4a2a3a'],hillH:80}};
const PAL=[['#4a4a52','#5a4a3e','#3a4452','#5e5850','#44464c','#6a5a4a'],['#3c4a4a','#4a4e46','#34464e','#565650','#3a4444','#5a5c50'],['#54403a','#5a4a42','#3e3c4a','#62503e','#4a3c3a','#504a4e'],['#4c3e52','#5a4646','#3c3c56','#5e4a42','#463a4c','#564c56'],['#5a5248','#4a4e5a','#665a4a','#4c4854','#58504c','#5e5a5c'],['#40405a','#54424a','#36425a','#5a4844','#443c50','#504e58'],['#e6ddcc','#cfd6da','#d9b79a','#b9c6cc','#efe9dc','#c98f72'],['#d8c4a0','#e8e2d4','#b8c4b4','#c87c5c','#dcd4c8','#a8b4bc'],['#c4c8c8','#dcdad4','#a4b0b8','#cfc0ac','#b4bcc0','#e4e0d8']];
/* ---------- buildings ---------- */
const FACADE={vpars:'attribute vec4 aB;varying vec3 vLp;flat varying vec3 vSz;flat varying vec4 vB;varying vec3 vN2;\n',
 vert:'vSz=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));vLp=position*vSz;vB=aB;vN2=normal;',
 fpars:`varying vec3 vLp,vN2;flat varying vec3 vSz;flat varying vec4 vB;uniform float uLit;vec3 gEm;
 vec3 lampc(float h){return h<.55?vec3(1.,.72,.42):h<.72?vec3(1.,.86,.66):h<.84?vec3(.62,.8,1.):h<.92?vec3(1.,.36,.62):vec3(.35,.9,1.);}
 `,
 frag:`gEm=vec3(0.);float ro_=.85;
 if(abs(vN2.y)<.5){
  bool xf=abs(vN2.x)>.5;float wd=xf?vSz.z:vSz.x;float uu=(xf?vLp.z:vLp.x)+wd*.5;float vv=vLp.y;/* origin at base */
  vec3 V=normalize(vWp-cameraPosition);float du=xf?V.z:V.x;float dn=xf?-V.x*sign(vN2.x):-V.z*sign(vN2.z);dn=max(dn,.12);
  float seed=vB.x,sty=vB.y;float dist=length(vWp-cameraPosition);
  vec3 wall=diffuseColor.rgb;float gf=vB.w;
  if(vv<gf){/* shopfront */
   float cw=wd/max(1.,floor(wd/7.5+.5));float cu=uu/cw,ci=floor(cu),fu=fract(cu);float h=h21(vec2(ci+seed*7.,seed));
   vec2 e=vec2(.07,.0);bool gl=fu>e.x&&fu<1.-e.x&&vv>.8&&vv<gf*.76;
   if(gl){float d=5.;vec2 p=vec2((fu-.5)*cw,vv);vec3 r=vec3(du,V.y,dn);float tz=d/r.z;float tx=((r.x>0.?cw*.5:-cw*.5)-p.x)/(abs(r.x)<1e-3?1e-3:r.x);float ty=((r.y>0.?gf*.8:.0)-p.y)/(abs(r.y)<1e-3?1e-3:r.y);
    bool bz=tz<=tx&&tz<=ty,by=!bz&&ty<=tx;float t=min(tz,min(tx,ty));vec3 q=vec3(p,0.)+r*t;vec3 lc=lampc(fract(h*7.3));float sh=.55+.45*smoothstep(0.,gf,q.y);vec3 rc=mix(vec3(.75,.62,.5),lc,.5)*sh;
    float ty_=fract(h*5.7);
    if(bz){vec2 g_=q.xy;float hx=h21(vec2(ci,seed*3.));if(ty_<.4){/* shelves of stock */float sy=fract(g_.y/1.25),row=floor(g_.y/1.25);float it=floor(g_.x*2.6+row*3.7);float ih=.35+.5*h21(vec2(it,row+hx*9.));rc*=.55;if(sy<.1)rc=vec3(.10,.08,.07);else if(sy<ih&&g_.y>.3)rc=lc*.25+.75*vec3(h21(vec2(it,row)),h21(vec2(it+3.,row)),h21(vec2(it+7.,row)))*vec3(1.,.85,.75);}
     else if(ty_<.72){/* bar: backlit bottles over a counter */rc=lampc(fract(hx*3.3))*(g_.y>2.2&&g_.y<4.6?.75:.22);if(g_.y>2.2&&g_.y<4.6){float it=floor(g_.x*3.4);float bh=fract((g_.y-2.2)/1.2);if(abs(fract(g_.x*3.4)-.5)<.3&&bh<.5+.35*h21(vec2(it,hx)))rc*=vec3(.25+.5*h21(vec2(it,1.)),.3+.3*h21(vec2(it,2.)),.2);if(bh>.93)rc*=.2;}if(g_.y<1.7)rc=vec3(.13,.07,.05);}
     else{/* painted wall with posters */rc*=vec3(.6+.4*hx,.55+.4*fract(hx*7.),.6+.4*fract(hx*13.))*.8;vec2 po=abs(vec2(fract(g_.x/2.6+.5)-.5,g_.y-2.9));if(po.x<.3&&po.y<.95)rc=vec3(h21(vec2(floor(g_.x/2.6+.5),hx)),.25,.45)*.9;if(g_.y<1.1)rc*=.45;}}
    /* a customer or two in silhouette */
    {float zp=2.2;float tp=zp/r.z;if(tp<t){vec2 k_=p+r.xy*tp;float cx=(h21(vec2(ci+4.,seed))-.5)*cw*.6;vec2 e_=vec2(k_.x-cx,k_.y);float bd=step(abs(e_.x),.52-.12*smoothstep(1.8,3.2,e_.y))*step(e_.y,3.3)+step(length(e_-vec2(0.,3.75)),.38);if(bd>.5&&h>.3)rc=vec3(.05,.04,.06)+lc*.05;}}
    if(by&&r.y<0.)rc*=.4;
    bool shut=h>.86;if(shut){float s=fract(vv*2.4);wall=vec3(.16,.16,.19)*(.7+.4*s);}else{gEm=rc*vec3(1.,.93,.84)*(.26+.42*fract(h*3.1));wall=vec3(.03);ro_=.12;}
    float mf=min(abs(fract(fu*3.)-.5),1.);if(!shut&&(abs(fract(fu*3.)-0.)<.018*3.||vv>gf*.6&&vv<gf*.6+.16)){gEm=vec3(0.);wall=vec3(.04);}
   }else{wall*=vv<.8?.45:.62;}
   if(vv>gf*.8&&vv<gf*.97){wall=vec3(.05,.045,.07);float ns=fract(seed*13.7);vec3 nc=ns<.45?vec3(0.):ns<.58?vec3(1.,.16,.5):ns<.7?vec3(.15,.8,1.):ns<.8?vec3(1.,.75,.2):ns<.9?vec3(.6,.3,1.):vec3(.9,.85,.75);float ln=smoothstep(.09,.0,abs(vv-gf*.84))+smoothstep(.09,.0,abs(vv-gf*.93));if(uLit<.15){float hf=fract(seed*13.7);wall=hf<.2?vec3(.42,.06,.05):hf<.4?vec3(.05,.20,.13):hf<.6?vec3(.07,.15,.34):hf<.8?vec3(.55,.50,.40):vec3(.10,.10,.12);if(fract(seed*5.3)>.5)wall=mix(wall,vec3(.72,.69,.62),step(.5,fract(uu*.8)));wall*=.75+.35*smoothstep(gf*.8,gf*.97,vv);}else gEm+=nc*ln*2.2;}
  }else{
   float fh=sty<.5?5.:sty<1.5?4.6:5.4,cwT=sty<.5?3.6:sty<1.5?6.4:2.7;float cw=wd/max(1.,floor(wd/cwT+.5));float y=vv-gf;float fl=floor(y/fh),fy=fract(y/fh);float cu=uu/cw,ci=floor(cu),fu=fract(cu);
   vec2 lo=sty<.5?vec2(.2,.24):sty<1.5?vec2(.045,.3):vec2(.1,.1),hi=sty<.5?vec2(.8,.8):sty<1.5?vec2(.955,.82):vec2(.9,.93);
   bool top=vSz.y-vv<1.6;
   vec2 aa=vec2(fwidth(uu)/cw,fwidth(vv)/fh)*.75+1e-4;float wm=top?0.:smoothstep(lo.x-aa.x,lo.x+aa.x,fu)*smoothstep(hi.x+aa.x,hi.x-aa.x,fu)*smoothstep(lo.y-aa.y,lo.y+aa.y,fy)*smoothstep(hi.y+aa.y,hi.y-aa.y,fy);vec3 wall0=wall*(sty>1.5?.55:1.)*(.86+.2*vn(vec2(uu*.6,vv*.35)+seed*9.));
   if(wm>.004){
    float h=h21(vec2(ci*1.7+seed*31.+(xf?5.:0.),fl*2.3+seed*3.));float fb=h21(vec2(fl,seed*9.));float on=step(1.-uLit*(sty>1.5?(fb>.6?1.5:.55):1.),h);
    vec3 lc=lampc(fract(h*17.));
    if(on>.5){float d=4.5;vec2 p=vec2((fu-.5)*cw,(fy-.5)*fh);vec3 r=vec3(du,V.y,dn);float tz=d/r.z,tx=((r.x>0.?cw*.5:-cw*.5)-p.x)/(abs(r.x)<1e-3?1e-3:r.x),ty=((r.y>0.?fh*.5:-fh*.5)-p.y)/(abs(r.y)<1e-3?1e-3:r.y);bool bz=tz<=tx&&tz<=ty,by=!bz&&ty<=tx;float t=min(tz,min(tx,ty));vec3 q=vec3(p,0.)+r*t;
     float sh=bz?.62:by?(r.y>0.?1.15:.32):.8;sh*=1.-.45*clamp(q.z/d,0.,1.)*.6;vec3 rc=lc*sh;
     if(bz){float g=h21(floor(vec2(q.x*.9+ci*5.+.01,q.y*.8+fl*3.+.01)));rc*=.7+.45*step(.62,g);}
     float cur=fract(h*41.);if(cur<.45){float cv=(fu-lo.x)/(hi.x-lo.x);if(cv<cur*.6||cv>1.-cur*.5)rc=lc*(.40+.10*sin(cv*28.)*smoothstep(110.,30.,dist));}
     gEm=rc*(.22+.95*pow(fract(h*5.1),2.4))*mix(1.,.42,smoothstep(12.,60.,vv))*mix(1.,.6,smoothstep(60.,190.,dist));wall=vec3(.03);ro_=.15;
    }else if(uLit<.15){float up=clamp(.35+vv*.014,0.,1.);wall=mix(vec3(.03,.04,.055),vec3(.13,.21,.31),up*(.55+.45*h));if(fract(h*41.)<.3)wall=mix(wall,vec3(.42,.40,.36),step(1.-fract(h*13.)*.6,(fy-lo.y)/(hi.y-lo.y)));ro_=.08;}else{wall=vec3(.018,.022,.035);ro_=.08;}
    float mx=(fu-lo.x)/(hi.x-lo.x);if(sty<.5){float b_=smoothstep(.035+aa.x*2.,.035,abs(mx-.5));gEm*=1.-.9*b_;wall=mix(wall,vec3(.05),b_);}gEm*=wm;wall=mix(wall0,wall,wm);
   }else{
    float fr=sty<1.5?step(abs(fy-lo.y+.04),.035):0.;wall*=1.+fr*.5;
    if(sty>1.5)wall*=.55;wall*=.86+.2*vn(vec2(uu*.6,vv*.35)+seed*9.);wall*=1.-.35*smoothstep(3.,.0,vSz.y-vv-.0)*0.;
    if(sty<.5&&h21(floor(vec2(uu*1.1,vv*2.4)))>.7)wall*=.9;
    if(top)wall*=1.25;
   }
  }
  diffuseColor.rgb=wall;
 }else{diffuseColor.rgb*=.5*(.8+.4*vn(vWp.xz*.7));}`,
 rough:'roughnessFactor=ro_;',emis:'totalEmissiveRadiance+=gEm;',key:'facade',fade:1,lf:.05};
function cityBlocks(T,th,R){const out=[],hw=T.hw,clear=hw+8.2;const D=T.D;
 const free=(x0,z0,x1,z1,c)=>{if(T.via){const v=T.via,q=(x,z)=>Math.abs((x-v.x)*v.nx+(z-v.z)*v.nz);const a=[q(x0,z0),q(x1,z0),q(x0,z1),q(x1,z1)],sg=[[x0,z0],[x1,z0],[x0,z1],[x1,z1]].map(p=>Math.sign((p[0]-v.x)*v.nx+(p[1]-v.z)*v.nz));if(Math.min(...a)<9||sg.some(t=>t!=sg[0]))return false}for(let i=0;i<=4;i++)for(let j=0;j<=4;j++)if(D(lerp(x0,x1,i/4),lerp(z0,z1,j/4))<c)return false;return true};
 const div=(x,z,s)=>{const g=.0;if(free(x,z,x+s,z+s,clear)){if(s>=26||(s>12&&R()<.45)){const a=s/2;div2(x,z,a);div2(x+a,z,a);div2(x,z+a,a);div2(x+a,z+a,a)}else out.push([x,z,s]);return}if(s>7.5){const a=s/2;div(x,z,a);div(x+a,z,a);div(x,z+a,a);div(x+a,z+a,a)}};
 const div2=(x,z,s)=>{if(s>=26)div(x,z,s);else out.push([x,z,s])};
 for(let x=-EXT.x+2;x<EXT.x-26;x+=52)for(let z=-EXT.z+3;z<EXT.z-26;z+=52)div(x,z,52);
 return out}
export function buildWorld(tr,th,sceneOpt={}){
 const T=makeTrack(tr,th.hill||0),S=new THREE.Group(),R=rng(th.seed),hw=T.hw,disp=[];U.df.value=T.tex;U.hw.value=hw;U.lk.value=th.lk;U.wet.value=th.wet;
 const add=(m,refl=true)=>{S.add(m);if(refl)m.traverse(o=>o.layers.enable(1));return m};
 const mesh=(g,m,refl,sh)=>{if(!g)return null;const q=new THREE.Mesh(g,m);q.castShadow=!!(sh&1);q.receiveShadow=!!(sh&2);return add(q,refl)};
 const inst=(g,m,list,o={})=>{if(!list.length||!g)return null;if(o.ch){const C={};for(const p of list){const k=Math.floor(p.x/o.ch)+','+Math.floor(p.z/o.ch);(C[k]=C[k]||[]).push(p)}const q={...o,ch:0,cull:1};for(const k in C)inst(g,m,C[k],q);return null}
  let G=g;if(o.attr){G=new THREE.BufferGeometry();for(const k in g.attributes)G.setAttribute(k,g.attributes[k]);G.index=g.index;const[n,sz,f]=o.attr,a=new Float32Array(list.length*sz);list.forEach((p,i)=>a.set(f(p),i*sz));G.setAttribute(n,new THREE.InstancedBufferAttribute(a,sz))}
  const I=new THREE.InstancedMesh(G,m,list.length),mt=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler(),c=new THREE.Color();list.forEach((p,i)=>{e.set(p.rx||0,p.r||0,p.rz||0,'YXZ');q.setFromEuler(e);mt.compose(new THREE.Vector3(p.x,p.y||0,p.z),q,new THREE.Vector3(p.sx||p.s||1,p.sy||p.s||1,p.sz||p.s||1));I.setMatrixAt(i,mt);if(p.c)I.setColorAt(i,c.set(p.c))});I.castShadow=!!o.sh;I.receiveShadow=!!o.rs;I.frustumCulled=!!o.cull;
  if(o.cull){I.computeBoundingSphere();if(o.far)far.push([I,o.far])}return add(I,o.refl!==false)};
 const far=[];
 const lights=[];/* {x,z,c,r,i} for the baked light map */
 const S0=(...a)=>sweep(T,...a);
 const curvK=i=>{i=Math.floor(i);let m=0;for(let q=-4;q<=4;q++){const k=T.P[(i+q+T.N)%T.N].k;if(Math.abs(k)>Math.abs(m))m=k}return m},anim=[];
 if(th.space)spaceWorld(T,th,{mesh,inst,add,lights,R,hw,S,anim,sweep,flatN,halos,EXT,curvK,time:U.time});else{
 /* ---- road ---- */
 {const {col,LU}=roadTex(hw,!th.city,!!th.gnd||th.seed==322);const pos=[],uv=[],idx=[],dl=[],nl=8,n=T.N*T.FN,nLU=Math.max(1,Math.round(T.L/LU));for(let i=0;i<=n;i++){const p=T.F[i%n];for(let j=0;j<=nl;j++){const o=lerp(-hw-.05,hw+.05,j/nl),x=p.x+p.nx*o,z=p.z+p.nz*o;pos.push(x,T.H(x,z)+.03+.05*(1-(o/hw)**2),z);uv.push(j/nl,i/n*nLU);dl.push(o-p.ln)}}
  for(let i=0;i<n;i++)for(let j=0;j<nl;j++){const a=i*(nl+1)+j,b=a+nl+1;idx.push(a,a+1,b,b,a+1,b+1)}
  const g=geo(pos,null,uv,idx);g.setAttribute('aL',new THREE.Float32BufferAttribute(dl,1));{const na=g.attributes.normal.array;if(na[1]<0){for(let i=0;i<idx.length;i+=3){const t=idx[i];idx[i]=idx[i+1];idx[i+1]=t}g.setIndex(idx);g.computeVertexNormals()}}
  const m=lit(new THREE.MeshStandardMaterial({map:col,roughness:.86,metalness:0,envMapIntensity:.35}),{key:'road4'+(th.wet>0?1:0)+(th.day?'d':''),lf:.05,nospec:1,vpars:'attribute float aL;varying float vL;\n',vert:'vL=aL;',fpars:'varying float vL;',
   frag:`{float rb=exp(-pow(abs(vL)/2.6,2.))*(.55+.45*vn(vWp.xz*.22));diffuseColor.rgb*=1.-.38*rb;${th.day?'diffuseColor.rgb=diffuseColor.rgb*vec3(2.15,2.06,1.92)+vec3(.010,.009,.007);':''}}`,
   rough:`float pd=0.;${th.wet>0?'pd=smoothstep(.47,.70,fbm(vWp.xz*.055)+.16*fbm(vWp.xz*.4)-.03)*uWet;roughnessFactor=mix(roughnessFactor,.12,pd);diffuseColor.rgb*=1.-.45*pd-.12*uWet;':''}`,
   emis:th.wet>0?`{totalEmissiveRadiance+=lm_*lm_*.016*uLK;vec3 V_=normalize(cameraPosition-vWp);float nv=max(V_.y,0.);float F=.07+.93*pow(1.-nv,3.6);vec2 ru=vRc.xy/vRc.w;float nd_=1./(1.+length(cameraPosition-vWp)*.03);vec2 rp=mat2(.8,.6,-.6,.8)*vWp.xz;float n1=((fbm(rp*.9)-.47)*1.2+(vn(rp*vec2(3.7,2.3)+fbm(vWp.xz*.7)*3.)-.5)*.3)*nd_;
    ru.x+=n1*mix(.006,.010,pd);vec3 rb_=texture2D(uRb,ru).rgb,rs_=min(texture2D(uRf,ru+vec2(0.,n1*.01)).rgb,vec3(1.6));rb_/=1.+dot(rb_,vec3(.5));rb_*=mix(.75,1.35,smoothstep(.36,.62,fbm(vWp.xz*.11+3.)));vec3 rs=mix(rb_*1.7,rs_*.6+rb_*.65,pd*.75);
    totalEmissiveRadiance+=rs*F*uWet*mix(1.05,1.4,pd);}`:''});
  mesh(g,m,false,2).renderOrder=-1}
 /* ---- ground ---- */
 const gx=EXT.x*2.0,gz=EXT.z*2.0;
 if(th.city){const g=new THREE.PlaneGeometry(gx*2.4,gz*2.4);g.rotateX(-PI/2);
  const m=lit(new THREE.MeshStandardMaterial({color:0xffffff,roughness:.9,envMapIntensity:.4}),{key:'cground'+(th.day?'d':''),lf:.05,frag:`{float d=texture2D(uDF,(vWp.xz+vec2(${EXT.x}.,${EXT.z}.))/vec2(${gx}.,${gz}.)).r;vec2 p=vWp.xz;float n=fbm(p*.6);vec3 lot=vec3(.052,.050,.062)*(.8+.5*n);vec2 tl=abs(fract(p/1.6)-.5);float gr=smoothstep(.47,.5,max(tl.x,tl.y));vec3 pv=vec3(.17,.16,.18)*(.82+.3*h21(floor(p/1.6)))*(1.-.45*gr)*(.8+.4*n);float s=smoothstep(uHW+8.1,uHW+7.9,d);vec3 c=mix(lot,pv,s);float gut=smoothstep(uHW+.4,uHW+.0,d);c=mix(c,vec3(.05),gut);${th.day?'c*=vec3(2.5,2.45,2.3);':''}diffuseColor.rgb=c;}`});
  const q=mesh(g,m,false,2);q.position.y=-.02}
 /* ---- kerbs ---- */
 {const kerbTex=canvasTex(256,32,g=>{g.fillStyle=th.day?'#f2efe8':'#8d8b90';g.fillRect(0,0,256,32);g.fillStyle=th.day?'#d2271f':'#c8942a';g.fillRect(0,0,150,32);const r=rng(3);for(let i=0;i<500;i++){g.fillStyle='rgba(20,20,25,.18)';g.fillRect(r()*256,r()*32,r()*7,r()*3)}},{repeat:true});
  const kM=lit(new THREE.MeshStandardMaterial({map:kerbTex,roughness:.6,envMapIntensity:.6,side:THREE.DoubleSide}),{key:'lit'}),cM=lit(new THREE.MeshStandardMaterial({color:th.day?0xa8a49a:0x85838e,roughness:.85,side:THREE.DoubleSide}),{key:'lit'});
  const curve=(i,p)=>{i=Math.floor(i);for(let q=-5;q<=5;q++)if(Math.abs(T.P[(i+q+T.N)%T.N].k)>.018)return true;return false};
  const prof=[[hw-.12,.05],[hw+.1,.2],[hw+.95,.27],[hw+1.1,-.05]];
  for(const s of[1,-1]){const a=S0(prof,s,{when:curve});if(a){const u=a.attributes.uv.array;for(let i=0;i<u.length;i+=2)u[i]/=3.2;mesh(flatN(a),kM,false,2)}
   const b=S0(prof,s,{when:(i,p)=>!curve(i,p)});mesh(flatN(b),cM,false,2)}}

 /* ---- barriers ---- */
 const NE=['#ff2e93','#2ee6ff'];
 if(th.city){const bo=hw+1.75,adv=th.day||th.seed==322,barT=canvasTex(adv?2048:512,64,(g,w)=>{g.fillStyle=th.day?'#efeee9':'#a9a7b0';g.fillRect(0,0,w,64);if(adv){const ad=[['CITY CLUB RACING','#1f5fb8','#fff'],['WOMBLOK','#ffc21a','#2a1d10'],['GEKKOGRIP','#1c8f3a','#eaffd0'],['HARBOUR TYRES','#d2271f','#fff'],['SKYPLANK','#f4f1ea','#1f5fb8'],['NITEPRAWN','#101a4a','#ff9a6a'],['SUNDAY CUP','#15803d','#fff'],['THUNDERCHOOK','#ffcf2e','#b3151d']];for(let i=0;i<4;i++){const[t,a,b]=ad[(i*2+th.seed)%8];g.fillStyle=a;g.fillRect(i*512+6,6,500,42);g.fillStyle=b;g.font='italic 900 36px "Arial Black",Arial,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(t,i*512+256,29,470)}}const r=rng(9);for(let i=0;i<900*w/512;i++){g.fillStyle=`rgba(${r()<.5?'30,30,36':'220,220,226'},.12)`;g.fillRect(r()*w,r()*64,r()*10,r()*5)}for(let i=0;i<w/512;i++){g.fillStyle='#2a2a32';g.fillRect(i*512,0,4,64)}g.fillStyle='rgba(20,16,20,.35)';g.fillRect(0,52,w,12)},{repeat:true});
  const bM=lit(new THREE.MeshStandardMaterial({map:barT,roughness:.8,side:THREE.DoubleSide}),{key:'lit'}),prof=[[bo,.0],[bo+.02,.35],[bo+.24,.62],[bo+.3,1.55],[bo+.62,1.55],[bo+.68,.62],[bo+.9,.35],[bo+.92,0]];
  for(const s of[1,-1]){const g=S0(prof,s,adv?{v:[0,.06,.14,.97,1,1,1,1]}:{});if(g){const u=g.attributes.uv.array;for(let i=0;i<u.length;i+=2)u[i]/=adv?-13*s:8;if(adv)for(let i=0;i<u.length;i+=2)u[i]/=1;mesh(flatN(g),bM,true,3)}
   const rf=[];for(let i=0;i<T.F.length;i+=9){const p=T.F[i],o=bo+.2,x=p.x+p.nx*s*o,z=p.z+p.nz*s*o;if(T.D(x,z)>o*.96)rf.push({x,z,y:1.15,r:-p.a})}if(!th.day)inst(box(.34,.16,.1,0,0,0),new THREE.MeshBasicMaterial({color:new THREE.Color(s>0?'#ff8a1e':'#ff3a22').multiplyScalar(1.5)}),rf,{ch:170,far:150,refl:false})}
 }else if(!th.gnd){/* armco */const bo=hw+2.1,aM=lit(new THREE.MeshStandardMaterial({color:0xc9ccd2,roughness:.35,metalness:.7,side:THREE.DoubleSide}),{key:'lit'});
  const want=(i,s)=>curvK(i)*s<-.003||((i*T.ds)%90)<34;const pl=[];
  for(const s of[1,-1]){mesh(S0([[bo,.72],[bo-.1,.86],[bo+.04,1.0],[bo-.1,1.14],[bo,1.3]],s,{when:i=>want(i,s)}),aM,false,3);for(let i=0;i<T.N;i+=3){if(!want(i,s))continue;const p=T.P[i],x=p.x+p.nx*s*(bo+.16),z=p.z+p.nz*s*(bo+.16);if(T.D(x,z)<bo*.95)continue;pl.push({x,z,y:T.H(x,z),r:-p.a})}}
  inst(box(.16,1.35,.2,0,.62,0),aM,pl,{refl:false,sh:1})}
 /* lit arrow barriers: run right round the outside of every real corner */
 {const mk=(bg,fg)=>canvasTex(256,64,g=>{g.fillStyle=bg;g.fillRect(0,0,256,64);g.fillStyle=fg;for(let i=0;i<4;i++){const x=10+i*64;g.beginPath();g.moveTo(x,7);g.lineTo(x+20,7);g.lineTo(x+44,32);g.lineTo(x+20,57);g.lineTo(x,57);g.lineTo(x+24,32);g.fill()}g.fillStyle='rgba(0,0,0,.55)';g.fillRect(0,0,256,3);g.fillRect(0,61,256,3);g.fillRect(0,0,3,64)},{repeat:true});
  const tx=th.day?mk('#f4f1ea','#d2271f'):mk('#120806','#ff7a1a'),mt=new THREE.MeshStandardMaterial({map:tx,emissiveMap:tx,emissive:0xffffff,emissiveIntensity:th.day?.12:1.75,roughness:.5,side:THREE.DoubleSide}),bk=new THREE.MeshStandardMaterial({color:0x15151a,roughness:.7,side:THREE.DoubleSide}),bo=hw+(th.city?2.0:th.gnd?11.2:2.6),y0=th.city?1.62:1.5;
  for(const s of[1,-1]){const wn=i=>curvK(i)*s<-(th.day&&th.city?.022:.0135),g=S0([[bo,y0],[bo+.1,y0+1.75]],s,{when:wn,v:[0,1]});if(!g)continue;const u=g.attributes.uv.array;for(let i=0;i<u.length;i+=2)u[i]/=8;mesh(g,mt,true,0);mesh(S0([[bo+.12,y0-.06],[bo+.24,y0+1.85]],s,{when:wn}),bk,false,0);const ps=[];for(let i=0;i<T.F.length;i+=8){if(!wn(i/T.FN))continue;const p=T.F[i],o=bo+.2,x=p.x+p.nx*s*o,z=p.z+p.nz*s*o;if(T.D(x,z)>o*.96){ps.push({x,z,y:T.H(x,z)+y0-.8,r:-p.a});if(i%16==0)lights.push({x:x-p.nx*s*1.5,z:z-p.nz*s*1.5,c:'#ff7a1a',r:8,i:.2})}}inst(box(.14,2.7,.14,0,1,0),bk,ps,{refl:false})}}
 if(th.day||th.gnd||th.seed==322)raceDay(T,th,{mesh,inst,R,hw,S0,flatN,curvK});
 /* ---- start line + gantry ---- */
 startArea(T,th,{mesh,inst,add,lights,R,hw,curvK});
  if(th.city)city(T,th,{mesh,inst,add,lights,R,hw,S,anim,EXT});else if(th.gnd)park(T,th,{mesh,inst,add,lights,R,hw,S,anim,U,EXT,curvK,lit,sweep,flatN,halos});else coast(T,th,{mesh,inst,add,lights,R,hw,S,anim,U,curvK});
 sky(th,S,T)}
 /* ---- bake the light map ---- */
 const lw=2048,lh=Math.round(2048*EXT.z/EXT.x),lm=canvasTex(lw,lh,g=>{g.fillStyle='#000';g.fillRect(0,0,lw,lh);g.globalCompositeOperation='lighter';const k=lw/(EXT.x*2);for(const l of lights){const x=(l.x+EXT.x)*k,y=(l.z+EXT.z)*k,r=l.r*k,c=new THREE.Color(l.c),h='#'+c.getHexString();const gr=g.createRadialGradient(x,y,0,x,y,r);const al=q=>Math.round(clamp(q*l.i,0,1)*255).toString(16).padStart(2,'0');gr.addColorStop(0,h+al(1));gr.addColorStop(.25,h+al(.66));gr.addColorStop(.55,h+al(.25));gr.addColorStop(1,h+'00');g.fillStyle=gr;g.fillRect(x-r,y-r,r*2,r*2)}},{mip:false});lm.flipY=false;lm.needsUpdate=true;U.lm.value=lm;
 return{group:S,T,th,lights,anim,lm,far,dispose(){lm.dispose();T.tex.dispose()}}}
export {DIST,FACADE,NOISE,PAL,PI,bladeDay,bladeTex,cached,cityBlocks,flatN,signDay,signTex};
export {halos,personGeo,wipe} from './scenery.js';
