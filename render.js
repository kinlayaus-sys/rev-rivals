/* ===== pixel rendering ===== */
const TH={
 circuit:{far:['#1a1233','#150e2b'],road:['#2d2b42','#34324c'],kerb:['#ff2e93','#2ee6ff'],line:'#ffb3ec',cen:null,dirt:['#7a4a3a','#6a3f33']},
 city:{far:['#0c0a1a','#0a0816'],road:['#262438','#2d2b42'],kerb:['#ff2e93','#2ee6ff'],line:null,cen:'#ffe45e',side:'#4a4560',dirt:['#7a4a3a','#6a3f33']},
 off:{far:['#10252a','#0d1f24'],road:['#7a4a3a','#6a3f33'],kerb:['#3a2a3a','#2a1f2a'],line:null,cen:null,rut:'#55322a',dirt:['#7a4a3a','#6a3f33']},
 end:{far:['#0a2a4a','#09223f'],road:['#2a2a3a','#32324a'],kerb:['#ffe45e','#2ee6ff'],line:'#e8e4ff',cen:null,dirt:['#7a4a3a','#6a3f33']}
};
function themeOf(race){return TH[race.ty=='final'?'circuit':race.ty]}
function palm(g,px,py,h){g.fillStyle='#07281f';g.fillRect(px-1,py-1,3,3);g.fillStyle='#0f6a50';
 g.fillRect(px-4,py,9,1);g.fillRect(px,py-4,1,9);g.fillRect(px-3,py-3,2,2);g.fillRect(px+2,py-3,2,2);g.fillRect(px-3,py+2,2,2);g.fillRect(px+2,py+2,2,2);
 g.fillStyle=h?'#2ee6a0':'#25c28a';g.fillRect(px-4,py,2,1);g.fillRect(px+3,py,2,1);g.fillRect(px,py-4,1,2);g.fillStyle='#ff2e93';g.fillRect(px,py,1,1)}
