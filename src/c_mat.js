
/* ---------- shared shader patch: baked ambient shade + lamp light, haze, snow, wet ground ---------- */
const WM=160;
const U={uWM:{value:null},uLamp:{value:1},uSnow:{value:0},uSun:{value:new V3(0,1,0)},uFogC:{value:new THREE.Color()},uFogS:{value:new THREE.Color()},uFogD:{value:.004},uT:{value:0},uW:{value:0},uRefl:{value:null},uTM:{value:new THREE.Matrix4()},uWet:{value:1},uIB:{value:[]},uIL:{value:[]},uLC:{value:new THREE.Color()},uWC:{value:new THREE.Color()}};
const NR=8; // interior volumes
const NOISE=`
float hh(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){return ns(p)*.5+ns(p*2.03+7.)*.25+ns(p*4.1+3.)*.15+ns(p*8.3)*.1;}`;
/* what his clothes are made of. fx = (stuff, across, down): 1 cloth, 2 brass, 3 leather, 5 cape, 6 coat skirt */
const HEROF={head:`varying vec3 vFX,vOP;
float hTw(float x){return sin(x)*(1.-smoothstep(.5,1.7,fwidth(x)));}
float hFold(vec2 q){return ns(vec2(q.x*27.+q.y*2.6,q.y*1.9+3.))*.62+ns(vec2(q.x*58.-q.y*4.,q.y*3.1+7.))*.30+ns(vec2(q.x*12.,q.y*6.))*.16;}`,
col:`float hI=floor(vFX.x+.5);bool hC=hI==1.||hI>4.5;vec2 hP=vec2(atan(vOP.x,vOP.z+.0001)*.14+vOP.x*.25,vOP.y);
if(hC){float tw=hTw((hP.x+hP.y*.8)*2300.)*.055+hTw((hP.x*.7-hP.y)*3100.)*.022;diffuseColor.rgb*=1.+tw+(fb(hP*vec2(46.,38.))-.5)*.13;
 float lu=dot(diffuseColor.rgb,vec3(.33)),fo=hFold(hP);float br=smoothstep(.60,.655,fo)*(1.-smoothstep(.66,.84,fo)*.7);diffuseColor.rgb*=mix(vec3(1.),lu>.4?vec3(.80,.83,.92):vec3(.62,.66,.78),br*(gl_FrontFacing?.85:.4));diffuseColor.rgb*=1.+.10*smoothstep(.42,.32,fo);}
if(hI==3.){float sc=smoothstep(.56,.76,fb(vOP.xy*34.+vOP.z*21.));diffuseColor.rgb*=.84+.32*fb(vOP.yz*vec2(58.,70.)+vOP.x*40.);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*1.7+.012,sc*.4);}
if(hI==5.&&gl_FrontFacing){float y=(vFX.z-.905)/.07,u=vFX.y*42.,k=floor(u),x=abs(fract(u)-.5);float big=step(mod(k,3.),.5),w=fwidth(u)*.9+.02;
 float d=big>.5?x*1.25+abs(y-.5)*.95-.42:abs(length(vec2(x*1.1,(y-.5)*.8))-.17)-.055;float g=smoothstep(w,-w,d)*(big>.5?1.-smoothstep(w,-w,d+.2)*.85:1.);g*=step(0.,y)*step(y,1.);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.55,.36,.085),g*.92);}
if(hI==6.&&gl_FrontFacing){float v=vFX.z,w=fwidth(v)*.8+.001;float b=smoothstep(.885-w,.885+w,v)*(1.-smoothstep(.965-w,.965+w,v));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.0137,.0595,.155),b);
 float l=smoothstep(.0065+w,.0065,abs(v-.872))+smoothstep(.004+w,.004,abs(v-.978));float st=smoothstep(.0022+w,.0022,abs(v-.925))*step(.35,fract(vFX.y*70.));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.55,.36,.085),clamp(l+st*.8,0.,1.));}
`,
nor:`if(hC){float e=.004,h0=hFold(hP),hx=hFold(hP+vec2(e,0.)),hy=hFold(hP+vec2(0.,e));vec3 T=normalize(cross(vec3(0.,1.,0.),normal)+1e-4),B=cross(normal,T);float kk=hI==5.?.0035:.0062;normal=normalize(normal-(T*(hx-h0)+B*(hy-h0))*kk/e*(gl_FrontFacing?1.:-1.));}`,
out:`{vec3 V=normalize(vViewPosition),hR=reflect(-V,normal);float Lm=dot(directionalLights[0].color,vec3(.33))*.25+.12+dot(reflectedLight.indirectDiffuse/(diffuseColor.rgb+.01),vec3(.33));
if(hI==2.){float q=hR.y*.5+.5+hR.x*.12;float m=.34+.75*smoothstep(.38,.62,q)-.2*smoothstep(.66,.74,q)*smoothstep(.86,.78,q);outgoingLight=outgoingLight*m+vec3(1.,.80,.42)*smoothstep(.80,.93,q)*Lm*.85+vec3(1.,.72,.36)*smoothstep(.36,.28,q)*smoothstep(.16,.26,q)*Lm*.18;}
if(hI==3.){float q=hR.y*.75+hR.x*.35;outgoingLight+=vec3(.95,.86,.76)*(smoothstep(.55,.95,q)*.055+smoothstep(.86,.97,q)*.10)*Lm;}
if(hI==5.){float f=pow(clamp(1.-abs(dot(V,normal)),0.,1.),2.5);outgoingLight+=vec3(.10,.22,.48)*f*Lm*.42;}}`};
function patch(m,o={}){
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,U,m.userData.u||{});if(!(o.toon||o.ink||o.view||o.figure))s.uniforms.uT=U.uW;
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vW;uniform float uT;'+(o.ink||o.toon==3?'varying vec3 vL;':'')+(o.toon==3?'varying vec2 vQ;':'')+(o.hero?'attribute vec3 fx;varying vec3 vFX,vOP;':'')+(o.cloth2?CLOTH:''))
      .replace('#include <begin_vertex>','#include <begin_vertex>\n'+(o.sway?`transformed+=vec3(sin(uT*1.3+position.x*.9+position.z)*.045,sin(uT*1.9+position.x*2.)*.02,cos(uT*1.1+position.z*.8)*.04)*${o.sway.toFixed(2)};`:'')+(o.ink||o.toon==3?'vL=position;':'')+(o.toon==3?'vQ=uv;':'')+(o.hero?'vFX=fx;vOP=position;':'')+(o.cloth2?'transformed=clothMove(transformed,uT);':'')+(o.ink==1?'transformed.xz*=1.+.13*sin(uT*3.6+position.y*5.+atan(position.x,position.z)*3.)*smoothstep(1.1,0.,position.y);':''))
      .replace('#include <project_vertex>','#include <project_vertex>\nvW=(modelMatrix*vec4(transformed,1.)).xyz;'+(o.view?'gl_Position.z=gl_Position.z*.04-gl_Position.w*.955;':''));
    let f=s.fragmentShader.replace('#include <common>',`#include <common>
varying vec3 vW;uniform sampler2D uWM;uniform float uLamp,uSnow,uFogD,uT,uWet;uniform vec3 uSun,uFogC,uFogS;uniform sampler2D uRefl;uniform mat4 uTM;uniform vec3 uIB[${NR*2}];uniform vec4 uIL[${NR*5}];uniform vec3 uLC,uWC;${o.toon==3?'varying vec3 vL;varying vec2 vQ;':''}${o.ink?'varying vec3 vL;uniform float uDis,uFl;uniform vec3 uRim;':''}${NOISE}${o.hero?HEROF.head:''}`)
    .replace('#include <color_fragment>',`#include <color_fragment>
${o.ink?`float dn=fb(vL.xy*5.+vL.z*4.)*.85+.1;if(dn<uDis*1.05)discard;${o.ink==3?'if(fb(vec2(atan(vL.x,vL.z)*2.6,vL.y*2.2-uT*.35))<smoothstep(-.45,-1.5,vL.y)*.8)discard;':''}${o.ink==1?'if(fb(vec2(atan(vL.x,vL.z)*2.4,vL.y*2.6-uT*.8))<smoothstep(.5,-.12,vL.y)*.85)discard;':''}`:''}
vec3 gN=inverseTransformDirection(normalize(vNormal),viewMatrix);float pud=0.,sn=0.;int ib=-1;for(int i=0;i<${NR};i++)if(all(greaterThan(vW,uIB[i*2]))&&all(lessThan(vW,uIB[i*2+1])))ib=i;
${o.hero?HEROF.col:''}
${o.wall?`{float g=fb(vec2(vW.x+vW.z,vW.y*.35)*1.6);diffuseColor.rgb*=mix(.62,1.,smoothstep(-.1,1.7+g,vUvY))*(.86+.24*g);}`:''}
${o.ground?`pud=smoothstep(.5,.63,fb(vW.xz*.22+3.))*uWet;diffuseColor.rgb*=mix(1.,.5,uWet*.75+pud*.25);`:''}
${o.water?'pud=1.;':`sn=uSnow*smoothstep(.35,.75,gN.y+(fb(vW.xz*1.7)-.5)*${o.ground?'1.1-.12':'.5'});${o.leaf?'sn*=.75;':''}if(ib>=0)sn=0.;${o.toon||o.ink||o.view||o.figure?'sn=0.;':''}diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.80,.85,.93),sn);`}`)
    .replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
