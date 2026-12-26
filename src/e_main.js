
/* ---------- sky ---------- */
const SKY={uS:{value:new V3()},uZ:{value:new THREE.Color()},uH:{value:new THREE.Color()},uG:{value:new THREE.Color()},uCL:{value:new THREE.Color()},uCD:{value:new THREE.Color()},uM:{value:new THREE.Color()},uCov:{value:.5},uDisc:{value:1},uStar:{value:0},uMoon:{value:0}};
const skyMat=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,uniforms:SKY,vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
fragmentShader:`varying vec3 d;uniform vec3 uS,uZ,uH,uG,uCL,uCD,uM;uniform float uCov,uDisc,uStar,uMoon;${NOISE}
float f6(vec2 p){float a=.5,r=0.;for(int i=0;i<7;i++){r+=a*ns(p);p=mat2(1.6,1.2,-1.2,1.6)*p+3.1;a*=.5;}return r;}
void main(){vec3 v=normalize(d);float h=max(v.y,0.),sd=max(dot(v,uS),0.);vec3 c=mix(uH,uZ,pow(h,.55));
float az=max(dot(normalize(v.xz),normalize(uS.xz)),0.);c+=uG*(pow(sd,6.)*.35+pow(sd,40.)*.7)+uG*.45*pow(az,3.)*exp(-h*7.);
c+=uStar*step(.9986,hh(floor(v.xz/(1.+v.y)*760.)))*hh(floor(v.xz*300.))*smoothstep(.02,.3,h)*vec3(.9,.95,1.1);
float disc=mix(smoothstep(.99965,.9998,dot(v,uS))*38.,smoothstep(.99955,.99972,dot(v,uS))*(2.6-1.1*fb(v.xy*90.)),uMoon);c+=disc*uDisc*mix(normalize(uG+.02)*1.6,vec3(.95,.97,1.),uMoon);
if(v.y>.0){vec2 p=v.xz/(v.y+.16)*.85;vec2 w=vec2(f6(p*.8+4.),f6(p*.8+9.));float n=f6(p*vec2(.75,1.5)+w*1.5),n2=f6((p+uS.xz*.12)*vec2(.75,1.5)+w*1.5);
float a=smoothstep(1.-uCov,1.-uCov+.3,n)*smoothstep(.0,.16,v.y);float li=clamp((n-n2)*3.2+.5,0.,1.);vec3 cl=mix(uCD,uCL,li)*(1.+pow(sd,8.)*1.3);cl+=uCL*pow(sd,18.)*(1.-a)*2.;c=mix(c,cl,a*.92);
float ci=smoothstep(.45,.8,f6(p*vec2(.35,2.6)+20.))*smoothstep(.05,.4,v.y)*.35;c=mix(c,uCL*(1.+sd),ci*(1.-a));}
float A=atan(v.x,-v.z);for(int i=0;i<3;i++){float k=float(i);float r=(.075-.02*k)*(.35+1.1*f6(vec2(A*(2.2+k*1.7)+k*7.,k)))*smoothstep(.05,.5,abs(A+.42)+.12*k);float m=smoothstep(.0015,-.0015,v.y-r);c=mix(c,mix(c,uM,.35+.24*k),m);}
if(v.y<0.)c=mix(c,uH*.5,smoothstep(0.,-.08,v.y));gl_FragColor=vec4(c,1.);}`});

const C=(h,m=1)=>{const c=new THREE.Color(h);return c.multiplyScalar(m)};
const dir=(az,el)=>{az*=Math.PI/180;el*=Math.PI/180;return new V3(Math.sin(az)*Math.cos(el),Math.sin(el),-Math.cos(az)*Math.cos(el))};
const PRE={
 sunset:{s:dir(-11,13),sun:C('#ffa45c',9),Z:C('#2f62ac',.95),H:C('#efb282',.82),G:C('#ff8a3c',1.25),CL:C('#ffb488',1.5),CD:C('#6c6288',.62),M:C('#a8674f',.75),cov:.53,star:0,moon:0,env:1.1,fog:C('#8f8aa6',.5),fs:C('#ff9a50',1.5),fd:.0045,lamp:.8,win:.85,glow:7,snow:0,wet:1,exp:.95,ray:.3,sat:1.06,lift:[.006,.01,.03],warm:[1.0,1,1.0]},
 night:{s:dir(-24,31),sun:C('#8fb4ff',1.9),Z:C('#10224a',1.0),H:C('#335a96',.8),G:C('#6f93d8',.3),CL:C('#8aa8dc',.45),CD:C('#22335a',.5),M:C('#14264a',.8),cov:.42,star:2.2,moon:1,env:1.35,fog:C('#22407a',.62),fs:C('#6a8cd0',.16),fd:.0045,lamp:2.3,win:2.1,glow:11,snow:0,wet:1,exp:1.3,ray:.1,sat:1.07,lift:[.004,.012,.034],warm:[.98,1,1.05]},
 snow:{s:dir(-30,38),sun:C('#a9c0f0',.45),Z:C('#46587c',.45),H:C('#8296b8',.42),G:C('#c0c8e0',.05),CL:C('#8f9fc0',.45),CD:C('#4c5c80',.42),M:C('#5f7396',.42),cov:.8,star:0,moon:0,env:.95,fog:C('#6a7da2',.42),fs:C('#8090b0',.05),fd:.013,lamp:2.1,win:2.2,glow:10,snow:1,wet:.75,exp:1.1,ray:0,sat:1.04,lift:[.006,.01,.024],warm:[1,1,1.02]},
 morning:{s:dir(128,36),sun:C('#ffe6c0',6.6),Z:C('#2f74c4',.95),H:C('#cfdde8',.95),G:C('#ffe4b8',.5),CL:C('#ffffff',1.35),CD:C('#a3b4d0',.9),M:C('#8fabc8',.85),cov:.36,star:0,moon:0,env:1.1,fog:C('#b9cbdc',.7),fs:C('#ffe6c0',.35),fd:.0036,lamp:0,win:.1,glow:.3,snow:0,wet:.8,exp:.82,ray:.3,sat:1.1,lift:[.0,.004,.016],warm:[1.02,1,.98]}};

