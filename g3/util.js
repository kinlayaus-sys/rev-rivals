import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
export {THREE,mergeGeometries};
export const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t,sm=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
export function rng(seed){let a=seed>>>0;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
/* smooth (monotone) curve through [x,y] points */
export function curve(pts){const n=pts.length,m=[];const d=[];for(let i=0;i<n-1;i++)d.push((pts[i+1][1]-pts[i][1])/((pts[i+1][0]-pts[i][0])||1e-6));
 for(let i=0;i<n;i++){if(i==0)m.push(d[0]);else if(i==n-1)m.push(d[n-2]);else m.push(d[i-1]*d[i]<=0?0:2*d[i-1]*d[i]/(d[i-1]+d[i]))}
 return x=>{if(x<=pts[0][0])return pts[0][1];if(x>=pts[n-1][0])return pts[n-1][1];let i=0;while(x>pts[i+1][0])i++;const h=pts[i+1][0]-pts[i][0],t=(x-pts[i][0])/h,t2=t*t,t3=t2*t;
  return (2*t3-3*t2+1)*pts[i][1]+(t3-2*t2+t)*h*m[i]+(-2*t3+3*t2)*pts[i+1][1]+(t3-t2)*h*m[i+1]}}
export function geo(pos,nor,uv,idx){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));if(nor)g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv||new Array(pos.length/3*2).fill(0),2));if(idx)g.setIndex(idx);if(!nor)g.computeVertexNormals();return g}
/* merge helper: normalise attributes to pos/normal/uv, non-indexed */
export function merge(list){const L=list.filter(Boolean).map(g=>{const q=g.index?g.toNonIndexed():g;for(const k of Object.keys(q.attributes))if(!['position','normal','uv'].includes(k))q.deleteAttribute(k);if(!q.attributes.uv)q.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(q.attributes.position.count*2),2));q.clearGroups&&q.clearGroups();return q});return L.length?mergeGeometries(L):null}
export const xf=(g,x=0,y=0,z=0,rx=0,ry=0,rz=0,sx=1,sy=1,sz=1)=>{const m=new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz)),new THREE.Vector3(sx,sy,sz));return g.applyMatrix4(m)};
export const box=(w,h,d,x,y,z,rx,ry,rz)=>xf(new THREE.BoxGeometry(w,h,d),x,y,z,rx,ry,rz);
export const cyl=(r1,r2,h,seg,x,y,z,rx,ry,rz)=>xf(new THREE.CylinderGeometry(r1,r2,h,seg),x,y,z,rx,ry,rz);
/* bevelled box */
export const LOD={low:0,ng:0};
export function rbox(w,h,d,r,x=0,y=0,z=0,rx=0,ry=0,rz=0,seg=2){if(LOD.low)return box(w,h,d,x,y,z,rx,ry,rz);r=Math.min(r,w*.45,h*.45,d*.45);const s=new THREE.Shape(),a=w/2-r,b=h/2-r;s.moveTo(-a,-b);s.lineTo(a,-b);s.lineTo(a,b);s.lineTo(-a,b);s.closePath();
 const g=new THREE.ExtrudeGeometry(s,{depth:d-2*r,bevelEnabled:true,bevelThickness:r,bevelSize:r,bevelSegments:seg,curveSegments:2});g.translate(0,0,-(d-2*r)/2);return xf(g,x,y,z,rx,ry,rz)}
export function canvasTex(w,h,draw,opt={}){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=opt.data?THREE.NoColorSpace:THREE.SRGBColorSpace;if(opt.repeat)t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;t.generateMipmaps=opt.mip!==false;if(opt.mip===false)t.minFilter=THREE.LinearFilter;return t}
