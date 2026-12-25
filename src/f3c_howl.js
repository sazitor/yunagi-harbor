/* ==================== the Minotaur's entrance, and the howl that calls the shadows in ==================== */
/* a shadow on its way: a low tatter of the dark that slides over the ground, then stands up as a foe */
const CALLS=[],TATTER=[];
function newTatter(){const u={uK:{value:1},uF:{value:0}},m=smoke(new THREE.SphereGeometry(1,20,14).scale(.62,.42,1.5),TATTER.length*.7+1,u);m.renderOrder=5;m.frustumCulled=false;scene.add(m);hideInMirror.push(m);const q={m,u};TATTER.push(q);return q}
function callShade(kind,n,delay=0,from){
  if(n<0)return;
  let q=TATTER.find(t=>!t.busy);
  if(!q)q=newTatter();
  const x=NAV.X[n],y=NAV.Y[n],z=NAV.Z[n];sendTatter(q,kind,n,delay,x,y,z,from)}
/* some only feed the one that called: they reach its feet and are gone */
function feed(x,y,z,from,delay){let q=TATTER.find(t=>!t.busy);if(!q){q=newTatter()}sendTatter(q,null,-1,delay,x,y,z,from)}
function sendTatter(q,kind,n,delay,x,y,z,from){
  q.busy=true;q.m.visible=false;const a=from??Math.random()*6.283,r=6.5+Math.random()*2.5;
  CALLS.push({q,kind,n,t:-delay,ax:x+Math.sin(a)*r,az:z+Math.cos(a)*r,x,y,z,w:(Math.random()<.5?-1:1)*1.6});
}
function stepCalls(dt){
  for(let i=CALLS.length-1;i>=0;i--){
    const c=CALLS[i],m=c.q.m;c.t+=dt;if(c.t<0)continue;
    const k=Math.min(1,c.t/1.25),e=k*k*(3-2*k),px=m.position.x,pz=m.position.z,dx=c.x-c.ax,dz=c.z-c.az,s=Math.sin(e*PIf)*c.w/Math.hypot(dx,dz);
    m.position.set(c.ax+dx*e-dz*s,c.y+.28+.1*Math.sin(c.t*11),c.az+dz*e+dx*s);
    if(m.visible)m.rotation.y=Math.atan2(m.position.x-px,m.position.z-pz);
    m.visible=true;c.q.u.uK.value=sst(0,.15,k);c.q.u.uF.value=.12*k;
    if(Math.random()<dt*46)burst(m.position.x,c.y+.15,m.position.z,2,.7,[.5,.3,1.7],.06,.8,-1);
    if(k>=1){m.visible=false;c.q.busy=false;CALLS.splice(i,1);if(c.kind){place(c.kind,c.n);const f=E.at(-1);if(f)f.called=1;star(c.x,c.y+1,c.z,1.5,[.7,.45,2.1],.3)}else burst(c.x,c.y+.2,c.z,10,1.6,[.5,.3,1.7],.07,.7,-2.4)}
  }
}
/* both axes can be left standing in the ground */
const PLANTED=[];
function plantAxe(e,a){
  const g=G_();a.ax.updateWorldMatrix(true,false);g.matrixAutoUpdate=false;g.matrix.copy(a.ax.matrixWorld);
  g.add(new THREE.Mesh(AXG,e.m.F.iron),new THREE.Mesh(AXG,e.m.F.line));scene.add(g);PLANTED.push({g,a});a.ax.visible=false;
  const p=a.tip.getWorldPosition(new V3()),y=e.y;
  BT.shake=1.25;buzz(60);sfx('thud',1.6);sfx('hit');sfx('clang',.45);ring3([p.x,y,p.z],[1.3,.7,.35]);crackAt(p.x,y,p.z,1.7);pebbles(p.x,y,p.z,1.3);BT.jp=1.5;BT.jt=0;
  burst(p.x,y+.08,p.z,46,5,[1.7,1.2,.7],.07,.8,7);burst(p.x,y+.1,p.z,26,2.2,[.6,.52,.44],.13,1.4,1.1);
}
function takeAxes(){for(const{g,a}of PLANTED){scene.remove(g);a.ax.visible=true}PLANTED.length=0}
function clearCalls(){takeAxes();for(const c of CALLS){c.q.m.visible=false;c.q.busy=false}CALLS.length=0;for(const o of CRK){o.t=9;o.m.visible=false}if(PEB){for(const q of PEB.L)q.t=9;PEB.m.visible=false}}
/* the howl itself: breath drawn in, then let go. q runs 0..1 while breathing in, t is the time since it broke out */
function howlPose(e,m,q,t,armed){
  const out=t>=0,s0=out?Math.sin(U.uT.value*38)*.03:0;
  for(const a of m.arms){
    if(!out){a.gT.set(a.s*mix(.95,.55,q),mix(1.35,1.0,q),mix(.4,.75,q));a.gD.set(a.s*.3,-.6,.6);a.gE.set(0,-1,0)}
    else{a.gT.set(a.s*(1.5+s0),armed?2.1:1.75+s0,-.25);a.gD.set(a.s*.8,armed?.6:.15,-.15);a.gE.set(a.s*.6,-.75,0)}}
  return out?{by:1.66+s0*.6,pit:-.32,hd:-.34,k:17}:{by:mix(1.42,1.02,q),pit:mix(.12,.62,q),hd:mix(0,.3,q),k:6};
}
function howlFx(e,m,t,dt){
  if(!e.hwl){e.hwl=1;e.pulse=0;sfx('roar',1.3);sfx('rumble');BT.shake=1.7;buzz(160)}
  BT.shake=Math.max(BT.shake,.75*(1-sst(.9,1.7,t)));e.flare=1-sst(1.2,1.9,t);
  if((e.pulse-=dt)<0&&t<1.3){e.pulse=.42;ring3([e.x,e.y,e.z],[1.9,.45,.25]);const p=m.hd.getWorldPosition(new V3());burst(p.x+Math.sin(e.a)*.5,p.y+.1,p.z+Math.cos(e.a)*.5,26,6,[.5,.42,.46],.16,.9,-.4)}
}
/* ---------- it walks out of the dark in the doorway ---------- */
async function bullCome(quick){
  const ok=()=>BT.on&&!BT.over,z=TZ,X=TX+7,END=X+3.6;
  BT.phase='wait';BT.queue=[];BT.seen=1;hud();
  const e=raise('bull',TX+4.3,0,z),m=e.m;e.st='rise';e.a=PIf/2;e.hw=16;
  if(quick){e.x=TX+10.8;e.st='chase';e.cd=1.2;e.hw=0;BT.phase='fight';hud();return}
  root.classList.add('cine');guard=false;act.m=null;me.v.set(0,0,0);sfx('rumble');
  // the dark comes out with it, and tears away as it walks
  const u={uK:{value:1},uF:{value:0}},veil=[[1.25,2.1,1.2,1],[1.6,2.5,1.5,2.2]].map(([a,b,c,s])=>{const o=smoke(new THREE.SphereGeometry(1,30,24).scale(a,b,c).translate(0,1.7,0),s,u);o.renderOrder=5;m.g.add(o);hideInMirror.push(o);return o});
  const shot=(d,a,b,p,q,f)=>{cut={t:0,d,a:[X+a[0],a[1],z+a[2]],b:[X+b[0],b[1],z+b[2]],p:[X+p[0],p[1],z+p[2]],q:[X+q[0],q[1],z+q[2]],f}};
  for(const o of m.halo)o.material.depthTest=false;
  let t=0,n=0,done=false,sp=0;const at=(k,f)=>{if(n==k){n++;f()}};
  shot(2.8,[5.4,.5,1.0],[4.4,.6,.6],[-.6,2.1,0],[-.4,2.3,0],40);
  e.ctl=(e,dt)=>{
    t+=dt;e.a=PIf/2;
    // eyes first, still inside
    if(t>.55)at(0,()=>{sfx('glint');BT.shake=.5});
    if(t>2.7)at(1,()=>shot(3.3,[7.0,.45,-2.5],[7.7,.75,-2.1],[.6,2.0,0],[3.2,2.1,0],46));
    const go=e.x<END&&t>.9;sp+=((go?1.35:0)-sp)*damp(go?3:7,dt);e.x+=sp*dt;e.vx=sp;e.vz=0;
    u.uK.value=1-sst(X+.6,X+3.3,e.x);u.uF.value=0;if(e.x>X+1.2&&m.halo[0].material.depthTest==false)for(const o of m.halo)o.material.depthTest=true;m.halo.forEach(o=>o.material.opacity=sst(.55,.95,t));if(e.x>X&&Math.random()<dt*50*u.uK.value)burst(e.x-.4,.4+Math.random()*2.6,e.z+rrR(-1,1),2,.9,[.4,.26,1.5],.09,1.2,-.7,[-1.4,0]);
    const T=t-6.3;
    if(T>-.25)at(2,()=>shot(2.9,[7.5,.34,2.6],[7.0,.42,2.2],[3.9,1.25,.2],[3.9,1.5,0],52));
    if(T<0){for(const a of m.arms){a.gT.set(a.s*1.0,1.2,-.02);a.gD.set(a.s*.25,-.42,-.5);a.gE.set(0,-1,.1)}
      if(sp>.6&&Math.random()<dt*24)for(const a of m.arms){const p=a.tip.getWorldPosition(new V3());burst(p.x,.06,p.z,1,1.6,SPARK,.035,.35,6)}
      return{by:1.38,pit:.24,hd:-.04}}
    if(T<2.6){let k=7;m.arms.forEach((a,i)=>{const q=T-i*1.05,down=q>.62;if(q<0){a.gT.set(a.s*1.0,1.2,-.02);a.gD.set(a.s*.25,-.42,-.5);a.gE.set(0,-1,.1)}else{a.gT.set(a.s*1.02,down?1.24:2.15,.72);a.gD.set(a.s*.06,-1,.04);a.gE.set(0,0,1);if(down&&q<.9)k=30;if(q>.76&&a.ax.visible)plantAxe(e,a)}});
      if(T>1.9)at(3,()=>say('ミノタウロス'));
      const h=Math.max(sst(.62,.78,T)*(1-sst(.95,1.15,T)),sst(1.67,1.83,T)*(1-sst(2.0,2.4,T)));return{by:1.42-.22*h,pit:.1+.34*h,hd:-.1,k}}
    const H=T-2.6;
    if(H>0)at(4,()=>{shot(3.6,[6.9,.55,-.5],[11.4,2.3,-.7],[3.4,2.0,0],[3.4,1.5,0],56);sfx('rise')});
    if(H>.95)at(5,()=>{for(const[i,[x,y]]of[[2.0,-2.3],[2.0,2.3],[5.4,-2.5]].entries())callShade(i==2?'twin':'shade',navAt(X+x,z+y,0),.1+i*.28,[PIf*1.0,0,PIf*.72][i]);for(let i=0;i<11;i++)feed(e.x+rrR(-.3,.5),0,e.z+rrR(-.6,.6),PIf*(.1+.08*i),i*.12+rrR(0,.1))});
    if(H>.95)howlFx(e,m,H-.95,dt);
    if(H>3.7)done=true;
    return howlPose(e,m,Math.min(1,H/.9),H-.95,false)};
  while(!done&&ok())await sleep(40);
  for(const o of veil){m.g.remove(o);hideInMirror.splice(hideInMirror.indexOf(o),1)}
  if(!ok())return;
  takeAxes();sfx('clang',.7);endCut();e.ctl=null;e.hwl=0;e.vx=0;e.st='chase';e.t=0;e.cd=1.1;for(const f of E)if(f.called)f.cd=Math.max(f.cd,1.8);
  me.yaw=Math.atan2(me.p.x-e.x,me.p.z-e.z);HERO.a=me.yaw;HERO.cy=null;BT.phase='fight';hud();bossUI(e);hint('突進は横へ転がり、壁にぶつける。\n雄叫びは影を呼ぶが、その間は隙だらけ',6500);
}
/* ---------- eyes that burn red, seen even through the dark ---------- */
let EYET;function redEyes(hd){
  if(!EYET){const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.18,'rgba(255,255,255,.55)');r.addColorStop(.5,'rgba(255,255,255,.13)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,64,64);EYET=new THREE.CanvasTexture(c)}
  return[-1,1].map(s=>{const m=new THREE.SpriteMaterial({map:EYET,color:new THREE.Color(2.6,.1,.04),blending:THREE.AdditiveBlending,transparent:true,depthWrite:false}),o=new THREE.Sprite(m);o.position.set(s*.125,.118,.325);o.scale.setScalar(.42);o.renderOrder=6;hd.add(o);return o});
}
function burnEyes(e,m,dt,rg){
  const T=U.uT.value,k=(rg?1.5:1)+(e.flare||0)*.55+.12*Math.sin(T*(rg?17:3.1));
  for(const o of m.halo){o.scale.setScalar(.40*k);o.material.color.setRGB(2.6*k,.1*k,.04*k);o.visible=e.st!='die';
    // a moving eye leaves a short red line in the air
    const p=o.getWorldPosition(v1),q=o.userData.p||(o.userData.p=p.clone()),d=p.distanceTo(q);if(d>.035&&d<1.5&&e.st!='die'){const n=Math.min(4,Math.ceil(d/.05));for(let i=0;i<n;i++)burst(mix(q.x,p.x,i/n),mix(q.y,p.y,i/n),mix(q.z,p.z,i/n),1,.04,[1.7,.06,.02],.075,.38,0)}q.copy(p)}
}
/* ---------- weight: every step drives the ground down ---------- */
let CRKT,PEB;const CRK=[];
function crackTex(){const c=document.createElement('canvas');c.width=c.height=512;const g=c.getContext('2d');g.fillStyle='#000';g.fillRect(0,0,512,512);g.scale(2,2);let s=77;const R=()=>(s=(s*16807)%2147483647)/2147483647;g.lineCap='round';
  const go=(x,y,a,L,w)=>{g.lineWidth=w;g.strokeStyle='rgba(255,255,255,'+Math.min(1,.45+w*.16)+')';g.beginPath();g.moveTo(x,y);for(let i=0;i<4;i++){a+=(R()-.5)*.9;x+=Math.cos(a)*L/4;y+=Math.sin(a)*L/4;g.lineTo(x,y);if(R()<.4&&w>1.2)go(x,y,a+(R()<.5?-1:1)*(.5+R()*.6),L*.5,w*.6);g.moveTo(x,y)}g.stroke()};
  for(let i=0;i<11;i++)go(128,128,i/11*6.283+R()*.4,62+R()*58,3.6-R()*1.5);
  const d=g.createRadialGradient(128,128,0,128,128,58);d.addColorStop(0,'rgba(255,255,255,.6)');d.addColorStop(.45,'rgba(255,255,255,.2)');d.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=d;g.fillRect(0,0,256,256);return new THREE.CanvasTexture(c)}
function crackAt(x,y,z,r){if(!CRKT)CRKT=crackTex();let o=CRK.length<8?null:CRK.reduce((a,b)=>a.t>b.t?a:b);
  if(!o){const m=new THREE.Mesh(new THREE.PlaneGeometry(2,2).rotateX(-PIf/2),new THREE.MeshBasicMaterial({alphaMap:CRKT,color:0x07060a,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3}));m.renderOrder=1;scene.add(m);o={m};CRK.push(o)}
  o.t=0;o.m.visible=true;o.m.position.set(x,y+.025,z);o.m.rotation.y=Math.random()*6.283;o.r=r}
/* loose stones jump and roll */
function pebbles(x,y,z,p){
  if(!PEB){const m=new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1,0),new THREE.MeshStandardMaterial({color:0xa89c8a,roughness:.95,emissive:0x3a3126,emissiveIntensity:.55}),48);m.frustumCulled=false;m.userData.keep=1;scene.add(m);PEB={m,i:0,L:Array.from({length:48},()=>({t:9})),o:new THREE.Object3D()}}
  for(let k=0;k<Math.round(13*p);k++){const q=PEB.L[PEB.i=(PEB.i+1)%48],a=Math.random()*6.283,r=.35+Math.random()*1.7;Object.assign(q,{t:0,x:x+Math.sin(a)*r,z:z+Math.cos(a)*r,y,vx:Math.sin(a)*.9*Math.random()*p,vz:Math.cos(a)*.9*Math.random()*p,vy:(1.7+Math.random()*2.4)*Math.min(1.3,p)*(1.15-r*.25),s:.022+Math.random()*.04,w:3+Math.random()*12})}}