/* light inside the rooms: lamp colour, strength, window colour, strength */
const INL={sunset:[[1,.6,.3],2.6,[1,.58,.36],3.2],night:[[1,.62,.32],4.2,[.25,.42,.9],0.8],snow:[[1,.64,.34],4.0,[.5,.65,1],1.4],morning:[[1,.7,.42],0.9,[1,.96,.88],5.0]};
/* ---------- renderer ---------- */
const Q=new URLSearchParams(location.search),canvas=$('c');
const R=(()=>{const o={canvas,antialias:false};try{return new THREE.WebGLRenderer({...o,powerPreference:'high-performance'})}catch{return new THREE.WebGLRenderer(o)}})();
R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;R.shadowMap.autoUpdate=false;R.toneMapping=THREE.NoToneMapping;R.info.autoReset=true;
aniso=Math.min(8,R.capabilities.getMaxAnisotropy());
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(70,1,.06,900);
const sun=new THREE.DirectionalLight(0xffffff,1);sun.castShadow=true;{const S=Math.min(GFX.sh,R.capabilities.maxTextureSize);sun.shadow.mapSize.set(S,S);const c=sun.shadow.camera;c.left=-86;c.right=86;c.top=82;c.bottom=-62;c.near=10;c.far=400;sun.shadow.bias=-.0012;sun.shadow.normalBias=.16;sun.shadow.radius=1.6}
scene.add(sun,sun.target);
const skyScene=new THREE.Scene();skyScene.add(new THREE.Mesh(new THREE.BoxGeometry(10,10,10),skyMat));
const cubeOpt={type:THREE.HalfFloatType,generateMipmaps:false,depthBuffer:false};
const cubeA=new THREE.WebGLCubeRenderTarget(GFX.sky,cubeOpt),cubeB=new THREE.WebGLCubeRenderTarget(128,cubeOpt);
const pm=new THREE.PMREMGenerator(R);let envRT=null,cur='sunset';
function setPreset(n){const p=PRE[cur=n];SKY.uS.value.copy(p.s);SKY.uZ.value=p.Z;SKY.uH.value=p.H;SKY.uG.value=p.G;SKY.uCL.value=p.CL;SKY.uCD.value=p.CD;SKY.uM.value=p.M;SKY.uCov.value=p.cov;SKY.uStar.value=p.star;SKY.uMoon.value=p.moon;
  SKY.uDisc.value=n=='snow'?0:1;new THREE.CubeCamera(.1,50,cubeA).update(R,skyScene);SKY.uDisc.value=0;new THREE.CubeCamera(.1,50,cubeB).update(R,skyScene);
  envRT?.dispose();envRT=pm.fromCubemap(cubeB.texture);scene.environment=envRT.texture;scene.background=cubeA.texture;
  sun.color.copy(p.sun);sun.intensity=1;sun.position.copy(p.s).multiplyScalar(200);R.shadowMap.needsUpdate=true;
  for(const m of Object.values(MAT)){m.envMapIntensity=p.env*(m===MAT.glass?1.5:1)}
  U.uLamp.value=p.lamp;U.uSnow.value=p.snow;U.uSun.value.copy(p.s);U.uFogC.value=p.fog;U.uFogS.value=p.fs;U.uFogD.value=p.fd;U.uWet.value=p.wet;{const k=INL[n];U.uLC.value.setRGB(...k[0]).multiplyScalar(k[1]);U.uWC.value.setRGB(...k[2]).multiplyScalar(k[3])}MAT.lit.emissiveIntensity=p.win;MAT.glow.emissiveIntensity=p.glow;MAT.dial.emissiveIntensity=.1+p.win*.42;MAT.dialIn.emissiveIntensity={sunset:1.5,night:.95,snow:1.05,morning:2.2}[n];
  const f=FIN.uniforms;f.uExp.value=p.exp;f.uRay.value=p.ray;f.uSat.value=p.sat;f.uLift.value.set(...p.lift);f.uWarm.value.set(...p.warm);
  $('sub').textContent={sunset:'雨上がりの石畳の先で、日が海に沈んでいく。',night:'店の灯りが、濡れた石畳に落ちている。',snow:'屋根も屋台も、雪をかぶっている。',morning:'朝の光が、通りの奥まで届いている。'}[n];
  snowP.visible=p.snow>0;dust.visible=!p.snow&&n!='night';dust.material.uniforms.uC.value.copy(p.fs).multiplyScalar(.9);jets.material.uniforms.uC.value.copy(p.H).lerp(p.sun,.12).multiplyScalar(n=='night'?.9:.75);
  document.querySelectorAll('#bar .t').forEach(b=>b.setAttribute('aria-pressed',b.dataset.p==n))}