roughnessFactor=mix(roughnessFactor,.9,sn);${o.ground?'roughnessFactor=mix(roughnessFactor,mix(roughnessFactor*.6,.12,pud),uWet*(1.-sn));':''}`)
    .replace('#include <normal_fragment_maps>',`${o.water?`{vec2 p=vW.xz;float e=.12;float k=1./(1.+length(vW-cameraPosition)*.05);
#define WH(q) (fb((q)*.9+vec2(uT*.22,uT*.13))+.6*fb((q)*2.3-vec2(uT*.31,-uT*.2)))
float a=WH(p),b=WH(p+vec2(e,0)),c=WH(p+vec2(0,e));vec3 wn=normalize(vec3((a-b)*.2*k,e,(a-c)*.2*k));normal=normalize((viewMatrix*vec4(wn,0.)).xyz);}`:`#include <normal_fragment_maps>
normal=normalize(mix(normal,normalize(vNormal)*(gl_FrontFacing||${o.leaf?'true':'false'}?1.:-1.),max(pud*.93,sn*.8)));${o.hero?HEROF.nor:''}`}`)
    .replace('#include <aomap_fragment>',`
${o.toon?`{vec3 full=diffuseColor.rgb*directionalLights[0].color*RECIPROCAL_PI;float q=dot(reflectedLight.directDiffuse,vec3(1.))/(dot(full,vec3(1.))+1e-5);float tn=smoothstep(.1,.17,q)*.62+q*.22;reflectedLight.directDiffuse=full*tn${o.toon==2?'*.86+full*.1;reflectedLight.indirectDiffuse*=vec3(1.20,1.10,1.06)':''};reflectedLight.directSpecular*=0.;reflectedLight.indirectSpecular*=.15;
 // like cel paint: shade never sinks far below the lit tone, and coloured ambient only tints it
 vec3 K=diffuseColor.rgb+1e-4,ir=reflectedLight.indirectDiffuse/K;ir=mix(ir,vec3(dot(ir,vec3(.3,.55,.15))),.5);reflectedLight.indirectDiffuse=K*ir;
 reflectedLight.directDiffuse+=full*(1.-tn)*${o.toon==2?'.42':o.toon==3?'.12':'.30'}*(.62+.38*max(0.,dot(normalize(vViewPosition),normal)));
 ${o.toon==3?'':'reflectedLight.directDiffuse+=.012*directionalLights[0].color*RECIPROCAL_PI;'}}`:''}
