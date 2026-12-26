
/* ==================== third person: the hero ====================
   All looks are built in heroModel(). Animation only needs the parts it returns, so a new design can replace that function. */
let TP=true;const HERO={a:0,ph:0,vis:0,dist:3.2,lean:new V3(),twist:0,air:0,lookT:0,st:0,down:0};
const HERO_LEAN={value:new V3()};

/* sword poses in body space (feet at 0, facing -z); attack keys are the first-person ones stretched to a full-body reach */
// ground shadow
const heroShadow=()=>{const P={};P.sh=mesh(new THREE.CircleGeometry(1,40).rotateX(-Math.PI/2),new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uD:{value:new THREE.Vector2()},uA:{value:.6}},vertexShader:'varying vec2 v;void main(){v=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 v;uniform vec2 uD;uniform float uA;void main(){float a=smoothstep(.34,.0,length(v))*.75;vec2 p=v;float t=clamp(dot(p,uD)/max(dot(uD,uD),1e-4),0.,1.);float b=smoothstep(.2+.1*t,.03,length(p-uD*t))*(.62-.4*t);gl_FragColor=vec4(.01,.012,.02,max(a,b)*uA);}'}));P.sh.scale.set(1.7,1,1.7);
  return P.sh};
/* each key: time, hand position, blade direction, chest twist (+ = toward the left), forward lean */
const CH={
 a1:[[.1,[.31,1.47,.02],[.25,.72,.65],-.6,-.05],[.17,[.17,1.25,-.5],[-.12,.28,-.95],.05,.12],[.24,[-.2,1.0,-.38],[-.84,-.3,-.45],.62,.2],[.34,[-.25,.94,-.24],[-.86,-.38,.33],.78,.2]],
 iai:[[.09,[.02,1.08,-.33],[-.34,-.4,.85],.62,.12],[.17,[.12,1.17,-.52],[-.35,.02,-.94],.12,.16],[.24,[.42,1.27,-.28],[.86,.28,-.42],-.5,.1],[.34,[.47,1.27,-.06],[.8,.3,.52],-.66,.06]],
 a2:[[.09,[-.25,1.06,-.2],[-.74,.1,.66],.8,.1],[.16,[.04,1.17,-.52],[-.1,.06,-1],.1,.14],[.23,[.4,1.2,-.3],[.9,.12,-.42],-.48,.1],[.33,[.45,1.17,-.1],[.86,.1,.5],-.62,.06]],
 a3:[[.17,[.07,1.68,-.0],[.04,.38,.92],-.12,-.2],[.25,[.05,1.42,-.5],[0,.4,-.92],0,.12],[.32,[.01,.9,-.52],[-.02,-.34,-.94],.05,.42],[.46,[.0,.84,-.47],[-.02,-.48,-.88],.05,.42]],
 thrust:[[.13,[.29,1.15,.13],[-.1,.04,-1],-.72,.02],[.22,[.1,1.27,-.6],[0,.02,-1],.5,.26],[.34,[.1,1.25,-.58],[0,.02,-1],.48,.26]],
 sweep:[[.12,[-.27,1.1,-.12],[-.62,.08,.78],.92,.1],[.2,[.02,1.13,-.54],[-.05,.0,-1],.1,.16],[.3,[.44,1.14,-.2],[.96,.02,-.1],-.72,.1],[.4,[.46,1.1,.06],[.66,-.02,.75],-.86,.06]],
 ring:[[.08,[.34,1.16,-.2],[.9,.02,.42],-.35,.1],[.14,[.46,1.12,-.24],[.97,-.02,-.2],-.2,.14],[.36,[.46,1.12,-.24],[.97,-.02,-.2],-.2,.14],[.46,[.4,1.1,-.2],[.9,-.05,.4],-.3,.08]],
 ult:[[.2,[-.17,1.0,-.24],[-.38,-.3,.87],.7,.3],[.56,[-.19,.96,-.2],[-.36,-.3,.88],.92,.44],[.64,[.06,1.14,-.56],[-.12,.04,-1],.1,.24],[.71,[.46,1.24,-.24],[.92,.22,-.3],-.75,.08],[1.3,[.5,1.2,-.1],[.84,.16,.5],-.85,.02]],
 wave:[[.16,[.33,1.32,.14],[.4,.5,.77],-.78,-.06],[.26,[.0,1.2,-.54],[-.45,.02,-.89],.25,.18],[.34,[-.27,1.06,-.3],[-.93,-.1,.3],.78,.16]]};