function drawBg(tr){
 const race=tr.race,ty=(race.ty=='circuit'||race.ty=='final')?'city':race.ty,th=TH[ty],cv=document.createElement('canvas');cv.width=W;cv.height=H;
 const g=cv.getContext('2d'),img=g.createImageData(W,H),dist=new Float32Array(W*H).fill(1e9),near=new Int16Array(W*H),hw=tr.w/2,R=hw+12;
 for(let i=0;i<tr.N;i++){const cx=tr.x[i],cy=tr.y[i];
  for(let y=Math.max(0,Math.floor(cy-R));y<=Math.min(H-1,Math.ceil(cy+R));y++)for(let x=Math.max(0,Math.floor(cx-R));x<=Math.min(W-1,Math.ceil(cx+R));x++){
   const dx=x+.5-cx,dy=y+.5-cy,d2=dx*dx+dy*dy,o=y*W+x;if(d2<dist[o]){dist[o]=d2;near[o]=i}}}
 const COL=new Int32Array(W*H),CLS=new Uint8Array(W*H);tr._d=dist;tr._col=COL;tr._cls=CLS;
 const cache={},C=h=>cache[h]||(cache[h]=hex(h)),dat=img.data,roofs=['#241846','#3a1d5e','#1d2a5e','#4d1d4a','#1d4a4f'],neon=['#ff2e93','#2ee6ff','#ffe45e','#9b5cff'];
 const kerbPx=[];
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  const o=y*W+x,d=Math.sqrt(dist[o]),i=near[o],h=hash(x,y),isD=tr.dirt[i]===1;let col,cl=0;
  if(d<=hw){
   cl=1;const rp=isD?th.dirt:th.road;col=rp[(h%5==0)?1:0];
   if(isD&&Math.abs(d-hw*.45)<.7&&(i>>1)%3)col=th.rut||'#55322a';
   if(!isD&&th.line&&d>hw-1.4){col=th.line;cl=3}
   if(!isD&&th.cen&&d<.8&&((i>>3)&1)){col=th.cen;cl=4}
   if(i<=1||i>=tr.N-1){col=(((x>>1)+(y>>1))&1)?'#f4f1ff':'#0b0a12';cl=5}
  }else if(d<=hw+2.4){cl=2;col=th.kerb[(i>>2)&1];if(ty=='city'&&d>hw+1.2)col=th.side;else kerbPx.push(o,col)}
  else if(d<=hw+4.2&&ty=='city'){col=th.side;cl=2}
  else{
   col=th.far[((x>>1)+(y>>1))&1&&h%3==0?1:0];
   if(ty=='city'){cl=6;const bx=Math.floor(x/11),by=Math.floor(y/11),hb=hash(bx,by);
    if(x%11==0||y%11==0)col='#07050f';
    else{col=roofs[hb%5];const ex=x%11==1||x%11==10||y%11==1||y%11==10;
     if(ex&&hb%3)col=neon[(hb>>>4)%4];
     else if(x%3==1&&y%3==1&&(hb>>>3)%2)col=neon[(hb>>>5)%4]}}
   else if(ty=='end'){if(h%47==0)col='#8fe8ff';else if(h%9==0)col=th.far[1]}
   else if(ty=='off'){if(h%211==0)col='#ffe45e';else if(h%7==0)col=th.far[1]}
   else if(h%9==0)col=th.far[1];
  }
  const c=C(col);COL[o]=(c[0]<<16)|(c[1]<<8)|c[2];CLS[o]=cl;dat[o*4]=c[0];dat[o*4+1]=c[1];dat[o*4+2]=c[2];dat[o*4+3]=255}
 g.putImageData(img,0,0);
 /* neon glow on kerbs */
 try{const kc=document.createElement('canvas');kc.width=W;kc.height=H;const kg=kc.getContext('2d');
  for(let q=0;q<kerbPx.length;q+=2){kg.fillStyle=kerbPx[q+1];kg.fillRect(kerbPx[q]%W,Math.floor(kerbPx[q]/W),1,1)}
  g.save();g.globalCompositeOperation='lighter';g.globalAlpha=.55;g.filter='blur(2.5px)';g.drawImage(kc,0,0);g.restore()}catch(e){}
 if(ty!='city'){for(let cy=4;cy<H;cy+=12)for(let cx=4;cx<W;cx+=12){const h=hash(cx,cy),px=cx+(h%7)-3,py=cy+((h>>4)%7)-3;
   if(px<5||py<5||px>W-6||py>H-6)continue;const o=py*W+px;
   if(Math.sqrt(dist[o])<hw+8||h%3==0)continue;
   if(ty=='end'&&h%4)continue;
   if(ty=='off'&&h%2){g.fillStyle='#1f5a4a';g.fillRect(px,py,1,3);g.fillRect(px+2,py+1,1,2);g.fillStyle='#2ee6a0';g.fillRect(px,py,1,1);continue}
   palm(g,px,py,h%2)}}
 /* neon signs / lights */
 if(ty=='end'){g.fillStyle='#ffe45e';for(let i=0;i<tr.N;i+=18){const a=tr.th[i],ox=tr.x[i]-Math.sin(a)*(hw+6),oy=tr.y[i]+Math.cos(a)*(hw+6);g.fillRect(Math.round(ox),Math.round(oy),2,2);g.globalAlpha=.25;g.fillRect(Math.round(ox)-1,Math.round(oy)-1,4,4);g.globalAlpha=1}}
 if(ty=='circuit'||ty=='final'||ty=='off'){for(let i=10;i<tr.N;i+=44){const a=tr.th[i],s=(i%88?1:-1),ox=tr.x[i]+Math.sin(a)*(hw+7)*s,oy=tr.y[i]-Math.cos(a)*(hw+7)*s;
   if(ox<4||oy<4||ox>W-5||oy>H-5)continue;g.fillStyle=(i%2?'#ff2e93':'#2ee6ff');g.fillRect(Math.round(ox)-2,Math.round(oy),5,2);g.globalAlpha=.3;g.fillRect(Math.round(ox)-3,Math.round(oy)-1,7,4);g.globalAlpha=1}}
 if(ty=='city'){for(let i=6;i<tr.N;i+=26){const a=tr.th[i],ox=tr.x[i]+Math.sin(a)*(hw+7),oy=tr.y[i]-Math.cos(a)*(hw+7);g.fillStyle=i%2?'#ff2e93':'#2ee6ff';g.fillRect(Math.round(ox),Math.round(oy),3,1);g.globalAlpha=.3;g.fillRect(Math.round(ox)-1,Math.round(oy)-1,5,3);g.globalAlpha=1}}
 return cv;
}
const CSPR={};
function carRows(f){const L=f.len,rows=[];
 for(let r=0;r<5;r++){let s='';for(let x=0;x<L;x++){
  if(r==0||r==4){s+=(x==0||x==L-1)?'.':'k';continue}
  if(x==0){s+=(r==1||r==3)?'t':'k';continue}
  if(x==L-1){s+=r==2?'k':'h';continue}
  if(f.bed&&x<=f.bed){s+=(x==f.bed||r==1||r==3)?'D':'D';continue}
  if(x>=f.win[0]&&x<=f.win[1]){s+=(x==f.win[0]||x==f.win[1])?'w':'d';continue}
  s+='b'}rows.push(s)}
 return rows}