${o.toon==3?`{float bn=ns(vec2(vQ.x*2.3,1.7)),yy=vL.y-.142-.016*bn;float st=smoothstep(.56,.72,ns(vec2(vQ.x*34.,4.)))*(1.-smoothstep(.002,.0095,abs(yy)))*step(.05,vQ.y);st+=.35*smoothstep(.66,.8,ns(vec2(vQ.x*27.,9.)))*(1.-smoothstep(.001,.006,abs(yy+.022)));st*=step(.0,vL.y);
vec3 hl=diffuseColor.rgb*0.+vec3(.16,.19,.235);float ln=1.-.45*smoothstep(.62,.8,ns(vec2(vQ.x*9.+3.,vQ.y*1.5)));reflectedLight.directDiffuse=reflectedLight.directDiffuse*ln+hl*st*(directionalLights[0].color*.075);reflectedLight.indirectDiffuse=reflectedLight.indirectDiffuse*ln*1.35+reflectedLight.indirectDiffuse*st*2.6;}`:''}
vec4 wm=texture2D(uWM,(vW.xz+gN.xz*1.1)/${WM}.+.5);
float fl=vW.x<-31.?2.4:0.,ao=mix(wm.a,1.,smoothstep(0.,13.,vW.y-fl));
if(ib>=0)ao=.09;
reflectedLight.indirectDiffuse*=ao;reflectedLight.indirectSpecular*=ao${o.ground||o.water?'*0.':''};
float ly=(vW.y-fl-2.4)/3.1;
reflectedLight.indirectDiffuse+=BRDF_Lambert(diffuseColor.rgb)*wm.rgb*uLamp*exp(-ly*ly)*(gN.y<-.5?.5:1.)*(ib>=0?0.:1.);
if(ib>=0){vec3 N=inverseTransformDirection(normal,viewMatrix),s=vec3(0.),m=min(vW-uIB[ib*2],uIB[ib*2+1]-vW);
for(int i=0;i<5;i++){vec4 l=uIL[ib*5+i];vec3 d=l.xyz-vW;float r2=dot(d,d);s+=(l.w>0.?uLC*l.w:uWC*-l.w)*(.3+.7*max(dot(N,d)/sqrt(r2),0.))/(1.+r2*(l.w>0.?.42:.2));}
vec3 e=mix(mix(vec3(.5),vec3(1.),smoothstep(vec3(.0),vec3(.8),m)),vec3(1.),step(.5,abs(gN)));
reflectedLight.indirectDiffuse+=BRDF_Lambert(diffuseColor.rgb)*s*e.x*e.y*e.z;}`)
    .replace('#include <opaque_fragment>',`${o.ground||o.water?`{vec4 rp=uTM*vec4(vW,1.);vec3 N=inverseTransformDirection(normal,viewMatrix),Vd=normalize(cameraPosition-vW);
float nv=max(Vd.y,0.),dist=length(cameraPosition-vW);
vec2 ruv=rp.xy/rp.w+N.xz*vec2(.10,.16)*${o.water?'1.5':'mix(1.,.25,pud)'};
float lod=${o.water?'.6':'mix(3.6,.0,pud)'};vec3 rf=textureLod(uRefl,clamp(ruv,.002,.998),lod).rgb;
rf=min(rf,vec3(6.));float fr=.035+.93*pow(1.-nv,${o.water?'4.':'3.4'});
float k=fr*${o.water?'1.':'uWet*mix(.42,1.,pud)*(1.-sn)'};
outgoingLight=mix(outgoingLight,rf,k);}`:''}${o.ink?`outgoingLight+=uRim*pow(clamp(1.-abs(dot(normalize(vViewPosition),normal)),0.,1.),2.8)*(gl_FrontFacing?.8:.15)+vec3(.6,1.2,2.6)*smoothstep(.09,.0,dn-uDis*1.05)*step(.001,uDis);outgoingLight=mix(outgoingLight,vec3(.42,.46,.55),uFl*.42);`:''}${o.toon?'outgoingLight+=diffuseColor.rgb*directionalLights[0].color*.10*smoothstep(.62,.8,1.-abs(dot(normalize(vViewPosition),normal)))*step(0.,gN.y+.4);'+(o.hero?HEROF.out:'')+'{float L=max(outgoingLight.r,max(outgoingLight.g,outgoingLight.b))/max(max(diffuseColor.r,max(diffuseColor.g,diffuseColor.b)),.02);if(L>.78)outgoingLight*=(.78+(L-.78)*.28)/L;}':''}
#include <opaque_fragment>`)
    .replace('#include <fog_fragment>',`{vec3 vd=vW-cameraPosition;float d=length(vd);vd/=d;float fg=1.-exp(-d*uFogD);fg*=mix(1.,.45,smoothstep(2.,40.,vW.y));
gl_FragColor.rgb=mix(gl_FragColor.rgb,uFogC+uFogS*pow(max(dot(vd,uSun),0.),5.),fg);}`);
    if(o.wall){s.vertexShader=s.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\nvUvY=uv.y;').replace('varying vec3 vW;','varying vec3 vW;varying float vUvY;');f=f.replace('varying vec3 vW;','varying vec3 vW;varying float vUvY;')}
    s.fragmentShader=f};
  m.customProgramCacheKey=()=>JSON.stringify(o);return m}