/* final grade: light shafts, film curve, split tone, vignette, grain */
const FIN=new ShaderPass(new THREE.ShaderMaterial({uniforms:{tDiffuse:{value:null},uSP:{value:new V3()},uRay:{value:.5},uExp:{value:1},uSat:{value:1},uLift:{value:new V3()},uWarm:{value:new V3(1,1,1)},uT:U.uT,uAs:{value:1}},
vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
fragmentShader:`varying vec2 v;uniform sampler2D tDiffuse;uniform vec3 uSP,uLift,uWarm;uniform float uRay,uExp,uSat,uT,uAs;
float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
vec3 aces(vec3 c){c=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777)*c;c=(c*(c+.0245786)-.000090537)/(c*(.983729*c+.432951)+.238081);return mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*c;}
vec3 ok(vec3 c){uvec3 u=floatBitsToUint(c);for(int i=0;i<3;i++)if((u[i]&0x7f800000u)==0x7f800000u)c[i]=(u[i]&0x007fffffu)==0u&&(u[i]&0x80000000u)==0u?60.:0.;return clamp(c,0.,60.);}
void main(){vec3 c=ok(texture2D(tDiffuse,v).rgb);
if(uRay*uSP.z>.001){vec2 d=(uSP.xy-v)*.75/40.;vec2 p=v+d*(.25+.5*h(gl_FragCoord.xy+fract(uT)));float w=1.;vec3 r=vec3(0.);for(int i=0;i<40;i++){vec3 s=ok(texture2D(tDiffuse,clamp(p,0.,1.)).rgb);float in_=step(0.,p.y)*step(p.y,1.);r+=min(max(s-1.0,0.),5.)*w*in_;p+=d;w*=.963;}c+=r/40.*uRay*uSP.z;}
c=aces(c*uExp*1.55*uWarm);c=max(c,0.);c=pow(c,vec3(1./2.2));float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,uSat);c+=uLift*(1.-l)*(1.-l);
vec2 q=(v-.5)*vec2(min(uAs,1.3),1.);c*=1.-dot(q,q)*.45;c+=(h(gl_FragCoord.xy+fract(uT)*91.)-.5)*.014;gl_FragColor=vec4(c,1.);}`}));

/* particles */
const pts=(n,box,frag,vert,un={})=>{const g=new THREE.BufferGeometry(),a=new Float32Array(n*3),s=new Float32Array(n);for(let i=0;i<n;i++){a[i*3]=rnd();a[i*3+1]=rnd();a[i*3+2]=rnd();s[i]=rnd()}g.setAttribute('position',new THREE.BufferAttribute(a,3));g.setAttribute('s',new THREE.BufferAttribute(s,1));
  const m=new THREE.Points(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uT:U.uW,uPx:{value:800},uC:{value:new THREE.Color(1,1,1)},uIB:U.uIB,...un},vertexShader:`attribute float s;uniform float uT,uPx;uniform vec3 uIB[${NR*2}];varying float a;void main(){vec3 p=position;${vert}vec4 m=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;gl_PointSize*=uPx/max(-m.z,.3);}`,fragmentShader:`varying float a;uniform vec3 uC;void main(){float r=length(gl_PointCoord-.5)*2.;${frag}}`}));m.frustumCulled=false;return m};
const WRAP=(b,mv)=>`vec3 B=vec3(${b});p=p*B+${mv};p=mod(p-cameraPosition+B*.5,B)-B*.5+cameraPosition;`;
const snowP=pts(MOBILE?3500:6000,0,'gl_FragColor=vec4(vec3(.95,.97,1.05)*.8,smoothstep(1.,.2,r)*a);',WRAP('34.,18.,34.','vec3(sin(uT*.5+s*30.)*.6+uT*.35,-uT*(.7+s*.6),cos(uT*.4+s*20.)*.6)')+'gl_PointSize=.018+.02*s;a=.85;for(int i=0;i<'+NR+';i++)if(all(greaterThan(p,uIB[i*2]-.3))&&all(lessThan(p,uIB[i*2+1]+.3)))a=0.;');
const dust=pts(500,0,'gl_FragColor=vec4(uC,smoothstep(1.,.0,r)*a);',WRAP('22.,9.,22.','vec3(sin(uT*.13+s*40.)*1.3,sin(uT*.17+s*25.)*.7,cos(uT*.11+s*33.)*1.3)')+'gl_PointSize=.008+.012*s;a=.16+.24*sin(uT*.8+s*60.);');
const jets=pts(1500,0,'gl_FragColor=vec4(uC,smoothstep(1.,.1,r)*a);',`float k=floor(p.x*24.),q=fract(uT*.62+p.y),an=k/24.*6.2832+(p.z-.5)*.06;float R0,R1,y0,vy;if(k<8.){R0=.05;R1=.5;y0=3.1;vy=2.;an=k/8.*6.2832+(p.z-.5)*.2;}else{R0=1.28;R1=1.75;y0=1.93;vy=.0;an+=.1;}float t=q*.62;p=vec3(cos(an)*mix(R0,R1,q),y0+vy*t-4.9*t*t*(k<8.?1.35:.72),sin(an)*mix(R0,R1,q)+1.);p.y=max(p.y,.57);gl_PointSize=.022+.03*s;a=.5*(1.-q*.4);`);

