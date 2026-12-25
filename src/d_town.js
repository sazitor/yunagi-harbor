
/* ---------- town plan (metres; x east, z south; sunset over the sea at -z) ---------- */
const COL=[],LAMPS=[],FOOT=[],PROP=[],GLOWS=[];   // colliders, baked lamps, footprints, small contact shadows
const solid=(x0,x1,z0,z1,y0=-9,y1=99)=>COL.push({x0,x1,z0,z1,y0,y1});
const lamp=(x,y,z,p=1,r=9,c=[1,.62,.28])=>LAMPS.push({x,y,z,p,r:r*1.2,c});
const prop=(x,z,r)=>PROP.push([x,z,r]);
const CROSS=[[-38,-32],[34,40]],BR=[[-37.5,-32.5],[-3,3],[34.5,39.5]];
const BL=[[-52,-37,-64,64],[-31,-7,-64,-38],[-31,-7,-32,-14],[-31,-20,16,34],[-16.5,-7,16,34],[-31,-7,40,64],[-31,-20,-14,-2],[-31,-20,4,16],
  [7,27,-64,-38],[7,15,-32,-14],[18.5,27,-32,-14],[7,27,16,34],[7,27,40,64],[20,27,-14,-4],[20,27,4,16],[45,60,-64,64],[-52,60,64,77]];
/* plots 9, 14 and 15 leave room for the buildings with interiors; fixed seeds keep every other house as it is */
const SUB={2:[[-31,-7,-32,-17.2]],6:[],9:[[7,15,-32,-27],[7,15,-20,-14]],14:[[20,27,11,16]],15:[[45,60,-64,-5],[52.5,60,-5,3],[45,60,3,64]]};
const SEEDS=[[1383510664,0],[1074901053,1],[-938565335,5],[-382234013,7],[-1581705504,7],[522537734,11],[504899668,12],[1287018605,13],[-1236406599,15],[827211021,22],[-1213488422,24],[1692927910,26],[-2086920361,30],[-1685773863,34],[489728220,35],[-1242759014,39],[-44340979,54],[1061401419,55],[301683355,55]];
const inBlock=(x,z)=>x>-31&&x<-17&&z>-17&&z<-3||BL.some((b,i)=>i!=6&&x>b[0]&&x<b[1]&&z>b[2]&&z<(i==2?-17.2:b[3]));
function floorAt(x,z){
  if(x<=-31)return 2.4;
  if(x<-25)for(const[a,b]of CROSS)if(z>=a&&z<=b)return 2.4*clamp((-25-x)/6);
  if(x<-23&&x>-31&&z>=-2&&z<=4)return 2.4*clamp((-23-x)/6);
  if(x>31.5&&x<42.5)for(const[a,b]of BR)if(z>=a&&z<=b)return Math.sin(Math.PI*(x-31.5)/11)*.95;
  if(x>33&&x<41)return -1.3;return 0}
const WALLC=['#e0a368','#d98b5f','#e8c48f','#d9765a','#ecd9b4','#c98a76','#dcb27a','#e6b9a0','#b9b59c','#cf9a55','#a9b4b0','#e2cda2'].map(lin);
const SHUT=['#3f6b5c','#2f5566','#6a7f73','#7c3b2c','#4b5b6e','#8a9a8c','#5a4230'].map(lin);
const TRIM=lin('#e9dcc2'),IRON=lin('#1c1f22'),STONEC=lin('#d8ccb8'),WOODC=lin('#6b4327'),TERRA=lin('#b5623c'),GREEN=[1,1,1];
const CLOTHC=['#b8402f','#2f5a54','#c98a2b','#33476b','#7d2f3f'].map(lin),CREAM=lin('#f2e6cd');
let signN=0;

function litQuad(F,x,y,w,h,z,shop){const on=shop!=null||rnd()<.58;
  if(on){const S=shop!=null,i=S?shop:rnd()*4|0,W=S?Math.min(.5,w/h*.25):.25,sl=S?rnd()*(.5-W):0,u=S?i%2*.5+sl:i*.25,v=S?.5-(i>>1)*.25:.75,D=.25;quad('lit',F,[[x-w/2,y,z],[x+w/2,y,z],[x+w/2,y+h,z],[x-w/2,y+h,z]],[[u+.004,v+.004],[u+W-.004,v+.004],[u+W-.004,v+D-.004],[u+.004,v+D-.004]])}
  else quad('glass',F,[[x-w/2,y,z],[x+w/2,y,z],[x+w/2,y+h,z],[x-w/2,y+h,z]],[[0,0],[1,0],[1,1],[0,1]]);return on}
function flowers(F,x0,x1,y,z,rich=1){const g=Math.max(2,(x1-x0)*7*rich|0),m=(x0+x1)/2,flat=Math.abs(F.r[0])>.5;const cx=wx(F,m,z),cz=wz(F,m,z),l=(x1-x0)/2;
  cards('leaf',cx,F.o[1]+y+.05,cz,flat?l:.16,.17,flat?.16:l,g,.34,GREEN);cards('flower',cx,F.o[1]+y+.14,cz,flat?l:.2,.16,flat?.2:l,g,.3,pick([[1,1,1],[1,.8,.75],[1.1,.9,1.2],[1.2,.75,.45]]))}
function windowAt(F,x,y,w,h,S,opt={}){const t=.13,z=.02;
  box('paint',F,x-w/2-t,x-w/2,y-.02,y+h+t,0,.15,S.trim,'zyx');box('paint',F,x+w/2,x+w/2+t,y-.02,y+h+t,0,.15,S.trim,'zyX');
  box('paint',F,x-w/2-t-.05,x+w/2+t+.05,y+h,y+h+t+.03,0,.2,S.trim,'z');box('stone',F,x-w/2-t-.07,x+w/2+t+.07,y-.13,y,0,.27,STONEC,'z');
  if(S.ped)box('paint',F,x-w/2-t-.12,x+w/2+t+.12,y+h+t+.1,y+h+t+.18,0,.3,S.trim,'z');
  const closed=S.shut&&rnd()<.14;
  if(closed){box('slat',F,x-w/2,x-.01,y,y+h,0,.07,S.sc,'z');box('slat',F,x+.01,x+w/2,y,y+h,0,.07,S.sc,'z')}
  else{litQuad(F,x,y,w,h,z);const b=.035;for(const X of[-w/2+b,0,w/2-b])box('paint',F,x+X-b,x+X+b,y,y+h,.0,.07,S.sash,'z');for(const Y of[b,h*.36,h*.68,h-b])box('paint',F,x-w/2,x+w/2,y+Y-(Y==b||Y==h-b?b:.018),y+Y+(Y==b||Y==h-b?b:.018),0,.06,S.sash,'z');
    if(S.shut&&!opt.noShut){const s=w/2+.02,a=.03;box('slat',F,x-w/2-t-s,x-w/2-t-a,y,y+h,.03,.09,S.sc,'z');box('slat',F,x+w/2+t+a,x+w/2+t+s,y,y+h,.03,.09,S.sc,'z')}}
  if(opt.box){box('paint',F,x-w/2,x+w/2,y-.02,y+.17,.27,.47,TERRA);flowers(F,x-w/2,x+w/2,y+.2,.38)}}