let MAT={};
function buildMaterials(T){const S=p=>new THREE.MeshStandardMaterial(p),D=THREE.DoubleSide,vc=true;
  const std=(t,p={},ns=1)=>S({...t,vertexColors:vc,normalScale:new THREE.Vector2(ns,ns),...p});
  const room=roomTex(),sg=signTex();
  MAT={plaster:patch(std(T.plaster),{wall:1}),plin:patch(std(T.plin)),stone:patch(std(T.stone)),slab:patch(std(T.slab)),slabW:patch(std(T.slab),{ground:1}),cobble:patch(std(T.cobble),{ground:1}),cobbleD:patch(std(T.cobble,{roughness:.8})),
    roof:patch(std(T.roof)),wood:patch(std(T.wood)),slat:patch(std(T.slat)),paint:patch(S({vertexColors:vc,roughness:.6})),metal:patch(S({vertexColors:vc,roughness:.45,metalness:.6})),cloth:patch(S({vertexColors:vc,roughness:.95,side:D})),
    glass:patch(S({color:0x0c1218,roughness:.07,metalness:.0,envMapIntensity:1.6})),lit:patch(S({color:0x120c08,roughness:.12,emissive:0xffffff,emissiveMap:room,emissiveIntensity:1})),
    sign:patch(S({map:sg,roughness:.5})),glow:patch(S({color:0x442a10,emissive:0xffb35c,emissiveIntensity:4})),
    leaf:patch(S({map:leafTex(0),alphaTest:.45,side:D,roughness:.8,vertexColors:vc}),{leaf:1,sway:1}),flower:patch(S({map:leafTex(1),alphaTest:.45,side:D,roughness:.8,vertexColors:vc}),{leaf:1,sway:.6}),
    pane:patch(S({color:0x9fb4bd,roughness:.05,transparent:true,opacity:.13,depthWrite:false,side:D,envMapIntensity:1.4})),lit2:patch(S({color:0x9fb4bd,roughness:.05,transparent:true,opacity:.25,depthWrite:false})),glassy:patch(S({vertexColors:vc,roughness:.12})),
    water:patch(S({color:0x0f343a,roughness:.13}),{water:1})};
  return MAT}

