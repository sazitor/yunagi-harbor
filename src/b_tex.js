import * as THREE from 'three';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {ShaderPass} from 'three/addons/postprocessing/ShaderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';

const $=i=>document.getElementById(i), V3=THREE.Vector3;
const clamp=(x,a=0,b=1)=>x<a?a:x>b?b:x, mix=(a,b,t)=>a+(b-a)*t, sst=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
let seed=7; const rnd=()=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const rr=(a,b)=>a+(b-a)*rnd(), pick=a=>a[rnd()*a.length|0];
const lin=h=>{const c=new THREE.Color(h);return[c.r,c.g,c.b]};
const MOBILE=matchMedia('(pointer:coarse)').matches;
/* storage can be missing or throw inside an embedded page */
const LS={get(k){try{return JSON.parse(localStorage.getItem('yunagi.'+k))}catch{return null}},set(k,v){try{v==null?localStorage.removeItem('yunagi.'+k):localStorage.setItem('yunagi.'+k,JSON.stringify(v))}catch{}}};
/* 'run' is set while the picture is on screen and cleared when the page is left. Finding it at start means the phone
   killed the page, nearly always for memory: begin one step lighter each time. */
/* 'boot' is the same mark for a start that never finished; leaving within ten seconds is only impatience */
const CRASHED=!!LS.get('run')||!!LS.get('boot'),TIER=(()=>{let t=clamp(+LS.get('tier')||0,0,2);if(CRASHED&&t<2)LS.set('tier',++t);LS.set('run',null);LS.set('boot',1);return t})();{const t0=Date.now();addEventListener('pagehide',()=>{if(!window.__up&&Date.now()-t0<1e4)LS.set('boot',null)})}
const GFX=MOBILE?[{pr:1.75,sh:2560,sky:1024,aa:4},{pr:1.45,sh:2048,sky:768,aa:4},{pr:1.2,sh:1536,sky:512,aa:2}][TIER]:[{pr:1.75,sh:4096,sky:1536,aa:4},{pr:1.4,sh:3072,sky:1024,aa:4},{pr:1,sh:2048,sky:768,aa:2}][TIER];

/* ---------- procedural textures ---------- */
const PERM=new Uint8Array(512),RV=new Float32Array(256);
for(let i=0;i<256;i++){PERM[i]=i;RV[i]=rnd()}
for(let i=255;i>0;i--){const j=rnd()*(i+1)|0,t=PERM[i];PERM[i]=PERM[j];PERM[j]=t}
for(let i=0;i<256;i++)PERM[i+256]=PERM[i];
const h2=(x,y,s=0)=>RV[PERM[(PERM[(x+s*17)&255]+y)&255]];
function vn(x,y,p,s){const xi=Math.floor(x),yi=Math.floor(y);let fx=x-xi,fy=y-yi;fx=fx*fx*(3-2*fx);fy=fy*fy*(3-2*fy);
  const a=((xi%p)+p)%p,b=(a+1)%p,c=((yi%p)+p)%p,d=(c+1)%p;
  return mix(mix(h2(a,c,s),h2(b,c,s),fx),mix(h2(a,d,s),h2(b,d,s),fx),fy)}
function fbm(u,v,p,o,s=0){let r=0,a=.5,n=0;for(let i=0;i<o;i++){r+=a*vn(u*p,v*p,p,s+i);n+=a;a*=.5;p*=2}return r/n}
let aniso=8;
/* f(u,v,o) fills o=[r,g,b,height,roughness] */
function makeTex(N,metres,str,f){
  const col=new Uint8Array(N*N*4),nor=new Uint8Array(N*N*4),rou=new Uint8Array(N*N*4),H=new Float32Array(N*N),o=[0,0,0,0,0];
  for(let y=0,i=0;y<N;y++)for(let x=0;x<N;x++,i++){f((x+.5)/N,(y+.5)/N,o);
    for(let k=0;k<3;k++)col[i*4+k]=clamp(o[k])*255;col[i*4+3]=255;H[i]=o[3];rou[i*4+1]=clamp(o[4])*255;rou[i*4+3]=255}
  for(let y=0,i=0;y<N;y++)for(let x=0;x<N;x++,i++){
    const dx=(H[y*N+(x+1)%N]-H[y*N+(x+N-1)%N])*str,dy=(H[(y+1)%N*N+x]-H[(y+N-1)%N*N+x])*str,l=1/Math.hypot(dx,dy,1);
    nor[i*4]=127.5-dx*l*127.5;nor[i*4+1]=127.5-dy*l*127.5;nor[i*4+2]=127.5+l*127.5;nor[i*4+3]=255}
  const T=(d,srgb)=>{const t=new THREE.DataTexture(d,N,N);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=aniso;t.repeat.set(1/metres,1/metres);if(srgb)t.colorSpace=THREE.SRGBColorSpace;t.needsUpdate=true;t.onUpdate=()=>{t.image.data=null;t.onUpdate=null};return t};
  return{map:T(col,1),normalMap:T(nor),roughnessMap:T(rou)}}