function rail(F,x0,x1,y,z0,z1,h=.95){const c=IRON,n=(a,b)=>Math.max(2,Math.round((b-a)/.14));
  box('metal',F,x0,x1,y+h-.04,y+h,z1-.05,z1,c);box('metal',F,x0,x1,y+.08,y+.11,z1-.04,z1-.01,c);
  for(let i=0,k=n(x0,x1);i<=k;i++){const X=mix(x0+.01,x1-.03,i/k);box('metal',F,X,X+.018,y,y+h,z1-.035,z1-.015,c,'yY')}
  if(z1-z0>.2)for(const X of[x0,x1-.04]){box('metal',F,X,X+.04,y+h-.04,y+h,z0,z1,c);for(let i=0,k=n(z0,z1);i<k;i++){const Z=mix(z0,z1,i/k);box('metal',F,X+.01,X+.028,y,y+h,Z,Z+.018,c,'yY')}}}
function balcony(F,x,y,w,S){const d=.85;box('stone',F,x-w/2,x+w/2,y-.16,y,0,d,STONEC,'z');for(const X of[-w/2+.2,w/2-.35])for(let i=0;i<3;i++)box('stone',F,x+X,x+X+.15,y-.16-.13*(i+1),y-.16-.13*i,0,d*.75-.2*i,STONEC,'zY');
  rail(F,x-w/2+.04,x+w/2-.04,y,0,d-.05);if(rnd()<.75){box('paint',F,x-w/2+.15,x+w/2-.15,y+.5,y+.68,d-.02,d+.17,TERRA);flowers(F,x-w/2+.15,x+w/2-.15,y+.72,d+.08,1.3)}}
function lantern(F,x,y,p=1){const z=.55;box('metal',F,x-.02,x+.02,y+.36,y+.4,0,z,IRON);box('metal',F,x-.02,x+.02,y+.1,y+.4,0,.04,IRON);const X=wx(F,x,z),Z=wz(F,x,z),Y=F.o[1]+y;
  geo('glow',new THREE.CylinderGeometry(.11,.075,.26,6),T4(X,Y+.13,Z));geo('metal',new THREE.ConeGeometry(.17,.15,6),T4(X,Y+.33,Z),IRON);geo('metal',new THREE.CylinderGeometry(.09,.06,.04,6),T4(X,Y-.02,Z),IRON);lamp(X+F.n[0]*.4,Y,Z+F.n[1]*.4,p)}
function awning(F,x0,x1,y,d,c){const n=Math.max(4,Math.round((x1-x0)/.34)),h=.62;for(let i=0;i<n;i++){const a=mix(x0,x1,i/n),b=mix(x0,x1,(i+1)/n),k=i%2?CREAM:c;
    quad('cloth',F,[[a,y-h,d],[b,y-h,d],[b,y,.05],[a,y,.05]],[[0,0],[1,0],[1,1],[0,1]],k);const m=(a+b)/2;quad('cloth',F,[[a,y-h-.16,d],[b,y-h-.16,d],[b,y-h,d],[a,y-h,d]],[[0,0],[1,0],[1,1],[0,1]],k);
    quad('cloth',F,[[a+.04,y-h-.22,d],[b-.04,y-h-.22,d],[b,y-h-.16,d],[a,y-h-.16,d]],[[0,0],[1,0],[1,1],[0,1]],k)}
  for(const X of[x0+.03,x1-.05])box('metal',F,X,X+.02,y-h,y-h+.02,0,d,IRON)}
function door(F,x,S){const w=1.15,h=2.35;box('stone',F,x-w/2-.2,x-w/2,0,h+.2,0,.16,STONEC,'z');box('stone',F,x+w/2,x+w/2+.2,0,h+.2,0,.16,STONEC,'z');box('stone',F,x-w/2-.25,x+w/2+.25,h+.0,h+.24,0,.22,STONEC,'z');box('stone',F,x-w/2-.25,x+w/2+.25,0,.13,0,.42,STONEC,'zy');
  for(const s of[-1,1]){const a=s<0?x-w/2:x+.01,b=s<0?x-.01:x+w/2;box('wood',F,a,b,.13,h-.02,0,.05,S.door,'z');for(const[p,q]of[[.3,.95],[1.1,2.1]])box('wood',F,a+.09,b-.09,p,q,.05,.08,S.door,'z')}
  geo('metal',new THREE.SphereGeometry(.035,8,6),T4(wx(F,x+.09,.1),F.o[1]+1.1,wz(F,x+.09,.1)),lin('#c89a4a'));solid0(F,x-.8,x+.8,0,.0)}
const solid0=()=>{};
function shop(F,x0,x1,S){const c=S.shopc,w=x1-x0,top=2.75,sk=SHOPK[signN%12],dw=1.05,dx=rnd()<.5?x0+.25+dw/2:x1-.25-dw/2;
  box('paint',F,x0,x1,0,.5,0,.12,c,'zy');box('paint',F,x0-.06,x1+.06,top,top+.62,0,.2,c,'z');box('paint',F,x0-.12,x1+.12,top+.62,top+.74,0,.32,c,'z');
  for(const X of[x0,x1-.16])box('paint',F,X,X+.16,0,top,0,.17,c,'zyY');
  const g0=dx<(x0+x1)/2?dx+dw/2+.1:x0+.16,g1=dx<(x0+x1)/2?x1-.16:dx-dw/2-.1;litQuad(F,(g0+g1)/2,.5,g1-g0,top-.5,.03,sk);
  const n=Math.max(1,Math.round((g1-g0)/1.1));for(let i=0;i<=n;i++){const X=mix(g0,g1,i/n);box('paint',F,X-.035,X+.035,.5,top,0,.09,c,'z')}box('paint',F,g0,g1,2.15,2.2,0,.08,c,'z');
  box('paint',F,dx-dw/2-.1,dx-dw/2,0,top,0,.12,c,'zy');box('paint',F,dx+dw/2,dx+dw/2+.1,0,top,0,.12,c,'zy');box('wood',F,dx-dw/2,dx+dw/2,.02,.8,0,.06,c,'zy');litQuad(F,dx,.8,dw-.16,1.35,.05,sk);box('wood',F,dx-dw/2,dx+dw/2,2.15,top,0,.06,c,'z');for(const s of[-1,1])box('wood',F,dx+s*dw/2-(s>0?.09:0),dx+s*dw/2+(s>0?0:.09),.8,2.15,0,.07,c,'z');
  const i=signN++%12,sw=Math.min(w*.8,2.5),m=(x0+x1)/2,u=i%2*.5,v=1-((i>>1)+1)*.125;quad('sign',F,[[m-sw/2,top+.02,.21],[m+sw/2,top+.02,.21],[m+sw/2,top+.6,.21],[m-sw/2,top+.6,.21]],[[u,v],[u+.5,v],[u+.5,v+.125],[u,v+.125]]);
  if(rnd()<.72)awning(F,x0-.05,x1+.05,top-.02,1.35,pick(CLOTHC));lamp(wx(F,m,1),F.o[1]+1.8,wz(F,m,1),.8,7,[1,.68,.36]);
  if(rnd()<.6)for(const X of[x0+.1,x1-.1]){if(Math.abs(X-dx)>.9)pot(wx(F,X,.45),F.o[1],wz(F,X,.45),rr(.8,1.1))}}
