
/* ==================== the clock tower: 14 m wide, about 80 m tall, three halls and an open belfry ==================== */
const TW={x:-24,z:-10,s:7,t:.9,r:6.1,a:4.1,H:52,dy:43.4,R:4.35,dyn:[],hands:[],h:5+55/60,pt:1.02};
TW.up=(TW.H-.07)/12;TW.F=[.07,.07+TW.up*4,.07+TW.up*8,TW.H];
/* time in the town runs at TF.v; 0 = everything but the hero, the shadows and the dark stands still */
const TF={v:1,to:1};
const dialTex=(crack=0,S=1024)=>cv(S,S,(c,w)=>{const o=w/2,PI=Math.PI;c.translate(o,o);c.scale(w/1024,w/1024);const ring=(r,l,s)=>{c.beginPath();c.arc(0,0,r,0,7);c.lineWidth=l;c.strokeStyle=s;c.stroke()},G='#8f6a22';
  c.fillStyle='#1c4066';c.fillRect(-512,-512,1024,1024);c.beginPath();c.arc(0,0,500,0,7);c.fillStyle='#efe6cf';c.fill();const g=c.createRadialGradient(0,0,60,0,0,500);g.addColorStop(0,'#fff8e600');g.addColorStop(1,'#cbb98c88');c.fillStyle=g;c.fill();ring(496,16,G);ring(424,5,G);ring(300,5,G);ring(120,4,G);
  c.beginPath();c.arc(0,0,300,0,7);c.fillStyle='#1f4a7a';c.globalAlpha=.16;c.fill();c.globalAlpha=1;
  for(let i=0;i<60;i++){c.save();c.rotate(i*PI/30);c.fillStyle=i%5?'#5d6470':'#1c2c44';c.fillRect(-(i%5?2.5:7),-484,i%5?5:14,i%5?34:54);c.restore()}
  for(let i=0;i<12;i++){c.save();c.rotate(i*PI/6);c.beginPath();c.moveTo(0,-290);c.quadraticCurveTo(46,-200,0,-126);c.quadraticCurveTo(-46,-200,0,-290);c.lineWidth=5;c.strokeStyle=G;c.stroke();c.beginPath();c.arc(0,-214,9,0,7);c.fillStyle=G;c.fill();c.restore()}
  c.fillStyle='#1a2a42';c.font='700 92px Georgia,"Times New Roman",serif';c.textAlign='center';c.textBaseline='middle';['XII','I','II','III','IIII','V','VI','VII','VIII','IX','X','XI'].forEach((t,i)=>{c.save();c.rotate(i*PI/6);c.translate(0,-362);c.scale(t.length>3?.72:.9,1.12);c.fillText(t,0,0);c.restore()});
  if(crack){let s=7;const r=()=>(s=(s*16807)%2147483647)/2147483647;for(let i=0;i<crack*7;i++){let x=60,y=-40,a=r()*6.28;c.beginPath();c.moveTo(x,y);for(let k=0;k<7;k++){a+=(r()-.5)*1.1;const l=40+r()*60;x+=Math.cos(a)*l;y+=Math.sin(a)*l;c.lineTo(x,y)}c.lineWidth=9;c.strokeStyle='#05070c';c.stroke();c.lineWidth=3;c.strokeStyle='#9cc4ff';c.stroke()}}});
const handGeo=(L,w)=>{const s=new THREE.Shape();s.moveTo(0,L);s.lineTo(w,L*.62);s.lineTo(w*.42,L*.5);s.lineTo(w*.42,L*.12);s.lineTo(w*.7,0);s.lineTo(w*.5,-L*.16);s.lineTo(-w*.5,-L*.16);s.lineTo(-w*.7,0);s.lineTo(-w*.42,L*.12);s.lineTo(-w*.42,L*.5);s.lineTo(-w,L*.62);return new THREE.ExtrudeGeometry(s,{depth:L*.012,bevelEnabled:false})};
const gearGeo=(R,n,d)=>{const s=new THREE.Shape(),T=R*.09;for(let i=0;i<n;i++){const a=i/n*6.28319,q=6.28319/n;for(const[k,r]of[[0,R-T],[.18,R-T],[.3,R],[.62,R],[.74,R-T]]){const x=Math.cos(a+q*k)*r,y=Math.sin(a+q*k)*r;i||k?s.lineTo(x,y):s.moveTo(x,y)}}s.closePath();
  const m=R>1.2?6:5;for(let i=0;i<m;i++){const a=i/m*6.28319,b=(i+1)/m*6.28319,g=.16,h=new THREE.Path(),r0=R*.26,r1=R*.76;for(let k=0;k<=8;k++){const q=mix(a+g*.35,b-g*.35,k/8);h[k?'lineTo':'moveTo'](Math.cos(q)*r1,Math.sin(q)*r1)}for(let k=8;k>=0;k--){const q=mix(a+g,b-g,k/8);h.lineTo(Math.cos(q)*r0,Math.sin(q)*r0)}h.closePath();s.holes.push(h)}
  return new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelSize:R*.012,bevelThickness:R*.012,bevelSegments:1,curveSegments:4}).translate(0,0,-d/2)};