const MT={};for(const k in CH){const K=CH[k],n=new V3(...K[0][2]).cross(new V3(...K[1][2]));if(n.lengthSq()<.02)n.set(1,0,0);n.normalize();MT[k]={...MOVES[k=='iai'?'a1':k],k:K.map(([t,p,d,tw,ln])=>{const y=new V3(...d).normalize(),e=new V3().crossVectors(n,y);return[t,{...PO(p,d,[e.x,e.y,e.z]),tw,ln}]})}}
const TPOSE={idle:PO([.25,.8,-.06],[.1,-.72,-.69],[0,-.69,.72]),fight:PO([.19,1.02,-.34],[-.14,.44,-.89],[0,-.89,-.44]),guard:PO([.2,1.17,-.36],[-.93,.36,-.08],[-.2,-.5,-.9]),roll:PO([.2,.75,-.2],[-.3,.5,-.8],[0,-.8,-.5]),down:PO([.3,.32,-.38],[.3,-.12,-.95],[0,-1,0])};
TPOSE.guard.tw=-.22;
const limbV=[new V3(),new V3(),new V3(),new V3()],UP=new V3(0,1,0);
function limb(a,b,A,T,l1,l2,hint){const[d,e,p,q]=limbV;d.copy(T).sub(A);let L=d.length()||.001;d.divideScalar(L);if(L>(l1+l2)*.995){L=(l1+l2)*.995;T.copy(A).addScaledVector(d,L)}L=Math.max(L,Math.abs(l1-l2)+.02);const x=(l1*l1-l2*l2+L*L)/(2*L),h=Math.sqrt(Math.max(0,l1*l1-x*x));p.copy(hint).addScaledVector(d,-hint.dot(d)).normalize();e.copy(A).addScaledVector(d,x).addScaledVector(p,h);a.position.copy(A);a.quaternion.setFromUnitVectors(UP,q.copy(e).sub(A).normalize());b.position.copy(e);b.quaternion.setFromUnitVectors(UP,q.copy(T).sub(e).normalize())}
/* arm variant: local +z of both bones follows the elbow side, so cuffs and hands never spin */
const bX=new V3(),bY=new V3(),bZ=new V3(),bM=new THREE.Matrix4();
function setBone(o,from,to,back){bY.copy(to).sub(from).normalize();bZ.copy(back).addScaledVector(bY,-back.dot(bY));if(bZ.lengthSq()<1e-5)bZ.set(0,0,1);bZ.normalize();bX.crossVectors(bY,bZ);o.position.copy(from);o.quaternion.setFromRotationMatrix(bM.makeBasis(bX,bY,bZ))}
const aD=new V3(),aP=new V3(),aE=new V3();
function armIK(a,b,A,T,l1,l2,s,prev){aD.copy(T).sub(A);let L=aD.length()||.001;aD.divideScalar(L);const mx=(l1+l2)*.985;if(L>mx){L=mx;T.copy(A).addScaledVector(aD,L)}L=Math.max(L,.16);const x=(l1*l1-l2*l2+L*L)/(2*L),h=Math.sqrt(Math.max(0,l1*l1-x*x));
  // elbow hangs down and back; it only opens sideways as the hand comes up in front
  const up=sst(-.25,.2,T.y-A.y),front=sst(-.05,-.4,T.z-A.z);aP.set(s*(.28+.4*up+.12*front),-1+.25*up,.75-.35*front);aP.addScaledVector(aD,-aP.dot(aD)).normalize();if(prev.lengthSq()>0){prev.lerp(aP,.4);aP.copy(prev).addScaledVector(aD,-prev.dot(aD)).normalize()}prev.copy(aP);
  aE.copy(A).addScaledVector(aD,x).addScaledVector(aP,h);setBone(a,A,aE,aP);setBone(b,aE,T,aP)}