function pot(x,y,z,s=1,fl){lathe('paint',x,y,z,[[.0,.0],[.17*s,0],[.25*s,.42*s],[.29*s,.42*s],[.29*s,.5*s],[.22*s,.5*s],[.2*s,.42*s]],TERRA,12);
  if(fl??rnd()<.5){cards('leaf',x,y+.68*s,z,.27*s,.24*s,.27*s,14,.34*s,GREEN);cards('flower',x,y+.76*s,z,.3*s,.24*s,.3*s,12,.3*s,[1,1,1])}else cards('leaf',x,y+1*s,z,.25*s,.55*s,.25*s,34,.32*s,[.8,.95,.8]);prop(x,z,.35);solid(x-.25,x+.25,z-.25,z+.25,y,y+.6)}

function facade(F,w,top,S,kind){ // F origin: floor level, centre of wall
  const G=3.62,fh=3.05,n=Math.max(1,Math.floor((w-.7)/2.25)),step=w/n;
  if(kind!='none')box('stone',F,-w/2,w/2,-.3,.55,0,.07,STONEC,'zy');
  if(top>G+1.2)box('paint',F,-w/2-.02,w/2+.02,G-.1,G+.1,0,.16,S.trim,'z');
  if(kind=='shop')shop(F,-w/2+.35,w/2-.35,S);
  else if(kind=='plain'){for(let i=0;i<n;i++)if(rnd()<.6)windowAt(F,-w/2+step*(i+.5),1.15,.9,1.35,S,{noShut:1})}
  else if(kind!='none'){const d=rnd()*n|0;for(let i=0;i<n;i++){const x=-w/2+step*(i+.5);if(i==d){door(F,x,S);if(rnd()<.8)lantern(F,x+1.05<w/2-.2?x+1.05:x-1.05,2.35,.9)}else windowAt(F,x,1.05,.98,1.55,S,{box:rnd()<.4,noShut:step<2.4})}
    if(rnd()<.5){const s=rnd()<.5?-1:1;pot(wx(F,s*(w/2-.4),.4),F.o[1],wz(F,s*(w/2-.4),.4))}}
  let fl=0;for(let y=G;y+2.6<top;y+=fh,fl++){const full=fl==0&&S.bal&&kind!='plain',bi=rnd()*n|0,wide=full&&S.wide&&n>1;if(wide)balcony(F,0,y+.12,w*.72,S);
    for(let i=0;i<n;i++){const x=-w/2+step*(i+.5),b=full&&(wide?Math.abs(x)<w*.33:i==bi);if(b){if(!wide)balcony(F,x,y+.12,1.75,S);windowAt(F,x,y+.14,1.0,2.2,S)}else windowAt(F,x,y+.72,1.0,fl>1&&y+fh+2.6>top?1.3:1.62,S,{box:rnd()<(kind=='plain'?.1:.3)})}}
  for(let i=0;i<3;i++)box('paint',F,-w/2-.04*i,w/2+.04*i,top-.42+.14*i,top-.28+.14*i,0,.12+.12*i,S.trim,'z');
  if(rnd()<.6){const x=(rnd()<.5?-1:1)*(w/2-.16);rod('metal',[wx(F,x,.12),F.o[1]+.1,wz(F,x,.12)],[wx(F,x,.12),F.o[1]+top-.3,wz(F,x,.12)],.05,lin('#6a4a38'),6)}
  if(rnd()<S.vine){const s=rnd()<.5?-1:1,H=rr(3.5,Math.min(top-1,8)),fx=Math.abs(F.r[0])>.5,mt=rnd()<.6?'flower':'leaf';for(let y=.4;y<H;y+=.55){const q=y/H,W=mix(.22,1.15,q*q),x=s*(w/2-.35-W*.5*q);cards('leaf',wx(F,x,.22),F.o[1]+y,wz(F,x,.22),fx?W:.22,.55,fx?.22:W,10+q*16|0,.48,GREEN);if(mt=='flower'&&q>.3)cards('flower',wx(F,x,.3),F.o[1]+y+.1,wz(F,x,.3),fx?W:.26,.55,fx?.26:W,8+q*24|0,.46,[1,1,1])}}}
function hip(x0,x1,z0,z1,y,ov=.55,sl=.5){x0-=ov;x1+=ov;z0-=ov;z1+=ov;const w=x1-x0,d=z1-z0,c=[rr(.85,1.1),rr(.85,1.05),rr(.85,1.05)],m=Math.min(w,d)/2,h=m*sl,k=Math.hypot(1,sl);
  const A=[x0,y,z0],B=[x1,y,z0],C=[x1,y,z1],D=[x0,y,z1];let R,S;if(w>d){R=[x0+m,y+h,z0+m];S=[x1-m,y+h,z0+m]}else{R=[x0+m,y+h,z0+m];S=[x0+m,y+h,z1-m]}
  const q=(P,ax)=>quad('roof',F0,P,P.map(p=>[ax?p[0]:p[2],(p[1]-y)/sl*k]),c);
  if(w>d){q([D,C,S,R],1);q([B,A,R,S],1);q([A,D,R],0);q([C,B,S],0)}else{q([D,C,S],1);q([B,A,R],1);q([A,D,S,R],0);q([C,B,R,S],0)}
  box('wood',F0,x0+.04,x1-.04,y-.12,y-.005,z0+.04,z1-.04,WOODC,'Y');rod('roof',R,S,.13,c,6);for(const[P,Q]of w>d?[[A,R],[D,R],[B,S],[C,S]]:[[A,R],[B,R],[D,S],[C,S]])rod('roof',P,Q,.11,c,5);return h}