function worley(u,v,n,jit,s,out){const x=u*n,y=v*n,xi=Math.floor(x),yi=Math.floor(y);let a=9,b=9,id=0;
  for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){const cx=xi+i,cy=yi+j,px=((cx%n)+n)%n,py=((cy%n)+n)%n;
    const dx=cx+.5+(h2(px,py,s)-.5)*jit-x,dy=cy+.5+(h2(px,py,s+3)-.5)*jit-y,d=Math.pow(Math.pow(Math.abs(dx),2.6)+Math.pow(Math.abs(dy),2.6),1/2.6);
    if(d<a){b=a;a=d;id=h2(px,py,s+5)}else if(d<b)b=d}
  out[0]=a;out[1]=b;out[2]=id}

function buildTextures(){const w=[0,0,0],T={};
  T.plaster=makeTex(512,4,5,(u,v,o)=>{const a=fbm(u,v,4,5),b=fbm(u,v,32,3,9),c=fbm(u,v,3,4,20);let l=.86+(a-.5)*.22+(b-.5)*.1;
    const peel=sst(.62,.66,c+.12*(b-.5));l-=peel*.13;const cr=Math.abs(fbm(u,v,5,4,31)-.5);const k=1-sst(0,.008,cr);l-=k*.16*sst(.45,.6,a);
    o[0]=l;o[1]=l*(.985-peel*.03);o[2]=l*(.96-peel*.06);o[3]=b*.35+a*.4-peel*.25-k*.2;o[4]=.86+b*.1});
  T.plin=makeTex(256,3,2,(u,v,o)=>{const a=fbm(u,v,3,4,50),b=fbm(u,v,24,3,55),l=.9+(a-.5)*.12+(b-.5)*.05;o[0]=l;o[1]=l*.99;o[2]=l*.97;o[3]=a*.5+b*.35;o[4]=.88});
  T.stone=makeTex(512,2.4,5,(u,v,o)=>{const R=6,r=Math.floor(v*R),fv=v*R-r,n=3,x=u*n+(r%2)*.5,c=Math.floor(x),fu=x-c,id=h2(c%n,r,4);
    const e=Math.min(fu*2,(1-fu)*2,fv,1-fv)+(fbm(u,v,16,3,2)-.5)*.06,m=sst(.02,.09,e),g=fbm(u,v,8,5,6);const l=mix(.4,.6+id*.16,m)*(.72+g*.5);
    o[0]=l*1.02;o[1]=l*.96;o[2]=l*.86;o[3]=m*.7+g*.35;o[4]=.8+g*.15});
  T.cobble=makeTex(1024,4,7,(u,v,o)=>{const du=(vn(u*8,v*8,8,40)-.5)*.02;worley(u+du,v-du,22,.42,1,w);const e=w[1]-w[0],m=sst(.03,.2,e),g=fbm(u,v,64,3,3),b=fbm(u,v,4,3,8);
    const l=mix(.2,.36+w[2]*.24,m)*(.78+g*.4)*(.85+b*.3),t=w[2]*.12;o[0]=l*(1.02+t);o[1]=l*(.97+t*.4);o[2]=l*(.92-t*.2);o[3]=Math.pow(sst(0,.45,e),.6)*.8+g*.12;o[4]=mix(.9,.55,m)});
  T.slab=makeTex(512,3,4,(u,v,o)=>{const R=4,r=Math.floor(v*R),fv=v*R-r,n=3,x=u*n+(r*.37%1),c=Math.floor(x),fu=x-c,id=h2(((c%n)+n)%n,r,14),g=fbm(u,v,16,4,22),b=fbm(u,v,3,3,12);
    const e=Math.min(fu*1.33,(1-fu)*1.33,fv,1-fv),m=sst(.008,.035,e);const l=mix(.25,.5+id*.12,m)*(.8+g*.3)*(.85+b*.3);o[0]=l*1.04;o[1]=l*.98;o[2]=l*.9;o[3]=m*.6+g*.2;o[4]=.55+g*.25});
  T.roof=makeTex(512,2,9,(u,v,o)=>{const C=9,R=6,c=Math.floor(u*C),fu=u*C-c,r=Math.floor(v*R),fv=v*R-r,id=h2(c,r,9),g=fbm(u,v,16,4,13),cu=.5-.5*Math.cos(fu*6.2832);
    const lip=sst(0,.07,fv),l=(.62+id*.3)*(.65+.35*cu)*(.75+g*.4)*mix(.35,1,lip);const moss=sst(.62,.8,fbm(u,v,4,4,33));
    o[0]=mix(l*.86,l*.5,moss);o[1]=mix(l*.47,l*.46,moss);o[2]=mix(l*.32,l*.3,moss);o[3]=cu*1.1+(1-fv)*.7*lip+g*.15;o[4]=.82});
  T.wood=makeTex(256,1.2,3,(u,v,o)=>{const n=6,c=Math.floor(u*n),f=u*n-c,g=fbm(u*1,v*.12+c*.3,32,3,2),e=sst(0,.06,Math.min(f,1-f)),l=(.62+h2(c,2,3)*.2+g*.3)*mix(.35,1,e);o[0]=l;o[1]=l;o[2]=l;o[3]=e*.6+g*.3;o[4]=.7});
  T.slat=makeTex(256,.7,6,(u,v,o)=>{const f=(v*10)%1,l=.62+.38*f,g=fbm(u,v,16,3,2);o[0]=o[1]=o[2]=l*(.82+g*.3)*mix(.45,1,sst(0,.15,f));o[3]=f;o[4]=.65});
  return T}

