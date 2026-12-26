/* ==================== sword slashes: a breaking wave, and threads of bell light ====================
   One slash = a sheet swept by the blade (real geometry, so it holds from every angle) + spray.
   How the look is broken into layers and driven by "traits" was learned from slashfx by KanghyuckMoon (MIT). */
const SL=[],SLN=4,SA=44,SR=9,SD=110,STARS=[];let slI=0,stI=0;
const SLNOISE=`float h2(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float cell(vec2 p){vec2 i=floor(p),f=fract(p);float d=1.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y),o=vec2(h2(i+g),h2(i+g+17.3));d=min(d,length(g+o-f));}return d;}`;
const PREMUL={transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,blendSrcAlpha:THREE.OneFactor,blendDstAlpha:THREE.OneMinusSrcAlphaFactor};
function buildSlashes(){
  const uv=[],ix=[];for(let i=0;i<=SA;i++)for(let j=0;j<=SR;j++){uv.push(i/SA,j/SR);if(i<SA&&j<SR){const a=i*(SR+1)+j,b=a+SR+1;ix.push(a,a+1,b,b,a+1,b+1)}}
  const cr=[],dx=[];for(let i=0;i<SD;i++){cr.push(-1,-1,1,-1,1,1,-1,1);const a=i*4;dx.push(a,a+1,a+2,a,a+2,a+3)}
  for(let n=0;n<SLN;n++){
    const u={uT:{value:9},uH:{value:0},uS:{value:.24},uG:{value:0},uSeed:{value:n*7.3},uN:{value:1},uW:{value:0}},N=(SA+1)*(SR+1);
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(N*3),3).setUsage(THREE.DynamicDrawUsage));g.setAttribute('normal',new THREE.BufferAttribute(new Float32Array(N*3),3).setUsage(THREE.DynamicDrawUsage));g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(uv),2));g.setIndex(ix);
    const m=new THREE.Mesh(g,new THREE.ShaderMaterial({...PREMUL,uniforms:u,vertexShader:`varying vec2 q;varying float vZ;uniform float uT,uS;
void main(){q=uv;float t=max(0.,uT-uv.x*uS),r=uv.y;vec3 p=position+normal*(sin(r*3.1416)*.1+smoothstep(.6,1.,r)*-.16*smoothstep(.03,.3,t))+vec3(0.,-.5*t*t,0.);vec4 m=modelViewMatrix*vec4(p,1.);vZ=-m.z;gl_Position=projectionMatrix*m;}`,
      fragmentShader:`varying vec2 q;varying float vZ;uniform float uT,uH,uS,uG,uSeed,uN,uW;${SLNOISE}
void main(){float a=q.x,t=uT-a*uS;float lead=uH-a-.05*(1.-q.y)-.03*vn(vec2(q.y*16.,uSeed));if(lead<0.)discard;
 float th=pow(max(0.,sin(3.1416*pow(clamp(a,0.,1.),.8))),.85);
 float rag=vn(vec2(a*13.-t*3.,uSeed)),e1=.84+.16*rag*th,e0=mix(.86,.40-.12*uG,th);          // a crescent: thick in the middle, ragged outside
 float r=(q.y-e0)/(e1-e0);if(r<0.||r>1.)discard;
 float w=vn(vec2(a*4.+uSeed,q.y*5.))*.09;
 float st=vn(vec2(a*3.2-t*1.6+uSeed,(q.y+w)*30.))*.62+vn(vec2(a*7.-t*3.+uSeed,(q.y+w)*74.))*.38;  // water drawn out along the cut
 float tear=smoothstep(.03,.40,t);float keep=smoothstep(tear*1.12-.12,tear*1.12+.05,st*.62+r*.40+.02);
 float inn=smoothstep(0.,.55,r);
 float br=vn(vec2(a*17.-t*4.+uSeed,q.y*11.));float fo=(1.-smoothstep(.10,.50,cell(vec2(a*52.-t*5.+uSeed,q.y*24.+w*14.))))*smoothstep(.32,.62,br);                  // foam cells
 float crest=smoothstep(.62,.98,r+fo*.26-(1.-br)*.12)*(1.-smoothstep(.2,.45,t)*.5);
 float head=exp(-max(0.,uH-a)*22.)*(1.-smoothstep(uS,uS+.05,uT));
 vec3 deep=mix(vec3(.008,.040,.17),vec3(.03,.035,.10),uG),mid=mix(vec3(.04,.30,.80),vec3(.92,.29,.025),uG*.92),pale=mix(vec3(.38,.90,1.40),vec3(1.7,.80,.14),uG*.92),foam=mix(vec3(1.05,1.15,1.2),vec3(1.7,1.15,.5),uG*.9);
 vec3 c=mix(deep,mid,smoothstep(.22,.62,st));c=mix(c,pale,smoothstep(.60,.84,st)*.85);c=mix(c,foam*(1.+.6*exp(-t*9.)),crest*(.5+.5*fo));
 float al=inn*keep*(.62+.36*max(crest,smoothstep(.35,.7,st)));
 // bell light: thin threads that cross each other along the cut
 float ln=0.;for(int i=0;i<4;i++){float k=float(i);float y=.52+.13*k+sin(a*(4.2+k*1.3)+k*2.1+uSeed)*.085*th;ln+=exp(-abs(q.y-y)*(150.-k*14.))*(1.-.16*k);}
 ln*=th*(1.-smoothstep(.10,.42,t))*uW;
 float ed=exp(-abs(r-.93)*26.)*keep*(1.-smoothstep(.05,.26,t));
 vec3 em=pale*ed*1.25+vec3(1.,.93,.8)*head*r*2.3*keep+mix(vec3(1.6,2.6,3.4),vec3(4.2,2.6,1.0),uG)*ln;
 float nf=smoothstep(.45,1.25,vZ)*uN;
 gl_FragColor=vec4((c*al+em*(1.-.4*al))*nf,al*nf);}`}));
    // spray: every drop is thrown off along the cut and falls; all motion is in the shader
    const dg=new THREE.BufferGeometry();dg.setAttribute('position',new THREE.BufferAttribute(new Float32Array(SD*12),3));dg.setAttribute('v',new THREE.BufferAttribute(new Float32Array(SD*12),3));dg.setAttribute('s',new THREE.BufferAttribute(new Float32Array(SD*12),3));dg.setAttribute('k',new THREE.BufferAttribute(new Float32Array(cr),2));dg.setIndex(dx);
    const d=new THREE.Mesh(dg,new THREE.ShaderMaterial({...PREMUL,uniforms:u,vertexShader:`attribute vec3 v,s;attribute vec2 k;uniform float uT;varying vec2 c;varying float l;
void main(){float t=uT-s.x;l=t<0.?0.:1.-t/s.y;c=k;float e=(1.-exp(-3.*max(t,0.)))/3.;vec3 p=position+v*e+vec3(0.,-3.4*t*t*step(0.,t),0.),w=v*exp(-3.*max(t,0.))+vec3(0.,-6.8*max(t,0.),0.);
 vec4 m=modelViewMatrix*vec4(p,1.);vec3 d=(modelViewMatrix*vec4(w,0.)).xyz;vec2 x=length(d.xy)>.01?normalize(d.xy):vec2(1.,0.);float z=s.z*(.35+.65*clamp(l,0.,1.))*step(.001,l);m.xy+=x*k.x*z*(1.+min(length(d.xy)*.75,5.))+vec2(-x.y,x.x)*k.y*z;gl_Position=projectionMatrix*m;}`,
      fragmentShader:`varying vec2 c;varying float l;uniform float uG,uN;void main(){float r=length(c);float a=smoothstep(1.,.45,r);vec3 k=mix(vec3(.32,.72,1.15),vec3(1.5,.95,.42),uG*.75);k=mix(k,vec3(1.35),smoothstep(.55,.1,length(c-vec2(.2,.25))));gl_FragColor=vec4(k*a,a*.8)*smoothstep(0.,.35,l)*uN;}`}));
    for(const o of[m,d]){o.frustumCulled=false;o.matrixAutoUpdate=false;o.visible=false;o.renderOrder=6;scene.add(o)}
    SL.push({m,d,u,on:false})}
  for(let i=0;i<5;i++){const s=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({transparent:true,depthWrite:false,depthTest:false,blending:THREE.AdditiveBlending,uniforms:{uL:{value:0},uC:{value:new THREE.Color()},uA:{value:0},uZ:{value:1}},
    vertexShader:'varying vec2 q;uniform float uZ;void main(){q=position.xy;vec4 m=modelViewMatrix*vec4(0.,0.,0.,1.);m.z+=.35;m.xy+=position.xy*uZ;gl_Position=projectionMatrix*m;}',
    fragmentShader:`varying vec2 q;uniform float uL,uA;uniform vec3 uC;void main(){float c=cos(uA),s=sin(uA);vec2 p=mat2(c,-s,s,c)*q;float f=0.;
 for(int i=0;i<5;i++){float a=float(i)*.6283+float(i*i)*.13,L=i==0?1.:.32+.4*fract(float(i)*.618);vec2 d=vec2(cos(a),sin(a));float x=abs(dot(p,d)),y=abs(dot(p,vec2(-d.y,d.x)));f+=smoothstep(L,0.,x)*exp(-y*(95.+x*160.))*1.4;}
 float r=length(q);f+=exp(-r*13.)*1.6;f+=exp(-abs(r-(1.-uL)*.62)*60.)*.35;gl_FragColor=vec4(uC*f*uL*uL*smoothstep(1.,.7,r),1.);}`}));s.frustumCulled=false;s.visible=false;s.renderOrder=8;scene.add(s);STARS.push({s,l:0,L:1})}}