function lot(x0,x1,z0,z1,h,far){const S={wall:pick(WALLC),trim:rnd()<.7?TRIM:STONEC,sash:rnd()<.6?CREAM:WOODC,shut:rnd()<.85,sc:pick(SHUT),door:pick([WOODC,...SHUT]),shopc:pick(SHUT.concat([lin('#6e2f28'),lin('#24423b')])),bal:rnd()<.62,wide:rnd()<.35,ped:rnd()<.3,vine:.17};
  const cx=(x0+x1)/2,cz=(z0+z1)/2,j=rr(.9,1.08);S.wall=S.wall.map(c=>c*j);box('plaster',F0,x0,x1,-3,h,z0,z1,S.wall,'yY',rnd()*9);
  const sides=[[cx,z1,0,1,x1-x0],[cx,z0,0,-1,x1-x0],[x1,cz,1,0,z1-z0],[x0,cz,-1,0,z1-z0]];
  for(const[x,z,nx,nz,w]of sides){const ox=x+nx*1.2,oz=z+nz*1.2;if(inBlock(ox,oz))continue;if(!far&&(ox<-52||ox>60||oz>76))continue;
    if(far){const F=frame(x,far.b,z,nx,nz),n=Math.floor(w/2.6);if((nx&&Math.sign(nx)==far.sx)||(nz<0&&far.sz))for(let y=1;y+2<h-far.b;y+=3)for(let i=0;i<n;i++)if(rnd()<.85){const X=-w/2+w/n*(i+.5);litQuad(F,X,y,.9,1.4,.03);box('slat',F,X-1,X-.5,y,y+1.4,.0,.06,S.sc,'z');box('slat',F,X+.5,X+1,y,y+1.4,.0,.06,S.sc,'z')}continue}
    const tx=-nz*w*.42,tz=nx*w*.42,fa=floorAt(ox+tx,oz+tz),fb=floorAt(ox-tx,oz-tz),fm=floorAt(ox,oz),flat=Math.abs(fa-fb)<.05,water=fm<-1;
    const f=water?-1.3:flat?fm:Math.max(fa,fb),wide=(Math.abs(ox)<8.5||(Math.abs(ox)<21&&oz>-15&&oz<17)||oz<-63||(ox>26&&ox<46)),alley=(ox<-16&&ox>-20.1&&oz>16&&oz<34)||(ox>15&&ox<18.6&&oz<-14&&oz>-32);
    const tw=nx==1&&x==-20&&z<-7;if(tw)S.bal=0;const kind=tw||!flat||water?'none':alley?'plain':wide&&w>4.2&&rnd()<.66?'shop':'home';facade(frame(x,f,z,nx,nz),w,h-f,S,kind)}
  if(!far&&rnd()<.14&&h<11){box('stone',F0,x0-.08,x1+.08,h,h+.18,z0-.08,z1+.08,STONEC,'y');for(const[a,b,c,d]of[[x0,x1,z0,z0+.2],[x0,x1,z1-.2,z1],[x0,x0+.2,z0,z1],[x1-.2,x1,z0,z1]])box('plaster',F0,a,b,h,h+.95,c,d,S.wall,'y');for(let i=0;i<5;i++){const x=rr(x0+.7,x1-.7),z=rnd()<.5?z0+.6:z1-.6;lathe('paint',x,h+.18,z,[[0,0],[.25,0],[.35,.6],[.28,.6]],TERRA,10);cards('leaf',x,h+1.25,z,.45,.6,.45,40,.42,GREEN)}}
  else{const r=hip(x0,x1,z0,z1,h);if(rnd()<.7){const x=mix(x0,x1,pick([.25,.75])),z=mix(z0,z1,rr(.25,.75)),t=h+r*.5+rr(1,1.5);box('plaster',F0,x-.35,x+.35,h,t,z-.28,z+.28,S.wall,'y');box('stone',F0,x-.43,x+.43,t,t+.1,z-.36,z+.36,STONEC);for(const s of[-.17,.17])cyl('paint',x+s,t+.1,z,.1,.08,.32,TERRA,8)}}
  if(!far){FOOT.push([x0,x1,z0,z1])}}
function block(b){const[x0,x1,z0,z1]=b,w=x1-x0,d=z1-z0;solid(x0,x1,z0,z1);const along=d>w||w<16,cut=(a,b,t)=>{const n=Math.max(1,Math.round((b-a)/t)),r=[a];for(let i=1;i<n;i++)r.push(mix(a,b,i/n)+rr(-.7,.7));r.push(b);return r};
  const X=w>80?cut(x0,x1,8):w>15.5?[x0,(x0+x1)/2+rr(-1,1),x1]:[x0,x1],Z=w>80?[z0,z1]:cut(z0,z1,7.2);
  for(let i=0;i<X.length-1;i++)for(let k=0;k<Z.length-1;k++){const base=X[i]<-36?2.4:0;lot(X[i],X[i+1],Z[k],Z[k+1],base+3.62+3.05*pick(x0>-32&&x1<8&&z0>15?[2,3,2]:[1,2,2,3,3])+rr(.35,.9)+(x0<-40||x0>40?1:0))}}

