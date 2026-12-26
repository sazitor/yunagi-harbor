/* ==================== furnishings from CC0 PROPS (nayuengin, CC0 1.0) ==================== */
const PROPG={};
function propGeo(k){if(PROPG[k])return PROPG[k];const D=PROPD[k],s=atob(D.g),B=new Uint8Array(s.length);for(let i=0;i<s.length;i++)B[i]=s.charCodeAt(i);
  const b=B.buffer,n=D.n,p=new Uint16Array(b,0,n*3),u=new Uint16Array(b,n*6,n*2),I=new Uint16Array(b,n*10,D.i),q=new Int8Array(b,n*10+D.i*2,n*3),P=new Float32Array(n*3);
  for(let i=0;i<n*3;i++)P[i]=mix(D.a[i%3],D.b[i%3],p[i]/65535);const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(q,3,true));g.setAttribute('uv',new THREE.BufferAttribute(u,2,true));g.setIndex(new THREE.BufferAttribute(I,1));
  const t=new THREE.Texture(),im=new Image();t.flipY=false;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;im.onload=()=>{t.image=im;t.needsUpdate=true};im.src='data:image/jpeg;base64,'+D.t;
  const m=new THREE.MeshStandardMaterial({map:t,roughness:.72});
  if(k=='torch'){const e=new THREE.Texture(),i2=new Image();e.flipY=false;e.colorSpace=THREE.SRGBColorSpace;i2.onload=()=>{e.image=i2;e.needsUpdate=true};i2.src='data:image/jpeg;base64,'+TORCH_E;m.emissiveMap=e;m.emissive.setRGB(3.2,2.2,1.3)}
  return PROPG[k]={g,m:patch(m,{figure:1})}}
function cc0(k,x,y,z,a,s=1){const q=propGeo(k),o=new THREE.Mesh(q.g,q.m);o.position.set(x,y,z);o.rotation.y=a;o.scale.setScalar(s);o.castShadow=true;scene.add(o);return o}
/* where things stand: [kind, x, floor, z, turn, size] measured from the middle of the tower */
const SET=[['lectern',-2.5,0,3.3,2.5,1.15],['chest',2.7,0,3.3,-2.5,1.5],['chest',-3.6,1,3.5,2.4,1.5]];
const TORCH=[[.9,1,.9],[-2.5,1,.9],[.9,1,-2.5],[-2.5,1,-2.5]];
const CHEST=[],FLAME=[];
function propSolids(){for(const[k,x,f,z,,s]of SET){const r=k=='chest'?.36*s:.3*s;solid(TW.x+x-r,TW.x+x+r,TW.z+z-r,TW.z+z+r,TW.F[f],TW.F[f]+(k=='chest'?.5:1.15)*s)}}
function propsBuild(){
  const halo=mesh_=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:glowT(),color:new THREE.Color(1.0,.42,.14),blending:THREE.AdditiveBlending,transparent:true,depthWrite:false}));return s};
  for(const[k,x,f,z,a,s]of SET){const o=cc0(k,TW.x+x,TW.F[f],TW.z+z,a,s);if(k=='chest')CHEST.push({o,x:TW.x+x,y:TW.F[f],z:TW.z+z,a,used:false,t:9})}
  for(const[x,f,z]of TORCH){const out=z>-.8?0:PIf,X=TW.x+x+Math.sin(out)*.235,Z=TW.z+z+Math.cos(out)*.235,Y=TW.F[f]+1.75;cc0('torch',X,Y,Z,out,1.15);
    const fl=new THREE.Mesh(new THREE.PlaneGeometry(.42,.72).translate(0,.3,0),new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{uT:U.uW,s:{value:x*3+z}},vertexShader:'varying vec2 u;void main(){u=uv;vec4 m=modelViewMatrix*vec4(0.,position.y,0.,1.);m.x+=position.x;gl_Position=projectionMatrix*m;vec4 n=projectionMatrix*(m+vec4(0.,0.,.28,0.));gl_Position.z=n.z/n.w*gl_Position.w;}',fragmentShader:`varying vec2 u;uniform float uT,s;${NOISE}void main(){vec2 p=vec2((u.x-.5)*2.,u.y);p.x+=(fb(vec2(p.y*2.-uT*2.2+s,s))-.5)*.9*p.y;float w=.62*sqrt(max(0.,p.y*2.2))*(1.-p.y)*1.5;float d=smoothstep(w,w*.15,abs(p.x))*smoothstep(0.,.08,p.y)*smoothstep(1.,.55,p.y+.35*fb(vec2(p.x*3.,p.y*3.-uT*3.+s)));gl_FragColor=vec4(mix(vec3(1.9,.42,.06),vec3(3.2,1.9,.75),d*d*(1.-p.y*.6))*d,1.);}`}));
    fl.position.set(X+Math.sin(out)*.045,Y+.4,Z+Math.cos(out)*.045);fl.renderOrder=6;scene.add(fl);const h=halo();h.position.copy(fl.position);h.position.y+=.2;h.scale.setScalar(1.9);scene.add(h);FLAME.push(fl,h);hideInMirror.push(fl,h)}
}
function glowT(){if(!EYET){const m=redEyes(new THREE.Group());m.forEach(o=>o.material.dispose())}return EYET}
/* a cut opens a chest once in each run */
function strikeChest(){for(const c of CHEST){if(c.used||Math.abs(me.p.y-c.y)>1||Math.hypot(me.p.x-c.x,me.p.z-c.z)>2.3)continue;const dx=c.x-me.p.x,dz=c.z-me.p.z,l=Math.hypot(dx,dz)||1;if(!TP&&(-Math.sin(me.yaw)*dx-Math.cos(me.yaw)*dz)/l<.3)continue;
  c.used=true;c.t=0;sfx('hit');sfx('glint');sfx('bell',.35);BT.shake=.25;star(c.x,c.y+.8,c.z,1.5,[2.6,1.9,.8],.32);burst(c.x,c.y+.7,c.z,34,3.2,[2.6,1.8,.7],.05,.9,2.5);const a=c.a;putItem(BT.hp<BT.mx*.6?0:3,c.x+Math.sin(a)*1.0,c.y,c.z+Math.cos(a)*1.0,1);putItem(1,c.x+Math.sin(a+.7)*1.15,c.y,c.z+Math.cos(a+.7)*1.15,1);note('宝箱を開けた');return true}return false}
function stepProps(dt){for(const c of CHEST){const o=c.o;if(c.t<.6){c.t+=dt;const k=Math.max(0,1-c.t/.5);o.rotation.z=Math.sin(c.t*52)*.07*k;o.position.y=c.y+Math.abs(Math.sin(c.t*20))*.08*k}
  // an unopened chest catches the light now and then
  else if(!c.used&&Math.abs(me.p.y-c.y)<3&&Math.random()<dt*1.6)burst(c.x+rrR(-.4,.4),c.y+.4+Math.random()*.4,c.z+rrR(-.3,.3),1,.15,[2.4,1.7,.7],.045,.9,-.4)}}
function resetChests(){for(const c of CHEST){c.used=false;c.t=9;c.o.rotation.z=0;c.o.position.y=c.y}}