const cv=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=aniso;return t};
const SIGNS=['Caffè Luna','Panificio','Libreria','Osteria','Gelateria','Fiori','Antichità','Enoteca','Sartoria','Farmacia','Alimentari','Ceramiche'];
const SIGNC=['#23352f','#5a2320','#22304a','#3b2a1c','#6b3b2a','#2e4230','#40272f','#4a1f2a','#2b2b30','#1f4238','#5b4420','#26333d'];
const signTex=()=>cv(1024,1024,(g,w)=>{SIGNS.forEach((s,i)=>{const x=i%2*512,y=(i>>1)*128;g.fillStyle=SIGNC[i];g.fillRect(x,y,512,128);g.strokeStyle='#d9b778';g.lineWidth=4;g.strokeRect(x+10,y+12,492,104);g.fillStyle='#f0d49a';g.textAlign='center';g.textBaseline='middle';g.font=(i%3==1?'italic ':'')+'62px Georgia,"Times New Roman",serif';g.fillText(s,x+256,y+66)});
  g.fillStyle='#e9dfc8';g.beginPath();g.arc(128,896,124,0,7);g.fill();g.strokeStyle='#2b2420';g.lineWidth=8;g.stroke();g.translate(128,896);for(let i=0;i<12;i++){g.save();g.rotate(i*Math.PI/6);g.fillStyle='#2b2420';g.fillRect(-4,-108,8,i%3?18:32);g.restore()}
  for(const[a,l,b]of[[-.9,62,11],[1.9,92,7]]){g.save();g.rotate(a);g.fillRect(-b/2,-l,b,l+14);g.restore()}
  g.setTransform(1,0,0,1,256,768);g.fillStyle='#1d2622';g.fillRect(0,0,256,256);g.fillStyle='#efe9d8';g.textAlign='center';g.font='italic 34px Georgia,serif';g.fillText('Caffè Luna',128,42);g.font='21px Georgia,serif';[['Espresso','1.20'],['Cappuccino','1.80'],['Cornetto','1.50'],['Cioccolata','2.60'],['Limonata','2.20']].forEach(([n,p],i)=>{g.textAlign='left';g.fillText(n,24,92+i*34);g.textAlign='right';g.fillText(p,232,92+i*34)});
  const pt=(x,sky,sea)=>{g.setTransform(1,0,0,1,x,768);const G=g.createLinearGradient(0,0,0,150);sky.forEach((c,i)=>G.addColorStop(i/(sky.length-1),c));g.fillStyle=G;g.fillRect(0,0,256,256);g.fillStyle=sea;g.fillRect(0,150,256,106)};
  pt(512,['#4f79a8','#c9d3cf','#f0d9ac'],'#3b7286');for(let i=0;i<60;i++){g.fillStyle=i%2?'#7fb0b8aa':'#2a5668aa';g.fillRect(rnd()*250,155+rnd()*95,12+rnd()*30,2)}g.fillStyle='#f6efdf';g.beginPath();g.moveTo(130,70);g.lineTo(130,168);g.lineTo(78,168);g.fill();g.fillStyle='#d98d5a';g.beginPath();g.moveTo(136,84);g.lineTo(136,168);g.lineTo(172,168);g.fill();g.fillStyle='#4a2c1c';g.fillRect(80,172,96,10);
  pt(768,['#e8b27a','#e9c79a','#f3dfb8'],'#8a9a62');['#d9765a','#e8c48f','#c98a76','#e0a368','#ecd9b4'].forEach((c,i)=>{const x=8+i*49,h=70+(i*37%50);g.fillStyle=c;g.fillRect(x,190-h,46,h);g.fillStyle='#a04a2e';g.beginPath();g.moveTo(x-4,190-h);g.lineTo(x+23,172-h);g.lineTo(x+50,190-h);g.fill();g.fillStyle='#3a4a52';for(let k=0;k<4;k++)g.fillRect(x+9+k%2*18,200-h+(k>>1)*28,9,14)})});