function carSprite(frame,color){
 const key=frame+color;if(CSPR[key])return CSPR[key];
 const f=FRAMES[frame],rows=carRows(f),cv=document.createElement('canvas');cv.width=f.len;cv.height=5;const g=cv.getContext('2d');
 const pal={t:'#ff2e3b',k:'#14121c',b:color,d:mix(color,'#000000',.35),w:'#9fe6ff',h:'#ffe066',D:'#2a2733'};
 rows.forEach((r,j)=>{for(let i=0;i<r.length;i++){if(r[i]=='.')continue;g.fillStyle=pal[r[i]];g.fillRect(i,j,1,1)}});
 return CSPR[key]=cv}
function drawCar(g,c,frame,color,player,t){
 const spr=carSprite(frame,color),x=Math.round(c.x),y=Math.round(c.y);
 g.save();g.translate(x,y);g.rotate(c.ang+(c.spin&&c.mist>0?c.mist*9:0));g.globalAlpha=.28;g.fillStyle=color;g.fillRect(-Math.floor(spr.width/2)-2,-4,spr.width+4,8);g.globalAlpha=.18;g.fillRect(-Math.floor(spr.width/2)-3,-5,spr.width+6,10);g.globalAlpha=1;g.drawImage(spr,-Math.floor(spr.width/2),-2);if(c.nosT>0){const fl=Math.floor(t*30)%2;g.fillStyle='#2ee6ff';g.fillRect(-Math.floor(spr.width/2)-4-fl,-1,4+fl,3);g.fillStyle='#ffffff';g.fillRect(-Math.floor(spr.width/2)-3,0,2+fl,1);g.globalAlpha=.4;g.fillStyle='#2ee6ff';g.fillRect(-Math.floor(spr.width/2)-8,-2,8,5)}g.globalAlpha=.35;g.fillStyle='#fff6c0';g.globalAlpha=.35;g.fillRect(Math.floor(spr.width/2),-2,4,1);g.fillRect(Math.floor(spr.width/2),1,4,1);g.globalAlpha=1;g.restore();
 if(c.mist>0&&!c.spin&&Math.floor(t*8)%2){g.fillStyle='#ff5a5a';g.fillRect(x-1,y-9,2,4);g.fillRect(x-1,y-4,2,1)}
 if(player){g.fillStyle='#ffa12b';const b=Math.round(Math.sin(t*6));g.fillRect(x-2,y-9+b,5,1);g.fillRect(x-1,y-8+b,3,1);g.fillRect(x,y-7+b,1,1)}}