function ground(){const g=(mat,x0,x1,z0,z1,y=0,c=[1,1,1])=>quad(mat,F0,[[x0,y,z1],[x1,y,z1],[x1,y,z0],[x0,y,z0]],[[x0,-z1],[x1,-z1],[x1,-z0],[x0,-z0]],c);
  g('cobble',-31,33,-68,64);g('cobble',41,45,-68,64);g('cobbleD',-37,-31,-68,64,2.4);
  for(const s of[-1,1])for(const[a,b]of[[-64,-38],[-32,-14],[16,34],[40,64]])g('slabW',s<0?-7:5.4,s<0?-5.4:7,a,b,.012);
  // plaza paving ring
  const ring=(r0,r1,y,mat,c)=>{for(let i=0;i<48;i++){const a=i/48*6.2832,b=(i+1)/48*6.2832,P=[[Math.cos(a)*r0,y,Math.sin(a)*r0],[Math.cos(b)*r0,y,Math.sin(b)*r0],[Math.cos(b)*r1,y,Math.sin(b)*r1],[Math.cos(a)*r1,y,Math.sin(a)*r1]].map(p=>[p[0],p[1],p[2]+1]);quad(mat,F0,P,P.map(p=>[p[0],-p[2]]),c,[0,1,0])}};ring(3,5.2,.014,'slabW',[1,.97,.9]);ring(9.6,10.2,.013,'slabW',[.8,.75,.7]);ring(5.2,5.45,.015,'slabW',[.45,.4,.38]);
  // stairs up to the west lane
  const st=(x,z0,z1)=>{for(let i=0;i<14;i++)box('slab',F0,x-6,x-i*6/14,i*2.4/14,(i+1)*2.4/14,z0,z1,[1,.98,.93],'yxzZ');for(const z of[z0+.12,z1-.12])for(const o of[0]){rod('metal',[x,1,z],[x-6,3.4,z],.03,IRON);for(let i=0;i<=6;i++)rod('metal',[x-i,i*.4,z],[x-i,i*.4+1,z],.022,IRON)}};
  for(const[a,b]of CROSS)st(-25,a,b);st(-23,-2,4);box('slab',F0,-31,-29,0,2.4,-2,4,[1,1,1],'yxX');
  // quay and sea wall
  const q=(x0,x1,z0,z1)=>box('stone',F0,x0,x1,-5,.0,z0,z1,[.75,.72,.68],'yY');q(-52,33,-68.4,-68);q(41,62,-68.4,-68);
  quad('stone',F0,[[33,-4,64],[33,-4,-68.4],[33,0,-68.4],[33,0,64]],[[0,0],[132,0],[132,4],[0,4]],[.7,.68,.64]);quad('stone',F0,[[41,-4,-68.4],[41,-4,64],[41,0,64],[41,0,-68.4]],[[0,0],[132,0],[132,4],[0,4]],[.7,.68,.64]);
  for(const[a,b]of[[-68.4,BR[0][0]],[BR[0][1],BR[1][0]],[BR[1][1],BR[2][0]],[BR[2][1],64]]){for(const[x0,x1]of[[32.6,33.1],[40.9,41.4]])box('stone',F0,x0,x1,-.12,.16,a,b,STONEC);solid(32.7,41.3,a,b);COL.at(-1).ns=1;
    rail(frame(32.85,.16,(a+b)/2,1,0),-(b-a)/2,(b-a)/2,0,0,.05,.9);rail(frame(41.15,.16,(a+b)/2,-1,0),-(b-a)/2,(b-a)/2,0,0,.05,.9)}
  // seafront balustrade
  const bal=(x0,x1,y)=>{box('stone',F0,x0,x1,y,y+.18,-68.3,-67.9,STONEC);box('stone',F0,x0,x1,y+.82,y+.98,-68.35,-67.85,STONEC);const n=(x1-x0)/.32|0;for(let i=0;i<n;i++){const x=mix(x0,x1,(i+.5)/n);lathe('stone',x,y+.18,-68.1,[[.05,0],[.1,.18],[.1,.26],[.045,.46],[.07,.64]],STONEC,7)}for(let x=x0;x<=x1+.1;x+=(x1-x0)/Math.round((x1-x0)/5))box('stone',F0,x-.2,x+.2,y,y+1.12,-68.35,-67.85,STONEC,'y')};
  bal(-31,32.6,0);bal(41.4,45,0);bal(-37,-31.4,2.4);solid(-60,70,-80,-67.8);COL.at(-1).ns=1;box('stone',F0,-31.3,-31,0,3.3,-68.2,-64,STONEC,'y');solid(-31.4,-30.9,-68.4,-64);solid(-60,-51,-80,-64);
  box('stone',F0,-52,-31.1,-5,2.39,-68.4,-64,[.8,.76,.7],'yz');quad('stone',F0,[[-31,-5,-68.4],[-52,-5,-68.4],[-52,2.4,-68.4],[-31,2.4,-68.4]],[[0,0],[21,0],[21,7],[0,7]],[.8,.76,.7]);
  // bridges
  for(const[a,b]of BR){const N=20,x0=31.5,x1=42.5,top=x=>Math.sin(Math.PI*clamp((x-x0)/11))*.95+.02,un=x=>x<33||x>41?-3:-1.5+2*Math.sqrt(Math.max(0,1-((x-37)/4)**2));
    for(let i=0;i<N;i++){const p=mix(x0,x1,i/N),r=mix(x0,x1,(i+1)/N),tp=top(p),tr=top(r);quad('slab',F0,[[p,tp,b],[r,tr,b],[r,tr,a],[p,tp,a]],[[p,-b],[r,-b],[r,-a],[p,-a]],[1,.97,.92]);
      for(const[z,s]of[[b,1],[a,-1]]){const P=[[p,un(p),z+s*.02],[r,un(r),z+s*.02],[r,tr,z+s*.02],[p,tp,z+s*.02]];quad('stone',F0,s>0?P:[P[1],P[0],P[3],P[2]],(s>0?P:[P[1],P[0],P[3],P[2]]).map(v=>[v[0],v[1]]),STONEC);
        const zi=z-s*.28,Q=(y0,y1,za)=>[[p,tp+y0,za],[r,tr+y0,za],[r,tr+y1,za],[p,tp+y1,za]],o=Q(0,.85,z+s*.02),n=Q(0,.85,zi),fl=q=>[q[1],q[0],q[3],q[2]];for(const k of s>0?[o,fl(n)]:[fl(o),n])quad('stone',F0,k,k.map(v=>[v[0],v[1]]),STONEC);
        const c=[[p,tp+.86,Math.max(z+s*.06,zi-s*.04)],[r,tr+.86,Math.max(z+s*.06,zi-s*.04)],[r,tr+.86,Math.min(z+s*.06,zi-s*.04)],[p,tp+.86,Math.min(z+s*.06,zi-s*.04)]];quad('stone',F0,c,c.map(v=>[v[0],v[2]]),[1,.96,.88])}
      if(p>=33&&r<=41.01)quad('stone',F0,[[p,un(p),a],[r,un(r),a],[r,un(r),b],[p,un(p),b]],[[p,a],[r,a],[r,b],[p,b]],[.6,.58,.54])}
    solid(31.5,42.5,a-.1,a+.3);solid(31.5,42.5,b-.3,b+.1);for(const x of[31.4,42.6])for(const z of[a+.14,b-.14]){box('stone',F0,x-.24,x+.24,0,1.25,z-.24,z+.24,STONEC,'y');geo('stone',new THREE.SphereGeometry(.2,12,8),T4(x,1.42,z),STONEC)}}}

function fountain(){const z=1,c=[.95,.92,.86];lathe('stone',0,0,z,[[3.0,0],[3.0,.2],[2.8,.24],[2.75,.55],[2.92,.62],[2.92,.72],[2.5,.72],[2.45,.62],[2.45,.2]],c,40,3);lathe('stone',0,0,z,[[.7,.1],[.55,.5],[.3,.7],[.26,1.35],[.42,1.55],[1.25,1.85],[1.32,1.95],[1.2,1.95],[.4,1.72],[.2,1.75],[.17,2.3],[.28,2.45],[.62,2.6],[.66,2.68],[.2,2.62],[.1,3],[0,3.1]],c,28,2);
  geo('water2',new THREE.CircleGeometry(2.46,40),T4(0,.56,z,0,-Math.PI/2));geo('water2',new THREE.CircleGeometry(1.2,24),T4(0,1.9,z,0,-Math.PI/2));solid(-2.75,2.75,z-2.75,z+2.75,0,.72);solid(-1.3,1.3,z-1.3,z+1.3,0,3);prop(0,z,3.3)}
