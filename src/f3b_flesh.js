/* ==================== flesh: muscles are laid out one by one, then covered with a single skin ==================== */
/* a muscle: [x, y, z,  width, length, depth] */
const pair=(...m)=>m.flatMap(([x,...r])=>[[x,...r],[-x,...r]]);
const TORSO=[
  [0,.80,0,.47,.44,.31],[0,.22,0,.31,.42,.235],[0,1.2,.08,.17,.24,.16],
  ...pair([.2,.985,.2,.25,.1,.135],[.245,.87,.232,.275,.125,.15]),
  ...pair([.27,1.16,-.03,.3,.13,.17],[.41,.64,-.08,.13,.36,.2]),
  ...pair([.09,.575,.275,.076,.052,.075],[.092,.45,.272,.078,.052,.075],[.088,.325,.258,.076,.052,.075],[.08,.19,.235,.07,.07,.07]),
  ...pair([.40,.62,.17,.075,.04,.11],[.38,.53,.175,.075,.04,.105],[.35,.44,.17,.075,.04,.1],[.25,.2,.13,.1,.17,.1]),
  ...pair([.1,.42,-.2,.085,.5,.1],[.2,.92,-.23,.2,.2,.1])];
/* the shoulder cap has three heads and its own centre */
const DELTOID=[[0,.02,0,.14,.2,.14],[-.07,.0,.13,.115,.2,.095],[.03,-.02,.075,.12,.25,.075],[.075,-.02,-.02,.1,.26,.075],[-.06,.02,-.12,.12,.2,.1]];
const UPPER_ARM=[
  [0,.02,0,.165,.2,.165],[0,.38,0,.092,.42,.092],[0,.72,0,.1,.12,.1],
  [.048,.35,-.1,.08,.21,.095],[-.052,.33,-.095,.08,.22,.095],
  [.092,.27,.07,.085,.24,.095],[-.092,.29,.066,.085,.24,.095],[0,.42,.1,.055,.19,.055],[.1,.52,-.01,.05,.14,.06]];
const FOREARM=[
  [0,0,0,.1,.12,.1],[0,.42,0,.07,.44,.066],[0,.73,0,.07,.1,.058],
  [.09,.18,-.05,.095,.25,.1],[-.085,.2,-.035,.092,.27,.098],[.02,.22,.08,.085,.27,.082],[-.06,.24,.055,.055,.22,.055]];
const THIGH=[
  [0,.02,0,.2,.2,.2],[0,.34,0,.155,.46,.16],[0,.72,.0,.13,.12,.125],
  [0,.3,.142,.085,.34,.105],[.14,.38,.075,.1,.3,.12],[-.115,.5,.1,.1,.17,.11],[-.13,.14,0,.11,.26,.14],
  [.07,.34,-.13,.08,.3,.095],[-.07,.34,-.13,.08,.3,.095]];
const SHIN=[
  [0,0,0,.13,.13,.12],[0,.36,0,.09,.46,.09],[0,.68,0,.095,.14,.095],
  [.075,.21,-.095,.095,.24,.115],[-.075,.24,-.095,.095,.26,.115],[.03,.28,.05,.07,.38,.07]];
/* distance to the whole group: k is how softly neighbours melt together */
function fleshD(M,x,y,z,k){let s=0;
  for(const m of M){const a=(x-m[0])/m[3],b=(y-m[1])/m[4],c=(z-m[2])/m[5],l=Math.sqrt(a*a+b*b+c*c),g=Math.sqrt(a*a/(m[3]*m[3])+b*b/(m[4]*m[4])+c*c/(m[5]*m[5]));
    const d=g>1e-6?l*(l-1)/g:-Math.min(m[3],m[5]);s+=Math.exp(-d/k)}
  return -k*Math.log(s+1e-30)}
/* walk in from outside until the skin is met */
function fleshR(M,o,d,k,far=1.3){let r=far;
  for(let i=0;i<40;i++){const e=fleshD(M,o[0]+d[0]*r,o[1]+d[1]*r,o[2]+d[2]*r,k);if(e<.0008)break;r-=Math.max(.0008,e*.85);if(r<.03)return .03}
  return r}
const SKINS={};
/* one closed skin over a group of muscles; paint(x,y,z,crease) gives the colour of each point */
function skinOver(name,M,y0,y1,rows,cols,paint,soft=.016){
  const G=SKINS[name];if(G)return G;
  const P=[],C=[],I=[],far=Math.max(...M.map(m=>Math.hypot(Math.abs(m[0])+m[3],Math.abs(m[2])+m[5])))+.02;
  for(let r=0;r<=rows;r++)for(let c=0;c<cols;c++){
    const y=mix(y0,y1,r/rows),a=c/cols*6.28319,d=[Math.sin(a),0,Math.cos(a)],o=[0,y,0];
    const R=fleshR(M,o,d,soft,far),crease=clamp((fleshR(M,o,d,soft*3.2,far)-R-.031)*24,0,1),x=d[0]*R,z=d[2]*R;
    P.push(x,y,z);C.push(...paint(x,y,z,crease))}
  for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){const a=r*cols+c,b=r*cols+(c+1)%cols;I.push(a,b,a+cols,b,b+cols,a+cols)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setIndex(I);g.computeVertexNormals();
  return SKINS[name]=g}
