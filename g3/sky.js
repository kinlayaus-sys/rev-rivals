/* deep space: stars, nebula, a planet with weather and rings, a black hole if you ask for one. One shader on one big sphere */
import {THREE} from './util.js';
const N=`float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float h31(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}
float f3(vec3 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n3(p);p=p*2.03+7.1;a*=.5;}return s;}`;
/* o: {base,neb:[c1,c2,strength],sun:[dir],sunC,pl:[{d:[x,y,z],r,a,b,c,ring,gas}],hole,haze:[col,k],stars} */
export function spaceSky(o,time,env=0){const C=c=>({value:new THREE.Color(c)}),V=v=>({value:new THREE.Vector3(...v).normalize()}),P=(o.pl||[]).slice(0,2),u={t:time,base:C(o.base||'#03040a'),n1:C(o.neb[0]),n2:C(o.neb[1]),ns:{value:o.neb[2]},sd:V(o.sun),sc:C(o.sunC||'#fff2dc'),hz:C(o.haze?o.haze[0]:'#000'),hk:{value:o.haze?o.haze[1]:0}};
 let body='';P.forEach((p,i)=>{Object.assign(u,{['pd'+i]:V(p.d),['pa'+i]:C(p.a),['pb'+i]:C(p.b),['pc'+i]:C(p.c||p.a)});const ti=(p.tilt??.35).toFixed(3);
  body+=`{vec3 c=pd${i},r=normalize(cross(c,vec3(0.,1.,0.))),q=cross(r,c);float ct=cos(${ti}),st=sin(${ti});vec3 r2=r*ct+q*st,q2=q*ct-r*st;float dc=dot(n,c);vec2 p2=vec2(dot(n,r2),dot(n,q2))/${p.r.toFixed(4)};float rr=dot(p2,p2);if(dc>0.){
   ${p.ring?`vec2 g=vec2(p2.x,p2.y/.24);float gl=length(g);float ra=smoothstep(1.32,1.38,gl)*smoothstep(2.35,2.2,gl)*smoothstep(.0,.30,dc)*(.35+.65*smoothstep(.25,.6,n3(vec3(gl*22.,3.,1.))))*(1.-.85*smoothstep(.03,.0,abs(gl-1.86)));vec3 rc=mix(pb${i},pc${i},n3(vec3(gl*9.,1.,4.)))*(.32+.4*max(0.,dot(sd,-c)*.5+.5));if(p2.y>0.&&ra>0.)k=mix(k,rc,ra*.9);`:''}
   float fw=max(fwidth(rr)*1.5,.004);float ed=1.-smoothstep(1.-fw,1.+fw,rr);if(ed>0.){float z=sqrt(max(0.,1.-rr));vec3 nn=normalize(r2*p2.x+q2*p2.y-c*z);vec3 lp=vec3(p2.x,p2.y,z);
    ${p.gas?`float w=f3(vec3(lp.x*1.6+t*.004,lp.y*5.,lp.z*1.6));float bd=sin(lp.y*17.+w*7.)*.5+.5;vec3 co=mix(pa${i},pb${i},bd);co=mix(co,pc${i},smoothstep(.55,.8,f3(vec3(lp.x*2.6,lp.y*14.,lp.z*2.6+3.)))*.7);`:`float w=f3(lp*2.6+4.);vec3 co=mix(pa${i},pb${i},smoothstep(.44,.56,w));co=mix(co,pc${i},smoothstep(.5,.75,f3(lp*4.+t*.004+9.))*.85);`}
    float di=max(0.,dot(nn,sd));float tr=smoothstep(-.08,.35,dot(nn,sd));vec3 pc=co*(tr*.72+.014);pc+=pc${i}*pow(1.-z,3.)*tr*.9;${o.stars===0?'k=mix(k,k*.62+pc*.62,ed*.9);':'k=mix(k,pc,ed);'}}
   k+=pc${i}*exp(-max(0.,sqrt(rr)-1.)*16.)*smoothstep(.96,1.01,rr)*.38*smoothstep(-.4,.7,dot(normalize(r2*p2.x+q2*p2.y),sd)+.35);
   ${p.ring?'if(p2.y<=0.&&ra>0.)k=mix(k,rc,ra*.92);':''}}}`});
 if(o.hole)Object.assign(u,{hd:V(o.hole.d)}),body+=`{vec3 c=hd,r=normalize(cross(c,vec3(0.,1.,0.))),q=cross(r,c);if(dot(n,c)>0.){vec2 p2=vec2(dot(n,r),dot(n,q))/${o.hole.r.toFixed(3)};float l=length(p2);float an=atan(p2.y,p2.x);k*=smoothstep(.95,1.5,l);vec2 g=vec2(p2.x,p2.y/.16);float gl=length(g);float sw=f3(vec3(gl*3.,an*2.+t*.05,1.));float di=smoothstep(1.1,1.35,gl)*smoothstep(3.6,1.6,gl);vec3 hc=mix(vec3(1.,.32,.08),vec3(1.,.86,.62),smoothstep(2.6,1.2,gl));float halo=exp(-pow((l-1.12)*9.,2.));k+=hc*halo*1.9*(.6+.5*sin(an+1.));if(l>1.||p2.y<0.)k+=hc*di*(.45+1.1*sw)*(1.+.7*sign(p2.x)*min(1.,abs(p2.x)))*1.5;}}`;
 const m=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,uniforms:u,vertexShader:'varying vec3 p;void main(){p=position;vec4 q=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=q.xyww;}',
  fragmentShader:N+`varying vec3 p;uniform float t,ns,hk;uniform vec3 base,n1,n2,sd,sc,hz${P.map((_,i)=>`,pd${i},pa${i},pb${i},pc${i}`).join('')}${o.hole?',hd':''};
  void main(){vec3 n=normalize(p),k=base;float a=f3(n*2.1+vec3(1.7,0.,4.)),b=f3(n*3.7+a*1.8+9.);float c=smoothstep(.42,.78,a*.6+b*.5);k+=mix(n1,n2,smoothstep(.35,.7,b))*c*ns;k+=n2*pow(c,3.)*ns*.7;
   ${o.stars===0?'':`for(int j=0;j<2;j++){float s=j==0?90.:210.;vec3 g=n*s,i=floor(g),f=fract(g)-.5;float r=h31(i+float(j)*17.);if(r>.965){vec3 of=vec3(h31(i+3.),h31(i+5.),h31(i+9.))-.5;float d=length(f-of*.6);k+=smoothstep(.20,.0,d)*(j==0?1.5:.7)*mix(vec3(.7,.82,1.),vec3(1.,.86,.7),h31(i+2.))*(.7+.3*sin(t*1.7+r*900.))*${(o.stars??1).toFixed(2)};}}`}
   float sp=max(0.,dot(n,sd));k+=sc*(pow(sp,2600.)*7.+pow(sp,260.)*.5+pow(sp,18.)*.10);
   ${body}
   k=mix(k,hz,hk*pow(1.-clamp(n.y*2.2+.12,0.,1.),2.2));gl_FragColor=vec4(k,1.);
   ${env?'':'#include <tonemapping_fragment>\n   #include <colorspace_fragment>'}
  }`});
 const q=new THREE.Mesh(new THREE.SphereGeometry(900,48,32),m);q.frustumCulled=false;q.renderOrder=-10;q.layers.enable(1);return q}
