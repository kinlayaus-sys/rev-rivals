/* New Game+ garage: a bay with its door open to space. mk(env,day): a scrapyard dock by night, a bright race bay by day */
import {THREE,rng,merge,box,cyl,rbox,xf,canvasTex} from './util.js';
import {spaceSky} from './sky.js';
const PI=Math.PI,T0={value:0};
export function mkHangar(envTex,day){const s=new THREE.Scene();s.background=new THREE.Color('#05060b');s.environment=envTex;s.environmentIntensity=day?.75:.7;
 const o=day?{base:'#0a1a34',neb:['#2a5a9a','#7ab8e8',.55],sun:[-.75,.5,.12],sunC:'#fff4dc',pl:[{d:[.34,.13,-1],r:.2,a:'#2a6ab8',b:'#c9a070',c:'#e8f4ff',tilt:.3}],stars:.6}:{base:'#05050c',neb:['#5a2038','#c8622a',.5],sun:[.85,.35,-.2],sunC:'#ffc890',pl:[{d:[-.30,.17,-1],r:.15,a:'#b8683a',b:'#5a2c22',c:'#ffb070',ring:1,gas:1,tilt:.42}]};
 const sk=spaceSky(o,T0);s.add(sk);
 s.add(day?new THREE.HemisphereLight(0xc8dcff,0x5a6478,1.5):new THREE.HemisphereLight(0x7a88b8,0x4a2c1c,.7));
 const k=new THREE.SpotLight(day?0xffffff:0xffd8b0,day?1900:820,90,.6,.7,2);k.position.set(-9,17,15);k.castShadow=true;k.shadow.mapSize.set(1024,1024);k.shadow.radius=6;k.shadow.bias=-.0006;s.add(k,k.target);
 for(const[c,p,x,y,z]of day?[[0x58c8ff,150,-13,6,-7],[0xffffff,130,13,7,-5]]:[[0xff6a1e,200,-13,6,-7],[0x28d8c8,130,13,5,-6],[0xff9640,60,0,1.6,-10]]){const l=new THREE.PointLight(c,p,60,2);l.position.set(x,y,z);s.add(l)}
 const back=new THREE.Group(),st=[],dk=[],gl=[],wn=[],r=rng(day?6:3);
 /* door frame: heavy ribs, a sill and a lintel, light strips inside */
 for(const x of[-14.5,14.5]){st.push(rbox(2.2,13,2.4,.2,x,6.5,-12));dk.push(box(.5,12,.3,x-Math.sign(x)*1.3,6.4,-11.2));gl.push(box(.16,11,.12,x-Math.sign(x)*1.25,6.2,-10.95))}st.push(rbox(31,1.8,2.4,.2,0,13,-12),rbox(31,.7,1.6,.12,0,.35,-12.6));gl.push(box(26,.12,.12,0,12.0,-10.9));for(let i=-6;i<=6;i++)wn.push(box(1.1,.22,.06,i*2.2,.5,-11.76,0,0,0));
 /* side walls with pipes and crates */
 for(const e of[-1,1]){for(let i=0;i<5;i++){st.push(rbox(.7,12,1.2,.1,e*21,6,-9+i*5));dk.push(box(.2,11,3.7,e*21.4,6,-6.5+i*5))}for(let i=0;i<3;i++)dk.push(cyl(.22,.22,26,10,e*20.4,8+i*.8,0,PI/2,0,0));gl.push(box(.1,.14,24,e*20.5,4.4,0))}
 if(day){for(const x of[-9.5,9.8])for(let i=0;i<2;i++){st.push(rbox(3.2,1.5,1.7,.14,x+(i?.5:0),.75+i*1.55,-9.2));gl.push(box(2.2,.08,.05,x+(i?.5:0),.9+i*1.55,-8.33))}}
 else for(let i=0;i<9;i++){const x=(r()<.5?-1:1)*(7.5+r()*5),h=.8+r()*1.3;(i%3?dk:wn).push(rbox(1.2+r()*1.4,h,1.2+r(),.08,x,h/2+(i>5?1.5:0),-8.6-r()*1.6,0,(r()-.5)*.6,0))}
 const M=(g,m)=>g.length&&back.add(new THREE.Mesh(merge(g),m));M(st,new THREE.MeshStandardMaterial({color:day?0xd9dee8:0x5d5a5e,roughness:.55,metalness:.35}));M(dk,new THREE.MeshStandardMaterial({color:day?0x3a4252:0x24242c,roughness:.6,metalness:.4}));M(gl,new THREE.MeshBasicMaterial({color:day?new THREE.Color(.5,1.5,2.2):new THREE.Color(2.2,.85,.25)}));M(wn,new THREE.MeshStandardMaterial({color:day?0x2f7bff:0xd08a22,roughness:.6}));
 /* traffic outside the door */
 {const L=[];for(let i=0;i<26;i++)L.push(box(.5+r()*.9,.06,.06,(r()-.5)*60,2+r()*10,-40-r()*26));back.add(new THREE.Mesh(merge(L),new THREE.MeshBasicMaterial({color:day?new THREE.Color(1.6,1.7,2):new THREE.Color(2,1,.4)})))}
 s.add(back);{const bm=back.clone();bm.scale.y=-1;s.add(bm)}
 /* deck: plates, a landing ring and a soft mirror */
 const D=canvasTex(1024,1024,(g,w,h)=>{const q=rng(4),u=w/60;g.fillStyle=day?'#8f98a8':'#25262e';g.fillRect(0,0,w,h);for(let i=0;i<12;i++)for(let j=0;j<12;j++){const v=q();g.fillStyle=`rgba(${v<.5?'0,0,0':'255,255,255'},${.03+v*.06})`;g.fillRect(i*w/12+2,j*h/12+2,w/12-4,h/12-4);g.strokeStyle='rgba(0,0,0,.45)';g.lineWidth=2;g.strokeRect(i*w/12,j*h/12,w/12,h/12);g.fillStyle='rgba(0,0,0,.4)';for(const[a,b]of[[8,8],[74,8],[8,74],[74,74]])g.fillRect(i*w/12+a,j*h/12+b,4,4)}if(!day)for(let i=0;i<50;i++){g.fillStyle=`rgba(90,46,20,${q()*.16})`;g.beginPath();g.ellipse(q()*w,q()*h,20+q()*60,10+q()*30,q()*3,0,7);g.fill()}
  g.strokeStyle=day?'#1e5fd8':'#d08a22';g.lineWidth=.35*u;g.beginPath();g.arc(w/2,h/2,8.6*u,0,7);g.stroke();g.lineWidth=1.1*u;g.setLineDash([2.2*u,2.2*u]);g.globalAlpha=.75;g.beginPath();g.arc(w/2,h/2,9.6*u,0,7);g.stroke();g.setLineDash([]);g.globalAlpha=1});D.anisotropy=8;
 const fl=new THREE.Mesh(new THREE.PlaneGeometry(60,60),new THREE.MeshStandardMaterial({map:D,transparent:true,opacity:day?.86:.78,roughness:.45,metalness:.3,envMapIntensity:.4}));fl.rotation.x=-PI/2;fl.receiveShadow=true;fl.renderOrder=1;s.add(fl);
 const tt=new THREE.Group(),mt=new THREE.Group();mt.scale.y=-1;s.add(tt,mt);
 {const t=canvasTex(256,128,g=>{g.filter='blur(16px)';g.fillStyle='rgba(0,0,0,.9)';g.fillRect(40,36,176,56)}),q=new THREE.Mesh(new THREE.PlaneGeometry(13.4,7),new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false}));q.rotation.x=-PI/2;q.position.y=.02;q.renderOrder=2;tt.add(q)}
 return{s,tt,mt,ng:1,cam:new THREE.PerspectiveCamera(27,1,.1,1200),car:null,key:'',b1:null,b2:null}}