const D4=[[1,0],[-1,0],[0,1],[0,-1]];
const PLUM=lin('#ecdfc4');
function tower(){const{x,z,s,t,H,r}=TW,c=PLUM,ci=lin('#cdbb9c'),PI=Math.PI,F1=TW.F[1],F2=TW.F[2],door={x:0,y:-.3,w:2.6,h:4.7};FOOT.push([x-s,x+s,z-s,z+s]);
  for(const[nx,nz]of D4){const f=frame(x+nx*s,0,z+nz*s,nx,nz),an=Math.atan2(nx,nz),E=nx==1,S=(m,...a)=>box(m,f,...a),tor=(m,X,Y,Z,R,q,col,arc=2*PI,n=28)=>geo(m,new THREE.TorusGeometry(R,q,6,n,arc),T4(wx(f,X,Z),Y,wz(f,X,Z),an),col);
    // walls: stone foot, plastered shaft, dial storey
    wall(f,2*s,-.3,5.6,t,E?[door]:[],STONEC,ci,'stone','stone');
    const w0=[-3.5,0,3.5].map(X=>({x:X,y:8,w:1.05,h:5.4})),w1=[-3.5,0,3.5].map(X=>({x:X,y:F1+4.6,w:1.05,h:6.4}));
    wall(f,2*s,5.6,F1,t,w0,c,ci);wall(f,2*s,F1,F2,t,w1,c,ci);wall(f,2*s,F2,H,t,[],c,ci);for(const o of[...w0,...w1]){pane(f,o,CREAM,2,6);tor('stone',o.x,o.y+o.h+.1,.05,o.w*.62,.1,STONEC,PI,10)}
    if(!E)for(const X of[-3.5,0,3.5])tor('stone',X,3.2,.02,.9,.13,STONEC,PI,12),S('stone',X-.98,X-.8,.9,3.2,0,.14,STONEC,'zy'),S('stone',X+.8,X+.98,.9,3.2,0,.14,STONEC,'zy'),S('stone',X-1.05,X+1.05,.75,.92,0,.26,STONEC,'z');
    // plinth and buttresses that step back
    for(const[a,b]of E?[[-s-.4,-1.9],[1.9,s+.4]]:[[-s-.4,s+.4]]){S('stone',a,b,-.1,.7,0,.42,STONEC,'zy');S('stone',a+(a<-s?.12:0),b-(b>s?.12:0),.7,.95,0,.3,STONEC,'zy')}
    for(const q of[-1,1]){const X=q*(s-.72);for(const[y0,y1,d,h]of[[.9,F1-.2,.62,.78],[F1+.5,F2-.9,.46,.7],[F2+.6,H-.4,.3,.62]]){S('stone',X-h,X+h,y0,y1,0,d,STONEC,'zyY');const P=[[X-h,y1,d],[X+h,y1,d],[X+h,y1+.6,.02],[X-h,y1+.6,.02]];quad('stone',f,P,P.map(p=>[p[0],p[2]]),STONEC)}
      for(const X1 of[1.75]){S('stone',q*X1-.13,q*X1+.13,5.9,F2-2.4,0,.14,STONEC,'zy')}}
    // string courses, corbel table, blind arcade
    for(const[Y,h,d]of[[5.45,.4,.5],[F1-.15,.3,.62],[F1+.15,.22,.42],[F2-.55,.34,.75],[F2-.21,.5,.95],[F2+.29,.2,.6],[H-.5,.3,.62],[H-.2,.42,.85]])S('stone',-s-d,s+d,Y,Y+h,0,d,STONEC,'z');
    for(let i=0;i<20;i++){const X=mix(-5.4,5.4,(i+.5)/20);S('stone',X-.13,X+.13,F2-.98,F2-.55,0,.5,STONEC,'zY')}for(let i=0;i<8;i++)tor('stone',mix(-4.9,4.9,i/7),F2-1.75,.04,.58,.09,STONEC,PI,10);
    // dial surround
    const Y=TW.dy,R=TW.R;tor('stone',0,Y,.12,R+.42,.34,STONEC,2*PI,56);tor('metal',0,Y,.32,R+.1,.1,BRASS,2*PI,56);for(let i=0;i<12;i++){const a=i*PI/6;geo('metal',new THREE.SphereGeometry(.13,8,6),T4(wx(f,Math.cos(a)*(R+.44),.44),Y+Math.sin(a)*(R+.44),wz(f,Math.cos(a)*(R+.44),.44)),BRASS)}
    for(const X of[-1,1])for(const q of[-1,1]){tor('stone',X*4.75,Y+q*4.75,.06,.55,.1,STONEC,2*PI,16);geo('metal',new THREE.OctahedronGeometry(.26),T4(wx(f,X*4.75,.12),Y+q*4.75,wz(f,X*4.75,.12)),BRASS)}
    // belfry: three open arches a side
    const w=1.62,cs=[-3.75,0,3.75],B=H+.3;for(const[a,b]of[[-s,-3.75-w],[-3.75+w,-w],[w,3.75-w],[3.75+w,s]]){box('stone',f,a,b,H,B+5.2,-t,0,STONEC,'yY');if(Math.abs(a+b)<9)S('stone',(a+b)/2-.16,(a+b)/2+.16,H,B+7.4,0,.24,STONEC,'zy')}
    for(const m of cs){for(let i=0;i<14;i++){const a=i/14*PI,b=(i+1)/14*PI,X0=m-Math.cos(a)*w,X1=m-Math.cos(b)*w,y0=B+5.2+Math.sin(a)*w,y1=B+5.2+Math.sin(b)*w,T=B+8;quad('plaster',f,[[X0,y0,0],[X1,y1,0],[X1,T,0],[X0,T,0]],[[X0,y0],[X1,y1],[X1,T],[X0,T]],c);quad('plin',f,[[X1,y1,-t],[X0,y0,-t],[X0,T,-t],[X1,T,-t]],[[X1,y1],[X0,y0],[X0,T],[X1,T]],ci);quad('stone',f,[[X0,y0,-t],[X1,y1,-t],[X1,y1,0],[X0,y0,0]],[[0,i*.36],[0,i*.36+.36],[t,i*.36+.36],[t,i*.36]],STONEC)}tor('stone',m,B+5.2,.03,w+.12,.12,STONEC,PI,16);
      S('stone',m-w,m+w,H,H+.18,-.75,-.25,STONEC,'yxX');S('stone',m-w,m+w,H+.95,H+1.1,-.78,-.2,STONEC,'xX');for(let i=0;i<7;i++)lathe('stone',wx(f,mix(m-w,m+w,(i+.5)/7),-.5),H+.18,wz(f,mix(m-w,m+w,(i+.5)/7),-.5),[[.06,0],[.12,.2],[.05,.52],[.09,.77]],STONEC,7)}
    for(const[a,b]of[[-s,-5.37],[-2.13,-1.62],[1.62,2.13],[5.37,s]]){box('plaster',f,a,b,B+5.2,B+8,-.02,0,c,'zxXyY');box('plin',f,a,b,B+5.2,B+8,-t,-t+.02,ci,'ZxXyY')}
    {const p=[x+nx*s,x+nx*(s-t)],q=[z+nz*s,z+nz*(s-t)];solid(nx?Math.min(...p):x-s,nx?Math.max(...p):x+s,nz?Math.min(...q):z-s,nz?Math.max(...q):z+s,H,H+1.3);COL.at(-1).ns=1}
    for(const[Y0,h,d]of[[B+7.9,.34,.4],[B+8.24,.5,.9],[B+8.74,.22,.65]])S('stone',-s-d,s+d,Y0,Y0+h,0,d,STONEC,'z');for(let i=0;i<24;i++){const X=mix(-s,s,(i+.5)/24);S('stone',X-.12,X+.12,B+7.55,B+7.9,0,.34,STONEC,'zY')}
    // gabled dormer on the spire
    {const g=f,y=B+9,d=-1.2;for(const X of[-1.1,.85])S('stone',X,X+.25,y,y+2.3,d-.3,d+.3,STONEC);box('stone',g,-1.1,1.1,y+2.3,y+2.55,d-.3,d+.35,STONEC);quad('glass',g,[[-.85,y,d],[.85,y,d],[.85,y+2.3,d],[-.85,y+2.3,d]],[[0,0],[1,0],[1,1],[0,1]]);quad('stone',g,[[-1.3,y+2.55,d+.3],[1.3,y+2.55,d+.3],[0,y+4.2,d+.3]],[[0,0],[2.6,0],[1.3,1.7]],STONEC);for(const q of[-1,1]){const P=[[q*1.42,y+2.45,d+.45],[0,y+4.35,d+.45],[0,y+4.35,d-3.2],[q*1.42,y+2.45,d-3.2]];quad('paint',g,q>0?[P[0],P[3],P[2],P[1]]:P,(q>0?[P[0],P[3],P[2],P[1]]:P).map(p=>[p[2],p[1]*1.3]),lin('#4f7d75'))}}
    if(E){openDoor(f,{x:0,y:0,w:2.6,h:4.4},[.24,.15,.09],t,1);tor('stone',0,4.75,.1,1.62,.26,STONEC,PI,20);for(const q of[-1,1]){S('stone',q*1.75-.28,q*1.75+.28,0,4.75,0,.5,STONEC,'zy');lantern(f,q*2.6,2.7,1.7)}quad('stone',f,[[-2.4,6.1,.62],[2.4,6.1,.62],[0,8.0,.62]],[[0,0],[4.8,0],[2.4,2]],STONEC);geo('metal',new THREE.TorusGeometry(.42,.06,6,24),T4(wx(f,0,.68),6.75,wz(f,0,.68),an),BRASS)}}
  // belfry ceiling, spire, pinnacles
  const y0=TW.H+9.2,hs=s+.75,top=y0+17;box('stone',F0,x-s,x+s,TW.H+8.2,TW.H+8.4,z-s,z+s,STONEC);box('stone',F0,x-hs,x+hs,y0-.3,y0,z-hs,z+hs,STONEC,'y');
  const Q=[[x-hs,y0,z+hs],[x+hs,y0,z+hs],[x+hs,y0,z-hs],[x-hs,y0,z-hs]],A=[x,top,z],sl=Math.hypot(17,hs);for(let i=0;i<4;i++){const a=Q[i],b=Q[(i+1)%4];const N=9;for(let k=0;k<N;k++){const p=k/N,q=(k+1)/N,L=(P,t)=>P.map((v,j)=>mix(v,A[j],t)),P=[L(a,p),L(b,p),L(b,q),L(a,q)];quad('paint',F0,P,[[-hs*(1-p),p*sl],[hs*(1-p),p*sl],[hs*(1-q),q*sl],[-hs*(1-q),q*sl]],lin(k%2?'#4f7d75':'#4a766f'))}rod('metal',a,A,.15,lin('#6d978c'),6)}
  for(const X of[-1,1])for(const Z of[-1,1]){const p=x+X*(s-.1),q=z+Z*(s-.1);W('stone',p-.75,p+.75,y0-.1,y0+3.1,q-.75,q+.75,STONEC,'y');W('stone',p-.9,p+.9,y0+3.1,y0+3.4,q-.9,q+.9,STONEC);geo('paint',new THREE.ConeGeometry(1.2,4.2,4,1).rotateY(PI/4),T4(p,y0+5.5,q),lin('#4f7d75'));geo('metal',new THREE.SphereGeometry(.2,10,8),T4(p,y0+7.7,q),BRASS)}
  lathe('metal',x,top-.7,z,[[.5,0],[.34,.4],[.6,.75],[.62,1.05],[.3,1.4],[.12,1.7],[.07,4.6],[0,4.7]],BRASS,14);geo('metal',new THREE.TorusGeometry(.7,.06,6,24),T4(x,top+2.5,z),BRASS);geo('glow',new THREE.SphereGeometry(.3,12,10),T4(x,top+2.5,z))}