const swing=(o,S,th,fx,out,s)=>o.set(S.x+s*out,S.y-.29*Math.cos(th)-.3*Math.cos(th+fx),S.z-.29*Math.sin(th)-.3*Math.sin(th+fx));
const facing=()=>TP?HERO.a:me.yaw;
const stick=()=>{const x=(key.KeyD||key.ArrowRight?1:0)-(key.KeyA||key.ArrowLeft?1:0)+joy.x,y=(key.KeyS||key.ArrowDown?1:0)-(key.KeyW||key.ArrowUp?1:0)+joy.y;if(Math.hypot(x,y)<.25)return null;const c=Math.cos(me.yaw),s=Math.sin(me.yaw);return Math.atan2(-(x*c+y*s),-(-x*s+y*c))};
let tpTrail;
HERO.init=()=>{buildSlashes();HERO.m=heroModel();HERO.m.sh=heroShadow();HERO.m.g.traverse(o=>{o.frustumCulled=false});scene.add(HERO.m.g);scene.add(HERO.m.sh);HERO.m.g.visible=HERO.m.sh.visible=false;hideInMirror.push(HERO.m.sh);HERO.m.g.traverse(o=>{if(o.isMesh&&o.material.side===THREE.BackSide)hideInMirror.push(o)});tpTrail=trail.clone();tpTrail.material=trail.material.clone();tpTrail.material.depthTest=true;tpTrail.frustumCulled=false;HERO.m.body.add(tpTrail)};
HERO.show=()=>{const v=walking&&TP;HERO.m.g.visible=HERO.m.sh.visible=v;vm.visible=BT.on&&!TP;trail.visible=!TP;root.classList.toggle('tp',TP);if(!TP)return;HERO.dist=TP?1.2:0};
const mS=new V3(),mT=new V3(),mU=new V3(),mW=new V3(),mQ=new THREE.Quaternion(),mInv=new THREE.Matrix4();
HERO.frame=dt=>{stepGleam(dt);if(!TP)return;const m=HERO.m,b=m.body,over=BT.on&&BT.over&&BT.hp<=0,sp=Math.hypot(me.v.x,me.v.z),mv=act.m&&BT.on;
  // facing
  let want=HERO.a,rate=11;if(over)rate=0;else if(BT.on&&dodge){want=Math.atan2(-dodge.x,-dodge.z);rate=40}else if(mv){if(act.aim!=null)want=act.aim;rate=22}else if(BT.on&&guard){const e=threatNear();want=e?Math.atan2(me.p.x-e.x,me.p.z-e.z):me.yaw;rate=18}else if(sp>.5)want=Math.atan2(-me.v.x,-me.v.z);HERO.a=lerpA(HERO.a,want,damp(rate,dt));
  const c=Math.cos(HERO.a),s=Math.sin(HERO.a),vx=me.v.x*c-me.v.z*s,vz=me.v.x*s+me.v.z*c; // local velocity, -z forward
  // cloth follows with a lag
  const rl=BT.on&&dodge?.12:1,L=HERO.lean,k=damp(rl<1?22:5.5,dt);{/* a spring, so hems overshoot and settle; turning and landing throw them too */
    const da=clamp(lerpA(0,HERO.a-(HERO.pa??HERO.a),1)/Math.max(dt,.004),-9,9);HERO.pa=HERO.a;HERO.da=mix(HERO.da||0,da,damp(12,dt));const sv=HERO.lv||(HERO.lv=new V3()),tx=(clamp(-vx*.075,-.34,.34)+clamp(HERO.da*.035+(HERO.tv||0)*.016,-.3,.3))*rl,tz=clamp(-vz*.082,-.22,.44)*rl,ty=(me.g?0:clamp(-me.vy*.06,-.2,.28))+Math.min(sp*.018,.13)*rl,w=rl<1?24:10.5,z=rl<1?1:.36,n=Math.max(1,Math.ceil(dt/.012)),h=dt/n;
    for(let i=0;i<n;i++){sv.x+=((tx-L.x)*w*w-2*z*w*sv.x)*h;sv.z+=((tz-L.z)*w*w-2*z*w*sv.z)*h;sv.y+=((ty-L.y)*w*w-2*z*w*sv.y)*h;L.addScaledVector(sv,h)}L.x=clamp(L.x,-.46,.46);L.z=clamp(L.z,-.3,.56);L.y=clamp(L.y,-.24,.36);
    // landing
    if(me.g&&HERO.fv<-3.2){HERO.land=Math.min(1,-HERO.fv/8);sv.y+=1.6*HERO.land;for(let i=0;i<8;i++){const a=i*.785;burst(me.p.x+Math.sin(a)*.15,me.p.y+.06,me.p.z+Math.cos(a)*.15,1,.3,[.3,.29,.28],.09,.6,.4,[Math.sin(a)*2,Math.cos(a)*2])}}HERO.fv=me.g?0:me.vy;HERO.land=Math.max(0,(HERO.land||0)-dt*3.6);
    // starting and stopping tip the whole body
    HERO.ac=mix(HERO.ac||0,clamp((-vz-(HERO.pz||0))/Math.max(dt,.004)*.012,-.24,.2),damp(9,dt));HERO.pz=-vz}HERO_LEAN.value.copy(L);
  // legs
  const run=sst(2.2,5.2,sp),go=clamp(sp/1.7);HERO.ph+=sp*dt*mix(4.3,2.05,sst(1.1,4.8,sp));const ph=HERO.ph,roll=BT.on&&dodge?clamp(dodge.t/.43):0,rq=roll?Math.sin(roll*Math.PI):0;HERO.air+=((me.g?0:1)-HERO.air)*damp(12,dt);HERO.st+=((mv||guard?1:HERO.sw==1&&BT.on&&!BT.over?.55:0)-HERO.st)*damp(14,dt);HERO.ss=(HERO.ss??1)+((mv&&(act.name=='a2'||act.name=='sweep')?-1:1)-(HERO.ss??1))*damp(13,dt);{const kn=knock&&knock.t<.5;HERO.down+=((over?1:kn?.62:0)-HERO.down)*damp(kn?12:over?4:7,dt)}
  const crouch=me.eye<1.4?.24:0,st=HERO.st*(1-go*.5),dn=HERO.down,hy=.94-go*.02-run*.05+Math.cos(ph*2)*mix(-.016,.044,run)*go-st*.09-(HERO.land||0)*(HERO.land||0)*.2-(mv?(act.name=='ult'?sst(0,.3,act.t)*sst(.75,.6,act.t)*.15:act.m.heavy?.07*Math.sin(clamp(act.t/(act.m.hit*1.9))*Math.PI):.03*Math.sin(clamp(act.t/.34)*Math.PI)):0)-crouch-rq*.3-dn*.44+Math.sin(U.uT.value*1.8)*.004;
  const ba=HERO.sw==1&&!mv&&!guard?(1-go):0,hx=Math.sin(ph)*mix(.014,.022,run)*go+Math.sin(U.uT.value*1.5)*.016*ba,lean=go*.05+run*.27+(mv||roll?0:HERO.ac||0)+(mv?(curP.ln||0):st*.08)+rq*.9+dn*.75+crouch*.9;
  m.chest.position.set(hx,hy,0);const tw=mv||guard?(curP.tw||0):-Math.sin(ph)*mix(.1,.34,run)*go-.16*ba;{/* the chest carries past the end of a cut and comes back */const w=mv?38:24,z=mv?.66:.9,n=Math.max(1,Math.ceil(dt/.01)),h=dt/n;let v=HERO.tv||0;for(let i=0;i<n;i++){v+=((tw-HERO.twist)*w*w-2*z*w*v)*h;HERO.twist+=v*h}HERO.tv=v}m.chest.rotation.set(-lean,HERO.twist,Math.sin(ph)*mix(.03,.055,run)*go,'YXZ');m.head.rotation.set(lean*.75-(HERO.vic?-.0:clamp(me.pitch,-.5,.5))*-.35*(1-rq)-rq*.5-dn*1.1,-HERO.twist*.75,0,'YXZ');m.chest.updateMatrix();
  for(const[S,th,sh,ft]of[[1,m.thR,m.shR,m.ftR],[-1,m.thL,m.shL,m.ftL]]){const q=ph+(S>0?0:Math.PI),str=mix(.27,.44,run)*go,sq=Math.sin(q),cq=Math.max(0,Math.cos(q));mT.set(S*(mix(mix(.108,.078,go),.06,run)+st*.01),.085,sq*-str+run*.07*go);mT.y+=(Math.pow(cq,.8)*mix(.075,.3,run)*(1-sq*.45*run)+Math.max(0,-sq)*.05*run)*go;let toe=(Math.max(0,-sq)*mix(.5,.95,run)+cq*run*.35*Math.max(0,.4-sq)-Math.max(0,sq)*.16)*go;
    mT.z+=st*S*(HERO.ss||1)*-(mv&&act.m.heavy?.42:.32)*(1-go);mT.x+=st*S*.05;mT.lerp(mU.set(S*.1,.3+(S>0?.1:0),S>0?-.22:.14),HERO.air*.85);mT.lerp(mU.set(S*.09,hy-.2,-.34),rq);mT.lerp(mU.set(S*.12,.1,S>0?-.2:.42),dn);
    mS.set(S*.08+hx,hy-.02,0);limb(th,sh,mS,mT,.43,.43,mU.set(S*.12,0,-1));KNEES.value[S>0?0:1].copy(sh.position).applyMatrix4(mInv.copy(m.chest.matrix).invert());ft.position.copy(mT);ft.rotation.set(-toe-HERO.air*.5-(S<0?dn*.9:0),-S*mix(.26,.1,go),0)}
  // arms. each swings against the leg on its own side; elbows close when running
  const Sn=Math.sin(ph),R=HERO.R||(HERO.R={hx:new V3(0,0,-1),eR:new V3(),eL:new V3(),l:new V3(-.24,.8,0),r:new V3(.24,.8,0),sq:new THREE.Quaternion()});
  const free=(o,S,s,k)=>{const f=k*Sn; swing(o,S,mix(mix(.03,f*.4,go),-.34+f*.66,run),mix(mix(.2,.3+Math.max(0,f)*.22,go),1.5+f*.26,run),mix(.06,.05,run),s);o.x-=s*Math.max(0,f)*.075*run};
  // scabbard frame in body space
  const sA=R.sA||(R.sA=new V3()),sM=R.sM||(R.sM=new V3()),sQ=R.sQ||(R.sQ=new THREE.Quaternion());sQ.copy(m.chest.quaternion).multiply(m.sc.quaternion);sA.set(0,1,0).applyQuaternion(sQ);sM.copy(m.sc.position).applyMatrix4(m.chest.matrix);
  const GY=.034,held=HERO.sw!=0; // GY: the fist sits right under the guard
  const S0=mS.set(.146,.402,0).applyMatrix4(m.chest.matrix),G=mT;
  if(!held){free(G,S0,1,-1);G.lerp(mU.set(.2,hy-.12,-.3),rq);G.lerp(mU.set(.26,.14,-.45),dn);R.r.lerp(G,damp(HERO.swT<.25?14:60,dt));G.copy(R.r);armIK(m.uaR,m.faR,S0,G,.29,.265,1,R.eR);m.sw.position.copy(sM).addScaledVector(sA,-.176);m.sw.quaternion.copy(sQ);curP.p.copy(m.sw.position).addScaledVector(sA,GY);curP.q.copy(sQ)}
  else{G.copy(curP.p);R.sq.copy(curP.q);if(!mv&&HERO.sw==1){G.y+=Math.sin(U.uT.value*1.9)*.014*ba;G.x+=Math.sin(U.uT.value*1.5)*.012*ba;G.y+=(hy-.94)*.9;G.z-=lean*.16;G.y+=Math.cos(ph*2)*.012*go}
    // putting away / taking out: the blade runs along the scabbard
    if(HERO.sw>1){const out=HERO.sw==3,T=clamp(HERO.swT/(out?.13:.4)),i=out?1-T:sst(.45,1,T),near=out?1:sst(0,.45,T);const g=new V3().copy(sM).addScaledVector(sA,-.176+GY-(1-i)*.4);G.lerp(g,near);R.sq.slerp(sQ,near);curP.p.copy(G);curP.q.copy(R.sq)}
    mU.copy(G).sub(S0);const rL=mU.length(),rM=.585;if(rL>rM)G.copy(S0).addScaledVector(mU,rM/rL);
    const by=mW.set(0,1,0).applyQuaternion(R.sq),kx=mU.copy(G).sub(S0).normalize();kx.addScaledVector(by,-kx.dot(by));const ref=new V3(0,-.35,-1);ref.addScaledVector(by,-ref.dot(by));kx.addScaledVector(ref,.5).normalize();R.hx.lerp(kx,damp(30,dt));R.hx.addScaledVector(by,-R.hx.dot(by));if(R.hx.lengthSq()<1e-4)R.hx.copy(kx);R.hx.normalize();
    m.sw.position.copy(G).addScaledVector(by,-GY);m.sw.quaternion.copy(R.sq);bZ.crossVectors(R.hx,by);m.hR.position.copy(G);m.hR.quaternion.setFromRotationMatrix(bM.makeBasis(R.hx,by,bZ));const wr=new V3().copy(G).addScaledVector(R.hx,-.05).addScaledVector(by,-.008);armIK(m.uaR,m.faR,S0,wr,.29,.257,1,R.eR);R.r.copy(wr)}
  m.hR.visible=held;m.hO.visible=!held;
  // left arm: swing, counterweight in attacks, support for guard and the overhead cut, steadies the scabbard
  mS.set(-.146,.402,0).applyMatrix4(m.chest.matrix);const LT=new V3(),nm=mv?act.name:'',by=new V3(0,1,0).applyQuaternion(m.sw.quaternion);let lk=30;
  if(HERO.sw>1&&!mv){LT.copy(sM).add(mU.set(-.01,.02,-.045));lk=24}
  else if(guard&&BT.on&&!mv){LT.copy(G).addScaledVector(by,.38).add(mU.set(.0,-.03,.035));lk=22}
  else if(nm=='a3'){LT.copy(G).addScaledVector(by,-.082).addScaledVector(R.hx,-.045);lk=40}
  else if(mv){const T=act.iai&&act.t<.2||nm=='ult'&&act.t<.58?null:{a1:[-.35,.75,.1],a2:[.35,.9,.02],thrust:[-1.0,.25,.12],sweep:[.3,.95,.04],wave:[-.45,.7,.12]}[nm]||[-.3,.6,.1];if(T)swing(LT,mS,T[0]-(curP.tw||0)*.25,T[1],T[2],-1);else LT.copy(sM).add(mU.set(-.01,.02,-.045));lk=16}
  else{free(LT,mS,-1,1);if(held&&BT.on&&sp<1)LT.add(mU.set(.0,.05,-.07));LT.lerp(mU.set(-.2,hy-.12,-.3),rq);LT.lerp(mU.set(-.26,.14,-.45),dn);lk=rq>0?26:60}
  R.l.lerp(LT,damp(lk,dt));mT.copy(R.l);armIK(m.uaL,m.faL,mS,mT,.29,.265,-1,R.eL);
  mInv.copy(m.chest.matrix).invert();[m.uaR,m.faR,m.uaL,m.faL].forEach((o,i)=>ARMS.value[i].copy(o.position).applyMatrix4(mInv));
  // whole body: somersault around its middle, recoil, bank into turns
  const hit=Math.max(0,HERO.hit||0);HERO.hit=hit-dt*3.2;b.position.set(0,0,0);b.rotation.set(0,0,0);if(roll){const a=-6.2832*sst(0,1,roll)*(1)-0,py=.46;b.rotation.x=a;b.position.set(0,py-Math.cos(a)*py+0,-Math.sin(a)*py)}else b.rotation.set(hit*.3,0,clamp(-vx*.02,-.1,.1)+clamp((HERO.da||0)*.045*run,-.2,.2));
  // each running step kicks up a little ground
  {const s=Math.sign(Math.cos(ph));if(run>.6&&me.g&&s!=HERO.fs)burst(me.p.x+Math.cos(HERO.a)*.08*s,me.p.y+.05,me.p.z-Math.sin(HERO.a)*.08*s,3,.45,[.26,.25,.25],.075,.5,1.2,[Math.sin(HERO.a)*1.6,Math.cos(HERO.a)*1.6]);HERO.fs=s}
  // expression and blinking
  {const F=HERO;F.bt=(F.bt??2)-dt;if(F.bt<-.11)F.bt=rrR(1.8,4.8);const e=over?'closed':(HERO.hit||0)>.12?'pain':BT.on&&BT.over&&BT.hp>0?'smile':mv&&act.name=='ult'&&act.t<.56?'closed':mv&&act.t<act.m.end*.55&&(act.m.heavy||act.name=='wave'||act.name=='sweep')?'shout':F.bt<0?'closed':'open';if(e!=F.ex){F.ex=e;m.fm.map=m.face[e][0];m.bm.uniforms.m.value=m.face[e=='closed'?'open':e][1]}}
  m.g.position.set(me.p.x,me.p.y,me.p.z);m.g.rotation.y=HERO.a+(act.m&&act.name=='ring'&&BT.on?6.28319*sst(.06,.4,act.t):0);const gy=groundY(me.p.x,me.p.z,me.p.y),sd=U.uSun.value,q=Math.min(1.0,.42/Math.max(.25,sd.y)*Math.hypot(sd.x,sd.z)*.95),l=Math.hypot(sd.x,sd.z)||1;m.sh.position.set(me.p.x,gy+.035,me.p.z);m.sh.material.uniforms.uD.value.set(-sd.x/l*q*.55,-sd.z/l*q*.55);m.sh.material.uniforms.uA.value=.8/(1+Math.max(0,me.p.y-gy)*2.5);m.st.emissiveIntensity+=((mv&&act.name=='wave'&&act.t<.3?1.5:BT.on?BT.ki*.05:0)-m.st.emissiveIntensity)*damp(12,dt);
  tpCam(dt,sp)};