/* ---------- planar reflection for wet stone and water ---------- */
const mir=new THREE.PerspectiveCamera(),bias=new THREE.Matrix4().set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),plane=new THREE.Plane(),clipV=new THREE.Vector4(),qv=new THREE.Vector4();let rRT=null,hideInMirror=[];
function mirror(){cam.updateMatrixWorld();const p=new V3().setFromMatrixPosition(cam.matrixWorld),m=new THREE.Matrix4().extractRotation(cam.matrixWorld),l=new V3(0,0,-1).applyMatrix4(m).add(p),u=new V3(0,1,0).applyMatrix4(m);p.y*=-1;l.y*=-1;
  mir.position.copy(p);mir.up.set(u.x,-u.y,u.z);mir.lookAt(l);mir.updateMatrixWorld();mir.projectionMatrix.copy(cam.projectionMatrix);
  U.uTM.value.copy(bias).multiply(mir.projectionMatrix).multiply(mir.matrixWorldInverse.copy(mir.matrixWorld).invert());
  plane.set(new V3(0,1,0),-.02).applyMatrix4(mir.matrixWorldInverse);clipV.set(plane.normal.x,plane.normal.y,plane.normal.z,plane.constant);const P=mir.projectionMatrix,e=P.elements;qv.set((Math.sign(clipV.x)+e[8])/e[0],(Math.sign(clipV.y)+e[9])/e[5],-1,(1+e[10])/e[14]);clipV.multiplyScalar(2/clipV.dot(qv));e[2]=clipV.x;e[6]=clipV.y;e[10]=clipV.z+1;e[14]=clipV.w;
  const s=hideInMirror.map(o=>o.visible);hideInMirror.forEach(o=>o.visible=false);U.uRefl.value=null;R.setRenderTarget(rRT);R.clear();R.render(scene,mir);R.setRenderTarget(null);hideInMirror.forEach((o,i)=>o.visible=s[i]);U.uRefl.value=rRT.texture}

let comp,bloom,scale=1;const maxPR=Math.min(devicePixelRatio||1,GFX.pr);
let rzKey='';function resize(){const w=innerWidth,h=innerHeight,pr=maxPR*scale,rk=w+'|'+h+'|'+pr,fv=w<h?82:66;/* a cutscene leaves its own lens behind */if(cam.fov!=fv&&!cut){cam.fov=fv;cam.updateProjectionMatrix()}if(rk==rzKey||!w||!h)return;rzKey=rk;R.setPixelRatio(pr);R.setSize(w,h,false);cam.aspect=w/h;cam.fov=w<h?82:66;cam.updateProjectionMatrix();
  if(!comp){const rt=new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType,samples:GFX.aa});comp=new EffectComposer(R,rt);comp.addPass(new RenderPass(scene,cam));bloom=new UnrealBloomPass(new THREE.Vector2(w,h),.2,.75,1.0);/* one undefined pixel would be smeared over half the screen by the blur: test the bits (fast-math cannot remove that) and drop it */
    const hp=bloom.materialHighPassFilter;hp.fragmentShader=hp.fragmentShader.replace('void main()','vec3 ok(vec3 c){uvec3 u=floatBitsToUint(c);for(int i=0;i<3;i++)if((u[i]&0x7f800000u)==0x7f800000u)c[i]=(u[i]&0x007fffffu)==0u&&(u[i]&0x80000000u)==0u?60.:0.;return clamp(c,0.,60.);}\nvoid main()').replace(/vec4 texel = [^;]*;/,m=>m+'texel=vec4(ok(texel.rgb),1.);');hp.needsUpdate=true;comp.addPass(bloom);FIN.renderToScreen=true;FIN.needsSwap=false;comp.addPass(FIN)}
  comp.setPixelRatio(pr);comp.setSize(w,h);const f=.5*pr;rRT?.dispose();rRT=new THREE.WebGLRenderTarget(Math.max(2,w*f|0),Math.max(2,h*f|0),{type:THREE.HalfFloatType,generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter});
  FIN.uniforms.uAs.value=w/h;const px=h*pr/(2*Math.tan(cam.fov*Math.PI/360));for(const p of[snowP,dust,jets])p.material.uniforms.uPx.value=px}