/* put a finished skin into a mesh group with its own colours */
function wear(mg,g){const c=g.attributes.color;let i=0;return mg.add(g,()=>[c.getX(i),c.getY(i),c.getZ(i++)])}
/* a limb of two skinned bones, driven exactly like boneLimb */
function fleshLimb(F,name,l1,l2,M1,M2,p1,p2){
  const a=G_(),b=G_(),A=new Mg(),B=new Mg();
  wear(A,skinOver(name+1,M1,-.1,l1+.06,24,24,p1));wear(B,skinOver(name+2,M2,-.08,l2+.05,24,22,p2));
  F.put(A,a);F.put(B,b);return{a,b,l1,l2,T:new V3(),D:new V3(0,1,0)}}
/* ---------- what the years did to it ---------- */
const hash3=(x,y,z)=>{const s=Math.sin(x*127.1+y*311.7+z*74.7)*43758.5453;return s-Math.floor(s)};
function rough3(x,y,z){const X=Math.floor(x),Y=Math.floor(y),Z=Math.floor(z),f=t=>t*t*(3-2*t),u=f(x-X),v=f(y-Y),w=f(z-Z);
  const h=(i,j,k)=>hash3(X+i,Y+j,Z+k),L=(k)=>mix(mix(h(0,0,k),h(1,0,k),u),mix(h(0,1,k),h(1,1,k),u),v);return mix(L(0),L(1),w)}
/* soot settles in patches, thickest where muscles meet */
const grime=(x,y,z,c)=>clamp(c*.75+sst(.5,.85,rough3(x*7+3,y*5,z*7)*.7+rough3(x*19,y*15,z*19)*.3)*.55,0,1);
const onSkin=(M,a,y,up=.004)=>{const d=[Math.sin(a),0,Math.cos(a)],R=fleshR(M,[0,y,0],d,.016)+up;return[d[0]*R,y,d[2]*R]};
/* an old wound: a dark cut, raised pale lips, and the stitches that held it */
function scar(mg,M,a0,y0,a1,y1,w=.011,stitches=6){
  const at=(t,up)=>onSkin(M,mix(a0,a1,t)+Math.sin(t*5)*.03,mix(y0,y1,t),up),line=(up)=>Array.from({length:9},(_,i)=>at(i/8,up));
  mg.add(tb(line(-.002),w*1.7,16,6),VC('#8d7f8b'));mg.add(tb(line(.006),w*.8,16,6),VC('#3a1420'));
  for(let i=1;i<=stitches;i++){const t=i/(stitches+1),p=at(t,.012),q=at(t+.02,.012),dx=q[0]-p[0],dy=q[1]-p[1],l=Math.hypot(dx,dy)||1,n=.034;
    mg.add(tb([[p[0]-dy/l*n,p[1]+dx/l*n,p[2]-.004],[p[0],p[1],p[2]+.008],[p[0]+dy/l*n,p[1]-dx/l*n,p[2]-.004]],.0055,6,5),VC('#14101a'))}}
/* cracks that let the stolen hours shine through */
function cracks(M,seeds,col=[3,.2,.05]){const m=new Mg();let s=5;const R=()=>(s=(s*16807)%2147483647)/2147483647;
  const grow=(a,y,da,dy,n,w)=>{const P=[];for(let i=0;i<n;i++){P.push(onSkin(M,a,y,.003));a+=da+(R()-.5)*.24;y+=dy+(R()-.5)*.075;if(i>1&&i<n-1&&R()<.5&&w>.0024)grow(a,y,-da*1.2+(R()-.5)*.1,dy*.8,Math.max(3,n-3),w*.62)}m.add(tap(P,w,w*.15,P.length*2,4),[1,1,1])};
  for(const[a,y,da,dy,n]of seeds)grow(a,y,da,dy,n,.0062);
  return new THREE.Mesh(m.geo(),new THREE.MeshBasicMaterial({color:new THREE.Color(...col)}))}
/* iron that has been worn for a very long time: rust in patches, bright where it rubs */
const worn=(base,rust,shine)=>(x,y,z)=>{const n=rough3(x*11,y*11,z*11)*.65+rough3(x*31,y*31,z*31)*.35;
  return mixC(mixC(base,rust,sst(.52,.72,n)*.85),shine,sst(.4,.24,n)*.8)};
/* a tower gear, torn out and hammered into a shoulder guard */
function pauldron(ir,irL,br){const m=new Mg();
  for(let i=0;i<4;i++)m.add(new THREE.SphereGeometry(.34-i*.012,22,4,0,6.2832,.18+i*.33,.40).scale(1,1,1.06),i%2?irL:ir,i*.012,-.035*i,0,0,0,-.62);
  m.add(gearGeo(.235,13,.075).rotateX(-PIf/2),br,.17,.275,0,0,0,-.62);m.add(sph(.075,14,10),irL,.195,.31,0);
  for(let i=0;i<5;i++){const a=(i-2)*.62;m.add(new THREE.ConeGeometry(.042,.27,7).translate(0,.13,0),irL,.12+Math.cos(a)*.17,.2-Math.cos(a)*.06,Math.sin(a)*.25,Math.sin(a)*.75,0,-.75*Math.cos(a)-.2)}
  for(let i=0;i<14;i++){const a=i/14*6.283;m.add(sph(.016,6,5),br,.035+Math.cos(a)*.3,-.1-Math.cos(a)*.18,Math.sin(a)*.345)}
  return m}