/* ---------- geometry batcher: everything merges per material and 64 m chunk ---------- */
const chunks=new Map();let RK=0; // RK>0: furniture of an interior, drawn only from nearby
function buf(mat,x,z){const k=RK+'|'+mat+'|'+Math.floor((x+32)/64)+'|'+Math.floor((z+32)/64);let b=chunks.get(k);if(!b)chunks.set(k,b={rk:RK,mat,p:[],n:[],u:[],c:[],i:[]});return b}
const F0={o:[0,0,0],r:[1,0],n:[0,1]};
const frame=(x,y,z,nx,nz)=>({o:[x,y,z],r:[nz,-nx],n:[nx,nz]});
const rotF=(x,y,z,a)=>frame(x,y,z,Math.sin(a),Math.cos(a));
const wx=(F,x,z)=>F.o[0]+F.r[0]*x+F.n[0]*z,wz=(F,x,z)=>F.o[2]+F.r[1]*x+F.n[1]*z;
function quad(mat,F,P,uv,col=[1,1,1],N){const a=P[0],b=P[1],d=P[3]||P[2],b0=buf(mat,wx(F,a[0],a[2]),wz(F,a[0],a[2]));
  if(!N){const e=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],f=[d[0]-a[0],d[1]-a[1],d[2]-a[2]];N=[e[1]*f[2]-e[2]*f[1],e[2]*f[0]-e[0]*f[2],e[0]*f[1]-e[1]*f[0]];const l=1/(Math.hypot(...N)||1);N=N.map(v=>v*l)}
  const s=b0.p.length/3;P.forEach((q,i)=>{b0.p.push(wx(F,q[0],q[2]),F.o[1]+q[1],wz(F,q[0],q[2]));b0.n.push(F.r[0]*N[0]+F.n[0]*N[2],N[1],F.r[1]*N[0]+F.n[1]*N[2]);b0.u.push(uv[i][0],uv[i][1]);b0.c.push(col[0],col[1],col[2])});
  b0.i.push(s,s+1,s+2);if(P.length>3)b0.i.push(s,s+2,s+3)}