function lampPost(x,z,y=0){lathe('metal',x,y,z,[[.2,0],[.2,.12],[.13,.2],[.1,.7],[.055,.8],[.045,2.9],[.08,2.95],[.04,3.05]],IRON,10);for(const s of[-1,1]){rod('metal',[x,y+2.95,z],[x+s*.42,y+3.12,z],.022,IRON);geo('glow',new THREE.SphereGeometry(.15,12,10),T4(x+s*.42,y+3.32,z));geo('metal',new THREE.CylinderGeometry(.05,.09,.08,8),T4(x+s*.42,y+3.16,z),IRON)}geo('glow',new THREE.SphereGeometry(.17,12,10),T4(x,y+3.5,z));lamp(x,y+3.1,z,1.5,12);prop(x,z,.3);solid(x-.15,x+.15,z-.15,z+.15,y,y+3)}
function crate(x,y,z,s,a){const F=rotF(x,y,z,a),h=s/2,c=[.42,.27,.16];box('wood',F,-h+.03,h-.03,.03,s-.03,-h+.03,h-.03,c);for(const p of[-1,1])for(const q of[-1,1]){box('wood',F,p*h-(p>0?.09:0),p*h+(p>0?0:.09),0,s,q*h-(q>0?.09:0),q*h+(q>0?0:.09),[.3,.19,.11]);for(const Y of[0,s-.09])box('wood',F,-h,h,Y,Y+.09,q*h-(q>0?.05:0)+(p*.0),q*h+(q>0?0:.05),[.32,.2,.12])}prop(x,z,s*.75);solid(x-h,x+h,z-h,z+h,y,y+s)}
function barrel(x,y,z){lathe('wood',x,y,z,[[0,0],[.26,0],[.33,.25],[.35,.45],[.33,.65],[.26,.9],[.22,.9],[.22,.86],[0,.86]],[.55,.34,.2],16,2);for(const h of[.12,.3,.6,.78]){const r=.27+.085*Math.sin(h/.9*Math.PI);geo('metal',new THREE.CylinderGeometry(r+.01,r+.01,.05,16,1,true),T4(x,y+h,z),IRON)}prop(x,z,.45);solid(x-.32,x+.32,z-.32,z+.32,y,y+.9)}
function bench(x,z,a){const F=rotF(x,0,z,a);for(let i=0;i<4;i++)box('wood',F,-.85,.85,.42,.46,-.22+i*.12,-.12+i*.12,[.6,.38,.22]);for(let i=0;i<3;i++)box('wood',F,-.85,.85,.56+i*.13,.65+i*.13,-.3-i*.02,-.26-i*.02,[.6,.38,.22]);for(const X of[-.7,.66]){box('metal',F,X,X+.05,0,.9,-.31,-.26,IRON);box('metal',F,X,X+.05,0,.42,.16,.21,IRON);box('metal',F,X,X+.05,.38,.42,-.3,.21,IRON)}prop(x,z,.8);const e=Math.abs(Math.sin(a))>.7;solid(x-(e?.3:.85),x+(e?.3:.85),z-(e?.85:.3),z+(e?.85:.3),0,.5)}
function table(x,z,par){cyl('metal',x,0,z,.24,.2,.03,IRON,14);cyl('metal',x,0,z,.03,.03,.72,IRON,8);cyl('paint',x,.72,z,.4,.4,.04,CREAM,20);cyl('glow',x,.76,z,.035,.03,.08,[1,1,1],8);lamp(x,.95,z,.35,4);const n=par?3:2,o=rnd()*6;for(let i=0;i<n;i++){const a=o+i*6.28/n,F=rotF(x+Math.sin(a)*.8,0,z+Math.cos(a)*.8,a);const c=lin('#3f5a4c');box('paint',F,-.2,.2,.43,.46,-.2,.2,c);for(const X of[-.2,.17])for(const Z of[-.2,.17])box('metal',F,X,X+.025,0,Z>0?.88:.43,Z,Z+.025,IRON);for(let k=0;k<3;k++)box('paint',F,-.2,.2,.58+k*.12,.64+k*.12,.17,.2,c)}
  if(par){cyl('wood',x,.7,z,.03,.025,1.95,WOODC,8);const c=pick(CLOTHC);for(let i=0;i<8;i++){const a=i/8*6.2832,b=(i+1)/8*6.2832,R=1.55,k=i%2?CREAM:c,P=[[x,2.7,z],[x+Math.cos(b)*R,2.2,z+Math.sin(b)*R],[x+Math.cos(a)*R,2.2,z+Math.sin(a)*R]];quad('cloth',F0,P,[[0,0],[1,0],[1,1]],k);quad('cloth',F0,[P[2],P[1],[P[1][0],2.02,P[1][2]],[P[2][0],2.02,P[2][2]]],[[0,0],[1,0],[1,1],[0,1]],k)}}prop(x,z,.9);solid(x-.4,x+.4,z-.4,z+.4,0,.76)}
function stall(x,z,a,c){const F=rotF(x,0,z,a),w=1.5;box('wood',F,-w,w,.0,.85,-.55,.55,[.6,.4,.25],'y');for(const X of[-w,w-.07])for(const[Z,H]of[[-.7,2.7],[.75,2.25]])box('wood',F,X,X+.07,0,H,Z,Z+.07,WOODC);
  for(let i=0;i<10;i++){const X0=mix(-w-.1,w+.1,i/10),X1=mix(-w-.1,w+.1,(i+1)/10),k=i%2?CREAM:c;quad('cloth',F,[[X0,2.2,1.05],[X1,2.2,1.05],[X1,2.75,-.75],[X0,2.75,-.75]],[[0,0],[1,0],[1,1],[0,1]],k);quad('cloth',F,[[X0,1.98,1.05],[X1,1.98,1.05],[X1,2.2,1.05],[X0,2.2,1.05]],[[0,0],[1,0],[1,1],[0,1]],k)}
  const fr=['#c8421f','#e08a1e','#d9b52b','#6d8f2c','#7a2440'].map(lin);for(let i=0;i<5;i++){const X=-w+.3+i*.6;box('wood',F,X-.26,X+.26,.85,1.0,-.45,.45,[.8,.6,.4],'y');for(let k=0;k<22;k++)geo('paint',new THREE.IcosahedronGeometry(.065,1),T4(wx(F,X+rr(-.2,.2),rr(-.38,.38)),1.02+rnd()*.06,0).setPosition(...(()=>{const lx=X+rr(-.2,.2),lz=rr(-.38,.38);return[wx(F,lx,lz),1.02+rnd()*.07,wz(F,lx,lz)]})()),fr[i])}
  geo('glow',new THREE.SphereGeometry(.09,8,6),T4(x,2.25,z));lamp(x,2,z,1,7);prop(x,z,1.7);const e=Math.abs(Math.sin(a))>.7;solid(x-(e?.6:w),x+(e?.6:w),z-(e?w:.6),z+(e?w:.6),0,.95)}
function tree(x,z,s=1,y=0){const c=[.2,.15,.12],P=[[x,y-.1,z],[x+rr(-.12,.12),y+1.3*s,z+rr(-.12,.12)],[x+rr(-.25,.25),y+2.5*s,z+rr(-.25,.25)]];rod('wood',P[0],P[1],.11*s,c,12);rod('wood',P[1],P[2],.085*s,c,10);
  for(let i=0;i<7;i++){const a=i*2.4,r=(i?rr(.8,1.25):0)*s,X=P[2][0]+Math.cos(a)*r,Z=P[2][2]+Math.sin(a)*r,Y=y+(i?rr(2.9,4.1):4.4)*s;rod('wood',P[2],[X,Y,Z],.035*s,c,6);cards('leaf',X,Y,Z,1.05*s,.8*s,1.05*s,150,.46*s,[rr(.85,1.05),1,.85])}
  lathe('stone',x,y,z,[[.95,0],[.95,.38],[1.0,.42],[1.0,.5],[.75,.5],[.72,.4],[0,.4]],STONEC,20,2);cards('leaf',x,y+.55,z,.65,.16,.65,34,.32,GREEN);cards('flower',x,y+.62,z,.62,.14,.62,16,.26,[1,.85,.9]);prop(x,z,2.2);solid(x-.9,x+.9,z-.9,z+.9,y,y+.5);solid(x-.2,x+.2,z-.2,z+.2,y,y+3)}
