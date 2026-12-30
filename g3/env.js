/* Image-based lighting made from a small procedural light set */
import {THREE} from './util.js';
export function makeEnv(renderer,o){const s=new THREE.Scene();
 const g=new THREE.SphereGeometry(50,32,20),m=new THREE.ShaderMaterial({side:THREE.BackSide,uniforms:{a:{value:new THREE.Color(o.top)},b:{value:new THREE.Color(o.hor)},c:{value:new THREE.Color(o.gnd)}},vertexShader:'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 p;uniform vec3 a,b,c;void main(){float h=p.y;vec3 k=h>0.?mix(b,a,pow(clamp(h*1.6,0.,1.),.55)):mix(b*.5,c,clamp(-h*4.,0.,1.));gl_FragColor=vec4(k,1.);}'});
 s.add(new THREE.Mesh(g,m));
 const panel=(col,i,w,h,x,y,z)=>{const q=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:new THREE.Color(col).multiplyScalar(i),side:THREE.DoubleSide}));q.position.set(x,y,z);q.lookAt(0,0,0);s.add(q)};
 for(const p of o.panels)panel(...p);
 const pm=new THREE.PMREMGenerator(renderer),rt=pm.fromScene(s,.012,.1,100);pm.dispose();return rt.texture}
const strips=(a,b,i)=>[[a,i,3,14,-26,12,8],[b,i,3,14,26,12,-6],[a,i*.8,14,2.4,10,9,28],[b,i*.8,14,2.4,-12,10,-28],['#ffe0b0',i*1.3,5,5,4,34,6],['#ffe0b0',i*1.1,4,4,-16,30,-14],['#ffd090',i*.5,30,3,0,4,34],['#ffd090',i*.5,30,3,0,4,-34]];
export const ENVS={
 dock:{top:'#080914',hor:'#3a2030',gnd:'#0a0808',panels:[['#ffffff',6,26,7,0,30,0],['#ff7a2a',6,4,22,-28,10,4],['#30e8d8',4,4,22,28,10,-4],['#ffffff',2,20,3,0,8,30],['#ffb070',1.6,20,3,0,8,-30]]},
 bay:{top:'#1a3a68',hor:'#9ab8d8',gnd:'#4a5262',panels:[['#ffffff',9,24,6,0,30,0],['#cfe8ff',3,40,6,0,14,40],['#cfe8ff',2.4,40,6,0,14,-40],['#fff0d0',8,8,8,-24,22,8]]},
 void:{top:'#06070f',hor:'#262a48',gnd:'#0a0a14',panels:strips('#8fd8ff','#ff8ac8',3.4)},
 night:{top:'#04060e',hor:'#2c2a30',gnd:'#060608',panels:strips('#ffab52','#7fc4ff',5)},
 studio:{top:'#0b0b18',hor:'#201a38',gnd:'#0a0a12',panels:[['#ffffff',7,26,7,0,30,0],['#ff8a3a',5,4,22,-28,10,4],['#30dfff',5,4,22,28,10,-4],['#ffffff',2.2,20,3,0,8,30],['#ffffff',1.6,20,3,0,8,-30]]},
 dusk:{top:'#0c1236',hor:'#a8502e',gnd:'#0e0a10',panels:[['#ff9a50',9,16,5,14,4,-34],...strips('#ffab52','#7fa8ff',3)]},
 day:{top:'#4a8fe0',hor:'#cfe2f0',gnd:'#5a564e',panels:[['#fff4e0',14,9,9,-20,34,16],['#ffffff',1.6,40,6,0,16,40],['#ffffff',1.4,40,6,0,16,-40]]},
 moon:{top:'#0a1430',hor:'#24406a',gnd:'#070a0c',panels:[['#dfe8ff',9,4,4,14,26,-24],...strips('#ffd890','#6fd0ff',1.6)]}};
