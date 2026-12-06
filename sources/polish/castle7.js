/* ===== NIVEAU 7 : LE CHÂTEAU DES OUBLIÉS — finition pixel art (rendu seul : collisions, énigmes et déroulé inchangés) =====
   Sol peint pièce par pièce (cachot pavé, dalles, marbre et tapis de la grande salle, plancher de la réserve), murs en pierres de taille
   avec corniche (plus d'herbe sur les murs), décor accroché sur le plan incliné des murs (vitraux, bannières, boucliers, toiles d'araignée,
   chaînes, torchères), mobilier redessiné (trône sur estrade, coffre cerclé, table des gardes, râteliers, piliers, braseros, tonneaux…),
   flammes animées, rayons de lune et poussière. Seules les chauves-souris vivent ici (Life.spawn). */
const C7_SLANT=1/BQ_WALL;             // le mur est un plan incliné : il recule d'une case sur toute sa hauteur (BQ_WALL px)
const C7_FLAME_FR=6,C7_FLAME_FPS=9;   // images de flamme et cadence
const C7_MOON='150,175,255';
const C7_CHAND_Z=82;
const C7_NO_OUTLINE=new Set(['web','tally','herbs']); // décors fins : pas de contour sombre
const C7_BAN_MOVE={'24':27.3};          // bannière de l'armurerie posée devant l'ouverture du couloir : on la décale le long du mur                  // hauteur des lustres (px)          // lumière de lune (vitraux)
const C7R={stone:mkRamp('#6a6676'),dstone:mkRamp('#47434f'),slate:mkRamp('#3c3a48'),marbleL:mkRamp('#cfc7b4'),marbleD:mkRamp('#4b4a5c'),
 cob:mkRamp('#585a52'),wood:mkRamp('#7a4e2c'),oak:mkRamp('#6a4226'),plank:mkRamp('#8a603a'),iron:mkRamp('#5c6070'),rust:mkRamp('#7a4a2e'),
 gold:mkRamp('#e0aa3c'),red:mkRamp('#9c2424'),velvet:mkRamp('#8a1c2a'),blue:mkRamp('#2a4aa8'),night:mkRamp('#3a2a5c'),straw:mkRamp('#b89a4e'),
 burlap:mkRamp('#a88a5a'),bone:mkRamp('#d6ccb2'),moss:mkRamp('#4a6a3a'),glassB:mkRamp('#3050b0'),glassP:mkRamp('#7040a8'),glassT:mkRamp('#2a8a90'),
 steel:mkRamp('#a8acb8'),leather:mkRamp('#6a4428'),web:[[150,150,160],[190,190,200]]};
