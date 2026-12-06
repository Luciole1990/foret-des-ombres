/* ===== NIVEAU 6 : LA COLLINE DE LA TOUR =====
   Une grande colline aux pentes douces (aucune paroi : tout se marche), dont on descend en spirale depuis le sommet où le nuage dépose Lucifer.
   Une carte à graine fixe, générée ici et non par le générateur commun : relief lisse, chemin en lacet, lieux espacés le long du chemin,
   forêt rouge qui s'épaissit vers le bas, replat dégagé au sommet. Coordonnées : cases (i, j) de la carte ; le relief HM est en pixels. */
const COL_H=170,COL_R=46,COL_PLATEAU=3.6,COL_SWING=9.5,COL_BENDS=3.5; // hauteur du sommet (px), rayon de la colline, rayon du replat, amplitude latérale des lacets (cases) et nombre de demi-lacets
// une même colline pour deux niveaux : sum = sommet, a → b = route (a = départ du joueur), drop = arrivée en nuage
const COL_CFG={5:{sum:[10.5,10.5],a:[10.5,10.5],b:[38.5,38.5],drop:1},3:{sum:[33.5,33.5],a:[8.5,8.5],b:[33.5,33.5],drop:0}};
const COL_DROP_T=1.6,COL_DROP_H=96,COL_LEAVE_T=5.6;              // arrivée : chute depuis le nuage (s), hauteur de chute (px), départ du nuage (s)
const Colline={t:0,cfg:COL_CFG[5],
 vn(x,y,s){const a=Math.floor(x),b=Math.floor(y),u=x-a,v=y-b,m=k=>k*k*(3-2*k);return(hash2(a,b,s)*(1-m(u))+hash2(a+1,b,s)*m(u))*(1-m(v))+(hash2(a,b+1,s)*(1-m(u))+hash2(a+1,b+1,s)*m(u))*m(v)},
 // relief : cône doux + ondulations larges, sommet aplati ; la pente reste sous RELIEF_STEEP (aucune paroi)
 height(i,j){const d=Math.hypot(i-this.cfg.sum[0],j-this.cfg.sum[1]),k=Math.max(0,1-d/COL_R),sm=k*k*(3-2*k),
   h=COL_H*(.5*Math.pow(k,1.12)+.5*sm)+(this.vn(i/7,j/7,3)-.5)*34*Math.min(1,k*3)+(this.vn(i/3,j/3,4)-.5)*7*Math.min(1,k*3);
  return Math.max(0,Math.min(COL_H,d<COL_PLATEAU?Math.max(h,COL_H-5-d*1.2):h))},
 // chemin en lacets : descend en diagonale du sommet vers COL_END en balançant de part et d'autre (la route d'une montagne)
 spiral(){const pts=[],n=200,c=this.cfg,dx=c.b[0]-c.a[0],dy=c.b[1]-c.a[1],dl=Math.hypot(dx,dy),px=-dy/dl,py=dx/dl;
  for(let k=0;k<=n;k++){const t=k/n,w=Math.sin(t*Math.PI*COL_BENDS)*COL_SWING*Math.min(1,t*5)*(1-.25*t);
   pts.push([Math.max(5,Math.min(N-6,c.a[0]+dx*t+px*w)),Math.max(5,Math.min(N-6,c.a[1]+dy*t+py*w))])}return pts},
 gen(C){const W=N+1;this.cfg=COL_CFG[Jeu.lvl];HM_ON=0;this.cfg.n=N;this.spawn=[this.cfg.a[0]+.5,this.cfg.a[1]+.5];HM=new Float32Array(W*W);
  for(let i=0;i<=N;i++)for(let j=0;j<=N;j++){const e=Math.min(i,j,N-i,N-j);HM[i*W+j]=this.height(i,j)*Math.min(1,e/3)}
  HM_ON=1;Relief.init();
  const g=C.g=Array.from({length:N},()=>Array(N).fill(0)),O=C.objs=[],L=C.locs=[],ed=(i,j)=>Math.min(i,j,N-1-i,N-1-j),
   add=(t,i,j,b=1)=>{O.push({t,i,j,h:R(),d:i+j+1});if(b)g[i][j]=1},pm=Array.from({length:N},()=>Array(N).fill(0)),sp=this.spiral(),S0=this.spawn;
  const mark=(x,y,rad)=>{for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++){const i=Math.floor(x)+a,j=Math.floor(y)+b;if(i>=0&&j>=0&&i<N&&j<N&&Math.hypot(i+.5-x,j+.5-y)<rad)pm[i][j]=1}};
  const trail=pts=>{const out=[];for(let k=0;k<pts.length-1;k++){const [x,y]=pts[k],[x2,y2]=pts[k+1],n=Math.max(1,Math.ceil(Math.hypot(x2-x,y2-y)/PATH_STEP));for(let q=0;q<n;q++)out.push([x+(x2-x)*q/n,y+(y2-y)*q/n])}out.push(pts[pts.length-1]);return out};
  const branch=(from,to,amp,ph)=>{const dx=to[0]-from[0],dy=to[1]-from[1],dl=Math.hypot(dx,dy),n=Math.ceil(dl/.5),o=[];for(let u=0;u<=n;u++){const f=u/n,w=Math.sin(f*Math.PI*2.2+ph)*amp*Math.sin(f*Math.PI)**.5;o.push([Math.max(5,Math.min(N-6,from[0]+dx*f-dy/dl*w)),Math.max(5,Math.min(N-6,from[1]+dy*f+dx/dl*w))])}return o};
  const bA=branch(sp[70],[9,N-10],3.2,.5),bB=branch(sp[110],[N-10,9],3.2,2.1),roads=[sp,bA,bB];   // deux embranchements : vers le sud-ouest et vers le nord-est
  C.trails=[trail([S0].concat(sp)),trail(bA),trail(bB)];for(const tr of C.trails)for(const [x,y] of tr)mark(x,y,PATH_CLEAR+.5);
  // lieux : répartis le long du chemin, de part et d'autre, du haut vers le bas
  const names=Jeu.locs(),spaced=(i,j)=>L.every(l=>Math.max(Math.abs(l.i-i),Math.abs(l.j-j))>=5);
  const slot=n=>{const m=n%13;return m<6?[0,(m+.6)/6.4*.95]:m<10?[1,(m-6+.8)/4.2*.9+.08]:[2,(m-10+.8)/3.2*.9+.08]};  // 6 lieux sur la route, 4 et 3 sur les embranchements
  names.forEach(([k,name],n)=>{const [ri,t0]=slot(n),rd=roads[ri];let done=0;
   for(let tr=0;tr<140&&!done;tr++){const t=Math.max(.03,Math.min(.99,t0+(R()-.5)*(.05+tr*.002))),p=rd[Math.floor(t*(rd.length-1))],q=rd[Math.min(rd.length-1,Math.floor(t*(rd.length-1))+2)],dx=q[0]-p[0],dy=q[1]-p[1],dl=Math.hypot(dx,dy)||1,
     side=(n+tr)%2?1:-1,off=3.4+R()*3.4+tr*.04,i=Math.round(p[0]-dy/dl*off*side-1),j=Math.round(p[1]+dx/dl*off*side-1);
     if(i<5||j<5||i>N-8||j>N-8||!spaced(i,j)||Math.hypot(i+1-S0[0],j+1-S0[1])<5||pm[i+1][j+1]&&Math.hypot(p[0]-i-1,p[1]-j-1)<2.4)continue;
     const l={t:'loc',k,name,i,j,d:i+j+2,found:0,w:k=='cabane'?P(i+2,j+1.1,17):k=='tour'?P(i+1.7,j+1,60):null};L.push(l);O.push(l);
     for(let a=0;a<2;a++)for(let b=0;b<2;b++){g[i+a][j+b]=1}for(let a=-1;a<3;a++)for(let b=-1;b<3;b++)if(i+a>=0&&j+b>=0)pm[i+a][j+b]=pm[i+a][j+b]||2;
     // sentier de terre : de la porte du lieu jusqu'au chemin
     const door=[i+1,j+2.6],cp=rd.reduce((m,c)=>Math.hypot(c[0]-door[0],c[1]-door[1])<Math.hypot(m[0]-door[0],m[1]-door[1])?c:m,rd[0]);
     const len=Math.hypot(cp[0]-door[0],cp[1]-door[1]),nn=Math.max(2,Math.ceil(len/PATH_STEP)),ph=R()*6.28,nx=-(cp[1]-door[1])/(len||1),ny=(cp[0]-door[0])/(len||1),sg=[];
     for(let u=0;u<=nn;u++){const f=u/nn,w=Math.sin(f*Math.PI)*Math.sin(f*7+ph)*.7;sg.push([door[0]+(cp[0]-door[0])*f+nx*w,door[1]+(cp[1]-door[1])*f+ny*w])}
     C.trails.push(sg);for(const [x,y] of sg)mark(x,y,PATH_CLEAR);done=1}});
  // forêt : clairsemée en haut, de plus en plus dense vers le bas, par bosquets ; arbres morts et rochers rouges à mi-pente
  for(let i=0;i<N;i++)for(let j=0;j<N;j++){const e=ed(i,j);if(!g[i][j]&&(e<2||e<4&&R()<.5))add(R()<.7?'pine':'dead',i,j)}
  for(let i=0;i<N;i++)for(let j=0;j<N;j++){if(g[i][j]||pm[i][j]||ed(i,j)<4||Math.hypot(i+.5-S0[0],j+.5-S0[1])<COL_PLATEAU+2||Math.hypot(i+.5-this.cfg.sum[0],j+.5-this.cfg.sum[1])<COL_PLATEAU)continue;
   const low=1-Math.min(1,HM[i*(N+1)+j]/COL_H),grove=this.vn(i/4.5,j/4.5,7),dens=Math.max(0,(.12+.78*low*low)*(.25+1.5*grove)-.05);if(R()>dens)continue;
   const r=R(),mid=low>.25&&low<.7;let kind=r<.55-.2*low?'pine':r<.78?'dead':r<.9?'stump':mid?'rock':'pine';add(kind,i,j,1)}
  // zone atteignable depuis le sommet ; le reste est comblé de rochers
  const seen=Array.from({length:N},()=>Array(N).fill(0)),q=[[Math.floor(S0[0]),Math.floor(S0[1])]];seen[q[0][0]][q[0][1]]=1;
  while(q.length){const [i,j]=q.pop();for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const x=i+a,y=j+b;if(!C.bl(x,y)&&!seen[x][y]){seen[x][y]=1;q.push([x,y])}}}
  C.free=[];for(let i=0;i<N;i++)for(let j=0;j<N;j++)if(!g[i][j]){if(!seen[i][j])add('rock',i,j);else if(Math.hypot(i+.5-S0[0],j+.5-S0[1])>6)C.free.push([i,j])}
  HM_ON=0;C.ground=Terrain.build(C,'out');HM_ON=1},
 // arrivée : le petit gobelin dépose Lucifer au sommet, puis son nuage repart vers la droite
 afterNew(){this.t=0;this.said=0;this.cl=null;if(!this.cfg.drop)return;const c=this.cl={t:'cloud',x:this.cfg.sum[0]+.5,y:this.cfg.sum[1]+.5,alt:COL_DROP_H,i:0,j:0,h:0,d:0,bd:(x,y)=>{if(this.t<COL_LEAVE_T+2.6)Quete.drawCloud(c,x,y)}};this.place();Carte.objs.push(c)},
 place(){const c=this.cl;c.i=c.x-.5;c.j=c.y-.5;c.d=c.x+c.y+1.5},
 upd(dt){if(!this.cl)return;this.t+=dt;const c=this.cl,u=this.t-COL_LEAVE_T;
  if(u<0){c.x=this.cfg.sum[0]+.5;c.alt=COL_DROP_H*(1-Math.min(1,this.t/.8)*.2)+Math.sin(T*2)*2}
  else{const sp=u*u*10+1.5;c.x+=sp*dt;c.y-=sp*dt;c.alt+=dt*(10+u*30)}
  if(this.t>.2&&!this.said){this.said=1;Quete.say("Le petit gobelin : Voilà, tout en haut. Bonne descente, Lucifer !",[])}
  if(this.t>COL_LEAVE_T-1.2&&this.said==1){this.said=2;Quete.say("Le petit gobelin : Je dois partir, j'ai les boules de cristal à rassembler. Salut !",[])}
  this.place()},
 heroH(){if(!this.cl)return 0;const k=Math.max(0,1-this.t/COL_DROP_T);return COL_DROP_H*k*k}};