function hollowTower(){const{x:cx,z:cz,r,a,H,up,F:FY,s}=TW,PI=Math.PI,SC=[.95,.9,.82],ST_=22;
  W('slab',cx-r,cx+r,0,.07,cz-r,cz+r,[1,.95,.88],'y');solid(cx-r,cx+r,cz-r,cz+r,-1,.07);W('slab',cx+r,cx+s+.35,-.02,.07,cz-1.3,cz+1.3,[1,.95,.88],'y');solid(cx+r-.1,cx+s+.35,cz-1.3,cz+1.3,-1,.07);
  RK=4;
  // local frame: the last flight of a storey runs +x along -z; world = (cx - z, cz + x)
  const L=(m,x0,x1,y0,y1,z0,z1,col,sk)=>W(m,cx-z1,cx-z0,y0,y1,cz+x0,cz+x1,col,sk),K=(x0,x1,z0,z1,y0,y1)=>solid(cx-z1,cx-z0,cz+x0,cz+x1,y0,y1),rot=(x0,x1,z0,z1,n)=>{let R=[x0,x1,z0,z1];for(let i=0;i<n;i++)R=[-R[3],-R[2],R[0],R[1]];return R};
  
  for(let k=1;k<=12;k++){const n=k%4,fill=k%4==1,s0=fill?-a+1.7:-a,run=(a-s0)/ST_,y0=.07+(k-1)*up,put=(x0,x1,z0,z1,p,q,m='slab',col=SC,sk='')=>{const R=rot(x0,x1,z0,z1,n);L(m,R[0],R[1],p,q,R[2],R[3],col,sk);return R},P=(X,Z)=>{for(let i=0;i<n;i++)[X,Z]=[-Z,X];return[cx-Z,cz+X]};
    for(let i=0;i<ST_;i++){const X=s0+i*run,y=y0+(i+1)*up/(ST_+1);let R=put(X,X+run+.03,-r,-a,fill?y0:y-.3,y,'slab',SC,'');K(R[0],R[1],R[2],R[3],fill?y0-.01:y-.3,y);if(i%2==0)put(X+.17,X+.2,-a-.08,-a-.05,y,y+1,'metal',IRON,'yY');R=rot(X,X+run,-a-.02,-a+.04,n);K(R[0],R[1],R[2],R[3],y-.2,y+1);COL.at(-1).ns=1}
    const y1=y0+up;if(k%4){const R=put(a,r,-r,-a,y1-.3,y1);K(R[0],R[1],R[2],R[3],y1-.3,y1);}
    const p=P(s0,-a-.065),e=P(a,-a-.065);rod('metal',[p[0],y0+1.05,p[1]],[e[0],y1+1,e[1]],.03,BRASS,6);
    for(const X of[-2.4,2.4]){const g=P(X,-r+.16),yy=mix(y0,y1,(X+a)/(2*a))+2.3;if(yy>H-.5)continue;geo('glow',new THREE.CylinderGeometry(.11,.08,.26,8),T4(g[0],yy,g[1]));geo('metal',new THREE.ConeGeometry(.17,.15,8),T4(g[0],yy+.2,g[1]),IRON)}}
  // floors with an opening above the last flight
  for(const f of[1,2,3]){const y=FY[f],o=-1.9;for(const[x0,x1,z0,z1]of[[-r,r,-a,r],[-r,o,-r,-a],[a,r,-r,-a]]){L('slab',x0,x1,y-.32,y,z0,z1,SC);K(x0,x1,z0,z1,y-.32,y)}
    const rl=(x0,x1,z0,z1)=>{L('metal',x0,x1,y+.98,y+1.03,z0,z1,BRASS);K(x0,x1,z0,z1,y,y+1);COL.at(-1).ns=1;const l=Math.max(x1-x0,z1-z0),m=Math.round(l/.28);for(let i=0;i<=m;i++){const X=x1-x0>.1?mix(x0,x1-.03,i/m):x0,Z=z1-z0>.1?mix(z0,z1-.03,i/m):z0;L('metal',X,X+.03,y,y+.98,Z,Z+.03,IRON,'yY')}};rl(o,a,-a,-a+.05);rl(o-.05,o,-r,-a);
    for(let i=0;i<5;i++){const Z=mix(-a+.9,r-.8,i/4);L('wood',-r,r,y-.72,y-.32,Z-.16,Z+.16,OAK,'Y')}
    if(f<3){for(const R of[1.1,3.1])geo('metal',new THREE.TorusGeometry(R,.035,4,48).rotateX(PI/2).scale(1,.4,1),T4(cx-.9,y,cz-.9),BRASS)}}
  for(const R of[1.2,3.4])geo('metal',new THREE.TorusGeometry(R,.04,4,56).rotateX(PI/2).scale(1,.4,1),T4(cx,.07,cz),BRASS);for(let i=0;i<12;i++){const q=i*PI/6;geo('metal',new THREE.BoxGeometry(.07,.02,.7),T4(cx+Math.sin(q)*2.3,.075,cz+Math.cos(q)*2.3,q),BRASS)}
  // ground hall: the clockmaster's corner under the second flight
  bookcase(frame(cx-r,.07,cz-1.6,1,0),2.6,2.6,.36,5);bookcase(frame(cx-r,.07,cz+1.4,1,0),2.6,2.6,.36,5);solid(cx-r,cx-r+.42,cz-3,cz+2.8,0,2.7);
  W('wood',cx-3.9,cx-3.1,.8,.87,cz-3.6,cz-1.6,OAK);for(const X of[-3.85,-3.2])for(const Z of[-3.55,-1.72])W('wood',cx+X,cx+X+.07,.07,.8,cz+Z,cz+Z+.07,OAK);solid(cx-3.9,cx-3.1,cz-3.6,cz-1.6,0,.87);sideLamp(cx-3.6,.87,cz-3.3);geo('metal',new THREE.TorusGeometry(.17,.03,6,20),T4(cx-3.5,.9,cz-2.4,0,PI/2),BRASS);geo('metal',new THREE.TorusGeometry(.1,.025,6,16),T4(cx-3.35,.9,cz-2.05,0,PI/2),BRASS);
  for(const[X,Z,y]of[[-1.9,-3.2,8.4],[-1.2,-3.6,6.1]]){rod('metal',[cx+X,y,cz+Z],[cx+X,FY[1]-.7,cz+Z],.02,IRON,5);cyl('metal',cx+X,y-1.7,cz+Z,.27,.27,1.7,BRASS,18)}
  propSolids();
  // gear hall: iron frame
  for(const X of[-2.5,.9])for(const Z of[-2.5,.9]){W('metal',cx+X-.1,cx+X+.1,FY[1],FY[2]-.7,cz+Z-.1,cz+Z+.1,IRON,'yY');solid(cx+X-.12,cx+X+.12,cz+Z-.12,cz+Z+.12,FY[1],FY[2])}
  for(const Y of[4.2,10.6])for(const Z of[-2.5,.9])W('metal',cx-2.5,cx+.9,FY[1]+Y,FY[1]+Y+.16,cz+Z-.08,cz+Z+.08,IRON);
  // dial hall: iron ring behind each dial
  for(const[nx,nz]of D4){const f=frame(cx+nx*(r-.04),0,cz+nz*(r-.04),-nx,-nz);geo('metal',new THREE.TorusGeometry(TW.R-.1,.13,6,48),T4(wx(f,0,.05),TW.dy,wz(f,0,.05),Math.atan2(nx,nz)),IRON);rod('metal',[cx+nx*.5,TW.dy,cz+nz*.5],[cx+nx*(r-.1),TW.dy,cz+nz*(r-.1)],.07,BRASS,8)}
  for(const X of[-.5,.5])for(const Z of[-.5,.5])W('metal',cx+X-.07,cx+X+.07,FY[2],TW.dy+1.2,cz+Z-.07,cz+Z+.07,IRON,'yY');solid(cx-.6,cx+.6,cz-.6,cz+.6,FY[2],TW.dy);
  // bell frame and corner lanterns
  for(const X of[-1,1])for(const Z of[-1,1]){const p=cx+X*(r-.22),q=cz+Z*(r-.22);geo('glow',new THREE.CylinderGeometry(.17,.12,.42,8),T4(p,H+3.3,q));geo('metal',new THREE.ConeGeometry(.26,.24,8),T4(p,H+3.63,q),IRON);cyl('metal',p,H+3.0,q,.13,.1,.08,IRON,8)}
  for(const Z of[-1.5,1.5]){W('wood',cx-r,cx+r,H+5.6,H+6.05,cz+Z-.2,cz+Z+.2,DARK)}
  RK=0;
  const w=(y,p)=>[cx+r-.3,y,cz,p];
  room(cx-r,cx+r,0,FY[1]-.33,cz-r,cz+r,[[cx,3.4,cz+1,3.2],[cx,9,cz,4.2],[cx,14.4,cz,4.2],[cx-r+.3,10.6,cz,-2.6],[cx,10.6,cz+r-.3,-2.6]]);
  room(cx-r,cx+r,FY[1]-.3,FY[2]-.33,cz-r,cz+r,[[cx,FY[1]+3,cz,3.4],[cx,FY[1]+9,cz,4.4],[cx,FY[1]+14.2,cz,4.0],[cx-r+.3,FY[1]+7.8,cz,-2.8],[cx,FY[1]+7.8,cz-r+.3,-2.8]]);
  room(cx-r,cx+r,FY[2]-.3,H-.33,cz-r,cz+r,[[cx+r-.7,TW.dy,cz,5.5],[cx-r+.7,TW.dy,cz,5.5],[cx,TW.dy,cz+r-.7,5.5],[cx,TW.dy,cz-r+.7,5.5],[cx,FY[2]+2.6,cz,2.2]]);
  room(cx-r-.1,cx+r+.1,H-.28,H+8.1,cz-r-.1,cz+r+.1,[...[[-1,-1],[-1,1],[1,-1],[1,1]].map(([p,q])=>[cx+p*5.4,H+3.3,cz+q*5.4,3.0]),[cx,H+3.2,cz,1.1]])}