const threatNear=()=>{let b=null,B=6;for(const e of E){if(e.st=='die'||e.st=='rise')continue;const d=Math.hypot(e.x-me.p.x,e.z-me.p.z)-(e.st=='wind'?3:0);if(d<B){B=d;b=e}}return b};
function tpCam(dt,sp){if(cutCam(dt))return;const pt=innerWidth<innerHeight;me.pitch=clamp(me.pitch,-1.05,.75);
  // on touch the view drifts by itself when the thumb is busy elsewhere
  if(performance.now()-HERO.lookT>900){let w=null,r=0;if(BT.on&&!BT.over){const e=threatNear()||E.find(e=>e.st=='chase'||e.st=='wind');if(e){const a=Math.atan2(me.p.x-e.x,me.p.z-e.z),d=Math.abs(lerpA(0,a-me.yaw,1));if(d>.5){w=a;r=usedTouch?1.5:.0}}}else if(usedTouch&&sp>1.5&&Math.abs(joy.x)>.25){w=me.yaw-joy.x;r=.75}if(w!=null)me.yaw=lerpA(me.yaw,w,damp(r,dt))}
  const cp=Math.cos(me.pitch),f=new V3(-Math.sin(me.yaw)*cp,Math.sin(me.pitch),-Math.cos(me.yaw)*cp),rx=Math.cos(me.yaw),rz=-Math.sin(me.yaw),sd=pt?.12:.42,H=1.5-(me.eye<1.4?.3:0)-(HERO.down*.5);HERO.cy=HERO.cy==null||Math.abs(HERO.cy-me.p.y)>2?me.p.y:HERO.cy+(me.p.y-HERO.cy)*damp(14,dt);
  const o=new V3(me.p.x,HERO.cy+H,me.p.z);let side=0;for(let i=1;i<=4;i++){const t=sd*i/4+.18;if(inSolid(o.x+rx*t,o.y,o.z+rz*t))break;side=sd*i/4}o.x+=rx*side;o.z+=rz*side;
  // the big clock is no wall, but the lens must not end up inside it
  let ck=BT.on&&BT.wave<4&&!CK[BT.wave].dead?ST[BT.wave].c:null;if(ck&&Math.hypot(o.x-ck[0],o.z-ck[2])<1.5)ck=null;
  let D=(pt?3.25:2.65)+UL.k*1.5+(BT.on?.35:0)+(E.some(e=>e.brain&&e.st!='die')?.95:0),d=0;for(let t=.1;t<=D+.25;t+=.08){const x=o.x-f.x*t,y=o.y-f.y*t+.1,z=o.z-f.z*t;if(ck&&Math.hypot(x-ck[0],(y-ck[1]-1.5)*.8,z-ck[2])<1.45||inSolid(x,y,z)||inSolid(x+rx*.13,y,z+rz*.13)||inSolid(x-rx*.13,y,z-rz*.13)||inSolid(x,y+.12,z)||y<groundLow(x,z)+.18)break;d=t}d=Math.max(.05,Math.min(D,d-.22));HERO.dist=d<HERO.dist?d:HERO.dist+(d-HERO.dist)*damp(4,dt);
  cam.position.set(o.x-f.x*HERO.dist,o.y-f.y*HERO.dist+.1,o.z-f.z*HERO.dist);cam.rotation.set(me.pitch-.045,me.yaw,0,'YXZ');HERO.m.g.visible=HERO.dist>.62;
  // in the belfry keep the lens inside the arcade, and lift it when the back is to the parapet
  if(me.p.y>TW.H-.6&&Math.abs(me.p.x-TW.x)<TW.s&&Math.abs(me.p.z-TW.z)<TW.s){const L=TW.r-.22,c=cam.position,cx=c.x-o.x,cz=c.z-o.z,ux=o.x-TW.x,uz=o.z-TW.z,lim=(u,v)=>Math.abs(v)<1e-4?1:Math.max(0,((v>0?L:-L)-u)/v),k=Math.min(1,lim(ux,cx),lim(uz,cz)),X=o.x+cx*k,Z=o.z+cz*k,q=Math.hypot(c.x-X,c.z-Z);HERO.lf=mix(HERO.lf||0,Math.min(1.35,q*.62),damp(6,dt));c.set(X,c.y+HERO.lf,Z);cam.rotation.x-=HERO.lf*.2}else HERO.lf=0;
  // victory: come round to the front
  HERO.vic=BT.on&&BT.over&&BT.hp>0?Math.min(1,(HERO.vic||0)+dt*.45):0;if(HERO.vic){const e=sst(0,1,HERO.vic),a=HERO.a+Math.PI*e-.3*e,R=mix(HERO.dist,pt?.78:.95,e),h=mix(1.7,1.6,e);cam.position.set(me.p.x+Math.sin(a)*R,me.p.y+h,me.p.z+Math.cos(a)*R);cam.up.set(0,1,0);cam.lookAt(me.p.x,me.p.y+mix(1.4,pt?1.4:1.45,e),me.p.z)}}