/* window interiors: top row four rooms, bottom row two shops */
const SHOPK=[2,1,0,2,1,3,5,2,4,5,1,5];const roomTex=()=>cv(1024,1024,(g)=>{
  for(let i=0;i<4;i++){const x=i*256,G=g.createRadialGradient(x+90+i*25,70,8,x+128,120,230);G.addColorStop(0,'#fff0c4');G.addColorStop(.25,'#ffc271');G.addColorStop(1,'#7a3a14');g.save();g.beginPath();g.rect(x,0,256,256);g.clip();g.fillStyle=G;g.fillRect(x,0,256,256);
    g.fillStyle='#3a1a0a66';if(i==1){for(let k=0;k<7;k++)g.fillRect(x+120+k*15,90+(k*37%22),12,60);g.fillRect(x+112,150,130,7)}if(i==2){g.fillRect(x+60,150,120,10);g.fillRect(x+100,70,50,56)}if(i==3){g.beginPath();g.ellipse(x+170,210,44,60,0,0,7);g.fill()}
    for(const s of[0,1]){for(let k=0;k<6;k++){const cx=s?x+256-k*11-8:x+k*11;g.fillStyle=k%2?'#ffdca8cc':'#e8b67acc';g.fillRect(cx-2,0,12,256)}}g.restore()}
  /* six shops, two per row: 0 books 1 bread 2 bottles 3 flowers 4 clothes 5 jars */
  for(let i=0;i<6;i++){const x=i%2*512,y=256+(i>>1)*256;g.save();g.translate(x,y);g.beginPath();g.rect(0,0,512,256);g.clip();
    const bg=[['#e0a55c','#a05a28','#42200f'],['#f4c67c','#c67c38','#5c2c12'],['#c98c4c','#7a3f26','#2e1512'],['#e8c88c','#8f8048','#36361c'],['#eec493','#a86c4c','#4a2822'],['#dcb070','#8a5c34','#38200f']][i];
    const G=g.createLinearGradient(0,0,0,256);bg.forEach((c,k)=>G.addColorStop(k/2,c));g.fillStyle=G;g.fillRect(0,0,512,256);const q=(k,r,s)=>h2(k+i*31,r,s);
    const shelf=(n,f)=>{for(let r=0;r<n;r++){const Y=(r+1)*236/n+6;g.fillStyle='#3a1b0b';g.fillRect(0,Y,512,7);f(r,Y)}};
    if(i==0)shelf(4,(r,Y)=>{let X=4;for(let k=0;X<505;k++){const w=7+q(k,r,1)*9,H=26+q(k,r,2)*22;if(q(k,r,3)>.1){g.fillStyle=`hsl(${(q(k,r,7)*80+345)%360},${28+q(k,r,5)*28}%,${17+q(k,r,8)*28}%)`;g.fillRect(X,Y-H,w,H);g.fillStyle='#e8c48466';g.fillRect(X+1,Y-H+6,w-2,2)}X+=w+1}});
    if(i==1)shelf(3,(r,Y)=>{for(let k=0;k<11;k++){const X=26+k*46,w=17+q(k,r,1)*6;g.fillStyle=`hsl(${26+q(k,r,2)*8},64%,${32+q(k,r,3)*20}%)`;if(r==0){g.save();g.translate(X,Y-30);g.rotate(.25);g.fillRect(-6,-28,12,58);g.restore()}else{g.beginPath();g.ellipse(X,Y-11,w,13+q(k,r,4)*4,0,0,7);g.fill();g.strokeStyle='#f6d9a088';g.lineWidth=2;for(const d of[-7,1,9]){g.beginPath();g.moveTo(X+d,Y-19);g.lineTo(X+d-5,Y-7);g.stroke()}}}});
    if(i==2)shelf(3,(r,Y)=>{for(let k=0;k<24;k++){const X=8+k*21;g.fillStyle=['#1f3a24','#4a1520','#6b4a18','#20302c'][q(k,r,1)*4|0];g.fillRect(X,Y-40,13,40);g.fillRect(X+4,Y-58,5,20);g.fillStyle='#e6d2a4';g.fillRect(X+1,Y-26,11,13)}});
    if(i==3)for(let r=0;r<3;r++)for(let k=0;k<9;k++){const X=28+k*57+r%2*20,Y=110+r*62;g.fillStyle='#6b6a5c';g.fillRect(X-13,Y,26,34);for(let m=0;m<16;m++){const a=q(m+k*5,r,1)*6.28,d=q(m+k*7,r,2)*27;g.fillStyle=m<6?'#3f5a2a':`hsl(${[345,12,42,300,55][(k+r*2)%5]},62%,${42+q(m,k,3)*24}%)`;g.beginPath();g.arc(X+Math.cos(a)*d,Y-16+Math.sin(a)*d*.75,7,0,7);g.fill()}}
    if(i==4){g.fillStyle='#4a2a1a';g.fillRect(20,62,472,5);for(let k=0;k<15;k++){const X=30+k*31,H=88+q(k,1,2)*46;g.fillStyle=`hsl(${[210,18,38,150,350][q(k,1,3)*5|0]},${18+q(k,1,4)*24}%,${26+q(k,1,5)*32}%)`;g.beginPath();g.moveTo(X+9,66);g.lineTo(X+15,66);g.lineTo(X+26,84);g.lineTo(X+24,66+H);g.lineTo(X,66+H);g.lineTo(X-2,84);g.fill()}g.fillStyle='#5a3420';g.fillRect(0,222,512,34)}
    if(i==5)shelf(3,(r,Y)=>{for(let k=0;k<10;k++){const X=28+k*51;{g.fillStyle=`hsl(${20+q(k,r,1)*40},45%,${28+q(k,r,2)*24}%)`;g.beginPath();g.ellipse(X,Y-20,15,20,0,0,7);g.fill();g.fillStyle='#d8bc88';g.fillRect(X-9,Y-46,18,8)}}});
    for(let k=0;k<3;k++){const cx=90+k*165,L=g.createRadialGradient(cx,20,2,cx,20,64);L.addColorStop(0,'#fffbe8');L.addColorStop(.2,'#fff0c8bb');L.addColorStop(1,'#ffd88a00');g.fillStyle=L;g.fillRect(cx-64,0,128,90)}g.restore()}});