function stepGround(dt){
  for(const o of CRK)if(o.m.visible){o.t+=dt;o.m.scale.setScalar(o.r*(.45+.55*sst(0,.09,o.t)));o.m.material.opacity=.85*(1-sst(3.2,5.5,o.t));if(o.t>5.5)o.m.visible=false}
  if(PEB){let live=0;PEB.L.forEach((q,i)=>{const O=PEB.o;if(q.t<3.2){live=1;q.t+=dt;q.vy-=11*dt;q.y0??=0;const g=q.g??(q.g=q.y);q.y+=q.vy*dt;if(q.y<g+q.s*.6){q.y=g+q.s*.6;q.vy=Math.abs(q.vy)>.6?-q.vy*.34:0;q.vx*=.55;q.vz*=.55}q.x+=q.vx*dt;q.z+=q.vz*dt;O.position.set(q.x,q.y,q.z);O.rotation.set(q.t*q.w*(q.vy?1:0),i,0);O.scale.setScalar(q.s*(1-sst(2.4,3.2,q.t)))}else{q.g=undefined;O.scale.setScalar(0)}O.updateMatrix();PEB.m.setMatrixAt(i,O.matrix)});PEB.m.visible=!!live;PEB.m.instanceMatrix.needsUpdate=true}}
/* p = 1 is a full step close by */
function stomp(x,y,z,p){
  BT.jp=Math.max(p,(BT.jp||0)*Math.exp(-(BT.jt||0)*6));BT.jt=0;BT.shake=Math.max(BT.shake,.95*p);sfx('thud',1.35*p);if(p>.8)sfx('rumble',.5);buzz(28);
  crackAt(x,y,z,1.25*p);pebbles(x,y,z,p);ring3([x,y,z],[.85*p,.6*p,.4*p]);
  for(let i=0;i<16;i++){const a=i/16*6.283;burst(x+Math.sin(a)*.4,y+.08,z+Math.cos(a)*.4,1,.7,[.62,.54,.45],.13,1.1,.5,[Math.sin(a)*2.6*p,Math.cos(a)*2.6*p])}
}
/* the whole view drops and springs back */
function jolt(raw){if(BT.jt==null||BT.jt>.8)return 0;BT.jt+=raw;return -.13*BT.jp*Math.exp(-BT.jt*7.5)*Math.cos(BT.jt*36)*(CALM?.25:1)}