const groundLow=(x,z)=>Math.max(-1.25,floorAt(x,z));
/* cutscenes are filmed from outside: first person steps aside for them and comes back after */
let fpBack=false;const setTP=v=>{TP=v;curP.p.copy((TP?TPOSE:POSE).idle.p);act.m=null;HERO.a=me.yaw;HERO.show()};
function viewSync(){if(cut&&!TP&&walking){fpBack=true;setTP(true)}else if(!cut&&fpBack&&!(BT.on&&BT.over)){fpBack=false;if(TP)setTP(false)}}
$('view').onclick=()=>{if(cut)return;TP=!TP;curP.p.copy((TP?TPOSE:POSE).idle.p);act.m=null;HERO.a=me.yaw;HERO.show()};addEventListener('keydown',e=>{if(e.code=='KeyV'&&walking&&!e.repeat)$('view').click()});
/* sword state: 0 in the scabbard, 1 in hand, 2 being put away, 3 being drawn */
HERO.sw=0;HERO.swT=9;HERO.run=0;HERO.calm=0;
HERO.pose=(dt)=>{const sp=Math.hypot(me.v.x,me.v.z),H=HERO,G=guard&&BT.on,D=BT.on&&dodge,O=BT.on&&BT.over&&BT.hp<=0;let nr=99;if(BT.on)for(const e of E)if(e.st!='die')nr=Math.min(nr,Math.hypot(e.x-me.p.x,e.z-me.p.z));
  H.swT+=dt;H.run=sp>4.4?H.run+dt:0;H.calm=nr>8?H.calm+dt:0;
  const away=!G&&!D&&!O&&(!BT.on||H.run>.12||H.calm>1.2||BT.over);
  if(H.sw==1&&away){H.sw=2;H.swT=0}else if(H.sw==2&&(!away||H.swT>=.4)){const k=!away;H.sw=k?1:0;H.swT=0}else if(H.sw==0&&BT.on&&!BT.over&&(G||D||nr<5.5&&sp<4.2)){H.sw=G?1:3;H.swT=0}else if(H.sw==3&&H.swT>=.13)H.sw=1;
  const T=O?TPOSE.down:D?TPOSE.roll:G?TPOSE.guard:BT.on&&!BT.over?TPOSE.fight:TPOSE.idle,k=damp(G?30:12,dt);if(H.sw==1){curP.p.lerp(T.p,k);curP.q.slerp(T.q,k)}curP.tw=mix(curP.tw||0,T.tw||0,k);curP.ln=mix(curP.ln||0,0,k)};
