/* ===== NIVEAU 5 « Cîmterremïne » : le monde du dessus, construit d'après le dessin de Mél =====
   Dessin : carte 42x42 vue du dessus (i → droite, j ↓ bas), agrandie ×MT_SC.
   DESSIN.reg : 'c' grande montagne (bleu clair, sommets = points rouges), 'v' montagne (vert) ; DESSIN.riv : '~' rivières et lac (bleu foncé).
   La petite montagne (brun) est un disque ; la grotte (orange) s'ouvre à son sommet et mène au monde du dessous.
   Relief (à la manière des jeux de rôle 2D) : beaucoup d'étages bas, d'une marche (MT_STEP px) chacun ; les parois bloquent le passage.
   On passe d'un étage à l'autre par des échelles ou des escaliers taillés dans la paroi (escaliers là où passe un chemin dessiné).
   Chaque étage est relié au reste par au moins un passage, toujours sur une paroi visible (tournée vers la caméra). */
const MT_N=60,MT_SC=MT_N/42;                       // taille de la carte (cases) ; agrandissement du dessin
const MT_STEP=40;                                   // hauteur d'un étage (px)
const MT_RISE=13;                                   // montée du terrain par case en s'éloignant du bord d'une montagne (px)
const CLOUD_LO=124,CLOUD_HI=172;                    // ceinture de nuages : altitude moyenne des tuiles couvertes (px)
const LOCK_R=7.6,H_LOCK=80,NEST_R=3.4,H_NEST=240;      // zone coupée au pied du nid (rayon en cases, altitude px) ; pilier du nid (rayon, altitude du sommet)
const VOLC_B=[20.5,.6],VOLC_SC=1.3;                    // volcan inaccessible du nord-est : pied (cases, au bord de la carte) et échelle de son dessin
const MT_MIX=[.2,.05,.07,0,.03,.05];               // décor : pin, arbre mort, rocher, (rien), souche, champignon
const Monde={
 // points du dessin (coordonnées de la carte de 42) → cases
 sc(p){return[p[0]*MT_SC,p[1]*MT_SC]},
 summits(){return[[6.5,6.5,330],[8,18.5,330],[4.5,24.5,300],[12.5,35.5,300],[6.5,33.5,280],[35,9,250]].map(([x,y,h])=>[x*MT_SC,y*MT_SC,h])},
 MINE:[31,31.5],MINE_R:6.9,CAVE:[31.6,30.6],
 paths(){const s=p=>p.map(q=>this.sc(q)),ring=[];for(let k=0;k<=40;k++){const a=k/40*Math.PI*2;ring.push([20.5+Math.cos(a)*6.4,21.5+Math.sin(a)*6.2])}
  return[
   s([[17.5,13.5],[16,11.5],[13,10.5],[10,10],[8,8],[6.5,6.5]]),          // sentiers blancs : montent vers les sommets
   s([[15,21.5],[13.5,21.2],[10.5,22],[8,21.5],[6.5,19.5],[8,18.5]]),
   s([[16.5,28.5],[13,28.5],[10.8,28.5],[10.8,31],[9,32.5],[6.5,33.5]]),
   s(ring),                                                                 // chemins gris
   s([[27,15.6],[29,13.5],[31.5,12],[32,9],[31.6,5.5],[31.2,3.8]]),
   s([[17.4,27.6],[17.5,31],[18.5,33],[20.5,34.5]]),
   s([[25.3,25.8],[27.5,27.8],[28.6,28.9]])]}, // jusqu'au premier étage de la petite montagne ; une rampe mène ensuite au sommet
 reg(i,j,c){const x=Math.floor(i/MT_SC),y=Math.floor(j/MT_SC);return x>=0&&y>=0&&x<42&&y<42&&DESSIN.reg[y][x]==c},
 isRiv(i,j){const x=Math.floor((i+.5)/MT_SC),y=Math.floor((j+.5)/MT_SC);return x>=0&&y>=0&&x<42&&y<42&&DESSIN.riv[y][x]=='~'},
 // zone coupée : on n'y entre que par la seconde sortie de la grotte ; le pilier du nid se dresse au milieu
 LOCK:[8.4,32.2],NEST:[7.4,31.05],
 dLock(i,j){const [x,y]=this.sc(this.LOCK);return Math.hypot(i-x,j-y)},
 dNest(i,j){const [x,y]=this.sc(this.NEST);return Math.hypot(i-x,j-y)},
 inLock(i,j){return this.dLock(i+.5,j+.5)<LOCK_R+1.6},
 inMine(i,j){const [cx,cy]=this.sc(this.MINE);return Math.hypot(i-cx,j-cy)<this.MINE_R*MT_SC},
 // distance (cases) de chaque sommet de tuile au bord d'une zone
 dIn(inside){const W=N+1,d=new Float32Array(W*W).fill(1e9);
  for(let i=0;i<=N;i++)for(let j=0;j<=N;j++){let ok=1;for(let a=-1;a<=0;a++)for(let b=-1;b<=0;b++)if(!inside(i+a,j+b))ok=0;if(!ok)d[i*W+j]=0}
  const pass=(rev)=>{for(let u=0;u<=N;u++)for(let v=0;v<=N;v++){const i=rev?N-u:u,j=rev?N-v:v,k=i*W+j;
   for(const [a,b,w] of rev?[[1,0,1],[0,1,1],[1,1,1.25],[-1,1,1.25]]:[[-1,0,1],[0,-1,1],[-1,-1,1.25],[1,-1,1.25]]){const x=i+a,y=j+b;if(x<0||y<0||x>N||y>N)continue;const n=x*W+y;if(d[n]+w<d[k])d[k]=d[n]+w}}};
  for(let it=0;it<3;it++){pass(0);pass(1)}return d},
 // relief brut : terrasses
 terrain(){const W=N+1,T=new Float32Array(W*W),q=MT_STEP,SM=this.summits(),
   dc=this.dIn((i,j)=>this.reg(i,j,'c')&&!this.isRiv(i,j)),dv=this.dIn((i,j)=>this.reg(i,j,'v')&&!this.isRiv(i,j)),dm=this.dIn((i,j)=>this.inMine(i+.5,j+.5)&&!this.isRiv(i,j));
  for(let i=0;i<=N;i++)for(let j=0;j<=N;j++){const k=i*W+j;let h=0;
   for(const d of [dc[k],dv[k]])if(d>0){let pk=0;for(const [x,y,hs] of SM){const dx=Math.abs(i-x),dy=Math.abs(j-y);pk=Math.max(pk,hs-MT_RISE*(Math.max(dx,dy)+.25*Math.min(dx,dy)))}
    const off=q*(1+Math.max(0,Math.min(1,(pk-180)/80)));h=Math.max(h,Math.floor(Math.max(MT_RISE*d,Math.min(pk,MT_RISE*d+off))/q)*q)}
   if(dm[k]>0)h=Math.max(h,dm[k]>4.2?2*q:q);
   {const dl=this.dLock(i,j),dn=this.dNest(i,j);if(dn<NEST_R)h=H_NEST;else if(dl<LOCK_R)h=H_LOCK;else if(dl<LOCK_R+1.3)h=0} // plateau coupé, entouré d'un fossé ; pilier du nid
   T[k]=h}
  // petits pics isolés : supprimés
  for(let it=0;it<3;it++)for(let i=1;i<N;i++)for(let j=1;j<N;j++){const k=i*W+j,nb=[T[k-W],T[k+W],T[k-1],T[k+1]];if(nb.filter(v=>v>=T[k]).length<2)T[k]=Math.max(0,...nb.filter(v=>v<T[k]))}
  return T},
 dense(pts,st){const o=[];for(let k=0;k<pts.length-1;k++){const [x,y]=pts[k],[x2,y2]=pts[k+1],n=Math.max(1,Math.ceil(Math.hypot(x2-x,y2-y)/st));for(let q=0;q<n;q++)o.push([x+(x2-x)*q/n,y+(y2-y)*q/n])}o.push(pts[pts.length-1]);return o},
 // un chemin dessiné devient une rampe : il suit le relief par en dessous, sans jamais dépasser la pente max
 steep(i,j){const W=N+1,h=[HM[i*W+j],HM[(i+1)*W+j],HM[(i+1)*W+j+1],HM[i*W+j+1]];return Math.max(...h)-Math.min(...h)>RELIEF_STEEP},
 tH(i,j){const W=N+1;return(HM[i*W+j]+HM[(i+1)*W+j]+HM[(i+1)*W+j+1]+HM[i*W+j+1])/4},
 walk(i,j){return i>=2&&j>=2&&i<N-2&&j<N-2&&!this.riv[i][j]&&!this.steep(i,j)},
 // composantes de cases praticables (sans compter les ponts : l'eau sépare) ; la n°0 contient l'arrivée
 comps(){const id=new Int32Array(N*N).fill(-1),size=[],sp=this.spawn.map(Math.floor);let n=0;
  const fill=(i0,j0)=>{const c=n++;let s=0;const q=[[i0,j0]];id[i0*N+j0]=c;
   while(q.length){const [i,j]=q.pop();s++;for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const x=i+a,y=j+b;if(x<0||y<0||x>=N||y>=N||id[x*N+y]>=0||!(this.walk(x,y)||this.bridge.has(x*N+y)||this.pass.has(x*N+y)))continue;id[x*N+y]=c;q.push([x,y])}}size.push(s)};
  fill(sp[0],sp[1]);for(let i=0;i<N;i++)for(let j=0;j<N;j++)if(id[i*N+j]<0&&this.walk(i,j))fill(i,j);return{id,size}},
 // Passages (échelle ou escalier) : pour chaque étage isolé, une paroi d'une ou deux marches entre lui et la zone atteinte.
 // Motif sur une ligne : case haute u — paroi c — case basse r, la case basse côté caméra (+i ou +j) pour que la paroi soit visible.
 passages(){const tried=new Set(),ed=(i,j)=>Math.min(i,j,N-1-i,N-1-j);
  for(let it=0;it<200;it++){const {id,size}=this.comps();
   let tgt=-1,th=1e9;for(let c=1;c<size.length;c++){if(size[c]<5||tried.has(c))continue;let h=0;for(let k=0;k<N*N;k++)if(id[k]==c){h=this.tH(k/N|0,k%N);break}if(h<th){th=h;tgt=c}}
   if(tgt<0)break;let best=null,bs=-1e9;
   for(let i=4;i<N-4;i++)for(let j=4;j<N-4;j++){if(!this.steep(i,j)||this.riv[i][j]||this.pass.has(i*N+j))continue;
    if(this.inLock(i,j))continue;
    for(const [a,b,a2] of [[1,0,1],[0,1,1],[-1,0,-1],[0,-1,-1]]){ // la case basse est en (i+a, j+b) ; côté caméra (+i/+j) de préférence : paroi visible
     if(a2<0&&this.inMine(i+.5,j+.5))continue; // vers la mine : escalier toujours sur une paroi vue de face
     const r=[i+a,j+b],u=[i-a,j-b],ir=id[r[0]*N+r[1]],iu=id[u[0]*N+u[1]];
     const up=iu==tgt&&ir==0,down=iu==0&&ir==tgt;if(!up&&!down)continue;
     const hu=this.tH(...u),hr=this.tH(...r),dh=hu-hr;if(dh<MT_STEP*.6||dh>MT_STEP*2+4)continue;
     // la paroi doit être droite (les deux sommets du haut au même niveau, ceux du bas aussi)
     const W=N+1,top=a?[HM[i*W+j],HM[i*W+j+1]]:[HM[i*W+j],HM[(i+1)*W+j]],bot=a?[HM[(i+1)*W+j],HM[(i+1)*W+j+1]]:[HM[i*W+j+1],HM[(i+1)*W+j+1]];
     const straight=Math.abs(top[0]-top[1])<=1&&Math.abs(bot[0]-bot[1])<=1;
     const path=this.onPath(i,j),sc=(path?6:0)+(straight?3:0)+(a2<0?-6:0)-dh/MT_STEP-(ed(i,j)<6?3:0)+R()*.5;if(sc>bs){bs=sc;best={i,j,a,b,hu,hl:hr,kind:path||dh>MT_STEP+4||this.inMine(i+.5,j+.5)?'stairs':'ladder',u,r}}}}
   if(!best){tried.add(tgt);continue}
   this.pass.set(best.i*N+best.j,best)}},
 gen(C){const W=N+1;HM_ON=0;this.spawn=this.sc([21.5,21.5]);
  this.riv=Array.from({length:N},(_,i)=>Array.from({length:N},(_,j)=>this.isRiv(i,j)?1:0));this.bridge=new Set();this.lockd=new Set();
  HM=this.terrain();this.pass=new Map();this.cave=this.caveB=this.climb=null;
  this.PS=this.paths().map(p=>this.dense(p,.25));
  for(let i=0;i<=N;i++)for(let j=0;j<=N;j++){const e=Math.min(i,j,N-i,N-j);if(e<3)HM[i*W+j]=Math.max(0,HM[i*W+j]-(3-e)*60)}
  this.bridges();this.passages();this.bridges();this.passages();
  HM_ON=1;Relief.init();for(const t of Relief.tiles)if(t.steep&&this.riv[t.i][t.j])t.wf=1; // cascades
  const g=C.g=Array.from({length:N},()=>Array(N).fill(0)),O=C.objs=[],L=C.locs=[],riv=this.riv;
  const add=(t,i,j,b=1)=>{O.push({t,i,j,h:R(),d:i+j+1});if(b)g[i][j]=1},ed=(i,j)=>Math.min(i,j,N-1-i,N-1-j);
  for(let i=0;i<N;i++)for(let j=0;j<N;j++)if((Relief.cliff[i*N+j]||riv[i][j])&&!this.bridge.has(i*N+j)&&!this.pass.has(i*N+j))g[i][j]=1;
  for(let i=0;i<N;i++)for(let j=0;j<N;j++){const e=ed(i,j);if(!g[i][j]&&(e<2||e<4&&R()<.5))add(R()<.85?'pine':'dead',i,j)}
  // chemins (dessinés + rampes ajoutées) peints en terre ; les arbres s'en écartent
  C.trails=this.PS.map(p=>this.dense(p,PATH_STEP));const pm=Array.from({length:N},()=>Array(N).fill(0));
  for(const pts of C.trails)for(const [x,y] of pts)for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const i=Math.floor(x)+a,j=Math.floor(y)+b;if(i>=0&&j>=0&&i<N&&j<N&&Math.hypot(i+.5-x,j+.5-y)<PATH_CLEAR+.5)pm[i][j]=1}
  // échelles et escaliers : dessinés sur la paroi ; leurs deux bouts restent dégagés
  for(const p of this.pass.values()){for(const [x,y] of [p.u,p.r,[p.i,p.j]])pm[x][y]=1;O.push({t:'pass',i:p.i,j:p.j,h:0,d:p.i+p.j+.6,bd:()=>this.drawPass(p)})}
  // panneau au pied des escaliers qui montent vers l'entrée de la mine
  this.mineSigns=[];for(const p of this.pass.values()){if(!this.inMine(p.i+.5,p.j+.5)||p.hl>MT_STEP*.5)continue;const s=[p.r[0]+p.a+p.b,p.r[1]+p.b+p.a];
   {const e=[p.r[0]+.5,p.r[1]+.5];let bp=null,bd=9;for(const pts of C.trails)for(const q of pts){const d=Math.hypot(q[0]-e[0],q[1]-e[1]);if(d<bd&&d>1.5){bd=d;bp=q}} // chemin de terre jusqu'au pied de l'escalier
    if(bp){const seg=this.dense([bp,e],PATH_STEP);if(seg.every(([x,y])=>this.walk(Math.floor(x),Math.floor(y)))){C.trails.push(seg);for(const [x,y] of seg)pm[Math.floor(x)][Math.floor(y)]=1}}}
   if(s[0]<N&&s[1]<N&&this.walk(...s)&&!g[s[0]][s[1]]&&!pm[s[0]][s[1]]){const o={t:'sign',i:s[0],j:s[1],h:0,d:s[0]+s[1]+1,kind:1,txt:-1,read:0,talk:()=>['h',"↑ Mines vertes — Kräkfosskreux, le village des gobelins. Prends l'escalier de pierre."]};O.push(o);g[s[0]][s[1]]=1;this.mineSigns.push(o)}}
  this.place(C,g,O,L,pm);
  const sp=this.spawn,cc=this.comps(),reach0=cc.id.map(v=>v==0?1:0);
  for(let i=0;i<N;i++)for(let j=0;j<N;j++){if(g[i][j]||pm[i][j]||ed(i,j)<4||Math.hypot(i+.5-sp[0],j+.5-sp[1])<6||this.nearRiv(i,j)||this.dNest(i+.5,j+.5)<NEST_R+.6)continue;
   const hv=this.tH(i,j),r=hv>1?R()*(1+hv/60):R();let acc=0;for(let k=0;k<6;k++){acc+=MT_MIX[k];if(r<acc){add(MIX_TYPES[k],i,j,k<5?1:0);break}}}
  // devant les escaliers de la mine : pas d'arbres entre eux et la caméra (on doit bien les voir)
  for(const p of this.pass.values()){if(!this.inMine(p.i+.5,p.j+.5))continue;for(let k=O.length-1;k>=0;k--){const t=O[k];if((t.t=='pine'||t.t=='dead'||MIX_TYPES.includes(t.t)&&!t.bd)&&t.i+t.j>=p.i+p.j-2&&Math.hypot(t.i-p.i,t.j-p.j)<5){g[t.i][t.j]=0;O.splice(k,1)}}}
  // zone atteignable depuis l'arrivée. Un arbre ne doit jamais couper un passage : on retire ceux qui bouchent une rampe ou un col
  const flood=()=>{const s=Array.from({length:N},()=>Array(N).fill(0)),q=[[sp[0]|0,sp[1]|0]].concat(this.caveB?[this.caveB.r]:[]);for(const [a,b] of q)s[a][b]=1;
   while(q.length){const [i,j]=q.pop();for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const x=i+a,y=j+b;if(!C.bl(x,y)&&!s[x][y]){s[x][y]=1;q.push([x,y])}}}return s};
  let seen=flood();
  const tree=new Map();for(const o of O)if(!o.bd&&o.t!='loc'&&MIX_TYPES.includes(o.t))tree.set(o.i*N+o.j,o);
  for(let it=0;it<80;it++){let lost=-1;for(let k=0;k<N*N&&lost<0;k++){const i=k/N|0,j=k%N;if(reach0[k]&&!seen[i][j]&&!g[i][j])lost=k}
   if(lost<0)break;
   // plus court chemin (en ignorant les arbres) de la zone perdue jusqu'à la zone atteinte ; on dégage les arbres sur ce chemin
   const from=new Int32Array(N*N).fill(-2),q=[lost];from[lost]=-1;let hit=-1;
   for(let h=0;h<q.length&&hit<0;h++){const k=q[h],i=k/N|0,j=k%N;for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const x=i+a,y=j+b,n=x*N+y;if(x<0||y<0||x>=N||y>=N||from[n]!=-2||!reach0[n])continue;if(g[x][y]&&!tree.has(n))continue;from[n]=k;if(seen[x][y]){hit=n;break}q.push(n)}}
   if(hit<0){reach0[lost]=0;continue}
   const rm=new Set();for(let k=hit;k>=0;k=from[k]){const o=tree.get(k);if(o){rm.add(o);tree.delete(k);g[o.i][o.j]=0}}
   {const keep=O.filter(o=>!rm.has(o));O.length=0;O.push(...keep)}seen=flood()}
  C.free=[];for(let i=0;i<N;i++)for(let j=0;j<N;j++)if(!g[i][j]){if(!seen[i][j]){if(!this.inLock(i,j))add('rock',i,j)}else if(Math.hypot(i+.5-sp[0],j+.5-sp[1])>5)C.free.push([i,j])}
  HM_ON=0;C.ground=Terrain.build(C,'out');this.paintWater(C.ground);HM_ON=1},
 // volcan du nord-est : décor posé derrière la forêt du bord (jamais atteignable). Sa lueur reste visible dans le noir (voir Quete.glow).
 // i, j servent seulement à décider s'il est à l'écran : ils visent le milieu du dessin, alors que bd le dessine depuis son pied.
 mkVolcano(){const [bi,bj]=VOLC_B;this.volc={t:'volc',i:bi-6.4,j:bj-6.4,h:0,d:bi+bj+.5,bd:()=>{const [x,y]=P(bi,bj);VolcanArt.drawMap(x,y,VOLC_SC,Quete.volK(),T)}};Carte.objs.push(this.volc)},
 // échelle (bois) ou escalier (pierre) de la paroi c : du milieu du bord haut au milieu du bord bas, en coordonnées écran
 drawPass(p){if(p.kind=='stairs'&&this.inMine(p.i+.5,p.j+.5))return this.drawEarth(p);const sc=(x,y,h)=>[(x-y)*32+OX,(x+y)*16-h],{i,j,a,b,hu,hl}=p,A=a?sc(a>0?i:i+1,j+.5,hu):sc(i+.5,b>0?j:j+1,hu),B=a?sc(a>0?i+1:i,j+.5,hl):sc(i+.5,b>0?j+1:j,hl),
   L=Math.hypot(B[0]-A[0],B[1]-A[1]),ux=(B[0]-A[0])/L,uy=(B[1]-A[1])/L,px=a?.9:-.9,py=.45;
  if(p.kind=='ladder'){const w=7;X.lineCap='round';
   X.strokeStyle='rgba(0,0,0,.45)';X.lineWidth=3;for(const s of [-w,w]){X.beginPath();X.moveTo(A[0]+px*s+1,A[1]+py*s+2);X.lineTo(B[0]+px*s+1,B[1]+py*s+2);X.stroke()}
   X.strokeStyle='#8a5e34';X.lineWidth=2.5;for(const s of [-w,w]){X.beginPath();X.moveTo(A[0]+px*s,A[1]+py*s-4);X.lineTo(B[0]+px*s,B[1]+py*s);X.stroke()}
   X.strokeStyle='#b07a44';X.lineWidth=2;for(let t=5;t<L-2;t+=6){const x=A[0]+ux*t,y=A[1]+uy*t;X.beginPath();X.moveTo(x-px*w,y-py*w);X.lineTo(x+px*w,y+py*w);X.stroke()}}
  else{ // escalier taillé dans la roche : marches (dessus clair, contremarche sombre) entre deux murets de pierre ; il déborde un peu sur les replats
   const w=19,E0=-.3,E1=1.3,Ag=a?sc(a>0?i:i+1,j+.5,0):sc(i+.5,b>0?j:j+1,0),Bg=a?sc(a>0?i+1:i,j+.5,0):sc(i+.5,b>0?j+1:j,0),gx=Bg[0]-Ag[0],gy=Bg[1]-Ag[1],dz=hu-hl,n=Math.max(5,Math.round(dz/6)),
    pt=(t,s,h)=>[Ag[0]+gx*t+px*s,Ag[1]+gy*t+py*s-h],poly=(c,...q)=>{X.fillStyle=c;X.beginPath();q.forEach((p,k)=>k?X.lineTo(...p):X.moveTo(...p));X.closePath();X.fill()},tt=k=>E0+(E1-E0)*k/n;
   poly('rgba(0,0,0,.4)',pt(E0,-w-4,hu),pt(E0,w+4,hu),pt(E1,w+6,hl-3),pt(E1,-w-6,hl-3));
   X.lineWidth=1;X.strokeStyle='rgba(30,24,20,.7)';
   for(let k=0;k<n;k++){const t0=tt(k),t1=tt(k+1),h0=hu-dz*k/n,h1=hu-dz*(k+1)/n,v=hash2(i*7+k,j,5)*14;
    poly('rgb('+(176+v)+','+(168+v)+','+(152+v)+')',pt(t0,-w,h0),pt(t0,w,h0),pt(t1,w,h0),pt(t1,-w,h0)); // dessus de la marche
    poly('rgb('+(96+v)+','+(88+v)+','+(82+v)+')',pt(t1,-w,h0),pt(t1,w,h0),pt(t1,w,h1),pt(t1,-w,h1));     // contremarche
    X.beginPath();X.moveTo(...pt(t1,-w,h0));X.lineTo(...pt(t1,w,h0));X.stroke();
    X.fillStyle='rgba(255,250,235,.45)';X.beginPath();X.moveTo(...pt(t0,-w,h0));X.lineTo(...pt(t0,w,h0));X.lineTo(...pt(t0+.03,w,h0));X.lineTo(...pt(t0+.03,-w,h0));X.fill();
    if(hash2(i+k,j*3,8)>.55){X.fillStyle='rgba(96,130,74,.9)';const p=pt((t0+t1)/2,(hash2(k,i,2)-.5)*w*1.6,h0);X.fillRect(p[0]-2,p[1]-2,4,2)}}
   for(const s of [-1,1]){const o=s*(w+4); // murets : gros blocs le long des marches
    poly(s<0?'#7a746c':'#625c56',pt(E0,o-4,hu+8),pt(E0,o+4,hu+8),pt(E1,o+4,hl+8),pt(E1,o-4,hl+8));
    for(let k=0;k<=n;k+=2){const t=tt(k),h=hu-dz*k/n+8;poly(k%4?'#8a847c':'#968f86',pt(t,o-5,h+4),pt(t,o+5,h+4),pt(Math.min(E1,t+.2),o+5,h-2),pt(Math.min(E1,t+.2),o-5,h-2))}}}},
 // montée de terre de la petite montagne (mine des gobelins) : rampe creusée dans la paroi, marches taillées dans la terre, talus et touffes d'herbe sur les bords
 drawEarth(p){const sc=(x,y,h)=>[(x-y)*32+OX,(x+y)*16-h],{i,j,a,b,hu,hl}=p,px=a?.9:-.9,py=.45,dz=hu-hl,w=27,E0=-.3,E1=1.35,n=Math.max(4,Math.round(dz/9)),
   Ag=a?sc(a>0?i:i+1,j+.5,0):sc(i+.5,b>0?j:j+1,0),Bg=a?sc(a>0?i+1:i,j+.5,0):sc(i+.5,b>0?j+1:j,0),gx=Bg[0]-Ag[0],gy=Bg[1]-Ag[1],
   pt=(t,s,h)=>[Ag[0]+gx*t+px*s,Ag[1]+gy*t+py*s-h],poly=(c,...q)=>{X.fillStyle=c;X.beginPath();q.forEach((v,k)=>k?X.lineTo(...v):X.moveTo(...v));X.closePath();X.fill()},tt=k=>E0+(E1-E0)*k/n,hh=k=>hu-dz*k/n,rr=(u,v,s)=>hash2(i*13+u,j*7+v,s);
  // tranchée : ombre sur la paroi autour de la rampe, puis talus de terre de chaque côté
  poly('rgba(14,8,4,.28)',pt(E0,-w-6,hu+4),pt(E0,w+6,hu+4),pt(E1,w+7,hl-2),pt(E1,-w-7,hl-2));
  for(const s of [-1,1]){const o=s*(w+2);poly('#4a3523',pt(E0,o,hu+9),pt(E0,o+s*7,hu+9),pt(E1,o+s*7,hl+8),pt(E1,o,hl+8));
   poly('#68492f',pt(E0,o,hu+9),pt(E0,o+s*2.5,hu+9),pt(E1,o+s*2.5,hl+8),pt(E1,o,hl+8));
   for(let k=0;k<=n;k++){const t=tt(k),h=hh(k)+8,q=pt(t,o+s*3,h),r=2.5+rr(k,s,1)*2.5; // mottes de terre le long du talus
    X.fillStyle=rr(k,s,2)<.5?'#5a4029':'#7a5a3a';X.beginPath();X.ellipse(q[0],q[1],r+1,r*.7,0,0,7);X.fill();
    if(rr(k,s,3)>.35){X.strokeStyle=rr(k,s,4)<.5?'#4b6a3a':'#6a8a4a';X.lineWidth=1.2;for(let m=-1;m<=1;m++){X.beginPath();X.moveTo(q[0]+m*1.8,q[1]-r*.4);X.lineTo(q[0]+m*2.4+(rr(k,m,5)-.5)*2,q[1]-r*.4-3-rr(k,m,6)*3);X.stroke()}}}}
  // marches creusées : dessus de terre tassée, contremarche sombre, bord avant arrondi en mottes, grains de terre et cailloux (pas de lignes droites : ça ferait « planches »)
  for(let k=0;k<n;k++){const t0=tt(k),t1=tt(k+1),h0=hh(k),h1=hh(k+1),v=rr(k,0,7)*16,wo=w-1+rr(k,1,8)*2;
   poly('rgb('+(176+v|0)+','+(128+v*.8|0)+','+(84+v*.5|0)+')',pt(t0,-wo,h0),pt(t0,wo,h0),pt(t1,wo,h0),pt(t1,-wo,h0));
   poly('rgba(110,74,44,.4)',pt(t0+.02,-w*.35,h0),pt(t0+.02,w*.35,h0),pt(t1,w*.35,h0),pt(t1,-w*.35,h0)); // centre usé par les pas
   poly('rgb('+(100+v*.6|0)+','+(66+v*.5|0)+','+(40+v*.3|0)+')',pt(t1,-wo,h0),pt(t1,wo,h0),pt(t1,wo,h1),pt(t1,-wo,h1));
   for(let m=0;m<10;m++){const s=(rr(k,m,20)-.5)*2*(wo-2),tq=t0+(t1-t0)*rr(k,m,21),q=pt(tq,s,h0),dk=rr(k,m,22)<.55; // grains
    X.fillStyle=dk?'rgba(70,44,26,.55)':'rgba(222,178,124,.55)';X.fillRect(q[0],q[1],1.5,1.5)}
   for(let m=0;m<6;m++){const s=(rr(k,m,23)-.5)*2*(wo-3),q=pt(t1,s,h0-(h0-h1)*(.2+.6*rr(k,m,24)));X.fillStyle='rgba(54,34,20,.5)';X.fillRect(q[0],q[1],2,1.5)} // éclats sur la contremarche
   for(let m=-wo+2;m<wo;m+=4.5){const q=pt(t0,m+(rr(k,m|0,25)-.5)*2,h0),r=2.3+rr(k,m|0,26)*1.6;X.fillStyle='rgba(60,38,22,.45)';X.beginPath();X.ellipse(q[0],q[1]+1.5,r+1,r*.6,0,0,7);X.fill();X.fillStyle='rgb('+(190+v|0)+','+(142+v*.8|0)+','+(96+v*.5|0)+')';X.beginPath();X.ellipse(q[0],q[1],r+.5,r*.62,0,0,7);X.fill()} // lèvre arrondie de la marche
   if(rr(k,2,10)>.5){const q=pt((t0+t1)/2,(rr(k,3,11)-.5)*w*1.4,h0),r=1.4+rr(k,4,12)*1.5;X.fillStyle='rgba(0,0,0,.3)';X.beginPath();X.ellipse(q[0]+1,q[1]+1,r*1.3,r*.7,0,0,7);X.fill();X.fillStyle=rr(k,5,13)<.5?'#8a8278':'#a49a8c';X.beginPath();X.ellipse(q[0],q[1],r*1.3,r*.8,0,0,7);X.fill()}}
  // haut : lèvre de terre et herbe qui retombe ; bas : terre éboulée en éventail
  for(let s=-w;s<=w;s+=3){const q=pt(E0+.04,s,hu);X.strokeStyle=rr(s|0,0,14)<.5?'#4b6a3a':'#6a8a4a';X.lineWidth=1.3;X.beginPath();X.moveTo(q[0],q[1]);X.lineTo(q[0]+(rr(s|0,1,15)-.5)*2,q[1]-3-rr(s|0,2,16)*4);X.stroke()}
  {const q=pt(E1,0,hl);X.fillStyle='rgba(120,88,56,.55)';X.beginPath();X.ellipse(q[0],q[1]+3,w+8,6,0,0,7);X.fill();X.fillStyle='rgba(160,124,84,.35)';X.beginPath();X.ellipse(q[0],q[1]+2,w*.6,3.5,0,0,7);X.fill()}},
 nearRiv(i,j){for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const x=i+a,y=j+b;if(x>=0&&y>=0&&x<N&&y<N&&this.riv[x][y])return 1}return 0},
 // ponts : une zone de terre coupée de l'arrivée par l'eau reçoit un pont au plus court (de préférence sur un chemin)
 bridges(){const K=(i,j)=>i*N+j,riv=this.riv;this.br=this.br||[];
  for(let it=0;it<16;it++){const {id,size}=this.comps();const dist=new Float32Array(N*N).fill(1e9),from=new Int32Array(N*N).fill(-1),open=[];
   for(let k=0;k<N*N;k++)if(id[k]==0){dist[k]=0;open.push(k)}
   let goal=-1;while(open.length){let bi=0;for(let k=1;k<open.length;k++)if(dist[open[k]]<dist[open[bi]])bi=k;const cur=open.splice(bi,1)[0],ci=cur/N|0,cj=cur%N;
    if(id[cur]>0&&size[id[cur]]>=12){goal=cur;break}
    for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const x=ci+a,y=cj+b;if(x<2||y<2||x>=N-2||y>=N-2)continue;const n=K(x,y);let w;
     if(riv[x][y]&&!this.steep(x,y))w=this.onPath(x,y)?.5:1;else if(id[n]>0)w=0;else continue;
     if(id[n]==0)continue;if(dist[cur]+w<dist[n]){dist[n]=dist[cur]+w;from[n]=cur;open.push(n)}}}
   if(goal<0||dist[goal]>4)break;
   for(let k=from[goal];k>=0&&id[k]!=0;k=from[k]){const i=k/N|0,j=k%N;if(riv[i][j]&&!this.bridge.has(k)){this.bridge.add(k);this.br.push([i,j])}}}},
 onPath(i,j){for(const p of this.PS)for(const [x,y] of p)if(Math.abs(x-i-.5)<.7&&Math.abs(y-j-.5)<.7)return 1;return 0},
 // eau et ponts peints sur le sol pré-rendu
 paintWater(G){const c=G.getContext('2d'),w=G.width,h=G.height,riv=this.riv,br=this.bridge;
  const f=(x,y)=>{const i=x-.5,j=y-.5,a=Math.floor(i),b=Math.floor(j),fa=i-a,fb=j-b,v=(p,q)=>p>=0&&q>=0&&p<N&&q<N&&riv[p][q]?1:0;
   return(v(a,b)*(1-fa)+v(a+1,b)*fa)*(1-fb)+(v(a,b+1)*(1-fa)+v(a+1,b+1)*fa)*fb};
  const im=c.getImageData(0,0,w,h),d=im.data;
  for(let py=0;py<h;py++)for(let px=0;px<w;px++){const u=(px-OX)/32,v=py/16,x=(v+u)/2,y=(v-u)/2;if(x<0||y<0||x>=N||y>=N)continue;const r=f(x,y);
   {const ti=x|0,tj=y|0,hv=this.tH(ti,tj);if(hv>1&&!Relief.cliff[ti*N+tj]){const k=(py*w+px)*4,a=Math.min(.3,hv/560);d[k]+=(205-d[k])*a;d[k+1]+=(212-d[k+1])*a;d[k+2]+=(232-d[k+2])*a}} // altitude : sol plus clair (roche, neige)
   if(r<.3)continue;
   const k=(py*w+px)*4,n=hash2(px>>1,py>>1,3);
   if(r<.46){const t=.45;d[k]=d[k]*t+30*(1-t);d[k+1]=d[k+1]*t+34*(1-t);d[k+2]=d[k+2]*t+40*(1-t);continue}
   const deep=Math.min(1,(r-.46)/.4),wv=Math.sin(px*.21+py*.47)*.5+.5;
   d[k]=18+10*(1-deep)+n*8;d[k+1]=46+22*(1-deep)+n*10;d[k+2]=84+30*(1-deep)+n*12;
   if(wv>.93&&n>.6){d[k]=120;d[k+1]=165;d[k+2]=210}}
  c.putImageData(im,0,0);
  // cailloux au pied des parois, touffes d'herbe au bord du haut : le sol n'est plus nu le long des falaises
  const iso=(x,y)=>[(x-y)*32+OX,(x+y)*16],rs=seeded(77);
  for(const t of Relief.tiles){if(!t.steep||this.riv[t.i][t.j])continue;for(const [a,b] of [[1,0],[0,1],[-1,0],[0,-1]]){const x=t.i+a,y=t.j+b;if(x<1||y<1||x>=N-1||y>=N-1||Relief.cliff[x*N+y]||this.riv[x][y])continue;
    const low=this.tH(x,y)<t.mn+4,ex=t.i+.5+a*.62,ey=t.j+.5+b*.62;
    for(let k=0;k<(low?3:4);k++){const px=ex+(rs()-.5)*(b?.9:.35)+a*rs()*.35,py=ey+(rs()-.5)*(a?.9:.35)+b*rs()*.35,[sx,sy]=iso(px,py);
     if(low){const r=1.5+rs()*3;c.fillStyle='rgba(0,0,0,.35)';c.beginPath();c.ellipse(sx+1,sy+1,r*1.3,r*.8,0,0,7);c.fill();c.fillStyle=rs()<.5?'#6e6660':'#857c72';c.beginPath();c.ellipse(sx,sy,r*1.3,r*.8,0,0,7);c.fill();c.fillStyle='rgba(220,210,195,.35)';c.fillRect(sx-r*.6,sy-r*.5,r*.8,1)}
     else{c.strokeStyle=rs()<.5?'#4b6a45':'#6b8a58';c.lineWidth=1.3;for(let n=0;n<4;n++){c.beginPath();c.moveTo(sx+n*1.5-2,sy);c.lineTo(sx+n*1.5-2+(rs()-.5)*3,sy-3-rs()*4);c.stroke()}}}}}
  for(const cv of [this.cave,this.caveB])if(cv){const {a,b,r}=cv,iso=(x,y)=>[(x-y)*32+OX,(x+y)*16],A=[r[0]+.5-a*.4,r[1]+.5-b*.4],B=[r[0]+.5+a*3.5,r[1]+.5+b*3.5];c.lineCap='round';
   c.strokeStyle='#2a1c12';c.lineWidth=4;for(let t=0;t<=1;t+=.08){const x=A[0]+(B[0]-A[0])*t,y=A[1]+(B[1]-A[1])*t;c.beginPath();c.moveTo(...iso(x-b*.4,y-a*.4));c.lineTo(...iso(x+b*.4,y+a*.4));c.stroke()}
   c.strokeStyle='#8a8796';c.lineWidth=2;for(const s of [-.27,.27]){c.beginPath();c.moveTo(...iso(A[0]+b*s,A[1]+a*s));c.lineTo(...iso(B[0]+b*s,B[1]+a*s));c.stroke()}}
  for(const [i,j] of this.br){const q=[[i,j],[i+1,j],[i+1,j+1],[i,j+1]].map(([a,b])=>[(a-b)*32+OX,(a+b)*16]);
   c.fillStyle='#3a2616';c.beginPath();q.forEach(([a,b],k)=>k?c.lineTo(a,b):c.moveTo(a,b));c.closePath();c.fill();
   for(let t=.1;t<1;t+=.2){const A=[(i+t-j)*32+OX,(i+t+j)*16],B=[(i+t-j-1)*32+OX,(i+t+j+1)*16];c.strokeStyle=t*10%4<2?'#7a5330':'#6a4628';c.lineWidth=5;c.beginPath();c.moveTo(...A);c.lineTo(...B);c.stroke()}
   c.strokeStyle='rgba(0,0,0,.35)';c.lineWidth=1;c.beginPath();q.forEach(([a,b],k)=>k?c.lineTo(a,b):c.moveTo(a,b));c.closePath();c.stroke()}},
 flatAt(i,j,w,h){const W=N+1,h0=HM[i*W+j];for(let a=0;a<=w;a++)for(let b=0;b<=h;b++)if(i+a>N||j+b>N||Math.abs(HM[(i+a)*W+j+b]-h0)>.5)return false;return true},
 // lieux : ceux du niveau, posés sur des replats atteignables (en plaine comme en altitude) + l'entrée de la grotte
 place(C,g,O,L,pm){
  const ok=(i,j)=>{for(let a=-1;a<3;a++)for(let b=-1;b<4;b++){const x=i+a,y=j+b;if(x<3||y<3||x>N-4||y>N-4||g[x][y]||this.riv[x][y])return false}return this.flatAt(i,j,2,3)};
  const mk=(k,name,i,j)=>{const l={t:'loc',k,name,i,j,d:i+j+2,found:0,w:k=='cabane'?P(i+2,j+1.1,17):k=='tour'?P(i+1.7,j+1,60):null};L.push(l);O.push(l);for(let a=0;a<2;a++)for(let b=0;b<2;b++)g[i+a][j+b]=1;return l};
  // une paroi droite, tournée vers la caméra (case basse r en +i ou +j), choisie par sc(i,j,hu,hl,r) (null = refusée)
  const W=N+1,face=sc=>{let best=null,bs=-1e9;for(const t of Relief.tiles){if(!t.steep||this.riv[t.i][t.j]||this.pass.has(t.i*N+t.j))continue;const i=t.i,j=t.j;
    for(const [a,b] of [[1,0],[0,1]]){const r=[i+a,j+b],u=[i-a,j-b];if(r[0]>=N-3||r[1]>=N-3||g[r[0]][r[1]]||!this.walk(...r))continue;
     const top=a?[HM[i*W+j],HM[i*W+j+1]]:[HM[i*W+j],HM[(i+1)*W+j]],bot=a?[HM[(i+1)*W+j],HM[(i+1)*W+j+1]]:[HM[i*W+j+1],HM[(i+1)*W+j+1]];
     if(Math.abs(top[0]-top[1])>1||Math.abs(bot[0]-bot[1])>1||top[0]-bot[0]<MT_STEP*.8)continue;
     const s=sc(i,j,top[0],bot[0],r,u);if(s!=null&&s>bs){bs=s;best={i,j,a,b,hu:top[0],hl:bot[0],r}}}}return best};
  const mouth=(f,key)=>{const {i,j,a,b,r}=f;Object.assign(f,{door:[r[0],r[1]+.5],back:[r[0]+.5+a*1.2,r[1]+.5+b*1.2]});this[key]=f;
   O.push({t:'cave',i,j,h:0,d:i+j+.65,bd:()=>Grotte.drawMouth(f)});for(let k=0;k<=3;k++){const x=r[0]+a*k,y=r[1]+b*k;if(x<N&&y<N)pm[x][y]=1}};
  // entrée de la mine : dans une paroi de la petite montagne, atteignable depuis l'arrivée, la plus haute possible
  const cc0=this.comps(),[cx,cy]=this.sc(this.CAVE);
  const fa=face((i,j,hu,hl,r,u)=>this.inMine(i+.5,j+.5)&&cc0.id[r[0]*N+r[1]]==0&&this.walk(...u)?hu-Math.hypot(i-cx,j-cy)*6:null);if(fa)mouth(fa,'cave');
  // seconde sortie de la grotte : au pied du pilier du nid, dans la zone coupée ; et, à côté, l'endroit où planter le bâton
  const onLock=(r)=>this.dLock(r[0]+.5,r[1]+.5)<LOCK_R-.5&&Math.abs(this.tH(...r)-H_LOCK)<1;
  const fb=face((i,j,hu,hl,r)=>this.dNest(i+.5,j+.5)<NEST_R+1.2&&onLock(r)&&hu>=H_NEST-1?R():null);if(fb)mouth(fb,'caveB');
  const fc=fb&&face((i,j,hu,hl,r)=>this.dNest(i+.5,j+.5)<NEST_R+1.2&&onLock(r)&&hu>=H_NEST-1&&Math.hypot(i-fb.i,j-fb.j)>3.5?-Math.abs(Math.hypot(i-fb.i,j-fb.j)-5):null);
  if(fc){const [nx,ny]=this.sc(this.NEST);this.climb=Object.assign(fc,{spot:[fc.r[0]+.5,fc.r[1]+.5],top:[nx,ny]});pm[fc.r[0]][fc.r[1]]=1;
   O.push({t:'climb',i:fc.r[0],j:fc.r[1],h:0,d:fc.r[0]+fc.r[1]+.2,bd:(x,y)=>Quete.drawClimb(x,y)})}
  // lieux du niveau : sur des replats atteignables (en plaine comme en altitude), le plus loin possible les uns des autres
  const cand=[];for(let i=3;i<N-4;i++)for(let j=3;j<N-4;j++)if(ok(i,j)&&!this.inLock(i,j)&&![0,1,2].some(b=>pm[i][j+b]||pm[i+1][j+b])&&Math.hypot(i+1-this.spawn[0],j+1-this.spawn[1])>8)cand.push([i,j]);
  const taken=[this.cave?[this.cave.i,this.cave.j]:[0,0],[this.spawn[0]-1,this.spawn[1]-1]];
  for(const [k,name] of Jeu.locs()){let bb=null,bs=-1;for(let t=0;t<400&&cand.length;t++){const [i,j]=cand[R()*cand.length|0];if(!ok(i,j))continue;
    const dmin=Math.min(...taken.map(([a,b])=>Math.hypot(a-i,b-j)));const sc=dmin+this.tH(i,j)/20+R()*3;if(dmin>7&&sc>bs){bs=sc;bb=[i,j]}}
   if(bb){mk(k,name,bb[0],bb[1]);taken.push(bb)}}}};
