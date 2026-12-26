/* ==================== the Hour-eater comes up bare-handed, and draws its four swords out of the dark ==================== */
/* black fire: soot in the middle, violet where it tears. uA strength, uH how tall it burns, uB how wild */
const darkFire=(w,h,seed)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h,1,6).translate(0,h/2,0),new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:{uT:U.uT,uA:{value:0},uH:{value:.6},uB:{value:0},uE:{value:0},s:{value:seed}},
  vertexShader:'varying vec2 q;void main(){q=uv;vec4 c=modelViewMatrix*vec4(0.,position.y,0.,1.);c.x+=position.x*length(modelMatrix[0].xyz);gl_Position=projectionMatrix*c;}',
  fragmentShader:`varying vec2 q;uniform float uT,uA,uH,uB,uE,s;${NOISE}void main(){float x=(q.x-.5)*2.;x+=(fb(vec2(q.y*2.6-uT*1.5+s*7.,s))-.5)*(.45+.7*uB)*q.y*1.5;float H=uH*(1.-.55*x*x);
  float t1=fb(vec2(x*2.3+s*5.,uT*1.25+s)),t2=ns(vec2(x*6.5+s*9.,uT*2.3-q.y*2.));float top=H*(.28+.95*t1+.22*(t2-.5));float n=fb(vec2(x*3.+s*3.,q.y*5.-uT*2.8));float d=min((top-q.y)*1.15,(.93-abs(x))*.8)+(n-.55)*.34*clamp(q.y*3.,0.,1.);
  float a=smoothstep(.0,.17,d);float rim=smoothstep(.24,.03,d)*a;float hole=smoothstep(.60,.80,n)*.45;vec3 c=mix(vec3(.007,.004,.016),mix(vec3(.30,.085,.98),vec3(1.5,.26,.04),uE),clamp(rim*(.25+.9*n)+hole*.35,0.,1.))+mix(vec3(.75,.28,2.0),vec3(2.2,1.1,.3),uE)*pow(clamp(rim*n*1.5,0.,1.),4.)*.55;gl_FragColor=vec4(c,a*uA*(.86-hole)*smoothstep(1.,.88,q.y)*smoothstep(.0,.15,q.y-.05*x*x+.03*n));}`}));m.renderOrder=5;m.frustumCulled=false;return m};