/* ---------- walking ---------- */
const me={p:new V3(1.5,0,44),yaw:0,pitch:.03,v:new V3(),vy:0,g:true,bob:0,eye:1.66};const RAD=.27;
/* colliders bucketed in 2 m cells */
let HG=null;const EMPTY=[];function hashCol(){HG=new Map();for(const c of COL)for(let i=Math.floor((Math.max(c.x0,-60)-.5)/2);i<=Math.floor((Math.min(c.x1,70)+.5)/2);i++)for(let j=Math.floor((Math.max(c.z0,-82)-.5)/2);j<=Math.floor((Math.min(c.z1,82)+.5)/2);j++){const k=(i+64)*256+j+64;let a=HG.get(k);if(!a)HG.set(k,a=[]);a.push(c)}}
const near=(x,z)=>HG?HG.get((Math.floor(x/2)+64)*256+Math.floor(z/2)+64)||EMPTY:COL;
function groundY(x,z,y){let g=floorAt(x,z);for(const c of near(x,z))if(c.y1<60&&c.y1<=y+.42&&c.y1>g&&x>c.x0-.18&&x<c.x1+.18&&z>c.z0-.18&&z<c.z1+.18)g=c.y1;return g}
function free(x,z,y){if(x<-36.7||x>59||z<-67.4||z>63.7)return false;if(floorAt(x,z)>y+.5)return false;for(const c of near(x,z))if(x>c.x0-RAD&&x<c.x1+RAD&&z>c.z0-RAD&&z<c.z1+RAD&&c.y1>y+.42&&c.y0<y+1.7)return false;return true}
const key={},joy={x:0,y:0};let walking=false,wantJump=false,stepAcc=0;
function move(dt){let fx=(key.KeyD||key.ArrowRight?1:0)-(key.KeyA||key.ArrowLeft?1:0)+joy.x,fz=(key.KeyS||key.ArrowDown?1:0)-(key.KeyW||key.ArrowUp?1:0)+joy.y;const l=Math.hypot(fx,fz);if(l>1){fx/=l;fz/=l}
  const crouch=key.KeyC||key.ControlLeft,sp=crouch?1.9:key.ShiftLeft||key.ShiftRight||Math.hypot(joy.x,joy.y)>.97?6.2:3.7,c=Math.cos(me.yaw),s=Math.sin(me.yaw),tx=(fx*c+fz*s)*sp,tz=(-fx*s+fz*c)*sp,k=1-Math.exp(-dt*(me.g?11:3));me.v.x+=(tx-me.v.x)*k;me.v.z+=(tz-me.v.z)*k;
  let nx=me.p.x+me.v.x*dt,nz=me.p.z+me.v.z*dt;if(free(nx,me.p.z,me.p.y))me.p.x=nx;else me.v.x=0;if(free(me.p.x,nz,me.p.y))me.p.z=nz;else me.v.z=0;
  const g=groundY(me.p.x,me.p.z,me.p.y);if(me.g&&wantJump){me.vy=4.9;me.g=false}wantJump=false;
  if(me.g){if(g<me.p.y-.45)me.g=false,me.vy=0;else me.p.y+=(g-me.p.y)*(1-Math.exp(-dt*22))}else{me.vy-=13*dt;if(me.vy>0)for(const c of near(me.p.x,me.p.z))if(c.y0>me.p.y+1.2&&c.y0<me.p.y+me.eye+.2&&me.p.x>c.x0&&me.p.x<c.x1&&me.p.z>c.z0&&me.p.z<c.z1){me.vy=0;break}me.p.y+=me.vy*dt;if(me.p.y<=g&&me.vy<0){me.p.y=g;me.g=true;step(.7)}}
  const v=Math.hypot(me.v.x,me.v.z);if(me.g){me.bob+=v*dt*1.75;stepAcc+=v*dt;if(stepAcc>(v>5?1.9:1.45)){stepAcc=0;step(v>5?.55:.35)}}me.eye+=((crouch?1.05:1.66)-me.eye)*(1-Math.exp(-dt*12));
  const a=Math.min(1,v/4)*.028;cam.position.set(me.p.x+Math.cos(me.bob)*a*c*.7,me.p.y+me.eye+Math.abs(Math.sin(me.bob))*a*1.3,me.p.z-Math.cos(me.bob)*a*s*.7);cam.rotation.set(me.pitch,me.yaw,0,'YXZ')}

/* cinematic camera: [position, look-at, seconds] shots with a slow drift */
const SHOTS=[[[2.2,1.35,41],[.6,1.7,27],[-1.2,5.2,-30],[-2,4.6,-40],15],[[15.5,2.2,13],[11.5,2.6,15],[-13,9,-9],[-18,30,-10],14],[[-34.4,4.2,58],[-33.8,4.2,45],[-34,4.8,20],[-34,4.8,10],11],[[37,2.5,37],[37,1.7,14],[37,1.6,-20],[36.4,2,-40],14],[[-3,1.5,-42],[2.5,2.2,-58],[-14,4,-120],[-20,7,-140],12],[[-5,21,60],[3,15,30],[0,6,-20],[-6,6,-60],14],[[-26.5,3.6,1],[-14,1.7,3.4],[0,2,1],[18,4,-2],11],[[25.9,1.7,8.2],[24.6,1.65,7.7],[14,1.9,6.6],[2,2.2,2.5],10],[[13.9,1.75,-22.2],[12.9,1.7,-22.1],[7,1.5,-23.6],[7,1.4,-24.4],10],[[-20.2,54.1,-13.4],[-20.6,54.2,-14.9],[-8,46,-50],[-20,45,-60],13]];
let shot=0,shotT=0;
function cine(dt){let S=SHOTS[shot];shotT+=dt;if(shotT>S[4]){shotT=0;cam.up.set(0,1,0);shot=(shot+1)%SHOTS.length;S=SHOTS[shot]}const t=shotT/S[4],e=t*t*(3-2*t)*.5+t*.5;cam.position.set(...S[0].map((v,i)=>mix(v,S[1][i],e)));cam.up.set(0,1,0);cam.lookAt(...S[2].map((v,i)=>mix(v,S[3][i],e)));shade=Math.max(sst(.6,0,shotT),sst(S[4]-.6,S[4],shotT))}
let shade=0;