const c7sh=(r,off=0,nz=.5,seed=1)=>(u,v,px,py,b)=>toneOf(r,b+off+(hash2(px,py,seed)-.5)*nz,px,py);
const Castle7={cache:{},fl:null,wins:[],dust:null,
 on(){return Zone.cur=='in_chateau'&&artP()},
 // ---------- outils ----------
 spr(key,mk){return this.cache[key]||(this.cache[key]=mk())},
 fin(a,ol=1){if(ol)a.outline();return{c:a.canvas(PIX_UP),ox:a.ox,oy:a.oy,w:a.w,h:a.h}},
 blit(s,x,y){const sm=X.imageSmoothingEnabled;X.imageSmoothingEnabled=false;X.drawImage(s.c,Math.round(x-s.ox),Math.round(y-s.oy),s.w,s.h);X.imageSmoothingEnabled=sm},
 // point du mur incliné : 'n' = mur nord (plan j = cte, u vers +i), 'w' = mur ouest (plan i = cte, u vers +j) ; z en px au-dessus du pied du mur
 wq(a,side,u,z){return side=='n'?[u+z/3+a.ox,u/2-7*z/6+a.oy]:[-u-z/3+a.ox,u/2-7*z/6+a.oy]},
 wallFace(a,side,u0,u1,z0,z1,sh,zlo){const [bx0,bx1,by0,by1]=a.bb([[u0,z0],[u1,z0],[u1,z1],[u0,z1]].map(([u,z])=>this.wq(a,side,u,z))),base=side=='n'?FT.L:FT.R;
  for(let py=by0;py<=by1;py++)for(let px=bx0;px<=bx1;px++){const qx=px+.5-a.ox,qy=py+.5-a.oy,z=side=='n'?(qx/2-qy)*.75:(-qx/2-qy)*.75,u=side=='n'?qx-z/3:-qx-z/3;
   if(u<u0||u>=u1||z<z0||z>=z1)continue;if(zlo&&z-z0<zlo(u-u0,z1-z0))continue;const c=sh(u-u0,z-z0,px,py,base);if(c)a.put(px,py,c)}},
 wallPt(a,side,u,z){const [x,y]=this.wq(a,side,u,z);return[Math.floor(x),Math.floor(y)]},
 // ---------- flammes ----------
 flames(sz){return this.spr('fl'+sz,()=>{const out=[];for(let f=0;f<C7_FLAME_FR;f++){const w=sz*2+5,h=sz*3+5,a=new Art(w,h,w>>1,h-2);
   for(let py=0;py<h;py++)for(let px=0;px<w;px++){const t=(a.oy-py)/(sz*3);if(t<0||t>1)continue;const hw=sz*Math.pow(1-t,.75)*Math.min(1,t*5+.35),wob=Math.sin(t*5.5+f*1.05)*sz*.32*t,
    dx=px+.5-a.ox-wob,r=Math.abs(dx)/(hw||1);if(r>1-(hash2(px,py+f*7,3)*.25)*t)continue;
    a.put(px,py,r<.38&&t<.55?[255,246,200]:r<.72&&t<.8?[255,196,72]:t>.85?[200,60,30]:[236,104,34])}
   out.push(this.fin(a,0))}return out})},
 flame(x,y,sz,seed,glow=1){const fr=this.flames(sz),k=Math.floor(T*C7_FLAME_FPS+seed*3.7)%C7_FLAME_FR;this.blit(fr[k],x,y);
  if(!glow)return;const f=Opt.noFlash?.85:.78+.22*Math.sin(T*13+seed*5)*Math.sin(T*7.3+seed),r=sz*7;X.save();X.globalCompositeOperation='lighter';
  const g=X.createRadialGradient(x,y-sz,0,x,y-sz,r);g.addColorStop(0,'rgba(255,170,80,'+.28*f+')');g.addColorStop(1,'rgba(255,120,40,0)');X.fillStyle=g;X.fillRect(x-r,y-sz-r,r*2,r*2);X.restore()},
 // ---------- MURS : texture des pierres de taille (motif d'écran 128 px) et corniche ----------
 wallTex(q,S,rn){const im=q.createImageData(S,S),d=im.data,BH=12,R=C7R.stone,rows=[];
  for(let r=0;r<S/BH;r++){const st=[];let sum=0;while(sum<S){let w=14+rn()*20|0;if(S-sum-w<12)w=S-sum;st.push({x:sum,w,v:rn(),m:rn(),c:rn()});sum+=w}rows.push({off:rn()*S|0,st})}
  for(let y=0;y<S;y++){const row=rows[Math.floor(y/BH)],ly=y%BH;for(let x=0;x<S;x++){const t=(x-row.off+S)%S;let s=row.st[0];for(const q2 of row.st)if(t>=q2.x)s=q2;const lx=t-s.x,o=(y*S+x)*4;
    let c;if(ly==0||lx==0||(s.c<.08&&lx<3&&ly<3))c=[26,24,32];
    else{let v=2.35+(s.v-.5)*1.5+(vn(x*.3,y*.3,7)-.5)*.9;if(ly==1||lx==1)v+=.9;if(ly==BH-1||lx==s.w-1)v-=1;
     if(s.c>.9&&Math.abs(lx-ly*1.4-s.w*.2)<.8)v-=1.6; // fissure
     c=toneOf(R,v,x,y);if(s.m<.07)c=c.map((cc,k)=>cc*.7+toneOf(C7R.moss,v,x,y)[k]*.3);
     if(s.m>.93&&ly>BH*.5)c=c.map(cc=>cc*.82)} // pierre humide
    d[o]=c[0];d[o+1]=c[1];d[o+2]=c[2];d[o+3]=255}}
  q.putImageData(im,0,0)},
 rim(A,B,ya,yb,L){const P4=(o0,o1)=>{X.beginPath();X.moveTo(A[0],ya+o0);X.lineTo(B[0],yb+o0);X.lineTo(B[0],yb+o1);X.lineTo(A[0],ya+o1);X.closePath();X.fill()};
  X.fillStyle='rgba(0,0,8,.45)';P4(3,8);X.fillStyle='#3e3a48';P4(-2,4);X.fillStyle='#7c7790';P4(-2,0);
  X.fillStyle='#26232e';for(let s=9;s<L-2;s+=10){const k=s/L,x=A[0]+(B[0]-A[0])*k,y=ya+(yb-ya)*k;X.fillRect(Math.round(x),Math.round(y-1),1,5)}},
 // ---------- SOL : chaque pièce sa matière ----------
 floor(G){const c=G.getContext('2d'),w=G.width,h=G.height,im=c.getImageData(0,0,w,h),d=im.data,n=BQ_CN,room=Array.from({length:n},()=>new Int8Array(n).fill(-1));
  BQ_ROOMS.forEach(([a,b,c2,e],k)=>{for(let i=a;i<=c2;i++)for(let j=b;j<=e;j++)room[i][j]=k});this.fl=room;
  const isF=(i,j)=>i>=0&&j>=0&&i<n&&j<n&&room[i][j]>=0,near=Array.from({length:n},(_,i)=>Array.from({length:n},(_,j)=>{let m=9;for(let a=-3;a<=3;a++)for(let b=-3;b<=3;b++)if(isF(i+a,j+b))m=Math.min(m,Math.max(Math.abs(a),Math.abs(b)));return m}));
  const put=(px,py,col,al=1)=>{px|=0;py|=0;if(px<0||py<0||px>=w||py>=h)return;const o=(py*w+px)*4;d[o]=d[o]*(1-al)+col[0]*al;d[o+1]=d[o+1]*(1-al)+col[1]*al;d[o+2]=d[o+2]*(1-al)+col[2]*al};
  const iso=(x,y)=>[(x-y)*32+OX,(x+y)*16],H=BQ_ROOMS[4];
  for(let py=0;py<h;py++)for(let px=0;px<w;px++){const u=(px+.5-OX)/32,v=(py+.5)/16,x=(v+u)/2,y=(v-u)/2,i=Math.floor(x),j=Math.floor(y),o=(py*w+px)*4;
   if(i<0||j<0||i>=n||j>=n)continue;
   if(!isF(i,j)){const m=near[i][j];if(m>3){d[o]=d[o+1]=4;d[o+2]=8;continue} // dessus des murs : grosses pierres sombres, de plus en plus noires
    const sx=Math.floor(x*2+(Math.floor(y*2)%2)*.5),sy=Math.floor(y*2),fx=(x*2+(sy%2)*.5)%1,fy=(y*2)%1,jn=fx<.06||fy<.06,k=Math.max(.15,1-(m-1)*.32);
    const cc=jn?[14,13,18]:toneOf(C7R.slate,1.6+hash2(sx,sy,5)*1.2+(fx<.15||fy<.15?.6:0),px,py);d[o]=cc[0]*k;d[o+1]=cc[1]*k;d[o+2]=cc[2]*k;continue}
   const r=room[i][j];let col;
   if(r==0)col=this.mCob(x,y,px,py);
   else if(r==4){const inC=x>19.6&&x<22.4&&y>18.2&&y<30;col=inC?this.mCarpet(x,y,px,py):this.mMarble(x,y,px,py,Math.min(x-H[0],H[2]+1-x,y-H[1],H[3]+1-y))}
   else if(r==6)col=this.mPlank(x,y,px,py);
   else if(r==2)col=this.mFlag(x,y,px,py,.75,C7R.stone,2);
   else if(r==8)col=this.mFlag(x,y,px,py,.62,C7R.dstone,3);
   else col=this.mFlag(x,y,px,py,.5,C7R.stone,1);
   // ombre de contact au pied des murs
   const dn=isF(i,j-1)?1:y-j,dw=isF(i-1,j)?1:x-i,ds=isF(i,j+1)?1:j+1-y,de=isF(i+1,j)?1:i+1-x,dm=Math.min(dn,dw,ds*1.6,de*1.6),k=.5+.5*Math.min(1,dm/.55);
   if(dm<.32&&(r==0||r==1||r==5||r==6)&&vn(x*3,y*3,31)>.5){const m=toneOf(C7R.moss,2+vn(x*9,y*9,4),px,py);col=col.map((cc,q)=>cc*.45+m[q]*.55)}
   d[o]=col[0]*k;d[o+1]=col[1]*k;d[o+2]=col[2]*k}
  const rs=seeded(LEVELS[Jeu.lvl].seed+707),line=(x0,y0,l,ang,cols,al=1)=>{for(let t=0;t<l;t++)put(x0+Math.cos(ang)*t,y0+Math.sin(ang)*t*.5,cols[t*3%cols.length],al)};
  // oubliette : paille, flaque, grille d'évacuation, tache de lumière du puits
  const ST=C7R.straw;for(let q=0;q<420;q++){const cl=q<260,x=cl?4.4+rs()*1.9:4.3+rs()*4.4,y=cl?7.6+rs()*2.2:5.3+rs()*4.4,[a,b]=iso(x,y);line(a,b,3+rs()*6|0,rs()*6.28,[ST[2+(rs()*3|0)],ST[1+(rs()*3|0)]])}
  {const [cx,cy]=iso(7.2,8.2);for(let yy=-14;yy<=14;yy++)for(let xx=-38;xx<=38;xx++){const e=(xx/38)**2+(yy/14)**2+(vn(xx*.2,yy*.4,8)-.5)*.35;if(e>1)continue;
    put(cx+xx,cy+yy,e>.8?[30,34,40]:yy<-6+xx*.05&&e>.45?[110,138,186]:(BAYER[((cy+yy)&3)*4+((cx+xx)&3)]>12&&e<.5)?[70,96,140]:[26,36,58],e>.85?.6:.92)}}
  {const [gx,gy]=iso(5.6,6.1);for(let yy=-6;yy<=6;yy++)for(let xx=-12;xx<=12;xx++){if(Math.abs(xx)/12+Math.abs(yy)/6>1)continue;put(gx+xx,gy+yy,(xx+yy*2&3)==0?[60,62,72]:[10,10,14])}}
  {const [lx,ly]=iso(...BQ_ARR0);for(let yy=-24;yy<=24;yy++)for(let xx=-50;xx<=50;xx++){const e=(xx/50)**2+(yy/24)**2;if(e>1)continue;if(BAYER[((ly+yy)&3)*4+((lx+xx)&3)]/16<(1-e)*.55)put(lx+xx,ly+yy,[200,214,240],.18)}}
  // réserve : paille et grain renversé ; couloir de sortie : terre apportée de dehors
  for(let q=0;q<160;q++){const x=4.3+rs()*4.4,y=19.3+rs()*7.4,[a,b]=iso(x,y);line(a,b,2+rs()*5|0,rs()*6.28,[ST[2],ST[3],ST[1]],.85)}
  for(let q=0;q<90;q++){const [a,b]=iso(5.3+rs()*.9,23.9+rs()*.7);put(a,b,ST[4])}
  for(let q=0;q<700;q++){const x=19.2+rs()*3.6,y=33.5+rs()*3.4,[a,b]=iso(x,y);if(rs()<(y-33.5)/3.4)put(a,b,toneOf(mkRamp('#5a4630'),1+rs()*3,a,b),.55)}
  // fissures, dalles cassées, gravats
  for(let q=0;q<36;q++){const [a0,b0,a1,b1]=BQ_ROOMS[q%BQ_ROOMS.length];if(q%BQ_ROOMS.length==4&&rs()<.6)continue;let [x,y]=iso(a0+.3+rs()*(a1-a0+.4),b0+.3+rs()*(b1-b0+.4)),ang=rs()*6.28;
   for(let t=0;t<14+rs()*18;t++){x+=Math.cos(ang);y+=Math.sin(ang)*.5;ang+=(rs()-.5)*.9;put(x,y,[22,20,26],.75);if(rs()<.3)put(x+1,y,[22,20,26],.4)}}
  c.putImageData(im,0,0)},
 mFlag(x,y,px,py,sz,R,seed){const sy=Math.floor(y/sz),xs=x/sz+(sy%2)*.5+hash2(sy,0,seed)*.3,sx=Math.floor(xs),fx=xs-sx,fy=y/sz-sy,m=.035/sz;
  if(fx<m||fy<m)return[30,28,36];const hv=hash2(sx,sy,seed);let v=2.1+hv*1.5+(vn(x*7,y*7,seed)-.5)*.9;
  if(fx<m+.06||fy<m+.06)v+=.7;else if(fx>1-.07||fy>1-.07)v-=.8;
  if(hv>.86&&Math.abs((fx-.5)*1.3+(fy-.5)*.7+(vn(x*12,y*12,seed+2)-.5)*.2)<.025)v-=1.8; // dalle fendue
  return toneOf(R,v,px,py)},
 mCob(x,y,px,py){const S=3.2,gx=Math.floor(x*S),gy=Math.floor(y*S);let f1=9,f2=9,id=0;
  for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const cx=(gx+a+.15+hash2(gx+a,gy+b,11)*.7)/S,cy=(gy+b+.15+hash2(gx+a,gy+b,12)*.7)/S,dd=Math.hypot(x-cx,y-cy);if(dd<f1){f2=f1;f1=dd;id=hash2(gx+a,gy+b,13)}else if(dd<f2)f2=dd}
  if(f2-f1<.045)return[20,20,22];let v=1.7+id*1.6+(vn(x*9,y*9,4)-.5)*.8;if(f2-f1<.08)v-=.6;if(f1<.07)v+=.6;
  const c=toneOf(C7R.cob,v,px,py);return hash2(px,py,14)>.985?[150,170,200]:c}, // reflets d'humidité
 mMarble(x,y,px,py,edge){if(edge<.5){if(Math.abs(edge-.4)<.025)return toneOf(C7R.gold,2.4+(hash2(px,py,6)-.5),px,py);return this.mFlag(x,y,px,py,.5,C7R.slate,4)}
  const cx=Math.floor(x*2),cy=Math.floor(y*2),fx=x*2-cx,fy=y*2-cy,light=(cx+cy)%2==0,R=light?C7R.marbleL:C7R.marbleD;
  if(fx<.03||fy<.03)return[40,38,46];let v=(light?1.9:2.5)+(vn(x*5,y*5,21)-.5)*.6;const vein=Math.abs(vn(x*3+y*1.7,y*3-x,22)-.5);if(vein<.03)v-=light?1.2:-.9;
  if(fx<.09||fy<.09)v+=.5;if((px+py*2)%23==0&&light)v+=1; // poli : petits reflets
  return toneOf(R,v,px,py)},
 mCarpet(x,y,px,py){const ex=Math.min(x-19.6,22.4-x),end=30-y,G=C7R.gold,V=C7R.velvet;
  if(end<.12){const t=(px+(py>>1))%3;return end<.06&&t!=0?[40,30,30]:toneOf(G,2+t*.5,px,py)} // franges
  if(ex<.05)return toneOf(G,1.6,px,py);if(ex<.09)return toneOf(V,1.2,px,py);if(ex<.13)return toneOf(G,2.8,px,py);
  if(ex<.3){const k=((y*5)%1+1)%1,dot=Math.abs(k-.5)<.12&&Math.abs(ex-.215)<.04;return dot?toneOf(G,3,px,py):toneOf(V,1.3+(hash2(px,py,3)-.5)*.5,px,py)} // frise
  if(ex<.33)return toneOf(G,2.2,px,py);
  const cy=Math.round((y-18.6)/1.4)*1.4+18.6,dx=x-21,dy=y-cy,m=Math.abs(dx)*1.15+Math.abs(dy);let v=2.2+(vn(x*16,y*16,9)-.5)*.5;
  if(Math.abs(m-.5)<.035)return toneOf(G,2.6,px,py);if(m<.5){if(m<.12)return toneOf(G,3.2,px,py);return toneOf(V,m<.3?2.9:1.6,px,py)}
  if((px+py*3)%7==0)v-=.4; // trame du tissage
  return toneOf(V,v,px,py)},
 mPlank(x,y,px,py){const bw=.25,by=Math.floor(y/bw),fy=y/bw-by,bx=x*1.1+hash2(by,0,5)*3,seg=Math.floor(bx),fx=bx-seg;
  if(fy<.08)return[30,20,14];if(fx<.03)return[38,26,18];const hv=hash2(seg,by,6);let v=2+hv*1.2+(vn(x*30,y*4,7)-.5)*1.1;
  if(fy<.18)v+=.5;if(fy>.9)v-=.6;if((fx>.05&&fx<.08||fx>.92&&fx<.95)&&Math.abs(fy-.5)<.1)return[120,120,130]; // clous
  return toneOf(C7R.plank,v,px,py)},
 // ---------- MOBILIER (sprites mis en cache) ----------
 throne(){return this.spr('throne',()=>{const a=new Art(170,200,70,160),st=C7R.slate,gold=c7sh(C7R.gold,-.2,.6,3),
   step=(xa)=>(u,v,px,py,b)=>{const x=xa+u/32;if(Math.abs(x)<.4)return Math.abs(x)>.34?toneOf(C7R.gold,b,px,py):toneOf(C7R.velvet,b-.4+(hash2(px,py,2)-.5)*.5,px,py);return toneOf(st,b+(hash2(px>>2,py>>1,3)-.5)*.8,px,py)},
   stepT=(xa)=>(u,v,px,py,b)=>step(xa)(u,v,px,py,b-.3);
   a.box(-1.4,-1.4,2.8,1.85,0,5,step(-1.4),c7sh(st),stepT(-1.4));a.box(-1.15,-1.35,2.3,1.5,5,10,step(-1.15),c7sh(st),stepT(-1.15));a.box(-.9,-1.3,1.8,1.15,10,15,step(-.9),c7sh(st),stepT(-.9));
   // dossier gothique : velours capitonné, cadre doré, cimier
   const back=(u,v,px,py,b)=>{const W=32,top=78+38*Math.sqrt(Math.max(0,1-Math.abs(u-W/2)/(W/2)));if(u<3||u>W-3||v>top-3||v<4||Math.abs(v-(top-10))<1.2)return toneOf(C7R.gold,b-.3+(hash2(px,py,4)-.5)*.6,px,py);
    const tu=(u+v*.5)%6,tv=(u-v*.5+60)%6;return toneOf(C7R.velvet,b-.5+((tu<1||tv<1)?-.8:0)+((tu>2.5&&tu<3.5&&tv>2.5&&tv<3.5)?.9:0),px,py)};
   a.faceR(.5,-1.15,-1.0,15,93,gold);a.faceL(-1.0,-.5,.5,15,130,back,u=>78+38*Math.sqrt(Math.max(0,1-Math.abs(u-16)/16)));
   a.box(-.5,-1.0,1,.62,15,29,gold,c7sh(C7R.oak,0,.5),c7sh(C7R.oak));a.box(-.44,-.95,.88,.52,29,33,c7sh(C7R.velvet,-.2),c7sh(C7R.velvet,-.6),c7sh(C7R.velvet,.4,.8));
   for(const x0 of [-.57,.45]){a.box(x0,-.95,.12,.58,29,45,gold,gold,gold);const [fx,fy]=a.q(x0+.06,-.4,47);a.disc(fx,fy,2.6,2.6,(px,py,dx,dy)=>toneOf(C7R.gold,3-dx-dy*1.4,px,py))}
   for(const [x,z] of [[-.5,98],[.5,98]]){const [fx,fy]=a.q(x,-1.05,z);a.disc(fx,fy,3.2,3.2,(px,py,dx,dy)=>toneOf(C7R.gold,3.1-dx-dy*1.3,px,py))}
   {const [cx,cy]=a.q(0,-1.05,126);for(const [dx,dy] of [[0,-8],[-4,-4],[4,-4],[0,-4],[-6,0],[6,0],[-2,0],[2,0],[0,0],[-4,2],[4,2],[0,2]])a.rect(cx+dx-1,cy+dy-1,2,2,toneOf(C7R.gold,3.5,cx+dx,cy+dy));a.rect(cx-1,cy-6,2,3,[60,170,255])} // couronne au cimier, gemme bleue
   return this.fin(a)})},
 chest(open){return this.spr('chest'+(open?1:0),()=>{const a=new Art(70,70,35,52),wood=(xa)=>(u,v,px,py,b)=>{if(u%9<1)return toneOf(C7R.oak,b-1.3,px,py);if(u%22>9&&u%22<12)return toneOf(C7R.iron,b,px,py);return toneOf(C7R.oak,b+(vn(px*.6,py*2,3)-.5)*.9,px,py)};
   a.box(-.38,-.22,.76,.44,0,14,wood(-.38),wood(-.22),c7sh(C7R.oak,-1));
   {const [lx,ly]=a.q(0,.22,9);a.rect(lx-3,ly-4,6,7,C7R.gold[3]);a.rect(lx-2,ly-3,4,1,C7R.gold[5]);a.rect(lx,ly-1,1,3,[30,20,12])}
   if(!open){a.solid({x0:-.39,x1:.39,y0:-.24,y1:.24,z0:14,z1:24},(x,y,z)=>Math.hypot(y,(z-14)/TZ)-.235,(x,y,z,n,px,py)=>{const band=Math.abs(Math.abs(x)-.26)<.035;return toneOf(band?C7R.iron:C7R.oak,litTone(n)+(band?.4:0)+(hash2(px,py,3)-.5)*.5,px,py)})}
   else{a.top(14,-.34,.34,-.18,.18,(u,v,px,py)=>toneOf(C7R.oak,.3+v/40,px,py));a.box(-.39,-.31,.78,.07,14,36,wood(-.39),wood(-.31),c7sh(C7R.oak,.3));
    for(const [x,y] of [[-.1,0],[.12,.05]]){const [cx,cy]=a.q(x,y,14);a.put(cx,cy,C7R.gold[4])}}
   return this.fin(a)})},
 table(){return this.spr('table',()=>{const a=new Art(96,70,48,48),top=(u,v,px,py,b)=>toneOf(C7R.wood,b+(v%10<1?-1:0)+(vn(px*.5,py*2,4)-.5)*.8,px,py);
   for(const [x,y] of [[-.55,-.3],[.47,-.3],[-.55,.22],[.47,.22]])a.box(x,y,.08,.08,0,16,c7sh(C7R.oak),c7sh(C7R.oak,-.4));a.box(-.5,-.05,1,.06,4,7,c7sh(C7R.oak),c7sh(C7R.oak));
   a.box(-.62,-.36,1.24,.72,16,20,c7sh(C7R.wood),c7sh(C7R.wood,-.3),top);
   const it=(x,y,z,c)=>{const [px,py]=a.q(x,y,z);return[px,py]};
   {const [x,y]=it(-.25,-.1,20);a.rect(x-1,y-8,3,8,C7R.bone[4]);a.rect(x-2,y,5,1,C7R.iron[2])} // chandelle
   for(const [mx,my] of [[.2,-.15],[.35,.12]]){const [x,y]=it(mx,my,20);a.rect(x-2,y-6,5,6,C7R.iron[3]);a.rect(x-2,y-6,5,1,C7R.iron[5]);a.rect(x+3,y-5,1,3,C7R.iron[2])} // chopes
   {const [x,y]=it(.05,.18,20);a.disc(x,y-1,5,2.5,(px,py)=>toneOf(C7R.straw,2.6,px,py));a.rect(x-3,y-2,1,1,C7R.straw[1])} // pain
   for(const [dx,dy] of [[-.05,-.25],[.0,-.2]]){const [x,y]=it(dx,dy,20);a.rect(x,y-2,2,2,[236,232,220]);a.put(x,y-2,[30,20,20])} // dés
   {const [x,y]=it(-.35,.15,20);a.rect(x-3,y-1,4,1,[230,220,200]);a.rect(x+2,y-1,4,1,[200,60,50])} // cartes
   return this.fin(a)})},
 rack(){return this.spr('rack',()=>{const a=new Art(100,100,50,82);for(const x of [-.75,.67])a.box(x,-.05,.08,.08,0,54,c7sh(C7R.oak),c7sh(C7R.oak,-.4),c7sh(C7R.oak,.3));
   for(const z of [8,48])a.box(-.72,-.04,1.42,.06,z,z+4,c7sh(C7R.wood),c7sh(C7R.wood),c7sh(C7R.wood,.4));
   const wpn=(x,z0,z1,kind)=>{const [x0,y0]=a.q(x,0,z0),[x1,y1]=a.q(x,0,z1);if(kind=='spear'){a.line(x0,y0,x1,y1+4,C7R.wood[2]);a.poly([[x1-2,y1+5],[x1+2,y1+5],[x1,y1-4]],C7R.steel[4]);return}
    a.line(x0,y0,x1,y1,C7R.steel[4]);a.line(x0+1,y0,x1+1,y1,C7R.steel[2]);a.rect(x0-3,y0-1,7,2,C7R.gold[2]);a.rect(x0,y0+1,2,5,C7R.leather[2]);a.put(x0,y0+6,C7R.gold[3])};
   wpn(-.55,14,70,'spear');wpn(-.3,16,52);wpn(-.08,16,50);wpn(.15,16,52);wpn(.4,14,72,'spear');
   {const [cx,cy]=a.q(.58,.1,22);a.disc(cx,cy,9,11,(px,py,dx,dy)=>{const r=Math.hypot(dx,dy);return r>.8?toneOf(C7R.iron,3-dy,px,py):Math.abs(dx)<.15||Math.abs(dy)<.12?toneOf(C7R.gold,2.6,px,py):toneOf(C7R.red,2.2-dx-dy,px,py)})}
   return this.fin(a)})},
 pillar(){return this.spr('pillar',()=>{const a=new Art(56,140,28,120),S=C7R.stone;a.box(-.3,-.3,.6,.6,0,7,c7sh(S,-.2),c7sh(S,-.4),c7sh(S,.3));a.box(-.25,-.25,.5,.5,7,10,c7sh(S),c7sh(S,-.3),c7sh(S,.3));
   a.solid({x0:-.2,x1:.2,y0:-.2,y1:.2,z0:10,z1:84},(x,y)=>Math.hypot(x,y)-.17,(x,y,z,n,px,py)=>{const fl=(Math.atan2(y,x)*8/Math.PI+8)%1;return toneOf(S,litTone(n)+(fl<.25?-.7:0)+(hash2(px,py,9)-.5)*.5,px,py)});
   a.box(-.24,-.24,.48,.48,84,90,c7sh(S,.2),c7sh(S,-.2),c7sh(S,.5));a.box(-.3,-.3,.6,.6,90,96,c7sh(S),c7sh(S,-.3),c7sh(S,.4));return this.fin(a)})},
 brazier(){return this.spr('braz',()=>{const a=new Art(50,56,25,44);for(const [x,y] of [[-.18,.1],[.12,.12],[0,-.18]]){const [x0,y0]=a.q(x,y,0),[x1,y1]=a.q(x*.4,y*.4,18);a.line(x0,y0,x1,y1,C7R.iron[1]);a.line(x0+1,y0,x1+1,y1,C7R.iron[3])}
   a.solid({x0:-.25,x1:.25,y0:-.25,y1:.25,z0:16,z1:27},(x,y,z)=>Math.hypot(x,y)-(.12+.11*(z-16)/11),(x,y,z,n,px,py)=>z>25.8?toneOf(hash2(px,py,1)>.5?[[60,20,10],[120,40,14],[200,80,24],[255,140,40],[255,190,80],[255,230,150]]:C7R.iron,2.2+hash2(px,py,2)*3,px,py):toneOf(C7R.iron,litTone(n)+(Math.abs(z-21)<1?.8:0),px,py));
   return this.fin(a)})},
 torchStand(){return this.spr('tstand',()=>{const a=new Art(30,70,15,62),[x0,y0]=a.q(0,0,0),[x1,y1]=a.q(0,0,44);for(const dx of [-5,0,5])a.line(x0+dx,y0+1,x0,y0-8,C7R.iron[2]);a.rect(x0-1,y1,3,y0-y1,C7R.iron[2]);a.rect(x0,y1,1,y0-y1,C7R.iron[4]);
   a.rect(x1-4,y1-4,9,4,C7R.iron[3]);a.rect(x1-4,y1-4,9,1,C7R.iron[5]);return this.fin(a)})},
 barrel(){return this.spr('barrel',()=>{const a=new Art(40,50,20,40);a.solid({x0:-.24,x1:.24,y0:-.24,y1:.24,z0:0,z1:26},(x,y,z)=>Math.hypot(x,y)-(.19+.035*Math.sin(Math.PI*z/26)),(x,y,z,n,px,py)=>{
    if(z>25){const r=Math.hypot(x,y);return toneOf(C7R.oak,r>.16?2:3+(Math.floor((x-y)*20)%2?-.4:0),px,py)}const hoop=Math.abs(z-5)<1.4||Math.abs(z-21)<1.4,stv=Math.floor((Math.atan2(y,x)+4)*4.5)%2;
    return toneOf(hoop?C7R.iron:C7R.oak,litTone(n)+(hoop?.3:stv?-.3:.1),px,py)});return this.fin(a)})},
 crate(){return this.spr('crate',()=>{const a=new Art(44,46,22,32),f=(u,v,px,py,b)=>{const W=22;if(u<2||u>W-2||v<2||v>20)return toneOf(C7R.wood,b-.6,px,py);if(Math.abs(u-v*1.05)<1.3)return toneOf(C7R.wood,b+.4,px,py);return toneOf(C7R.plank,b+(v%6<1?-.9:0)+(hash2(px,py,4)-.5)*.5,px,py)};
   a.box(-.33,-.33,.66,.66,0,22,f,f,(u,v,px,py,b)=>toneOf(C7R.plank,b-.3+(u%7<1?-.8:0),px,py));return this.fin(a)})},
 sack(){return this.spr('sack',()=>{const a=new Art(36,40,18,32);a.solid({x0:-.2,x1:.2,y0:-.2,y1:.2,z0:0,z1:24},(x,y,z)=>Math.hypot(x/.18,y/.16,((z-10)/TZ)/.3*(z>10?1:1.4))-1,(x,y,z,n,px,py)=>toneOf(C7R.burlap,litTone(n)+((px+py)%3==0?-.4:0),px,py));
   const [tx,ty]=a.q(0,0,22);a.rect(tx-2,ty-3,4,3,C7R.burlap[2]);a.rect(tx-3,ty,6,1,C7R.leather[1]);return this.fin(a)})},
 shelf(){return this.spr('shelf',()=>{const a=new Art(80,96,40,78);a.faceL(-.12,-.5,.5,0,64,c7sh(C7R.oak,-.9,.6));for(const x of [-.5,.44])a.box(x,-.12,.06,.3,0,64,c7sh(C7R.wood),c7sh(C7R.wood,-.3),c7sh(C7R.wood,.4));
   const cols=[[90,170,90],[200,70,60],[220,180,60],[80,130,210],[190,90,200],[90,190,170]];
   for(const [k,z] of [[0,2],[1,22],[2,42]]){a.box(-.48,-.12,.92,.3,z,z+3,c7sh(C7R.wood),c7sh(C7R.wood,-.3),c7sh(C7R.wood,.3));
    for(let q=0;q<5;q++){const x=-.4+q*.18,[px,py]=a.q(x,.05,z+3),c=cols[(q+k*2)%6],tall=(q+k)%3==0;const hh=tall?12:8;a.rect(px-2,py-hh,5,hh,c.map(v=>v*.75|0));a.rect(px-2,py-hh,2,hh,c);a.rect(px-1,py-hh-2,3,2,tall?[120,90,60]:[200,200,210])}}
   return this.fin(a)})},
 bones(v){return this.spr('bones'+v,()=>{const a=new Art(48,30,24,20),B=C7R.bone;const [cx,cy]=a.q(v?.05:-.15,0,0);a.disc(cx,cy-5,5,4.5,(px,py,dx,dy)=>toneOf(B,3.2-dx-dy,px,py));a.rect(cx-3,cy-6,2,2,[20,14,12]);a.rect(cx+1,cy-6,2,2,[20,14,12]);a.rect(cx-1,cy-2,3,1,[60,50,40]);
   for(const [x0,y0,x1,y1] of v?[[2,-2,12,-5],[4,-7,11,0]]:[[3,-1,17,-2],[4,-7,15,-6],[5,0,14,-4]]){a.line(cx+x0,cy+y0,cx+x1,cy+y1,B[4]);a.line(cx+x0,cy+y0+1,cx+x1,cy+y1+1,B[2]);a.rect(cx+x1-1,cy+y1-1,2,2,B[4])}return this.fin(a)})},
 spikes(e){const k=Math.round(e*4);return this.spr('spk'+k,()=>{const a=new Art(68,48,34,30);a.top(0,-.48,.48,-.48,.48,(u,v,px,py)=>toneOf(C7R.iron,u<2||v<2?2.6:u>28||v>28?.8:1.6+(hash2(px,py,3)-.5)*.6,px,py));
   for(let p=0;p<3;p++)for(let q=0;q<3;q++){const [sx,sy]=a.q((p-1)*.27,(q-1)*.27,0);a.rect(sx-2,sy-1,4,2,[14,14,18]);if(k>0){const hh=k*4;for(let t=0;t<hh;t++){const w=Math.max(0,Math.round(2.2*(1-t/hh)));a.rect(sx-w,sy-t,w,1,C7R.steel[4]);a.rect(sx,sy-t,w+1,1,C7R.steel[2])}a.put(sx,sy-hh,C7R.steel[5])}}
   return this.fin(a,0)})},
 // ---------- DÉCOR ACCROCHÉ AUX MURS ----------
 wallSpr(key,side,mk){return this.spr(key+side,()=>{const a=new Art(120,170,60,140);mk(a,side);return this.fin(a,!C7_NO_OUTLINE.has(key))})},
 banner(a,side,R=C7R.night){const W=18,H=58,z0=34;this.wallFace(a,side,-W/2,W/2,z0,z0+H,(u,v,px,py,b)=>{if(u<2||u>W-2.5)return toneOf(C7R.gold,b-.2,px,py);const fold=(u%6<1.2)?-.5:0;
   const cu=u-W/2,cv=v-H*.58,r=Math.hypot(cu,cv*1.1),moon=r<6&&Math.hypot(cu-2.6,cv*1.1-1.4)>5.2;if(moon)return toneOf(C7R.steel,3.4,px,py);if(r<9&&r>8)return toneOf(C7R.gold,2.4,px,py);
   return toneOf(R,b-.3+fold+(hash2(px,py,5)-.5)*.4,px,py)},(u,H2)=>8*(1-Math.abs(u-W/2)/(W/2)));
  const [x0,y0]=this.wallPt(a,side,-W/2-3,z0+H+1),[x1,y1]=this.wallPt(a,side,W/2+3,z0+H+1);a.line(x0,y0,x1,y1,C7R.iron[3]);a.line(x0,y0+1,x1,y1+1,C7R.iron[1]);a.rect(x0-1,y0-1,2,2,C7R.gold[3]);a.rect(x1-1,y1-1,2,2,C7R.gold[3])},
 window(a,side){const W=24,z0=32,H=58,arch=u=>H-14+14*Math.sqrt(Math.max(0,1-Math.abs(u-W/2)/(W/2)));
  this.wallFace(a,side,-W/2-3,W/2+3,z0-4,z0+H+4,(u,v,px,py,b)=>{const iu=u-3,iv=v-4;if(iu<0||iu>W||iv<0||iv>arch(iu))return toneOf(C7R.stone,b+.6+((u+v)%5<1?-.6:0),px,py);
   if(iu<1.2||iu>W-1.2||iv<1.2||Math.abs(iu-W/2)<.8||Math.abs(iv-H*.42)<.7||Math.abs(iv-arch(iu))<1.2)return[34,32,40]; // plomb
   const q=(Math.floor(iu/4)+Math.floor(iv/7))%3,R=[C7R.glassB,C7R.glassP,C7R.glassT][q],moon=Math.hypot(iu-W*.72,iv-H*.7)<4.5;
   return moon?[230,236,255]:toneOf(R,3.2+(iv/H)*.8+(hash2(px,py,7)-.5)*.6,px,py)});
  const [sx,sy]=this.wallPt(a,side,-W/2-4,z0-5),[sx2,sy2]=this.wallPt(a,side,W/2+4,z0-5);a.line(sx,sy,sx2,sy2,C7R.stone[4]);a.line(sx,sy+1,sx2,sy2+1,C7R.stone[1])},
 shield(a,side,R=C7R.blue,z0=44){const W=20,H=24;this.wallFace(a,side,-W/2,W/2,z0,z0+H,(u,v,px,py,b)=>{const cu=Math.abs(u-W/2),lim=v<H*.45?W/2*Math.sqrt(v/(H*.45)):W/2;if(cu>lim)return null;
   if(cu>lim-2||v>H-2)return toneOf(C7R.gold,b-.2,px,py);if(Math.abs(u-W/2)<1.5||Math.abs(v-H*.55)<1.5)return toneOf(C7R.steel,b+.4,px,py);return toneOf(R,b-.2+(hash2(px,py,8)-.5)*.4,px,py)});
  for(const s of [-1,1]){const [x0,y0]=this.wallPt(a,side,-14*s,z0-6),[x1,y1]=this.wallPt(a,side,14*s,z0+H+8);a.line(x0,y0,x1,y1,C7R.steel[4]);a.line(x0+1,y0,x1+1,y1,C7R.steel[1]);const [hx,hy]=this.wallPt(a,side,-11*s,z0-2);a.rect(hx-2,hy,5,2,C7R.gold[3])}},
 // toile d'araignée dans l'angle nord-ouest : l'arête du coin suit u = -z/3 (les deux murs penchent)
 cobweb(a,side){const top=BQ_WALL-3,L=24,P0=(t,ang)=>this.wallPt(a,side,-top/3+Math.cos(ang)*t,top-Math.sin(ang)*t*1.3);
  for(let k=0;k<4;k++){const ang=.12+k*.45;for(let t=0;t<L;t+=1){const [x,y]=P0(t,ang);a.put(x,y,C7R.web[0])}}
  for(const r of [7,13,20])for(let k=0;k<3;k++){const a0=.12+k*.45,a1=a0+.45;for(let q=0;q<=10;q++){const f=q/10,sag=Math.sin(f*Math.PI)*r*.12,[x,y]=P0(r-sag,a0+(a1-a0)*f);a.put(x,y,C7R.web[1])}}},
 chains(a,side){for(const [u,l] of [[-5,30],[5,24]]){for(let k=0;k<l/3;k++){const [x,y]=this.wallPt(a,side,u,72-k*3);a.rect(x-1,y,2+(k%2),2,k%2?C7R.iron[2]:C7R.iron[4])}const [x,y]=this.wallPt(a,side,u,72-l);a.disc(x,y+3,3.5,3,(px,py,dx,dy)=>Math.hypot(dx,dy)>.55?C7R.rust[3]:null)}
  const [x,y]=this.wallPt(a,side,0,74);a.rect(x-8,y-2,16,3,C7R.iron[1])},
 tally(a,side){for(let g=0;g<4;g++)for(let k=0;k<5;k++){const u=g*9+k*1.6;if(k<4){const [x0,y0]=this.wallPt(a,side,u,30),[x1,y1]=this.wallPt(a,side,u,40);a.line(x0,y0,x1,y1,[150,146,160])}else{const [x0,y0]=this.wallPt(a,side,g*9-1,31),[x1,y1]=this.wallPt(a,side,g*9+6,39);a.line(x0,y0,x1,y1,[150,146,160])}}},
 herbs(a,side){for(let k=0;k<4;k++){const u=-12+k*8,[x,y]=this.wallPt(a,side,u,76);a.line(x,y-6,x,y+2,[120,100,70]);for(let q=0;q<10;q++)a.put(x+(q%3)-1,y+2+(q>>1),k%2?C7R.moss[2+q%3]:C7R.straw[2+q%2])}
  const [x0,y0]=this.wallPt(a,side,-16,80),[x1,y1]=this.wallPt(a,side,16,80);a.line(x0,y0,x1,y1,C7R.wood[2])},
 sconce(a,side){const [bx,by]=this.wallPt(a,side,0,44);a.rect(bx-1,by-1,3,7,C7R.iron[2]);a.rect(bx-3,by+5,7,2,C7R.iron[3]);a.line(bx,by-1,bx-2,by-9,C7R.wood[3]);a.line(bx+1,by-1,bx-1,by-9,C7R.wood[1]);a.rect(bx-4,by-12,5,4,C7R.iron[3])},
 leverSpr(up,col){return this.spr('lev'+up+(col||''),()=>{const a=new Art(120,170,60,140),side='n';
   this.wallFace(a,side,-7,7,24,42,(u,v,px,py,b)=>toneOf(C7R.iron,b-.4+(u<1.5||u>12.5||v<1.5||v>16.5?.8:0),px,py));
   if(col){const R=col=='#2a4ab0'?C7R.blue:C7R.red;this.wallFace(a,side,-10,10,54,82,(u,v,px,py,b)=>{const cu=Math.abs(u-10),lim=v<12?10*Math.sqrt(v/12):10;if(cu>lim)return null;if(cu>lim-2||v>26)return toneOf(C7R.gold,b,px,py);return toneOf(R,b+.2+(hash2(px,py,9)-.5)*.4,px,py)})}
   const [px,py]=this.wallPt(a,side,0,33),ex=up?px-5:px+5,ey=up?py-15:py+10;a.line(px,py,ex,ey,C7R.steel[3]);a.line(px+1,py,ex+1,ey,C7R.steel[1]);a.disc(ex,ey,2.6,2.6,(x,y,dx,dy)=>toneOf(up?mkRamp('#40b050'):C7R.red,3.3-dx-dy,x,y));a.rect(px-1,py-1,3,3,C7R.iron[4]);
   return this.fin(a)})},
 chandelier(){return this.spr('chand',()=>{const a=new Art(70,170,35,165),ZR=C7_CHAND_Z;for(let k=0;(ZR+k*4)<165;k++){const [x,y]=a.q(0,0,ZR+k*4);a.rect(x,y-2,1,3,k%2?C7R.iron[2]:C7R.iron[4])}
   for(let t=0;t<64;t++){const ang=t/64*6.283,[x,y]=a.q(Math.cos(ang)*.34,Math.sin(ang)*.34,ZR);a.put(x,y,C7R.iron[ang<3.14?4:2]);a.put(x,y+1,C7R.iron[1])}
   for(let k=0;k<3;k++){const ang=k/3*6.283,[x0,y0]=a.q(Math.cos(ang)*.34,Math.sin(ang)*.34,ZR),[x1,y1]=a.q(0,0,ZR+24);a.line(x0,y0,x1,y1,C7R.iron[2])}
   for(let k=0;k<6;k++){const ang=k/6*6.283+.3,[x,y]=a.q(Math.cos(ang)*.34,Math.sin(ang)*.34,ZR);a.rect(x-1,y-6,2,6,C7R.bone[4]);a.put(x-1,y-6,C7R.bone[5])}
   return this.fin(a)})},
 chandFlames(x,y,seed){for(let k=0;k<6;k++){const ang=k/6*6.283+.3,dx=(Math.cos(ang)-Math.sin(ang))*.34*32,dy=(Math.cos(ang)+Math.sin(ang))*.34*16;this.flame(Math.round(x+dx-.5),Math.round(y+dy-C7_CHAND_Z-6),2,seed+k,k==0)}},
 lectern(){return this.spr('lect',()=>{const a=new Art(44,52,22,44);a.box(-.2,-.14,.4,.28,0,3,c7sh(C7R.oak),c7sh(C7R.oak,-.4),c7sh(C7R.oak,.3));a.box(-.05,-.05,.1,.1,3,26,c7sh(C7R.wood),c7sh(C7R.wood,-.4));
   a.box(-.24,-.17,.48,.32,26,29,c7sh(C7R.wood),c7sh(C7R.wood,-.4),c7sh(C7R.wood,.2));a.top(29,-.2,.2,-.14,.12,(u,v,px,py)=>(Math.floor(v)%3==1&&u>3&&u<10.5)||(Math.floor(v)%3==1&&u>14&&u<22)?[90,70,60]:Math.abs(u-12.8)<.7?[150,130,100]:toneOf(C7R.bone,3.4+(hash2(px,py,2)-.5)*.5,px,py));
   return this.fin(a)})},
 leverPost(up,col){return this.spr('levp'+up+(col||''),()=>{const a=new Art(60,110,30,96);a.box(-.1,-.08,.2,.16,0,40,c7sh(C7R.oak),c7sh(C7R.oak,-.4),c7sh(C7R.oak,.3));
   a.faceL(.09,-.08,.08,14,32,(u,v,px,py,b)=>toneOf(C7R.iron,b-.3+(u<1.5||u>4||v<1.5||v>16.5?.8:0),px,py));
   if(col){const R=col=='#2a4ab0'?C7R.blue:C7R.red;a.faceL(0,-.32,.32,44,72,(u,v,px,py,b)=>{const W=20.5,cu=Math.abs(u-W/2),lim=v<12?W/2*Math.sqrt(v/12):W/2;if(cu>lim)return null;if(cu>lim-2||v>26)return toneOf(C7R.gold,b,px,py);return toneOf(R,b+.2+(hash2(px,py,9)-.5)*.4,px,py)})}
   const [px,py]=a.q(0,.1,24),ex=up?px-5:px+5,ey=up?py-15:py+10;a.line(px,py,ex,ey,C7R.steel[3]);a.line(px+1,py,ex+1,ey,C7R.steel[1]);a.disc(ex,ey,2.6,2.6,(x,y,dx,dy)=>toneOf(up?mkRamp('#40b050'):C7R.red,3.3-dx-dy,x,y));
   return this.fin(a)})},
 // portes, herse et grille : un plan vertical en pixels
 door(spec,open,lock){const [i0,i1,j]=spec,len=i1+1-i0,H=62;return this.spr('door'+i0+'_'+j+(open?1:0),()=>{const a=new Art(len*32+60,len*16+H+50,30,H+30);
   const frame=(u,v,px,py,b)=>toneOf(C7R.stone,b+.3+((u+v*2)%9<1?-.8:0),px,py);a.box(-.1,-.08,.14,.16,0,H+8,frame,frame,frame);a.box(len-.04,-.08,.14,.16,0,H+8,frame,frame,frame);a.box(-.1,-.08,len+.24,.16,H,H+10,frame,frame,frame);
   if(!open){a.faceL(0,0,len,0,H,(u,v,px,py,b)=>{const W=len*32;if(Math.abs(v-12)<2||Math.abs(v-H+14)<2)return toneOf(C7R.iron,b-.2+((u|0)%8==3?1:0),px,py);
     if(u%8<1)return toneOf(C7R.oak,b-1.4,px,py);return toneOf(C7R.oak,b-.3+(vn(px*.5,py*.15,4)-.5)*1.1,px,py)});
    const [rx,ry]=a.q(len*.7,0,30);a.disc(rx,ry,3,3,(px,py,dx,dy)=>Math.hypot(dx,dy)>.5?C7R.iron[4]:null);
    if(lock){const [lx,ly]=a.q(len*.5,0,32);a.rect(lx-4,ly-6,8,10,C7R.gold[3]);a.rect(lx-4,ly-6,8,1,C7R.gold[5]);a.rect(lx-1,ly-3,2,5,[24,16,10])}}
   return this.fin(a)})},
 port(up){const [i0,i1,j]=BQ_PORT,len=i1+1-i0,h=up?74:0;return this.spr('port'+(up?1:0),()=>{const a=new Art(len*32+40,len*16+200,20,180);
   a.faceL(0,0,len,h,h+70,(u,v,px,py,b)=>{const bu=u%9,bv=v%12;if(bu<2.4||bv<2.4)return toneOf(C7R.iron,b-.2+(bu<1?.8:0)+(bv<1?.5:0),px,py);return null});
   for(let k=0;k<len*32/9;k++){const [x,y]=a.q(k*9/32+.03,0,h);for(let t=0;t<5;t++)a.put(x,y+t-2,C7R.iron[t<2?3:1])}
   a.box(-.05,-.06,len+.1,.12,h+70,h+76,c7sh(C7R.iron,-.3),c7sh(C7R.iron,-.6),c7sh(C7R.iron));return this.fin(a)})},
 grate(open){const [i,j0,j1]=BQ_GRATE,len=j1+1-j0;return this.spr('grate'+(open?1:0),()=>{const a=new Art(len*32+40,len*16+110,len*32+20,90),H=open?14:66;
   a.faceR(0,0,len,0,H,(u,v,px,py,b)=>{const bu=u%8,bv=Math.min(Math.abs(v-8),Math.abs(v-34),Math.abs(v-62));if(bu<2.2||bv<1.4)return toneOf(hash2(px,py,4)>.7?C7R.rust:C7R.iron,b+.4+(bu<1?.6:0),px,py);return null});
   if(open){for(let k=0;k<len*4;k++){const [x,y]=a.q(0,k/4+.1,14);a.line(x,y,x-4+(k%3),y-6,C7R.rust[2])}}return this.fin(a)})},
 // ---------- habillage : appelé à la fin de makeCastle ----------
 dress(O,room){if(!artP())return;this.install();const B=Bosquet,wins=this.wins=[];
  const levers=O.filter(o=>o.t=='lever');levers.forEach((o,k)=>{const st=k?()=>B.lv[k-1]:()=>B.lever,col=k?BQ_LEV_COL[k-1]:null,wx=o.i+.5,wy=Math.floor(o.j+.5);if(this.wallOK('n',wx,wy,.25))o.bd=()=>{const [x,y]=P(wx,wy);this.blit(this.leverSpr(st(),col),x,y)};else o.bd=(px,py)=>this.blit(this.leverPost(st(),col),px,py)});
  for(const o of O)if(o.t=='sign'){o.bd=(px,py)=>{this.blit(this.lectern(),px,py);if(Opt.ring&&!o.read)ringAt(px,py-40)}}
  for(const o of O){const x=o.i+.5,y=o.j+.5;
   if(o.t=='throne')o.bd=(px,py)=>this.blit(this.throne(),px,py);
   else if(o.t=='table')o.bd=(px,py)=>{this.blit(this.table(),px,py);this.flame(px-4,py-34,2,7)};
   else if(o.t=='rack')o.bd=(px,py)=>this.blit(this.rack(),px,py);
   else if(o.t=='pillar')o.bd=(px,py)=>this.blit(this.pillar(),px,py);
   else if(o.t=='braz')o.bd=(px,py)=>{this.blit(this.brazier(),px,py);this.flame(px,py-26,5,x*3+y)};
   else if(o.t=='barrel'||o.t=='pail')o.bd=(px,py)=>this.blit(this.barrel(),px,py);
   else if(o.t=='crate')o.bd=(px,py)=>this.blit(this.crate(),px,py);
   else if(o.t=='sack')o.bd=(px,py)=>this.blit(this.sack(),px,py);
   else if(o.t=='shelf')o.bd=(px,py)=>this.blit(this.shelf(),px,py);
   else if(o.t=='bones'){const v=O.filter(q=>q.t=='bones').indexOf(o)%2;o.bd=(px,py)=>this.blit(this.bones(v),px,py)}
   else if(o.t=='chains'){const k=O.filter(q=>q.t=='chains').indexOf(o),side=k?'n':'w',wx=k?x:Math.round(x-.55),wy=k?Math.round(y-.55):y;o.bd=()=>{const [sx,sy]=P(wx,wy);this.blit(this.wallSpr('chains',side,(a,s)=>this.chains(a,s)),sx,sy)}}
   else if(o.t=='banner'||o.t=='banner2'){const side=o.t=='banner'?'n':'w';let wx=side=='n'?x:Math.round(x-.55),wy=side=='n'?Math.round(y-.55):y;if(!this.wallOK(side,wx,wy,.3)){if(side=='w')wy=C7_BAN_MOVE[wy+'']||wy;else wx=C7_BAN_MOVE[wx+'']||wx}o.d=wx+wy+.02;o.bd=()=>{const [sx,sy]=P(wx,wy);this.blit(this.wallSpr('ban',side,(a,s)=>this.banner(a,s)),sx,sy)}}
   else if(o.t=='torch'){const fx=Math.floor(x),fy=Math.floor(y),fl=(i,j)=>this.fl&&this.fl[i]&&this.fl[i][j]>=0||BQ_ROOMS.some(([a,b,c,d])=>i>=a&&i<=c&&j>=b&&j<=d);
    if(!fl(fx,fy)&&fl(fx,fy+1)){const wy=fy+1;o.d=x+wy+.03;o.bd=()=>{const [sx,sy]=P(x,wy);this.blit(this.wallSpr('sconce','n',(a,s)=>this.sconce(a,s)),sx,sy);const [fx2,fy2]=this.sconceTip(sx,sy);this.flame(fx2,fy2,3,x+y)}}
    else o.bd=(px,py)=>{this.blit(this.torchStand(),px,py);this.flame(px,py-48,4,x+y)}}}
  B.drawChest=function(x,y,open){Castle7.blit(Castle7.chest(open),x,y)};
  // décor neuf, accroché aux murs (aucune case bloquée)
  const wd=(side,x,y,key,mk,extra)=>{O.push({t:'c7',i:x-.5,j:y-.5,h:0,d:x+y+.02,bd:()=>{const [sx,sy]=P(x,y);this.blit(this.wallSpr(key,side,mk),sx,sy);if(extra)extra(sx,sy)}})};
  const win=(side,x,y)=>{wd(side,x,y,'win',(a,s)=>this.window(a,s));wins.push([side,x,y]);const [fx,fy]=side=='n'?[x+.4,y+1.6]:[x+1.6,y+.4];room.lights.push({x:fx,y:fy,r:120,c:C7_MOON,h:10})};
  win('n',16.6,18);win('n',26.2,18);win('w',12,28.3);
  for(const [i0,j0] of [[4,5],[17,3],[12,18],[4,19],[33,20]]){wd('n',i0,j0,'web',(a,s)=>this.cobweb(a,s));wd('w',i0,j0+.01,'web',(a,s)=>this.cobweb(a,s))}
  wd('n',9,7,'web',(a,s)=>this.cobweb(a,s));wd('w',19,30,'web',(a,s)=>this.cobweb(a,s));
  wd('n',7.1,5,'tally',(a,s)=>this.tally(a,s));wd('w',17,5,'shieldB',(a,s)=>this.shield(a,s,C7R.blue));wd('w',17,10.4,'shieldR',(a,s)=>this.shield(a,s,C7R.red));
  wd('n',4.9,19,'herbs',(a,s)=>this.herbs(a,s));wd('w',33,21.6,'shieldR',(a,s)=>this.shield(a,s,C7R.red));wd('w',33,25.9,'shieldB',(a,s)=>this.shield(a,s,C7R.blue));
  wd('w',19,32.5,'ban',(a,s)=>this.banner(a,s));
  // lustres au-dessus du tapis
  for(const [cx,cy] of [[21,23],[21,27.2]]){O.push({t:'c7',i:cx-.5,j:cy-.5,h:0,d:cx+cy,bd:(px,py)=>{this.blit(this.chandelier(),px,py);this.chandFlames(px,py,cx+cy)}});room.lights.push({x:cx,y:cy,r:150,c:'255,190,110',h:90})}
  // poussière qui danse dans les rayons
  const r=seeded(91);this.dust=Array.from({length:70},()=>({k:r()*wins.length|0,a:r(),b:r(),z:r(),p:r()*6.28,s:.4+r()*.8}))},
 // un mur derrière ? (mur nord : case j-1 pleine ; mur ouest : case i-1 pleine) sur toute la largeur
 wallOK(side,x,y,half){const f=(i,j)=>BQ_ROOMS.some(([a,b,c,d])=>i>=a&&i<=c&&j>=b&&j<=d);for(const t of [-half,0,half]){if(side=='n'){const i=Math.floor(x+t);if(!f(i,y)||f(i,y-1))return false}else{const j=Math.floor(y+t);if(!f(x,j)||f(x-1,j))return false}}return true},
 sconceTip(sx,sy){const a={ox:0,oy:0},[x,y]=this.wq(a,'n',0,44);return[sx+x-2,sy+y-11]},
 install(){if(this.inst)return;this.inst=1;const B=Bosquet,me=this,g=(name,fn)=>{const old=B[name];B[name]=function(...a){return me.on()?fn.apply(me,a):old.apply(this,a)}};
  g('drawSpikes',function(x,y,e){this.blit(this.spikes(e),x,y)});
  g('drawBones',function(x,y,v){this.blit(this.bones(v?1:0),x,y)});
  g('drawDoor',function(spec,open,lock){const [x,y]=P(spec[0],spec[2]+.5);this.blit(this.door(spec,open,lock),x,y)});
  g('drawPort',function(){const [x,y]=P(BQ_PORT[0],BQ_PORT[2]+.5);this.blit(this.port(B.puz),x,y)});
  g('drawGrate',function(o){const [x,y]=P(BQ_GRATE[0]+.5,BQ_GRATE[1]);this.blit(this.grate(o.open),x,y)})},
 // rayons de lune et poussière (dessinés avant le brouillard)
 fx(){if(!this.on()||!this.wins.length)return;X.save();X.globalCompositeOperation='lighter';const LG=Opt.lightMul?Opt.lightMul():1;
  for(const [side,x,y] of this.wins){const W=24/32,z0=32,z1=84,c=(u,z)=>side=='n'?P(x-W/2+u-z*0+0,y-z*C7_SLANT,z):P(x-z*C7_SLANT,y-W/2+u,z),fp=(u,z)=>{const t=z/60;return side=='n'?P(x-W/2+u+.35*t,y-z*C7_SLANT+t,0):P(x-z*C7_SLANT+t,y-W/2+u+.35*t,0)};
   const q=[c(0,z1),c(W,z1),fp(W,z1),fp(W,z0),fp(0,z0),c(0,z0)],g=X.createLinearGradient(...c(W/2,z1),...fp(W/2,z0)),f=.85+.15*Math.sin(T*.7+x);
   g.addColorStop(0,'rgba('+C7_MOON+','+.13*f*LG+')');g.addColorStop(1,'rgba('+C7_MOON+','+.03*LG+')');X.fillStyle=g;X.beginPath();q.forEach((p,k)=>k?X.lineTo(...p):X.moveTo(...p));X.closePath();X.fill();
   X.fillStyle='rgba('+C7_MOON+','+.09*f*LG+')';X.beginPath();[fp(0,z0),fp(W,z0),fp(W,z1),fp(0,z1)].forEach((p,k)=>k?X.lineTo(...p):X.moveTo(...p));X.fill()}
  if(this.dust){X.fillStyle='rgba(220,226,255,.55)';for(const m of this.dust){const w=this.wins[m.k];if(!w)continue;const [side,x,y]=w,t=(T*.05*m.s+m.a)%1,z=20+m.z*60,u=(m.b-.5)*.7+Math.sin(T*.6+m.p)*.08;
    const [px,py]=side=='n'?P(x+u+.35*t*1.2,y-z*C7_SLANT+t*1.2,z*(1-t*.6)):P(x-z*C7_SLANT+t*1.2,y+u+.35*t*1.2,z*(1-t*.6));X.globalAlpha=Math.sin(t*Math.PI);X.fillRect(Math.round(px),Math.round(py),1,1)}}
  // poussière dans le puits de lumière de l'oubliette
  const [ox,oy]=P(...BQ_ARR0);for(let k=0;k<24;k++){const t=(T*.03+k*.137)%1,xx=ox+Math.sin(k*2.3+T*.4)*30*(1-t*.3),yy=oy-t*220;X.globalAlpha=.5*Math.sin(t*Math.PI);X.fillStyle='rgba(210,222,255,1)';X.fillRect(Math.round(xx),Math.round(yy),1,1)}
  X.restore()}};