/* the pool the fire stands in, with a dial turning backwards under the surface */
function darkPool(){const m=new THREE.Mesh(new THREE.PlaneGeometry(2,2).rotateX(-Math.PI/2),new THREE.ShaderMaterial({transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-5,polygonOffsetUnits:-5,uniforms:{m:{value:UL.d.material.uniforms.m.value},uT:U.uT,uP:{value:0},uA:{value:1},uK:{value:0}},
  vertexShader:'varying vec2 q;void main(){q=vec2(position.x,-position.z);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec2 q;uniform sampler2D m;uniform float uT,uP,uA,uK;${NOISE}void main(){float r=length(q),a=atan(q.y,q.x);float e=uP*(.80+.22*fb(vec2(a*2.2+3.,uT*.5))+.10*sin(a*7.+uT*1.3));float in_=smoothstep(e,e-.10,r);if(in_<.004)discard;float n=fb(q*4.+vec2(uT*.25,-uT*.18));float c=cos(-uT*.9),s=sin(-uT*.9);vec2 z=mat2(c,-s,s,c)*q/.92;float k=length(z)<1.?texture2D(m,z*.5+.5).r:0.;
  float rim=smoothstep(e-.22,e-.03,r);vec3 col=vec3(.006,.004,.014)+vec3(.12,.04,.42)*n*n*.45+vec3(.62,.21,2.0)*k*(.22+uK*.8)+vec3(.34,.10,1.25)*rim*n*n*1.5;gl_FragColor=vec4(col,in_*uA*(.93-.2*rim));}`}));m.renderOrder=2;m.frustumCulled=false;return m}
/* where each hilt breaks the floor, in the boss's own frame: [side, out, forward, height of the hilt] */
const DRAWAT=[[1,.82,1.95,1.02],[-1,.82,1.95,1.02],[1,2.25,.62,1.16],[-1,2.25,.62,1.16]],DT0={slam:.72,up:[1.45,1.72,1.99,2.26],grip:3.2,rip:4.45,end:6.7};
function handsEmpty(e){for(const w of e.m.SW)w.sw.visible=false}
function drawBegin(e){const m=e.m,D={t:0,n:0,f:[],pool:darkPool(),big:darkFire(5.2,4.6,9.3)};D.pool.position.set(0,.045,1.1);D.pool.scale.setScalar(3.5);m.r.add(D.pool);D.big.position.set(0,.02,1.2);m.r.add(D.big);
  m.SW.forEach((w,i)=>{const[s,x,z,h]=DRAWAT[i],o=w.sw;w.P=new V3(s*x,h,z);w.G=new V3(-s*.07,-1,(i<2?-.10:.05)).normalize();m.r.add(o);aimAt(o,w.G,v4.set(w.s,0,.2));o.position.copy(w.P);o.visible=false;const f=darkFire(1.9,3.0,i+1.7);f.position.set(s*x,.03,z);m.r.add(f);D.f.push(f)});m.us.uDis.value=1.2;return e.draw=D}
/* one frame of the scene. Returns the pose of the body */
function drawStep(e,dt){const D=e.draw,m=e.m,T=DT0,U0=U.uT.value;D.t+=dt;const t=D.t,W=v=>m.r.localToWorld(v.clone()),once=(k,at,f)=>{if(t>=at&&!D[k]){D[k]=1;f()}};let bh,pit,hd,kS=9;m.r.updateMatrixWorld();
  if(t<.5){bh=2.55;pit=-.34;hd=-.4;for(const w of m.SW){w.gT.set(w.s*(.8+.6*w.up),4.0+.2*w.up,.25);w.gD.set(w.s*.2,.95,.1)}}
  else if(t<1.2){bh=1.25;pit=.42;hd=-.1;kS=30;for(const w of m.SW){w.gT.set(w.P.x*.86,.13,w.P.z);w.gD.set(w.s*.9,.1,.4)}}
  else if(t<2.62){bh=mix(1.3,1.95,sst(1.2,1.7,t));pit=mix(.4,.12,sst(1.2,1.7,t));hd=.22;kS=7;m.SW.forEach((w,i)=>{const q=.05*Math.sin(U0*9+i*2);w.gT.set(w.P.x*1.18+w.s*.12,2.05+.3*w.up+q,w.P.z-.15);w.gD.set(w.s*.5,-.15,.8)})}
  else if(t<T.rip){const q=sst(T.grip,T.rip,t),j=q*.035;bh=mix(1.62,1.28,sst(2.7,T.grip,t))+.16*q+Math.sin(U0*71)*j*.5;pit=.34-.10*q;hd=.05+Math.sin(U0*53)*j;kS=t<T.grip?11:60;m.SW.forEach((w,i)=>{w.gT.copy(w.P);w.gT.y+=.17*q+Math.sin(U0*67+i*1.9)*j;w.gT.x+=Math.sin(U0*59+i)*j*.6;w.gD.copy(w.G)})}
  else{const q=t-T.rip;bh=2.6;pit=-.36;hd=-.42;kS=q<.4?17:9;m.SW.forEach(w=>{w.gT.set(w.s*(1.75-.35*w.up),2.75+1.15*w.up,.25);w.gD.set(w.s*(.42-.14*w.up),.92,.04)})}
  once('a',.05,()=>sfx('rise'));
  once('b',T.slam,()=>{const p=W(v1.set(0,.05,1.3));sfx('slam');sfx('orb');BT.shake=Math.max(BT.shake,1.25);BT.jp=1;BT.jt=0;buzz(60);pebbles(p.x,e.y,p.z,.9);for(const w of m.SW){const q=W(v1.set(w.P.x*.86,.1,w.P.z));crackAt(q.x,e.y,q.z,.7)}});
  // the pool spreads from the fists
  const pu=D.pool.material.uniforms,gone=t>T.rip?1-sst(T.rip+.5,T.end-.2,t):1;pu.uP.value=t<T.slam?0:(1-Math.pow(1-clamp((t-T.slam)/1.1),3))*(t>T.rip?1+.25*sst(T.rip,T.rip+.4,t):1);pu.uA.value=gone;pu.uK.value=sst(T.grip,T.rip,t)*1.3*gone;
  let form=0;m.SW.forEach((w,i)=>{const a=T.up[i],u=(t-a)/.26,o=w.sw,f=D.f[i].material.uniforms;
    if(t<T.grip){o.visible=u>0;const k=clamp(u),r=1-Math.pow(1-k,3)*Math.cos(k*4.6);o.position.copy(w.P);o.position.y=w.P.y-1.55*(1-r);if(u>1){const d=Math.exp(-(t-a-.26)*7);o.position.x+=Math.sin((t-a)*46)*.022*d}}
    // black fire gathers before the hilt shows, stands while it is held, and streams off when it is free
    const g=sst(a-.55,a,t);f.uA.value=g*(t<T.rip?1:1-sst(T.rip+.25,T.rip+1.5,t));f.uH.value=(t<a?.25+.35*g:t<T.rip?mix(.95,.60,sst(a+.1,a+.8,t))+.32*sst(T.grip,T.rip,t):1);f.uB.value=t<T.rip?.25+.6*sst(T.grip,T.rip,t):1;D.f[i].scale.set(t>T.rip?1+1.1*sst(T.rip,T.rip+.5,t):1,t>T.rip?1+.5*sst(T.rip,T.rip+.5,t):1,1);
    if(t>a-.5&&t<T.rip&&Math.random()<dt*26){const q=W(v1.set(w.P.x+rrR(-.4,.4),.1,w.P.z+rrR(-.3,.3)));burst(q.x,q.y,q.z,1,.3,[.55,.18,1.9],.075,1.1,-2.4)}
    once('u'+i,a,()=>{const q=W(v1.set(w.P.x,0,w.P.z));sfx('slam',.62+.12*i);sfx('hit');BT.shake=Math.max(BT.shake,.6+.12*i);BT.jp=.6+.1*i;BT.jt=0;buzz(28);crackAt(q.x,e.y,q.z,.85);pebbles(q.x,e.y,q.z,.75);burst(q.x,e.y+.3,q.z,26,3.4,[.7,.22,2.3],.075,.8,5);star(q.x,e.y+w.P.y,q.z,1.0,[.9,.35,2.6],.2)})});
  // shadow turns to steel between the first hilt and the grip
  m.us.uDis.value=t<T.up[0]?1.1:t<T.rip?mix(.86,.0,sst(T.up[0]+.1,T.grip+.2,t)):0;m.sg=t<T.grip?.35*sst(T.up[0],T.grip,t):t<T.rip?.35+.9*sst(T.grip,T.rip,t):1.5*Math.exp(-(t-T.rip)*1.5);
  once('g',T.grip,()=>{for(const w of m.SW){w.h.add(w.sw);w.sw.position.set(0,0,0);w.sw.quaternion.identity()}sfx('guard');sfx('clang',.7);BT.shake=Math.max(BT.shake,.35);buzz(20)});
  if(t>T.grip&&t<T.rip){BT.shake=Math.max(BT.shake,.18+.42*sst(T.grip,T.rip,t));D.n-=dt;if(D.n<0){D.n=.21;sfx('rumble');const w=m.SW[Math.random()*4|0],q=W(v1.set(w.P.x,0,w.P.z));pebbles(q.x,e.y,q.z,.3);burst(q.x,e.y+.2,q.z,9,2,[.7,.25,2.4],.06,.7,3)}}
  D.big.material.uniforms.uA.value=.95*sst(T.rip-.05,T.rip+.08,t)*(1-sst(T.rip+.35,T.rip+1.15,t));D.big.material.uniforms.uH.value=.35+.65*sst(T.rip-.05,T.rip+.35,t);D.big.material.uniforms.uB.value=1;D.big.position.z=-.75;
  once('r',T.rip,()=>{const p=W(v1.set(0,0,1.2));BT.stop=.1;BT.shake=1.7;BT.jp=1.2;BT.jt=0;buzz(120);sfx('slam');sfx('shatter');sfx('roar');ring3([p.x,e.y,p.z],[.75,.25,2.4]);say('時喰い');for(const w of m.SW){const q=W(v1.set(w.P.x,0,w.P.z));pebbles(q.x,e.y,q.z,1);crackAt(q.x,e.y,q.z,1.2);burst(q.x,e.y+.5,q.z,34,6,[.7,.24,2.4],.085,1.1,2)}});
  if(t>T.rip&&t<T.rip+1.3)for(const w of m.SW)if(Math.random()<dt*40){const q=w.tip.getWorldPosition(new V3()),h=w.h.getWorldPosition(new V3()).lerp(q,.2+.8*Math.random());burst(h.x,h.y,h.z,1,.35,[.6,.2,2.1],.09,.9,-.6)}
  return{bh,pit,hd,kS}}
function drawEnd(e){const D=e.draw,m=e.m;if(!D)return;for(const o of[D.pool,D.big,...D.f]){o.parent?.remove(o);o.geometry.dispose();o.material.dispose()}for(const w of m.SW){w.h.add(w.sw);w.sw.position.set(0,0,0);w.sw.quaternion.identity();w.sw.visible=true}m.us.uDis.value=0;m.sg=0;e.draw=null}