/* ---------- sound (synthesised) ---------- */
let AC=null,master,noiseB,on=false;
function audio(){if(!AC){AC=new(window.AudioContext||webkitAudioContext)();master=AC.createGain();master.gain.value=0;/* heavy blows add up: round the peaks off softly instead of letting them crack */{const g=AC.createGain(),w=AC.createWaveShaper(),c=new Float32Array(2049);for(let i=0;i<2049;i++){const v=(i/1024-1)*4,a=Math.abs(v);c[i]=Math.sign(v)*(a<.6?a:.6+.38*Math.tanh((a-.6)/.62))}g.gain.value=.25;w.curve=c;master.connect(g).connect(w).connect(AC.destination)}loadRec();noiseB=AC.createBuffer(1,AC.sampleRate*4,AC.sampleRate);const d=noiseB.getChannelData(0);let b=0;for(let i=0;i<d.length;i++){b=b*.96+(Math.random()*2-1)*.2;d[i]=b}
    const loop=(f,type,q)=>{const s=AC.createBufferSource();s.buffer=noiseB;s.loop=true;const l=AC.createBiquadFilter();l.type=type;l.frequency.value=f;l.Q.value=q;const g=AC.createGain();g.gain.value=0;s.connect(l).connect(g).connect(master);s.start();return g};AC.sea=loop(420,'lowpass',.4);AC.fo=loop(2600,'bandpass',.5)}AC.resume()}
function step(v){if(!on||!AC)return;if(rec('foot'+(ftI^=1),v*2.2,.92))return;const s=AC.createBufferSource();s.buffer=noiseB;const f=AC.createBiquadFilter();f.type='bandpass';f.frequency.value=rrR(700,1150);f.Q.value=1.1;const g=AC.createGain(),t=AC.currentTime;g.gain.setValueAtTime(v*1.6,t);g.gain.exponentialRampToValueAtTime(.001,t+.11);s.connect(f).connect(g).connect(master);s.start(t,Math.random()*3,.13)}
const rrR=(a,b)=>a+Math.random()*(b-a);
function ambience(dt=.016){if(!AC||!on)return;bgTick(dt);const p=cam.position,t=AC.currentTime;AC.sea.gain.setTargetAtTime((.1+.9*TF.v)*(.25+.9*Math.exp(-Math.max(0,p.z+68)/26))*(.7+.3*Math.sin(U.uT.value*.55)),t,.4);AC.fo.gain.setTargetAtTime(TF.v*1.5/(1+Math.hypot(p.x,p.z-1)**2*.045),t,.3)}

/* ---------- controls ---------- */
const root=document.documentElement;let hintT;const hint=(s,ms=6000)=>{$('hint').textContent=s;$('hint').style.opacity=1;clearTimeout(hintT);hintT=setTimeout(()=>$('hint').style.opacity=0,ms)};
let usedTouch=MOBILE;
function start(f){walking=true;shade=0;HERO.a=me.yaw;HERO.cy=null;HERO.show();root.classList.toggle('touch',usedTouch);root.classList.add('walk');$('back').hidden=false;$('jump').hidden=!usedTouch;if(!f)hint(usedTouch?'画面の左側で移動、右側で視点。大きく倒すと走ります':'WASDで移動、マウスで視点、Shiftで走る、Spaceで跳ぶ、Cでしゃがむ');if(!usedTouch&&f!=2)lock()}
function stop(){if(BT.on)endFight();walking=false;HERO.show();root.classList.remove('walk');$('back').hidden=true;$('jump').hidden=true;document.exitPointerLock?.()}
const lock=()=>{try{canvas.requestPointerLock?.()?.catch?.(()=>{})}catch{}};
$('go').onclick=()=>start();$('back').onclick=stop;$('hide').onclick=e=>{e.stopPropagation();root.classList.add('clean');hint(document.pointerLockElement||(walking&&!usedTouch)?'クリックかEscで表示を戻す':'画面をタップすると表示が戻ります',3000)};
/* sound is on unless switched off; browsers only let it start from a tap or a key */
let want=true;const setSnd=v=>{on=v;master.gain.setTargetAtTime(v?.5:0,AC.currentTime,.3);$('snd').textContent=want?'音 入':'音 切';$('snd').setAttribute('aria-pressed',want)};
$('snd').onclick=()=>{want=!want;audio();setSnd(want)};for(const k of['touchend','click','keydown'])addEventListener(k,()=>{if(want&&(!on||AC.state!='running')){audio();setSnd(true)}},{capture:true,passive:true});
document.addEventListener('visibilitychange',()=>{if(AC)document.hidden?AC.suspend():want&&AC.resume()});
document.querySelectorAll('#bar .t').forEach(b=>b.onclick=()=>{if(b.dataset.p==cur)return;change(b.dataset.p)});
const frame1=()=>new Promise(r=>requestAnimationFrame(()=>r())),sleep=t=>new Promise(r=>setTimeout(r,t));let busy=false;
async function change(n,msg){if(busy)return;busy=true;$('msg').textContent=msg||{sunset:'日が傾いていきます',night:'灯りをともしています',snow:'雪が降りはじめます',morning:'夜が明けていきます'}[n];$('prog').hidden=true;$('veil').classList.remove('off');
  await sleep(620);try{setPreset(n);R.getContext().finish();await frame1();await frame1()}finally{$('veil').classList.add('off');busy=false}}