/* moving parts: dials, hands, gears, pendulum, great bell */
function buildTowerParts(){const{x,z,s,r,dy,R,F:FY,H}=TW,PI=Math.PI,M=(p)=>patch(new THREE.MeshStandardMaterial(p),{figure:1}),br=M({color:0xb98a3c,roughness:.3,metalness:.85}),ir=M({color:0x1a1c20,roughness:.45,metalness:.5}),st=M({color:0x59616a,roughness:.35,metalness:.7});
  const tex=dialTex(0);tex.anisotropy=aniso;MAT.dial=patch(new THREE.MeshStandardMaterial({map:tex,emissiveMap:tex,emissive:0xffdca6,roughness:.4}),{figure:1});MAT.dialIn=patch(new THREE.MeshStandardMaterial({color:0x222222,emissiveMap:tex,emissive:0xffdca6,emissiveIntensity:.9,roughness:.6}),{figure:1});
  const disc=new THREE.CircleGeometry(R,72),HG_=handGeo(R*.62,.36),MG=handGeo(R*.9,.27);
  for(const[nx,nz]of D4){const an=Math.atan2(nx,nz),at=(o,d,ry=an)=>{o.position.set(x+nx*d,dy,z+nz*d);o.rotation.set(0,ry,0,'YXZ');scene.add(o);return o};at(new THREE.Mesh(disc,MAT.dial),s+.14);const q=at(new THREE.Mesh(disc,MAT.dialIn),r-.05,an+PI);q.scale.x=-1;q.userData.in=1;MAT.dialIn.side=THREE.DoubleSide;TW.dyn.push({m:q,in:1});
    for(const[g,k,d]of[[HG_,'h',.24],[MG,'m',.34]]){const p=at(new THREE.Group(),s+d);p.add(new THREE.Mesh(g,ir));TW.hands.push([p,k,-1]);const i=at(new THREE.Group(),r-.1-d*.2,an+PI);i.add(new THREE.Mesh(g,ir));i.userData.in=1;TW.hands.push([i,k,1]);TW.dyn.push({m:i,in:1})}
    const cap=at(new THREE.Mesh(new THREE.SphereGeometry(.3,14,10),br),s+.36);cap.scale.z=.6}
  const add=(o,in_=1)=>{scene.add(o);TW.dyn.push({m:o,in:in_});return o};
  // pendulum
  const pd=add(new THREE.Group());pd.position.set(x,FY[1]-.7,z);pd.rotation.y=PI/2;const L=12.6;pd.add(mesh(new THREE.CylinderGeometry(.05,.05,L,8),br,0,-L/2,0),mesh(new THREE.CylinderGeometry(1.05,1.05,.26,40).rotateX(PI/2),br,0,-L,0),mesh(new THREE.TorusGeometry(1.05,.08,8,40),st,0,-L,0),mesh(new THREE.TorusGeometry(.6,.03,6,32),st,0,-L,.14),mesh(new THREE.TorusGeometry(.6,.03,6,32),st,0,-L,-.14));TW.pd=pd;
  // gear trains: [radius, teeth, x, y, z, turn about y, speed, material]
  TW.gears=[];const G=(R,n,X,Y,Z,ry,sp,m,d=.22)=>{const o=add(new THREE.Group());o.position.set(X,Y,Z);o.rotation.y=ry;const q=new THREE.Mesh(gearGeo(R,n,d),m);o.add(q,mesh(new THREE.CylinderGeometry(R*.1,R*.1,d*3,12).rotateX(PI/2),st));TW.gears.push([q,sp])};
  const b=FY[1],X=x-.8,Z=z-.8;G(2.5,40,X,b+7.2,Z,0,.22,br,.3);G(1.0,16,X+3.35,b+7.9,Z,0,-.55,st);G(1.5,24,X+3.35,b+7.9,Z+.35,0,-.55,br);G(1.25,20,X-1.4,b+10.6,Z,0,-.44,st);G(2.0,32,X+.6,b+12.9,Z+.05,0,.275,br);G(.8,13,X-.2,b+4.1,Z+.1,0,-.68,br);G(1.8,28,X,b+9.2,Z-1.9,PI/2,.3,br);G(1.1,18,X,b+6.4,Z-1.2,PI/2,-.49,st);
  for(const[nx,nz]of D4)G(.62,12,x+nx*.95,dy,z+nz*.95,Math.atan2(nx,nz),.4*(nx+nz),br,.2);G(.9,18,x,dy-.95,z,0,.4,st,.2);TW.gears.at(-1)[0].parent.rotation.x=PI/2;
  // the great bell
  const bl=new THREE.Group();bl.position.set(x,H+5.4,z);bl.add(mesh(lath([[0,0],[.35,-.03],[.7,-.22],[.9,-.7],[1.0,-1.5],[1.15,-2.3],[1.5,-3.05],[1.72,-3.3],[1.66,-3.4],[1.4,-3.3],[1.0,-2.6],[.86,-1.4],[.72,-.7],[0,-.3]],48),br),mesh(new THREE.TorusGeometry(1.12,.05,6,48).rotateX(PI/2),br,0,-2.2,0),mesh(new THREE.TorusGeometry(.95,.04,6,48).rotateX(PI/2),br,0,-.95,0),mesh(new THREE.CylinderGeometry(.07,.07,2.6,8),ir,0,-1.6,0),mesh(new THREE.SphereGeometry(.3,16,12),ir,0,-3.05,0),mesh(new THREE.BoxGeometry(.6,.5,3.4),ir,0,.2,0));scene.add(bl);TW.bell=bl;TW.sw=0;
  solid(x-1.05,x+1.05,z-1.05,z+1.05,H+1.9,H+6);TW.bc=COL.at(-1);TW.bc.ns=1;TW.lift=TW.liftTo=0;
  // the dark that hangs on the tower
  const dk=(R,h,sp)=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(R*.8,R*1.06,h,48,1,true),new THREE.ShaderMaterial({...PREMUL,uniforms:{uT:U.uT,uK:{value:0},uS:{value:sp}},vertexShader:'varying vec3 p,n_,v_;varying vec2 u;varying float d;void main(){p=position;u=uv;vec4 m=modelViewMatrix*vec4(position,1.);d=-m.z;n_=normalMatrix*normal;v_=-m.xyz;gl_Position=projectionMatrix*m;}',fragmentShader:`varying vec3 p,n_,v_;varying vec2 u;varying float d;uniform float uT,uK,uS;${NOISE}
void main(){float a=atan(p.x,p.z)*1.5915+uT*.05*uS,w=ns(vec2(cos(a*.63)*2.+uS*9.,p.y*.07-uT*.12));vec2 q=vec2(sin(a*.6283)*3.2+uS*5.,p.y*.11-uT*.16)+w;float n=fb(q+vec2(cos(a*.6283)*3.2,0.));
 float e=smoothstep(0.,.25,u.y)*smoothstep(1.,.6,u.y),k=uK*e*smoothstep(.0,.55,abs(dot(normalize(n_),normalize(v_))));n=n*.8+.2*fb(q*4.3-vec2(0.,uT*.3));float al=smoothstep(.70-k*.42,.88-k*.30,n)*smoothstep(.02,.4,k/max(uK,.01))*min(1.,uK*1.3)*e*.96*smoothstep(9.,16.,d);float ed=smoothstep(.0,.35,al)*smoothstep(.95,.5,al);
 gl_FragColor=vec4(vec3(.004,.004,.010)*al+vec3(.075,.05,.23)*ed*.55*al,al);}`}));m.position.set(x,48,z);m.renderOrder=3;m.visible=false;scene.add(m);return m};TW.dk=[dk(10.6,46,1),dk(12,40,-1.4)];TW.k=0;TW.kt=0;hideInMirror.push(...TW.dk)}