function drawRace2(R,t){
 if(!R.tr.bg)R.tr.bg=drawBg(R.tr);
 const g=$('#rc').getContext('2d');g.imageSmoothingEnabled=false;
 const Z=window.ZOOM||1,pl=R.cars.find(c=>c.isP);if(!R.cam)R.cam={x:pl.x,y:pl.y};
 const k=R.go?.18:1;R.cam.x+=(pl.x-R.cam.x)*k;R.cam.y+=(pl.y-R.cam.y)*k;
 const vw=W/Z,vh=H/Z,ox=Z==1?0:Math.round(clamp(R.cam.x-vw/2,0,W-vw)),oy=Z==1?0:Math.round(clamp(R.cam.y-vh/2,0,H-vh));
 g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,W,H);g.setTransform(Z,0,0,Z,-ox*Z,-oy*Z);g.drawImage(R.tr.bg,0,0);
 for(const c of R.cars.slice().sort((a,b)=>a.y-b.y)){
  const fr=c.e.frame||['hatch','gti','muscle','wedge'][(c.e.id.charCodeAt(1)||0)%4];
  if(c.v>12&&R.tr.dirt[Math.floor((((c.p%R.tr.L)+R.tr.L)%R.tr.L)/R.tr.ds)%R.tr.N]){g.fillStyle='#c8a064aa';g.fillRect(Math.round(c.x-Math.cos(c.ang)*6)-1,Math.round(c.y-Math.sin(c.ang)*6)-1,3,3)}
  drawCar(g,c,fr,c.e.color,c.isP,t)}
 for(const s of R.sparks){g.globalAlpha=Math.max(0,s.t*2);g.fillStyle=s.c;g.font='8px Saira,sans-serif';g.textAlign='center';g.fillText(s.txt,s.x,s.y);g.globalAlpha=1}
 g.setTransform(1,0,0,1,0,0);
 if(!R.go){const n=Math.ceil(R.cd);g.fillStyle='#000a';g.fillRect(88,60,80,40);for(let i=0;i<3;i++){g.fillStyle=(3-i)>=n&&n<=3?(n==1?'#7be08a':'#ff5a5a'):'#3a2a2a';g.fillRect(98+i*22,68,14,14)}
  g.fillStyle='#f1efe6';g.font='10px Saira,sans-serif';g.textAlign='center';g.fillText(n>3?'GET READY':n==1?'GO!':'...',128,95)}
}
/* smooth vector track map */
const TCOL={city:['#ff2e93','#2ee6ff'],circuit:['#ff2e93','#2ee6ff'],final:['#ff2e93','#ffa12b'],end:['#ffb25a','#5ad0ff']};
function trackPath(g,tr,f){g.beginPath();for(let i=0;i<=tr.N;i++){const k=i%tr.N,p=f(tr.x[k],tr.y[k]);i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1])}g.closePath()}
/* track map: a lit road seen from above, no frame */
function drawMap(cv,tr){const g=cv.getContext('2d'),w=cv.width,h=cv.height;let a=1e9,b=1e9,c=-1e9,d=-1e9;for(let i=0;i<tr.N;i++){a=Math.min(a,tr.x[i]);c=Math.max(c,tr.x[i]);b=Math.min(b,tr.y[i]);d=Math.max(d,tr.y[i])}const pd=w*.09,s=Math.min((w-2*pd)/(c-a),(h-2*pd)/(d-b)),f=(x,y)=>[(x-(a+c)/2)*s+w/2,(y-(b+d)/2)*s+h/2];g.clearRect(0,0,w,h);g.lineJoin=g.lineCap='round';
 trackPath(g,tr,f);g.shadowColor='#ff8a1e';g.shadowBlur=w*.07;g.strokeStyle='#ffa12b';g.lineWidth=w*.042;g.stroke();g.shadowBlur=0;g.strokeStyle='#fff3df';g.lineWidth=w*.018;g.stroke();
 const t=tr.th[0],p=f(tr.x[0],tr.y[0]);g.save();g.translate(p[0],p[1]);g.rotate(t);const q=w*.022;for(let i=0;i<4;i++)for(let k=0;k<2;k++){g.fillStyle=(i+k)%2?'#fff':'#0b0d12';g.fillRect((k-1)*q,(i-2)*q,q,q)}g.restore()}
/* race view: 3D when WebGL is available, flat fallback otherwise */
let G3OK=false;
function view3(){return G3OK}
function sizeOf(){const v=$('#rv');return[v.clientWidth,v.clientHeight]}
function drawRace(R,t,sim){const[w,h]=sizeOf(),d=Math.min(window.devicePixelRatio||1,2);
 if(G3OK&&!G3.frame(R,t,w,h,Math.min(d,Math.sqrt((matchMedia('(pointer:coarse)').matches?86e4:16e5)/(w*h))),sim||1)){G3OK=false;$('#rc').hidden=false}
 if(!G3OK)drawRace2(R,t);overlay(R,w,h,d)}