function cypress(x,z,h,y=0){for(let i=0;i<h*1.6;i++){const q=i/(h*1.6),r=.85*Math.sin(Math.PI*Math.pow(1-q*.93,.75))+.15;cards('leaf',x,y+.7+q*h,z,r,.6,r,30,.5,[.42,.6,.45])}rod('wood',[x,y,z],[x,y+1.4,z],.13,[.4,.3,.22]);prop(x,z,1);solid(x-.3,x+.3,z-.3,z+.3,y,y+5)}
function garland(a,b,sag,n){let p=null;for(let i=0;i<=n*2;i++){const t=i/n/2,q=[mix(a[0],b[0],t),mix(a[1],b[1],t)-sag*4*t*(1-t),mix(a[2],b[2],t)];if(p)rod('metal',p,q,.009,IRON,3);if(i%2&&1){geo('glow',new THREE.SphereGeometry(.055,8,6),T4(q[0],q[1]-.09,q[2]))}p=q}const m=[(a[0]+b[0])/2,(a[1]+b[1])/2-sag,(a[2]+b[2])/2];for(const t of[.2,.5,.8])lamp(mix(a[0],b[0],t),3.4,mix(a[2],b[2],t),.42,8,[1,.66,.34])}
function laundry(a,b){rod('metal',a,b,.008,CREAM,3);const n=5;for(let i=0;i<n;i++){const t=(i+.6)/(n+.4),w=rr(.35,.6),h=rr(.6,1.15),x=mix(a[0],b[0],t),z=mix(a[2],b[2],t),y=mix(a[1],b[1],t),d=[(b[0]-a[0]),(b[2]-a[2])],l=Math.hypot(...d),ux=d[0]/l*w/2,uz=d[1]/l*w/2,k=pick([CREAM,lin('#d8dfe4'),lin('#c8705a'),lin('#5f7f98'),lin('#e2c07a')]);quad('cloth',F0,[[x-ux,y-h,z-uz+.08],[x+ux,y-h,z+uz+.08],[x+ux,y,z+uz],[x-ux,y,z-uz]],[[0,0],[1,0],[1,1],[0,1]],k)}}
function boat(x,z,a,c,sail){const F=rotF(x,-1.3,z,a),L=2.6,N=10,W=t=>.72*Math.pow(Math.sin(Math.PI*clamp(t*.9+.08)),.6),Y=t=>.42+.35*Math.pow(Math.abs(t-.45)*1.8,2.4);for(let i=0;i<N;i++){const t=i/N,u=(i+1)/N,p=mix(-L,L,t),q=mix(-L,L,u);for(const s of[-1,1]){const A=[s*W(t)*.5,-.15,p],B=[s*W(u)*.5,-.15,q],C=[s*W(u),Y(u),q],D=[s*W(t),Y(t),p],P=s>0?[A,D,C,B]:[A,B,C,D];const uv=P.map(v=>[v[1],v[2]]);quad('cloth',F,P,uv,Y(t)>9?CREAM:c);const E=[D,C].map(v=>[v[0]*1.05,v[1]+.05,v[2]]);quad('cloth',F,[D,C,E[1],E[0]],[[0,0],[1,0],[1,1],[0,1]],CREAM)}quad('wood',F,[[-W(t)*.7,.08,p],[-W(u)*.7,.08,q],[W(u)*.7,.08,q],[W(t)*.7,.08,p]],[[0,p],[0,q],[1,q],[1,p]],[.6,.42,.28],[0,1,0])}
  for(const Z of[-1.1,.2,1.3])box('wood',F,-.62,.62,.32,.37,Z-.13,Z+.13,[.65,.45,.3]);if(sail){rod('wood',[x,-1.2,z],[x,5.2,z],.05,WOODC,6);quad('cloth',F,[[.05,.9,-.1],[.25,.95,-2.3],[.03,6,-.05]],[[0,0],[1,0],[0,1]],CREAM);quad('cloth',F,[[.05,.8,.15],[.03,5.6,.05],[.2,.8,2.3]],[[0,0],[0,1],[1,0]],[.9,.6,.45])}}
function arch(x0,x1,z,y,c){const m=(x0+x1)/2,w=(x1-x0)/2,N=12;for(let i=0;i<N;i++){const a=i/N*Math.PI,b=(i+1)/N*Math.PI,X0=m-Math.cos(a)*w,X1=m-Math.cos(b)*w,y0=y+Math.sin(a)*.9,y1=y+Math.sin(b)*.9,T=y+1.9;for(const[Z,s]of[[z+.45,1],[z-.45,-1]]){const P=[[X0,y0,Z],[X1,y1,Z],[X1,T,Z],[X0,T,Z]];quad('plaster',F0,s>0?P:[P[1],P[0],P[3],P[2]],(s>0?P:[P[1],P[0],P[3],P[2]]).map(v=>[v[0],v[1]]),c)}quad('stone',F0,[[X0,y0,z-.45],[X1,y1,z-.45],[X1,y1,z+.45],[X0,y0,z+.45]],[[i*.3,0],[i*.3+.3,0],[i*.3+.3,.9],[i*.3,.9]],STONEC)}box('stone',F0,x0,x1,y+1.9,y+2.08,z-.55,z+.55,STONEC)}