function stepTower(dt){const v=TF.v,T=dt*v;TW.h+=T/3600*(TW.fast||1);TW.pt+=T;const m=(TW.h%1)*6.28319,h=(TW.h%12)/12*6.28319;for(const[o,k,sg]of TW.hands)o.children[0].rotation.z=sg*(k=='h'?h:m);TW.pd.rotation.x=.17*Math.sin(TW.pt*1.55);for(const g of TW.gears)g[0].rotation.z+=g[1]*T*(TW.fast?6:1);
  if(Math.abs(TW.liftTo-TW.lift)>.002){TW.lift+=(TW.liftTo-TW.lift)*(1-Math.exp(-dt*1.8));TW.bell.position.y=TW.H+5.4+TW.lift;TW.bc.y0=TW.H+1.9+TW.lift}if(TW.sw>0){TW.sw=Math.max(0,TW.sw-dt*.11);TW.bell.rotation.x=Math.sin((1-TW.sw)*30)*.42*TW.sw}
  const inn=Math.hypot(cam.position.x-TW.x,cam.position.z-TW.z)<27;for(const d of TW.dyn)d.m.visible=!d.in||inn;
  TW.k+=(TW.kt-TW.k)*(1-Math.exp(-dt*1.6));for(const d of TW.dk){d.visible=TW.k>.02;d.material.uniforms.uK.value=TW.k}}