addEventListener('keydown',e=>{if(e.metaKey)return;if(e.code=='Escape')root.classList.remove('clean');if(walking&&/Arrow|Space/.test(e.code))e.preventDefault();if(e.code=='Space'&&!e.repeat)wantJump=true;key[e.code]=true});addEventListener('keyup',e=>key[e.code]=false);addEventListener('blur',()=>{for(const k in key)key[k]=false});
const look=(dx,dy,k)=>{HERO.lookT=performance.now();me.yaw-=dx*k;me.pitch=clamp(me.pitch-dy*k,-1.45,1.45)};
addEventListener('mousemove',e=>{if(walking&&document.pointerLockElement==canvas)look(e.movementX,e.movementY,.0021)});
const ptr=new Map();
/* a phone does not always say when a finger lifts (a system gesture, a notification, a long pause), so the pad never trusts that alone */
const stickOff=()=>{joy.x=joy.y=0;$('stick').hidden=true},letGo=()=>{ptr.clear();stickOff();for(const k in key)key[k]=false};
function recount(e){if(!ptr.size)return;const T=[...e.touches].filter(t=>t.target==canvas);for(const[id,p]of ptr){if(p.mouse)continue;const k=T.findIndex(t=>Math.hypot(t.clientX-p.x,t.clientY-p.y)<70);if(k>=0){T.splice(k,1);continue}if(performance.now()-p.t<60)continue;ptr.delete(id);if(p.st)stickOff()}}
for(const k of['touchstart','touchend','touchcancel'])addEventListener(k,e=>setTimeout(recount,0,{touches:[...e.touches]}),{capture:true,passive:true});
for(const k of['blur','pagehide','orientationchange'])addEventListener(k,letGo);document.addEventListener('visibilitychange',letGo);addEventListener('contextmenu',e=>e.preventDefault());
canvas.addEventListener('pointerdown',e=>{if(root.classList.contains('clean')&&!walking){root.classList.remove('clean');return}if(!walking)return;if(e.pointerType=='mouse'){lock()}else usedTouch=true;const st=e.pointerType!='mouse'&&e.clientX<innerWidth*.45;/* a new finger on the left always takes the pad over */if(st){for(const[id,p]of ptr)if(p.st)ptr.delete(id);joy.x=joy.y=0}ptr.set(e.pointerId,{mouse:e.pointerType=='mouse',x:e.clientX,y:e.clientY,ox:e.clientX,oy:e.clientY,yaw:me.yaw,pitch:me.pitch,st,t:performance.now()});try{canvas.setPointerCapture(e.pointerId)}catch{}if(st){const s=$('stick');s.hidden=root.classList.contains('clean');s.style.left=e.clientX+'px';s.style.top=e.clientY+'px';s.firstChild.style.transform=''}});
canvas.addEventListener('pointermove',e=>{const p=ptr.get(e.pointerId);if(!p)return;if(p.st){let x=(e.clientX-p.ox)/52,y=(e.clientY-p.oy)/52;const l=Math.hypot(x,y);if(l>1){x/=l;y/=l}const dz=l<.14?0:1;joy.x=x*dz;joy.y=y*dz;$('stick').firstChild.style.transform=`translate(${x*38}px,${y*38}px)`}else if(document.pointerLockElement!=canvas)look(e.clientX-p.x,e.clientY-p.y,e.pointerType=='mouse'?.004:.0056);p.x=e.clientX;p.y=e.clientY});
const up=e=>{const p=ptr.get(e.pointerId);if(!p)return;ptr.delete(e.pointerId);
  {const dx=e.clientX-p.ox,dy=e.clientY-p.oy;if(BT.on&&e.type=='pointerup'&&e.pointerType!='mouse'&&performance.now()-p.t<230&&Math.hypot(dx,dy)>34&&BT.flick(p.st?'L':'R',dx,dy)&&!p.st){me.yaw=p.yaw;me.pitch=p.pitch}}if(p.st)stickOff();else if(root.classList.contains('clean')&&performance.now()-p.t<250)root.classList.remove('clean')};for(const k of['pointerup','pointercancel'])addEventListener(k,up,true);canvas.addEventListener('lostpointercapture',up);
$('jump').addEventListener('pointerdown',e=>{e.preventDefault();wantJump=true});

/* ---------- run ---------- */
let last=0,acc=0,fr=0,tick=0;
const RC=[0,[23.5,7.5],[11,-23.5],[48.7,-1],[-24,-10]];let roomM=[];
function render(){for(const m of roomM){const c=RC[m.userData.rk];m.visible=Math.hypot(cam.position.x-c[0],cam.position.z-c[1])<26}
  U.uT.value%=3600;U.uW.value%=3600;if(tick++%(scale<.7?2:1)==0)mirror();const s=U.uSun.value.clone().multiplyScalar(400).add(cam.position).project(cam),f=new V3(0,0,-1).applyQuaternion(cam.quaternion).dot(U.uSun.value);FIN.uniforms.uSP.value.set(s.x*.5+.5,s.y*.5+.5,sst(.1,.6,f));comp.render()}