for(const[x,z]of[[0,8.4],[43.2,6],[-34,17],[0,-65.4]])prop(x,z,.6);
function buildTown(){for(const[x,y,z]of[[0,0,8.4],[43.2,0,6],[-34,2.4,17],[0,0,-65.4]])solid(x-.34,x+.34,z-.34,z+.34,y,y+2.4);ground();BL.forEach((b,i)=>{[seed,signN]=SEEDS[i];(SUB[i]||[b]).forEach(block)});[seed,signN]=SEEDS[17];tower();[seed,signN]=[99,0];hollowTower();cafe();bookshop();house();[seed,signN]=SEEDS[18];fountain();
  for(const[z,x]of[[-56,-6.1],[-46,6.1],[-26,-6.1],[-18,6.1],[21,-6.1],[29,6.1],[45,-6.1],[56,6.1],[-11,8],[13,-8],[13,14],[-9,-8]])lampPost(x,z);for(const z of[-58,-22,-9,10,24,50])lampPost(31.2,z);for(const x of[-22,-11,12,23])lampPost(x,-66.6);
  for(const[x,z]of[[13,-9.5],[13.5,11],[-12.5,11.5],[-9.4,-14.9]])tree(x,z,rr(.95,1.15));tree(43,-20,.9);tree(43,18,.95);tree(28.6,-50,.85);
  for(const[x,z,h]of[[-28.5,-65.6,7],[-16.5,-65.8,6],[17.5,-65.8,6.5],[27,-65.6,7.5]])cypress(x,z,h);
  for(const[x,z,p]of[[-15,6.5,1],[-17.3,9.6,1],[-14.6,3,0],[16.5,-6,1],[17,-2.6,0],[16.8,6.6,1],[14.5,4,0],[29,20,0],[29.1,27,1],[-4.9,-22,0],[4.7,24.5,0]])table(x,z,p);
  stall(-6.5,8.6,.25,CLOTHC[0]);stall(8,-6.6,-1.35+3.14,CLOTHC[1]);stall(6.6,10.4,-.3,CLOTHC[2]);
  for(const[x,z,a]of[[-5.8,-2.5,1.57],[6,3.5,-1.57],[0,-6.6,3.14],[-20,-66.9,3.14],[-6,-66.9,3.14],[6,-66.9,3.14]])bench(x,z,a);
  // cover for lanes of fire
  for(const[x,y,z,s,a]of[[3.6,0,-44,1.15,.2],[4.5,0,-43,.85,.7],[3.75,1.15,-44,.75,.5],[-4,0,-27,1.1,-.2],[-4.2,0,46.5,1.15,.12],[-3.2,0,47.5,.8,.6],[3.9,0,34.8,1,.3],[16.2,0,-20,1.1,.1],[17.6,0,-27,.9,.4],[-19,0,22,1.1,.2],[-33,2.4,-50,1.1,.2],[-35.6,2.4,-20,1.15,.1],[-35.5,3.55,-20,.8,.5],[-32.4,2.4,24,1.1,.3],[-35.2,2.4,50,1.1,.1],[43.2,0,-46,1.1,.2],[43.9,0,-6.5,1,.3],[28.6,0,-26,1.1,.4],[29,0,44,1.1,.1],[42.6,0,30,1,.6]])crate(x,y,z,s,a);
  for(const[x,y,z]of[[2.4,0,-43.2],[-4.9,0,-26],[-17.6,0,28],[-19.3,0,29],[17.9,0,-17],[-32.1,2.4,-49.4],[-32.3,2.4,2],[-36.2,2.4,10],[28.2,0,45],[29.8,0,-25.4],[43.8,0,46],[5,0,35.2],[-5.1,0,47.9]])barrel(x,y,z);
  for(let z=-58;z<60;z+=9.5)if(z<-15||z>17)garland([-7,6.4+rr(-.3,.6),z],[7,6.4+rr(-.3,.6),z+rr(-2,2)],1,11);
  const c=[0,6.8,1];for(const[x,y,z]of[[-17,7,-4],[-20,7,12],[20,7,-9],[20,7,12],[-7.4,7,16],[7.4,7,16],[7.4,7,-14]])garland([x,y,z],[x*.12,5.2,z*.12+1],.7,14);rod('metal',[0,2.9,1],[0,5.4,1],.03,IRON);
  for(const z of[-55,-44,-24,-9,12,28,52])laundry([-37,7.6+rr(-.5,1),z],[-31,7.6+rr(-.5,1),z+rr(-.5,.5)]);laundry([15,6.8,-25],[18.5,6.8,-25]);laundry([-20,6.8,26],[-16.5,6.8,26]);
  arch(-37,-31,-28,5.3,WALLC[2]);arch(-37,-31,44,5.3,WALLC[1]);arch(15,18.5,-15.2,3.1,WALLC[0]);arch(-20,-16.5,17.2,3.1,WALLC[4]);
  boat(34.3,-22,.05,lin('#2f6072'));boat(39.6,-12,3.1,lin('#a8432f'));boat(34.4,12,.0,lin('#d9c08a'));boat(39.6,25,.06,lin('#3f6b5c'));boat(34.4,48,3.2,lin('#7d2f3f'));boat(39.5,-55,.1,lin('#d98a3a'));
  boat(-9,-84,1.1,lin('#f0e6d0'),1);boat(20,-104,2.2,lin('#2f6072'),1);boat(-34,-126,.8,lin('#a8432f'),1);boat(5.5,-150,1.9,lin('#f0e6d0'),1);
  // hill town beyond the walls
  for(let r=0;r<4;r++)for(let z=-60;z<92;z+=9.5){const b=3+r*4;for(const s of[-1,1]){const x=s<0?-62-r*11:70+r*11,j=rr(-2,2),h=b+pick([7,10,10,13]);lot(x-4.6,x+4.6,z+j,z+j+rr(7,8.6),h,{b,sx:-s,sz:0});if(rnd()<.35)cypress(x-s*6,z+j+8.8,rr(6,9),b-1)}}
  for(let r=0;r<3;r++)for(let x=-50;x<60;x+=10){const b=2+r*4,z=86+r*11;lot(x,x+rr(7.5,9),z,z+9,b+pick([10,13]),{b,sx:0,sz:1})}
  COL.length&&solid(-60,-51.9,-80,80)}

/* top-down bake: soft occlusion in A, lamp light (with walls blocking) in RGB */
function bakeWorldMap(){const N=384,k=N/WM,occ=new Float32Array(N*N),small=new Float32Array(N*N).fill(1);const ix=x=>(x+WM/2)*k;
  for(const[a,b,c,d]of FOOT)for(let j=Math.max(0,ix(c)|0);j<Math.min(N,ix(d));j++)for(let i=Math.max(0,ix(a)|0);i<Math.min(N,ix(b));i++)occ[j*N+i]=1;
  const blur=(A,r)=>{let B=new Float32Array(N*N);for(let pass=0;pass<2;pass++){for(let y=0;y<N;y++){let s=0;for(let x=-r;x<=r;x++)s+=A[y*N+clamp(x,0,N-1)];for(let x=0;x<N;x++){B[x*N+y]=s/(2*r+1);s+=A[y*N+Math.min(N-1,x+r+1)]-A[y*N+Math.max(0,x-r)]}}
      const C=new Float32Array(N*N);for(let y=0;y<N;y++){let s=0;for(let x=-r;x<=r;x++)s+=B[y*N+clamp(x,0,N-1)];for(let x=0;x<N;x++){C[x*N+y]=s/(2*r+1);s+=B[y*N+Math.min(N-1,x+r+1)]-B[y*N+Math.max(0,x-r)]}}A=C}return A};
  for(const[x,z,r]of PROP){const R=r*k*1.5;for(let j=Math.floor(ix(z)-R);j<=ix(z)+R;j++)for(let i=Math.floor(ix(x)-R);i<=ix(x)+R;i++)if(i>=0&&j>=0&&i<N&&j<N){const d=Math.hypot(i-ix(x),j-ix(z))/R;if(d<1)small[j*N+i]*=mix(.42,1,sst(.2,1,d))}}
  const b1=blur(occ,9),b2=blur(occ,2),L=new Float32Array(N*N*3);
  for(const l of LAMPS){const cx=ix(l.x),cz=ix(l.z),R=l.r*k;for(let j=Math.max(0,Math.floor(cz-R));j<Math.min(N,cz+R);j++)for(let i=Math.max(0,Math.floor(cx-R));i<Math.min(N,cx+R);i++){const dx=i-cx,dz=j-cz,d=Math.hypot(dx,dz)/k;if(d>l.r)continue;
      let v=1,S=Math.ceil(d*k/1.5);for(let s=1;s<S-1;s++){if(occ[(cz+dz*s/S|0)*N+(cx+dx*s/S|0)]){v=0;break}}if(!v)continue;const q=1-d/l.r,e=l.p*q*q*3.2/(1+d*d*.22),o=(j*N+i)*3;L[o]+=e*l.c[0];L[o+1]+=e*l.c[1];L[o+2]+=e*l.c[2]}}
  const D=new Uint16Array(N*N*4),H=THREE.DataUtils.toHalfFloat;for(let i=0;i<N*N;i++){D[i*4]=H(L[i*3]);D[i*4+1]=H(L[i*3+1]);D[i*4+2]=H(L[i*3+2]);D[i*4+3]=H(clamp((1-b1[i]*.72)*(1-b2[i]*.5)*small[i],.12,1))}
  const t=new THREE.DataTexture(D,N,N,THREE.RGBAFormat,THREE.HalfFloatType);t.magFilter=t.minFilter=THREE.LinearFilter;t.needsUpdate=true;U.uWM.value=t}