/* skip: string of faces to omit among x X y Y z Z */
function box(mat,F,x0,x1,y0,y1,z0,z1,col,skip='',uo=0){
  const f=(P,k)=>{let t=P.map(p=>k==0?[p[0]+uo,p[1]]:k==1?[p[2]+uo,p[1]]:[p[0]+uo,p[2]]);
    if(mat=='wood'){const w=Math.abs(t[1][0]-t[0][0]),h=Math.abs(t[2][1]-t[1][1]);if(w>h*1.6)t=t.map(q=>[q[1],q[0]])}quad(mat,F,P,t,col)};
  if(!skip.includes('Z'))f([[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1]],0);
  if(!skip.includes('z'))f([[x1,y0,z0],[x0,y0,z0],[x0,y1,z0],[x1,y1,z0]],0);
  if(!skip.includes('X'))f([[x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1]],1);
  if(!skip.includes('x'))f([[x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0]],1);
  if(!skip.includes('Y'))f([[x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0]],2);
  if(!skip.includes('y'))f([[x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1]],2)}
function geo(mat,g,m,col=[1,1,1],us=1){if(m)g.applyMatrix4(m);const p=g.attributes.position,n=g.attributes.normal,u=g.attributes.uv,b=buf(mat,p.getX(0),p.getZ(0)),s=b.p.length/3;
  for(let i=0;i<p.count;i++){b.p.push(p.getX(i),p.getY(i),p.getZ(i));b.n.push(n.getX(i),n.getY(i),n.getZ(i));b.u.push(u.getX(i)*us,u.getY(i)*us);b.c.push(...col)}
  if(g.index)for(const i of g.index.array)b.i.push(s+i);else for(let i=0;i<p.count;i++)b.i.push(s+i)}
const T4=(x,y,z,ry=0,rx=0,rz=0,s=1)=>new THREE.Matrix4().compose(new V3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz,'YXZ')),new V3(s,s,s));
const cyl=(mat,x,y,z,r0,r1,h,col,seg=12,us=1)=>geo(mat,new THREE.CylinderGeometry(r1,r0,h,seg),T4(x,y+h/2,z),col,us);
const lathe=(mat,x,y,z,pts,col,seg=20,us=1)=>geo(mat,new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(p[0],p[1])),seg),T4(x,y,z),col,us);
function rod(mat,a,b,r,col,seg=5){const A=new V3(...a),B=new V3(...b),d=B.clone().sub(A),l=d.length();const g=new THREE.CylinderGeometry(r,r,l,seg,1);g.applyMatrix4(new THREE.Matrix4().compose(A.add(B).multiplyScalar(.5),new THREE.Quaternion().setFromUnitVectors(new V3(0,1,0),d.normalize()),new V3(1,1,1)));geo(mat,g,null,col)}
/* foliage cards with normals bent outward from the clump centre */
function cards(mat,cx,cy,cz,rx,ry,rz,n,size,col){for(let i=0;i<n;i++){let x,y,z,l;do{x=rr(-1,1);y=rr(-1,1);z=rr(-1,1);l=x*x+y*y+z*z}while(l>1||l<.18);
    const s=size*rr(.7,1.25),q=new THREE.Quaternion().setFromEuler(new THREE.Euler(rr(-1,1),rnd()*6.28,rnd()*6.28)),a=new V3(s,0,0).applyQuaternion(q),b=new V3(0,s,0).applyQuaternion(q),px=cx+x*rx,py=cy+y*ry,pz=cz+z*rz,B=buf(mat,cx,cz),k=B.p.length/3,shade=.55+.45*sst(-.9,.7,y+.35*Math.sqrt(l)),j=rr(.85,1.12)*shade;
    let nx=x/rx,ny=y/ry+.25,nz=z/rz;const L=1/Math.hypot(nx,ny,nz);nx*=L;ny*=L;nz*=L;
    for(const[u,v]of[[0,0],[1,0],[1,1],[0,1]]){B.p.push(px+a.x*(u-.5)+b.x*(v-.5),py+a.y*(u-.5)+b.y*(v-.5),pz+a.z*(u-.5)+b.z*(v-.5));B.n.push(nx,ny,nz);B.u.push(u,v);B.c.push(col[0]*j,col[1]*j,col[2]*j)}
    B.i.push(k,k+1,k+2,k,k+2,k+3)}}
function flush(scene){const out=[];for(const b of chunks.values()){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(b.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(b.n,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(b.u,2));g.setAttribute('color',new THREE.Float32BufferAttribute(b.c,3));g.setIndex(b.i);
    const m=new THREE.Mesh(g,MAT[b.mat]);m.castShadow=!['cobble','slabW','cobbleD','water','glow','glass','lit','pane','lit2'].includes(b.mat);m.receiveShadow=true;m.matrixAutoUpdate=false;m.userData.mat=b.mat;m.userData.rk=b.rk;scene.add(m);out.push(m)}chunks.clear();return out}