function loop(t){requestAnimationFrame(loop);const raw=(t-last)/1000;last=t;const dt=Math.min(raw,.05);if(document.hidden||window.__dead)return;U.uT.value+=dt;TF.v+=(TF.to-TF.v)*(1-Math.exp(-dt*(TF.to?.9:2.4)));if(!TF.to&&TF.v<.004)TF.v=0;U.uW.value+=dt*TF.v;stepTower(dt);viewSync();walking?(BT.on?BT.frame(dt):(move(dt),HERO.pose(dt),HERO.frame(dt))):cine(Math.min(raw,.5));canvas.style.opacity=1-shade;render();ambience();
  if(raw<.25){acc+=raw;fr++}if(acc>2){tune(fr/acc);acc=fr=0}}
/* Resolution follows what the device manages. iPhones cap at 30 fps in Low Power Mode, so a steady 30 is a ceiling, not a
   slow device: compare with the best rate seen, and undo any cut that did not buy speed. */
/* every change rebuilds all screen buffers, which is a memory spike on a phone: at most three cuts and one undo, then leave it alone. */
const TU={best:0,n:0,prev:0,cut:0,left:3};
function tune(f){if(!TU.n++||BT.phase=='fight'&&f>20)return;if(TU.cut){TU.cut=0;if(f<TU.prev*1.07){scale/=.86;TU.left=0;resize();return}}
  TU.best=Math.max(TU.best*.995,f);if(TU.left>0&&TU.n>3&&(f<26||TU.best>44&&f<44)&&scale>.72){TU.prev=f;TU.cut=1;TU.left--;scale*=.86;resize()}}
const wait=()=>new Promise(r=>setTimeout(r,40));
/* once the still town is on the graphics chip, its copy in script memory is dead weight */
function freeCPU(){const drop=function(){this.array=null};scene.traverse(o=>{if(!o.isMesh||o===snowP||o===dust||o===jets)return;const g=o.geometry;if(!g.boundingSphere)g.computeBoundingSphere();for(const a of[...Object.values(g.attributes),g.index])if(a&&a.isBufferAttribute&&a.usage==THREE.StaticDrawUsage)a.onUpload(drop)})}
const alive=v=>LS.set('run',v?1:null);addEventListener('pagehide',()=>alive(0));document.addEventListener('visibilitychange',()=>{if(window.__up)alive(!document.hidden)});
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();saveRun();LS.set('tier',Math.min(2,TIER+1));alive(0);window.__dead=1;$('msg').textContent='描画が止まりました。再読み込みすると、続きから遊べます';$('prog').hidden=true;$('retry').hidden=false;$('veil').classList.remove('off')});
async function boot(){try{stage('石畳を敷いています',15);await wait();const T=buildTextures();stage('壁を塗っています',45);await wait();buildMaterials(T);MAT.water2=patch(new THREE.MeshStandardMaterial({color:0x24494a,roughness:.1,vertexColors:true}));stage('家を建てています',60);await wait();buildTown();const ms=flush(scene);U.uIB.value=ROOMS;U.uIL.value=RL;stage('灯りをともしています',80);await wait();bakeWorldMap();
  const sea=new THREE.Mesh(new THREE.PlaneGeometry(1600,900),MAT.water);sea.rotation.x=-Math.PI/2;sea.position.set(0,-1.3,-386);const sea2=sea;scene.add(sea);sea.receiveShadow=true;scene.add(snowP,dust,jets);
  hideInMirror=[sea,snowP,dust,...ms.filter(m=>['cobble','slabW'].includes(m.userData.mat))];hashCol();roomM=ms.filter(m=>m.userData.rk);hideInMirror.push(...roomM,...ms.filter(m=>!m.userData.rk&&['metal','flower','glassy','sign'].includes(m.userData.mat)));buildTowerParts();countryside();freeCPU();BT.init();HERO.init();resize();setPreset(cur);let rzT=0;addEventListener('resize',()=>{clearTimeout(rzT);rzT=setTimeout(resize,180)});
  const h=window.claude?.hot;h?.snapshot?.(()=>({p:me.p.toArray(),y:me.yaw,c:cur}));const d=h?.data;if(d?.p){me.p.fromArray(d.p);me.yaw=d.y;if(PRE[d.c])setPreset(d.c)}
  stage('空を描いています',95);await wait();cine(0);render();window.__up=1;LS.set('boot',null);
  window.__t={viewSync,ambience,joy,ptr,R,me,cam,SHOTS,setPreset,render,U,scene,move,free,resize,FIN,bloom,MAT,floorAt,groundY,COL,BT,HERO,TW,TF,stepTower,CHEST,PICK,strikeBell};
  resumeUI();if(!window.__hold){$('veil').classList.add('off');alive(1);requestAnimationFrame(t=>{last=t;loop(t)})}else window.__ready=1}catch(e){console.error(e);bootWhy(e);window.__ready='err '+e.stack}}
boot();