function overlay(R,w,h,d){const cv=$('#ro'),W2=Math.round(w*d),H2=Math.round(h*d);if(cv.width!=W2||cv.height!=H2){cv.width=W2;cv.height=H2}const g=cv.getContext('2d');g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,w,h);if(R.meet)return;
 if(G3OK){g.font=(isNG()?'':'italic ')+'700 13px Saira,sans-serif';g.textAlign='center';g.textBaseline='middle';const mode=G3.getMode(),used=[];for(const q of G3.tags().sort((a,b)=>a.d-b.d)){if(q.z>1||q.d>(mode=='map'?999:75)||q.x<-.05||q.x>1.05||q.y<.02||q.y>1)continue;const isP=q.c.isP;if(isP&&mode=='chase')continue;let x=q.x*w,y=Math.max(16,q.y*h-8);const n=isP?'YOU':q.c.isM?q.c.e.name.split(' ')[0]:BNK[q.c.e.id]?BNK[q.c.e.id]:q.c.e.name.split(' ').pop(),tw=g.measureText(n).width+22;for(let k=0;k<4;k++)for(const o of used)if(Math.abs(o[0]-x)<(o[2]+tw)/2+2&&Math.abs(o[1]-y)<19)y=o[1]-20;used.push([x,y,tw]);g.globalAlpha=Math.min(1,(mode=='map'?9:(80-q.d)/14))*.95;
   g.fillStyle='#0b0d12cc';g.beginPath();g.roundRect(x-tw/2,y-9,tw,18,3);g.fill();g.fillStyle=tagC(q.c.e);g.beginPath();g.arc(x-tw/2+9,y,3.6,0,7);g.fill();g.fillStyle=isP?(isNG()?'#6ff0e0':'#ffa12b'):'#f1efe6';g.fillText(n,x+5,y+.5);if(isP){g.fillStyle=isNG()?'#6ff0e0':'#ffa12b';g.beginPath();g.moveTo(x-5,y+10);g.lineTo(x+5,y+10);g.lineTo(x,y+16);g.fill()}g.globalAlpha=1}}
 /* rev counter: speed, gear, revs and the nitro bottle in one dial */
 if(G3OK&&G3.getMode()!='map'){const ng=isNG(),IT=ng?'':'italic ',pl=R.cars.find(c=>c.isP),wd=w>900&&h>520,q=wd?Math.min(84,h*.1):Math.min(46,w*.112),x=w-q-(wd?30:w>h&&h<520?326:14),y=h-q-(wd?24:12),kmh=R.go?pl.v*5.4:0,GR=[0,46,84,124,166,212,300];let gi=1;while(gi<6&&kmh>GR[gi])gi++;
  const rv0=R.go?.32+.62*clamp((kmh-GR[gi-1]*.62)/(GR[gi]-GR[gi-1]*.62),0,1):.3+.35*Math.max(0,Math.sin(R.cd*5.5));R.rv=(R.rv||.2)+(rv0-(R.rv||.2))*.22;
  const a0=Math.PI*.78,a1=Math.PI*2.05,A=f=>a0+(a1-a0)*f;g.save();const bg=g.createRadialGradient(x,y,q*.2,x,y,q*1.12);bg.addColorStop(0,'#07090ee0');bg.addColorStop(.82,'#07090ec8');bg.addColorStop(1,'#07090e00');g.fillStyle=bg;g.beginPath();g.arc(x,y,q*1.12,0,7);g.fill();
  g.lineCap='butt';g.lineWidth=q*.13;g.strokeStyle='#ffffff1c';g.beginPath();g.arc(x,y,q*.88,A(0),A(1));g.stroke();if(!ng){g.strokeStyle='#ff3b2e88';g.beginPath();g.arc(x,y,q*.88,A(.86),A(1));g.stroke()}
  g.shadowColor=g.strokeStyle=R.rv>.86?ng?'#b58bff':'#ff4a2e':ng?'#6ff0e0':'#7ee6ff';g.shadowBlur=9;g.beginPath();g.arc(x,y,q*.88,A(0),A(R.rv));g.stroke();g.shadowBlur=0;
  g.strokeStyle='#dfe8ee';g.lineWidth=1.4;for(let i=0;i<=(ng?-1:8);i++){const a=A(i/8),c=Math.cos(a),s=Math.sin(a);g.beginPath();g.moveTo(x+c*q*.76,y+s*q*.76);g.lineTo(x+c*q*.66,y+s*q*.66);g.stroke()}
  {const a=A(R.rv),c=Math.cos(a),s=Math.sin(a);if(ng){g.fillStyle='#fff';g.beginPath();g.arc(x+c*q*.88,y+s*q*.88,q*.1,0,7);g.fill()}else{g.strokeStyle='#ff8a1e';g.lineWidth=2.6;g.lineCap='round';g.beginPath();g.moveTo(x+c*q*.42,y+s*q*.42);g.lineTo(x+c*q*.84,y+s*q*.84);g.stroke()}}
  g.textAlign='center';g.textBaseline='middle';g.fillStyle=ng?'#6ff0e0':'#ffa646';g.font=IT+'800 '+Math.round(q*(ng?.25:.42)*.86)+'px Saira,sans-serif';g.fillText(ng?R.go?'Thrust '+gi:'Hold':R.go?gi:'N',x,y-q*.2);g.fillStyle='#fff';g.font=IT+'800 '+Math.round(q*(ng?.46:.62)*.86)+'px Saira,sans-serif';g.fillText(Math.round(ng?kmh*12:kmh).toLocaleString('en-AU'),x+(ng?0:q*.08),y+q*.24);g.fillStyle='#9fb0bc';g.font=IT+'800 '+Math.round(q*.27*.86)+'px Saira,sans-serif';g.fillText('km/h',x+(ng?0:q*.1),y+q*.62);
  const nf=pl.nosT>0?pl.nosT/(pl.nosD||1):pl.nosM/2;g.lineWidth=q*.09;g.lineCap='round';g.strokeStyle='#ffffff18';g.beginPath();g.arc(x,y,q*1.06,A(0),A(.62));g.stroke();if(nf>.01){g.strokeStyle=pl.nosT>0||pl.nosM>=1?'#4dffb0':'#2ea6ff';g.shadowColor=g.strokeStyle;g.shadowBlur=pl.nosT>0||pl.nosM>=1?10:0;g.beginPath();g.arc(x,y,q*1.06,A(0),A(.62*nf));g.stroke()}g.restore()}
 /* mini map */
 if(G3OK&&G3.getMode()!='map'){const big=w>900&&h>520,mw=big?200:Math.min(112,w*.27),mh=mw*H/W,mx=w-mw-(big?26:9),my=big?22:12,s=mw/W,f=(x,y)=>[mx+x*s,my+y*s];g.lineJoin='round';trackPath(g,R.tr,f);g.strokeStyle='#0009';g.lineWidth=7;g.stroke();g.strokeStyle='#e8e4ff';g.lineWidth=2.6;g.stroke();
  for(const c of R.cars.slice().sort((a,b)=>a.isP-b.isP)){const p=f(c.x,c.y);g.fillStyle='#000';g.beginPath();g.arc(p[0],p[1],c.isP?5.6:4.4,0,7);g.fill();g.fillStyle=c.isP?'#ffa12b':c.isM?'#ffe0ae':tagC(c.e);g.beginPath();g.arc(p[0],p[1],c.isP?4.2:3.1,0,7);g.fill()}}
 /* start lights */
 if(!R.go&&!R.meet){const n=Math.ceil(R.cd),x=w/2,y=h*.2;g.fillStyle='#0b0a12e6';g.beginPath();g.roundRect(x-62,y-23,124,46,5);g.fill();for(let i=0;i<3;i++){const on=(3-i)>=n&&n<=3;g.fillStyle=on?'#ff3b4a':'#2c2433';g.shadowColor='#ff3b4a';g.shadowBlur=on?18:0;g.beginPath();g.arc(x-38+i*38,y,13,0,7);g.fill();g.shadowBlur=0}}
 else if(R.go&&R.t<1.1){g.globalAlpha=1-Math.max(0,R.t-.6)/.5;g.font='italic 900 72px Saira,sans-serif';g.textAlign='center';g.textBaseline='middle';g.lineWidth=9;g.lineJoin='round';g.strokeStyle='#0b0d12';g.strokeText('GO!',w/2,h*.24);g.fillStyle='#ffa12b';g.fillText('GO!',w/2,h*.24);g.globalAlpha=1}}