const leafTex=(flower)=>cv(256,256,(g)=>{g.clearRect(0,0,256,256);for(let i=0;i<(flower?46:95);i++){const a=rnd()*6.28,r=Math.sqrt(rnd())*98,x=128+Math.cos(a)*r,y=128+Math.sin(a)*r,l=rr(.6,1);g.save();g.translate(x,y);g.rotate(rnd()*6.28);
    if(flower&&i>9){for(let k=0;k<3;k++){g.rotate(2.09);g.fillStyle=`rgb(${235*l},${70*l+30*rnd()},${140*l+30*rnd()})`;g.beginPath();g.ellipse(0,9,8,12,0,0,7);g.fill()}g.fillStyle='#fff2c0';g.fillRect(-2,-2,4,4)}
    else{g.fillStyle=`rgb(${(95+40*rnd())*l},${(125+30*rnd())*l},${55*l})`;g.beginPath();g.ellipse(0,0,6.5,15,0,0,7);g.fill();g.strokeStyle='#0002';g.beginPath();g.moveTo(0,-13);g.lineTo(0,13);g.stroke()}g.restore()}});

window.__lib=1;clearTimeout(bootTimer);const stage=(m,p)=>{window.__stage=m;$('msg').textContent=m;$('prog').firstChild.style.width=p+'%'};