/* needle star where steel meets something */
function star(x,y,z,size,col,life=.2){const S=STARS[stI=(stI+1)%STARS.length];S.l=S.L=life;S.s.position.set(x,y,z);S.s.material.uniforms.uZ.value=size;S.s.material.uniforms.uC.value.setRGB(...col);S.s.material.uniforms.uA.value=Math.random()*3.14;S.s.visible=true}
const slP={p:new V3(),q:new THREE.Quaternion()},slB=[],slT=[];for(let i=0;i<=SA;i++){slB.push(new V3());slT.push(new V3())}
function slash(){ // called as a move starts; the whole sweep is known in advance
  if(!TP||act.name=='ring'||act.name=='ult')return;const m=act.pm,K=m.k,th=act.name=='thrust',S=SL[slI=(slI+1)%SLN],t0=act.name=='a3'?mix(K[0][0],K[1][0],.45):K[0][0],t1=K[Math.min(3,K.length-1)][0],G=act.m.heavy||BT.pow>0?1:0,v=new V3(),y=new V3();
  const reach=act.m.heavy?1.74:1.48;
  for(let i=0;i<=SA;i++){const a=i/SA;if(th){slB[i].set(.07+Math.sin(a*7.5)*.17*(1-a),1.25+Math.cos(a*7.5)*.17*(1-a),-.5-a*1.95);slT[i].set(.07-Math.sin(a*7.5)*.34*(1-a*.8),1.25-Math.cos(a*7.5)*.34*(1-a*.8),-.5-a*1.95)}
    else{samplePose(m,mix(t0,t1,a),slP,act.from,TPOSE.fight);y.set(0,1,0).applyQuaternion(slP.q);slB[i].copy(slP.p).addScaledVector(y,.12);slT[i].copy(slP.p).addScaledVector(y,reach)}}
  // a cut seen edge-on would be a hairline, so its width is rolled toward the camera around the path
  {const C=cam.getWorldPosition(new V3());HERO.m.body.updateMatrixWorld();HERO.m.body.worldToLocal(C);const R=[],W=[],tn=new V3(),c=new V3();let sg=0;for(let i=0;i<=SA;i++){tn.copy(slT[Math.min(SA,i+1)]).sub(slT[Math.max(0,i-1)]).normalize();const q=slT[i].clone().sub(slB[i]);c.copy(C).sub(slT[i]).normalize();const w=new V3().crossVectors(tn,c).normalize();R.push(q);W.push(w);sg+=w.dot(q)}sg=sg<0?-1:1;
    if(!th)for(let i=0;i<=SA;i++){const l=R[i].length(),q=R[i].clone().divideScalar(l),f=Math.max(0,W[i].dot(q)*sg),k=.72*(1-f);const o=q.clone().lerp(W[i].multiplyScalar(sg),k).normalize(),an=slB[i].clone().addScaledVector(q,l*.8);slB[i].copy(an).addScaledVector(o,-l*.62);slT[i].copy(an).addScaledVector(o,l*.26)}}
  const P=S.m.geometry.attributes.position,N=S.m.geometry.attributes.normal,n=new V3(),r=new V3();
  for(let i=0;i<=SA;i++){v.copy(slT[Math.min(SA,i+1)]).sub(slT[Math.max(0,i-1)]);r.copy(slT[i]).sub(slB[i]);n.crossVectors(v,r).normalize();for(let j=0;j<=SR;j++){const k=i*(SR+1)+j;P.setXYZ(k,mix(slB[i].x,slT[i].x,j/SR),mix(slB[i].y,slT[i].y,j/SR),mix(slB[i].z,slT[i].z,j/SR));N.setXYZ(k,n.x,n.y,n.z)}}
  P.needsUpdate=N.needsUpdate=true;
  const D=S.d.geometry.attributes,sw=t1-t0;for(let i=0;i<SD;i++){const a=Math.pow(Math.random(),.75),k=Math.min(SA-1,a*SA|0),e=.72+Math.random()*.3;v.copy(slT[k+1]).sub(slT[k]);const l=v.length();v.multiplyScalar((1.6+Math.random()*4)/(l||1));r.copy(slT[k]).sub(slB[k]).normalize();v.addScaledVector(r,.3+Math.random()*2.2);v.x+=rrR(-.7,.7);v.y+=rrR(-.2,1.3);v.z+=rrR(-.7,.7);
    n.lerpVectors(slB[k],slT[k],e);const z=.007+Math.pow(Math.random(),3)*.03,li=.28+Math.random()*.42,b=a*sw+Math.random()*.05;for(let c=0;c<4;c++){const q=i*4+c;D.position.setXYZ(q,n.x,n.y,n.z);D.v.setXYZ(q,v.x,v.y,v.z);D.s.setXYZ(q,b,li,z)}}
  for(const k of['position','v','s'])D[k].needsUpdate=true;
  S.on=true;S.act=act.m;S.t=-t0;S.sw=sw;S.live=true;S.u.uS.value=sw;S.u.uG.value=G;S.u.uW.value=G||(act.iai?.8:0);S.u.uSeed.value=Math.random()*60;S.u.uH.value=0;S.cut=1}
function stepSlashes(dt){for(const S of SL){if(!S.on)continue;S.t+=dt;
    // it rides with the body while the blade is moving, then stays in the air where it was cut
    if(S.live){S.d.matrix.copy(S.m.matrix.copy(HERO.m.body.matrixWorld));S.m.matrixWorldNeedsUpdate=S.d.matrixWorldNeedsUpdate=true;if(S.t>S.sw)S.live=false;else if(act.m!=S.act||SL[slI]!=S){S.live=false;S.cut=clamp(S.t/S.sw)}}
    const h=Math.min(S.cut,clamp(S.t/S.sw));S.u.uH.value=h;S.u.uT.value=S.t;const v=S.t>0&&TP&&walking;S.m.visible=v&&S.t<S.sw+.5;S.d.visible=v;if(S.t>S.sw+.85||S.cut<=0){S.on=S.m.visible=S.d.visible=false}}
  for(const s of STARS)if(s.l>0){s.l-=dt;s.s.material.uniforms.uL.value=Math.max(0,s.l/s.L);if(s.l<=0)s.s.visible=false}}
function clearSlashes(){clearUlt();for(const S of SL)S.on=S.m.visible=S.d.visible=false;for(const s of STARS){s.l=0;s.s.visible=false}}