/* countryside beyond the walls, seen from the belfry */
function countryside(){const N=74,p=[],c=[],ix=[],E=(x,z)=>Math.max(-66-x,x-74,z-112,0),hN=(x,z)=>Math.sin(x*.021+1)*Math.cos(z*.017)+.5*Math.sin(x*.05+z*.031)+.3*Math.sin(z*.09-x*.02);
  for(let j=0;j<=N;j++)for(let i=0;i<=N;i++){const u=i/N*2-1,v=j/N,x=Math.sign(u)*Math.pow(Math.abs(u),1.7)*620,z=mix(-1,1,v)<0?-75*Math.pow(1-2*v,1.2):Math.pow(2*v-1,1.6)*620,e=E(x,z);let y=-2.2;if(e>0)y=-1.5+sst(0,26,e)*9+sst(20,330,e)*(46+24*hN(x,z))+sst(0,60,e)*2.5*hN(x*3,z*3);y*=e>0?sst(-78,-30,z-Math.max(0,Math.abs(x)-80)*.12+8*Math.sin(x*.04)):1;if(z<-60)y=Math.min(y,-2.4);p.push(x,y,z);const g=.75+.35*hN(x*2.3+9,z*2.1),k=sst(.3,1.1,hN(x*1.3,z*1.7));c.push(mix(.16,.42,k)*g,mix(.20,.35,k)*g,mix(.10,.17,k)*g)}
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){const a=j*(N+1)+i;ix.push(a,a+N+1,a+1,a+1,a+N+1,a+N+2)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(p.length/3*2),2));g.setIndex(ix);g.computeVertexNormals();
  MAT.land=patch(new THREE.MeshStandardMaterial({vertexColors:true,roughness:1}));const m=new THREE.Mesh(g,MAT.land);scene.add(m);hideInMirror.push(m);
  // farm houses and cypresses on the slopes
  const hy=(x,z)=>{const e=E(x,z);return(-1.5+sst(0,26,e)*9+sst(20,330,e)*(46+24*hN(x,z))+sst(0,60,e)*2.5*hN(x*3,z*3))*sst(-78,-30,z-Math.max(0,Math.abs(x)-80)*.12+8*Math.sin(x*.04))};let s=11;const R=()=>(s=(s*16807)%2147483647)/2147483647;
  const box_=new THREE.BoxGeometry(1,1,1).translate(0,.5,0),rf=new THREE.ConeGeometry(.82,.42,4).rotateY(Math.PI/4).translate(0,1.2,0),cy=new THREE.ConeGeometry(.5,1,6).translate(0,.5,0),n=170,nt=420,q=new THREE.Object3D(),mk=(g,mat,n)=>{const o=new THREE.InstancedMesh(g,mat,n);o.frustumCulled=false;scene.add(o);hideInMirror.push(o);return o};
  const A=mk(box_,MAT.farm=patch(new THREE.MeshStandardMaterial({color:0xffffff,roughness:.9}),{figure:1}),n),B=mk(rf,MAT.farmR=patch(new THREE.MeshStandardMaterial({color:0xa8583a,roughness:.9}),{figure:1}),n),C_=mk(cy,MAT.farmT=patch(new THREE.MeshStandardMaterial({color:0x27331f,roughness:1}),{figure:1}),nt);
  const put=(o,i,sc)=>{let x,z,e;do{const a=R()*6.283,d=70+Math.pow(R(),1.4)*300;x=Math.cos(a)*d*1.1;z=Math.sin(a)*d+20;e=E(x,z)}while(e<9||z<-26-Math.abs(x)*.02);q.position.set(x,hy(x,z)-.8,z);q.rotation.y=R()*3;const k=.8+R()*.6;q.scale.set(sc[0]*k,sc[1]*k,sc[2]*k);q.updateMatrix();o.setMatrixAt(i,q.matrix)};
  for(let i=0;i<n;i++){put(A,i,[8,7,9]);B.setMatrixAt(i,q.matrix);A.setColorAt(i,new THREE.Color(...pick(WALLC)))}for(let i=0;i<nt;i++)put(C_,i,[3.4,9,3.4])}
