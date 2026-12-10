/* ===== CHAPITRE 2 « LES RUINES OUBLIÉES » REFAIT D'APRÈS LE DESSIN DE MÉL (v30) =====
   Carte 50x50, cases (i, j) : i vers la DROITE, j vers le BAS sur la vue du dessus (coin haut de l'écran = case 0,0).
   Relief (brun sur le dessin) : colline boisée du nord (2 étages : RN_LV puis 2*RN_LV), plateau de l'est, plateau du sud.
   Passages : escaliers taillés et échelles sur les parois vues de face (colline, plateau est) ; rampes de terre en pente douce
   pour le plateau du sud (ses parois tournent le dos à la caméra). Tout est atteignable à pied : vérifié par parcours (BFS).
   Départ : Lucifer sort du grand arbre creux de l'ouest (point rouge) ; RN_LINK = place réservée au caméo (point jaune), rien n'y est dessiné.
   Centre : cercle de pierres levées, dalle gravée scellée au milieu (entrée à indice, à définir). */
const RN_LV=40;                                         // hauteur d'un étage (px)
const RN_HILL=[[4,4,11.5,RN_LV],[7.2,7.2,4.3,2*RN_LV]];  // colline du nord : disques [ci, cj, rayon, hauteur]
const RN_EAST=[[22,0],[25,4],[29,9],[33,11.5],[37,12.5],[43,13.2],[50,13.2],[50,0]];          // plateau de l'est (polygone)
const RN_SOUTH=[[34,50],[33,41],[31.5,34],[33.5,29.5],[39,28.2],[45,30.2],[50,33.5],[50,50]]; // plateau du sud (polygone)
// rampes du plateau du sud : [i0, i1, j0, j1, axe 'i'|'j'] ; la rampe monte vers +axe sur 2 cases (13 px, 27 px), bord du plateau redressé
const RN_RAMPS=[[30,32,31,32,'i'],[45,46,28,29,'j']];
const RN_CIRCLE=[22.5,22.5],RN_RING=5.2,RN_PATH_R=7.4;  // cercle de pierres : centre, rayon des pierres, rayon du chemin qui en fait le tour
const RN_TREE=[2,43],RN_TREE_AX=250,RN_TREE_AY=490; // ancre de l'image de l'arbre (pied du tronc)                                   // grand arbre creux : case (ai, aj) ; Lucifer sort vers +i (point rouge)
const RN_LINK=[6.5,44.5];                               // point jaune : place réservée au caméo de l'animation d'ouverture (à venir)
const RN_OBELISK=[17.5,6.5];                            // obélisque de cristal violet et son petit cercle
const RN_STREAM=[[8.6,11.2],[9.6,13.6],[11.5,15.4],[14,16.3],[16.6,15.6],[18.4,13.6]],RN_POND=[19.6,12.1,1.8]; // ruisseau (source sur la colline, cascade) et mare
// lieux : [nom, type, i, j] (12, comme avant)
const RN_LOCS=[['Tour du Guetteur','tour',6,6],['Cabane Oubliée','cabane',32,4],['Crypte des Cendres','crypte',23,10],['Ruines du Cloître','ruine',37,17],
 ['Cabane du Bûcheron','cabane',8,28],['Cabane des Corbeaux','cabane',4,33],['Crypte du Silence','crypte',6,20],['Ruines Muettes','ruine',15,34],
 ['Cabane du Veilleur','cabane',36,35],['Crypte Noyée','crypte',43,33],['Tour Fendue','tour',42,41],['Ruines de Vaelmor','ruine',25,38]];
// chemins : listes de points ; 'ring' = tour du cercle ; les accès aux escaliers et échelles sont ajoutés automatiquement
const RN_PATHS=[
 [[5.5,43.5],[8.5,41],[12,37.5],[15.5,33.5],[17.5,29.5]],          // arbre → cercle (ouest-sud)
 [[16.6,35.5],[15.5,33.5]],                                         // ruines muettes
 [[15.6,22.5],[12,23],[9,23.5],[7,22.5]],                           // cercle → crypte du silence
 [[12,23],[10,27],[9,30]],                                          // → cabane du bûcheron
 [[9,30],[6.5,33],[5,35]],                                          // → cabane des corbeaux
 [[17.3,17.3],[16,15.7],[15.2,12.5],[16,9.5],[17.5,8.6]],           // cercle → pont → obélisque
 [[22.5,15.1],[23,13.5],[24,12.2]],                                 // cercle → crypte des cendres
 [[29.9,22.5],[33,20.5],[36,19.5],[38,19]],                         // cercle → ruines du cloître
 [[38,19],[42,17],[44,15.5]],                                       // → escalier du plateau est
 [[44,12],[41,9],[37,7],[34,6.5]],                                  // plateau est → cabane oubliée
 [[27.7,27.7],[29,30],[29.6,31.5],[33.5,31.5],[36,33],[37,36.5]],  // cercle → rampe sud → cabane du veilleur
 [[36,33],[40,33],[43,34.6]],                                       // → crypte noyée
 [[37,36.5],[40,39],[43,42.6]],                                     // → tour fendue
 [[38,19],[42,22],[45.5,25],[45.6,27.5],[45.6,31]],                 // ruines du cloître → rampe est du plateau sud
 [[22.5,29.9],[23.5,33],[25.5,36],[26,39.5]]];                      // cercle → ruines de vaelmor
// escaliers et échelles : [hauteur du haut, hauteur du bas, cible (i, j), type]
const RN_PASS=[[RN_LV,0,[13.5,10.5],'stairs'],[2*RN_LV,RN_LV,[10.5,9.5],'ladder'],[RN_LV,0,[44.5,13.5],'stairs'],[RN_LV,0,[27,8],'ladder']];
const RN_SEAL_TXT="Une lourde dalle de pierre, gravée de runes, au milieu du cercle. Elle ne bouge pas d'un pouce… Il faudrait un indice pour l'ouvrir.";

const Ruines={on:0,pass:new Map(),trunk:null,
 inPoly(x,y,poly){let c=0;for(let a=0,b=poly.length-1;a<poly.length;b=a++){const [xi,yi]=poly[a],[xj,yj]=poly[b];if((yi>y)!=(yj>y)&&x<(xj-xi)*(y-yi)/(yj-yi)+xi)c=!c}return c},
 gen(C){this.on=1;const W=N+1;HM_ON=0;this.pass=new Map();Relief.style='haut';Grotte.gobs=null;Quete.reset();
  // ---------- étages ----------
  const lev=Array.from({length:N},()=>Array(N).fill(0));this.lev=lev;
  for(let i=0;i<N;i++)for(let j=0;j<N;j++){const x=i+.5,y=j+.5;
   for(const [ci,cj,r,h] of RN_HILL)if(Math.hypot(x-ci,y-cj)<=r)lev[i][j]=Math.max(lev[i][j],h);
   if(this.inPoly(x,y,RN_EAST)||this.inPoly(x,y,RN_SOUTH))lev[i][j]=Math.max(lev[i][j],RN_LV)}
  // rampes : bord du plateau redressé sur la largeur de la rampe, deux marches de terre, côtés au sol
  for(const [i0,i1,j0,j1,ax] of RN_RAMPS){
   if(ax=='i'){for(let j=j0-1;j<=j1+1;j++){for(let i=i0-1;i<=i1;i++)lev[i][j]=0;for(let i=i1+1;i<=i1+3;i++)lev[i][j]=RN_LV}
    for(let j=j0;j<=j1;j++){lev[i1-1][j]=13;lev[i1][j]=27}}
   else{for(let i=i0-1;i<=i1+1;i++){for(let j=j0-1;j<=j1;j++)lev[i][j]=0;for(let j=j1+1;j<=j1+3;j++)lev[i][j]=RN_LV}
    for(let i=i0;i<=i1;i++){lev[i][j1-1]=13;lev[i][j1]=27}}}
  HM=new Float32Array(W*W);
  for(let i=0;i<=N;i++)for(let j=0;j<=N;j++){let m=0;for(const a of [-1,0])for(const b of [-1,0]){const x=i+a,y=j+b;if(x>=0&&y>=0&&x<N&&y<N)m=Math.max(m,lev[x][y])}HM[i*W+j]=m}
  HM_ON=1;Relief.init();
  const g=C.g=Array.from({length:N},()=>Array(N).fill(0)),O=C.objs=[],L=C.locs=[],pm=Array.from({length:N},()=>Array(N).fill(0)),ed=(i,j)=>Math.min(i,j,N-1-i,N-1-j);
  for(let i=0;i<N;i++)for(let j=0;j<N;j++)if(Relief.cliff[i*N+j])g[i][j]=1;
  const add=(t,i,j,b=1,x)=>{const o=Object.assign({t,i,j,h:R(),d:i+j+1},x||{});O.push(o);if(b)g[i][j]=1;return o};
  // ---------- escaliers et échelles (parois vues de face : le haut en -i ou -j) ----------
  const used=[],paths=RN_PATHS.map(p=>p.slice());
  for(const [lu,ll,near,kind] of RN_PASS){let best=null,bs=1e9;
   for(let i=2;i<N-2;i++)for(let j=2;j<N-2;j++){if(!Relief.cliff[i*N+j]||this.pass.has(i*N+j))continue;
    for(const [a,b] of [[1,0],[0,1]]){const r=[i+a,j+b],u=[i-a,j-b];
     if(lev[i][j]!=ll||lev[r[0]][r[1]]!=ll||lev[u[0]][u[1]]!=lu||Relief.cliff[r[0]*N+r[1]]||Relief.cliff[u[0]*N+u[1]])continue;
     const top=a?[HM[i*W+j],HM[i*W+j+1]]:[HM[i*W+j],HM[(i+1)*W+j]],bot=a?[HM[(i+1)*W+j],HM[(i+1)*W+j+1]]:[HM[i*W+j+1],HM[(i+1)*W+j+1]];
     if(Math.abs(top[0]-top[1])>1||Math.abs(bot[0]-bot[1])>1||used.some(p=>Math.hypot(p[0]-i,p[1]-j)<3))continue;
     const d=Math.hypot(i+.5-near[0],j+.5-near[1]);if(d<bs){bs=d;best={i,j,a,b,r,u,hu:top[0],hl:bot[0],kind}}}}
   if(!best)throw new Error('Ruines : pas de paroi pour '+kind+' près de '+near);
   const p=best;used.push([p.i,p.j]);this.pass.set(p.i*N+p.j,p);g[p.i][p.j]=0;
   for(const [x,y] of [p.u,p.r,[p.i,p.j]])pm[x][y]=1;
   paths.push([[p.u[0]-p.a*1.2+.5,p.u[1]-p.b*1.2+.5],[p.u[0]+.5,p.u[1]+.5],[p.r[0]+.5,p.r[1]+.5],[p.r[0]+p.a*1.5+.5,p.r[1]+p.b*1.5+.5]]);
   add('pass',p.i,p.j,0,{d:p.i+p.j+.6,bd:()=>Monde.drawPass(p)})}
  // tour du cercle
  {const ring=[];for(let k=0;k<=28;k++){const a=k/28*Math.PI*2;ring.push([RN_CIRCLE[0]+Math.cos(a)*RN_PATH_R,RN_CIRCLE[1]+Math.sin(a)*RN_PATH_R])}paths.push(ring)}
  // ---------- ruisseau, cascade, mare, ponts ----------
  const riv=Array.from({length:N},()=>Array(N).fill(0)),seg=(px,py,[ax,ay],[bx,by])=>{const dx=bx-ax,dy=by-ay,t=Math.max(0,Math.min(1,((px-ax)*dx+(py-ay)*dy)/(dx*dx+dy*dy||1)));return Math.hypot(px-ax-dx*t,py-ay-dy*t)};
  for(let i=0;i<N;i++)for(let j=0;j<N;j++){const x=i+.5,y=j+.5;let w=Math.hypot(x-RN_POND[0],y-RN_POND[1])<=RN_POND[2];
   for(let k=0;k<RN_STREAM.length-1&&!w;k++)if(seg(x,y,RN_STREAM[k],RN_STREAM[k+1])<.62)w=1;if(w)riv[i][j]=1}
  this.dense=paths.map(p=>Monde.dense(p,.25));
  const onPath=(i,j,r=.75)=>this.dense.some(p=>p.some(([x,y])=>Math.abs(x-i-.5)<r&&Math.abs(y-j-.5)<r));
  const bridge=new Set(),br=[];
  for(let i=0;i<N;i++)for(let j=0;j<N;j++)if(riv[i][j]){if(onPath(i,j,.55)&&!Relief.cliff[i*N+j]){bridge.add(i*N+j);br.push([i,j])}else g[i][j]=1}
  for(const t of Relief.tiles)if(t.steep&&riv[t.i][t.j])t.wf=1;
  for(const [i,j] of br)pm[i][j]=1;
  // ---------- grand arbre creux (départ) ----------
  {const [ai,aj]=RN_TREE;for(let i=ai;i<=ai+2;i++)for(let j=aj-1;j<=aj+1;j++){g[i][j]=1;pm[i][j]=1}
   for(let i=ai-1;i<=ai+5;i++)for(let j=aj-3;j<=aj+3;j++)if(i>=0&&j>=0&&i<N&&j<N)pm[i][j]=pm[i][j]||2;
   this.trunk={ai,aj,fi:ai+3,fj:aj};g[ai+3][aj]=0;
   O.push({t:'trunk',i:ai,j:aj,h:0,d:ai+aj+2.6,bd:()=>this.drawTree()})}
  // ---------- lieux ----------
  for(const [name,k,i,j] of RN_LOCS){
   for(let a=0;a<2;a++)for(let b=0;b<2;b++)if(g[i+a][j+b]||Relief.cliff[(i+a)*N+j+b])throw new Error('Ruines : lieu mal placé '+name);
   const l={t:'loc',k,name,i,j,d:i+j+2,found:0,w:k=='cabane'?P(i+2,j+1.1,17):k=='tour'?P(i+1.7,j+1,60):null};L.push(l);O.push(l);
   for(let a=0;a<2;a++)for(let b=0;b<2;b++)g[i+a][j+b]=1;
   for(let a=-1;a<3;a++)for(let b=-1;b<4;b++)if(i+a>=0&&j+b>=0&&i+a<N&&j+b<N)pm[i+a][j+b]=pm[i+a][j+b]||2}
  // ---------- cercle de pierres levées et dalle scellée ----------
  const [cx,cy]=RN_CIRCLE;
  for(let k=0;k<12;k++){const a=k/12*Math.PI*2+Math.PI/12,i=Math.floor(cx+Math.cos(a)*RN_RING),j=Math.floor(cy+Math.sin(a)*RN_RING);
   if(!g[i][j])add('rnstone',i,j,1,{sc:1,bd:(x,y)=>this.drawStone(x,y,1,(i*7+j*3)%5)})}
  for(let i=0;i<N;i++)for(let j=0;j<N;j++)if(Math.hypot(i+.5-cx,j+.5-cy)<RN_PATH_R+1.2)pm[i][j]=pm[i][j]||3;
  this.seal=add('rnseal',Math.floor(cx),Math.floor(cy),0,{d:cx+cy-3,txt:-1,read:0,talk:()=>['n',RN_SEAL_TXT],bd:(x,y)=>this.drawSeal()});
  // obélisque de cristal et son petit cercle
  {const [oi,oj]=RN_OBELISK;add('rnobelisk',Math.floor(oi),Math.floor(oj),1,{bd:(x,y)=>this.drawObelisk(x,y)});
   for(let k=0;k<7;k++){const a=k/7*Math.PI*2+.4,i=Math.floor(oi+Math.cos(a)*2.3),j=Math.floor(oj+Math.sin(a)*2.3);if(!g[i][j]&&!pm[i][j])add('rnstone',i,j,1,{bd:(x,y)=>this.drawStone(x,y,.55,k%5)})}
   for(let i=Math.floor(oi)-3;i<=oi+3;i++)for(let j=Math.floor(oj)-3;j<=oj+3;j++)pm[i][j]=pm[i][j]||2}
  // totems sculptés : près de l'arbre et sur le plateau de l'est
  for(const [i,j] of [[8,40],[10,42],[40,3],[43,5],[28,3]])if(!g[i][j]){add('rntotem',i,j,1,{bd:(x,y)=>this.drawTotem(x,y,(i+j)%3)});pm[i][j]=2}
  // ---------- décor : forêt dense entre les clairières ----------
  for(let i=0;i<N;i++)for(let j=0;j<N;j++)if(onPath(i,j,1.25))pm[i][j]=pm[i][j]||1;
  const nz=(i,j)=>{let v=0,f=.13,a=1,s=0;for(let o=0;o<3;o++){const x=i*f,y=j*f,xi=Math.floor(x),yi=Math.floor(y),u=x-xi,w=y-yi,h=(p,q)=>hash2(p,q,11+o),su=u*u*(3-2*u),sw=w*w*(3-2*w);
   v+=a*((h(xi,yi)*(1-su)+h(xi+1,yi)*su)*(1-sw)+(h(xi,yi+1)*(1-su)+h(xi+1,yi+1)*su)*sw);s+=a;a*=.5;f*=2}return v/s};
  for(let i=0;i<N;i++)for(let j=0;j<N;j++){if(g[i][j]||pm[i][j]||Relief.cliff[i*N+j]||riv[i][j])continue;
   const e=ed(i,j),lv=lev[i][j],n=nz(i,j);
   if(e<2){add('pine',i,j);continue}
   let p=n>.55?.8:n>.45?.4:.08;if(lv>=2*RN_LV)p=.35;else if(lv>=RN_LV&&Math.hypot(i-4,j-4)<12)p=Math.max(p,.55);if(e<4)p=Math.max(p,.6);
   if(lv>0&&lv<RN_LV)continue;
   if(R()<p)add(R()<.86?'pine':R()<.6?'dead':'rock',i,j);else if(R()<.035)add(R()<.6?'stump':'mush',i,j)}
  // ---------- accessibilité : tout ce qui n'est pas atteignable depuis la sortie de l'arbre est comblé d'arbres ----------
  const flood=()=>{const s=Array.from({length:N},()=>new Uint8Array(N)),q=[[this.trunk.fi,this.trunk.fj]];s[q[0][0]][q[0][1]]=1;
   while(q.length){const [i,j]=q.pop();for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const x=i+a,y=j+b;if(!C.bl(x,y)&&!s[x][y]){s[x][y]=1;q.push([x,y])}}}return s};
  let seen=flood();
  for(const l of L){let ok=0;for(let a=-1;a<=2;a++)for(let b=-1;b<=2;b++){const x=l.i+a,y=l.j+b;if(x>=0&&y>=0&&x<N&&y<N&&seen[x][y])ok=1}if(!ok)throw new Error('Ruines : lieu inaccessible '+l.name)}
  if(!seen[Math.floor(cx)][Math.floor(cy)])throw new Error('Ruines : cercle inaccessible');
  const S0=[this.trunk.fi+.5,this.trunk.fj+.5];C.free=[];
  for(let i=0;i<N;i++)for(let j=0;j<N;j++)if(!g[i][j]){if(!seen[i][j]){if(!riv[i][j])add('pine',i,j)}else if(Math.hypot(i+.5-S0[0],j+.5-S0[1])>6&&!pm[i][j]&&!this.pass.has(i*N+j))C.free.push([i,j])}
  // ---------- sol : texture, chemins, eau, ponts, dalle ----------
  C.trails=this.dense;HM_ON=0;C.ground=Terrain.build(C,'out');
  Object.assign(Monde,{riv,bridge,br,cave:null,caveB:null,pass:this.pass});Monde.paintWater(C.ground);this.paintSeal(C.ground);HM_ON=1;
  this.riv=riv},
 afterNew(){if(this.seal&&!Panneaux.list.includes(this.seal))Panneaux.list.push(this.seal)},
 // ---------- dessins ----------
 // pierre levée : bloc irrégulier gris, mousse au sommet, fissures ; v = variante (forme)
 drawStone(x,y,s,v){const w=11*s,h=(38+v*4)*s,lean=(v-2)*1.2*s;
  X.fillStyle='rgba(0,0,0,.35)';X.beginPath();X.ellipse(x+3*s,y+1,w*1.5,w*.55,0,0,7);X.fill();
  const pts=[[-w,0],[-w*1.05,-h*.55],[-w*.8+lean,-h*.92],[-w*.2+lean,-h],[w*.55+lean,-h*.96],[w*.95+lean*.6,-h*.6],[w,0]];
  X.beginPath();pts.forEach(([a,b],k)=>k?X.lineTo(x+a,y+b):X.moveTo(x+a,y+b));X.closePath();
  const gr=X.createLinearGradient(x-w,0,x+w,0);gr.addColorStop(0,'#8e8c92');gr.addColorStop(.45,'#77767e');gr.addColorStop(1,'#4b4a52');X.fillStyle=gr;X.fill();
  X.strokeStyle='#26252b';X.lineWidth=1.2;X.stroke();
  X.fillStyle='rgba(255,255,255,.12)';X.beginPath();X.moveTo(x-w*.9,-h*.5+y);X.lineTo(x-w*.6+lean,y-h*.9);X.lineTo(x-w*.4+lean,y-h*.88);X.lineTo(x-w*.7,y-h*.45);X.fill();
  X.strokeStyle='rgba(30,28,34,.7)';X.lineWidth=1;X.beginPath();X.moveTo(x+w*.1+lean*.5,y-h*.7);X.lineTo(x-w*.1,y-h*.5);X.lineTo(x+w*.15,y-h*.32);X.stroke();
  for(let k=0;k<6;k++){const px=x-w*.8+lean+((k*37+v*11)%17)/17*w*1.5,py=y-h*.95+((k*13)%7)*1.6*s;X.fillStyle=k%2?'#4e7a3c':'#6f9a4c';X.beginPath();X.ellipse(px,py,3.2*s,2*s,0,0,7);X.fill()}
  X.fillStyle='#5d8a44';X.beginPath();X.ellipse(x-w*.85,y-h*.35,2*s,5*s,.2,0,7);X.fill()},
 // dalle scellée : peinte sur le sol (pierre, cercle de runes) ; ici seulement la lueur qui pulse
 paintSeal(G){const c=G.getContext('2d'),[cx,cy]=RN_CIRCLE,x=(cx-cy)*32+OX,y=(cx+cy)*16,rx=78,ry=39;
  c.fillStyle='rgba(0,0,0,.35)';c.beginPath();c.ellipse(x,y+3,rx+6,ry+4,0,0,7);c.fill();
  const gr=c.createRadialGradient(x,y,4,x,y,rx);gr.addColorStop(0,'#77737c');gr.addColorStop(1,'#4f4c55');c.fillStyle=gr;c.beginPath();c.ellipse(x,y,rx,ry,0,0,7);c.fill();
  c.strokeStyle='#302e36';c.lineWidth=2;c.stroke();
  for(const [r,a] of [[.82,.9],[.6,.7]]){c.strokeStyle='rgba(30,28,36,'+a+')';c.lineWidth=2;c.beginPath();c.ellipse(x,y,rx*r,ry*r,0,0,7);c.stroke()}
  c.fillStyle='rgba(28,26,34,.85)';for(let k=0;k<12;k++){const a=k/12*Math.PI*2,px=x+Math.cos(a)*rx*.71,py=y+Math.sin(a)*ry*.71;c.save();c.translate(px,py);c.scale(1,.5);c.rotate(a);c.fillRect(-2,-5,4,10);c.fillRect(-5,-2,10,3);c.restore()}
  c.strokeStyle='rgba(28,26,34,.9)';c.lineWidth=2;c.beginPath();c.moveTo(x-rx*.5,y);c.lineTo(x+rx*.5,y);c.moveTo(x,y-ry*.5);c.lineTo(x,y+ry*.5);c.stroke();
  c.strokeStyle='rgba(120,190,90,.5)';c.lineWidth=1.5;for(let k=0;k<9;k++){const a=k*.7;c.beginPath();c.arc(x+Math.cos(a)*rx*.95,y+Math.sin(a)*ry*.95,3+k%3,0,3);c.stroke()}},
 drawSeal(){const [cx,cy]=RN_CIRCLE,[x,y]=P(cx,cy),p=.5+.5*Math.sin(T*1.6);X.save();X.globalCompositeOperation='lighter';
  const gr=X.createRadialGradient(x,y,0,x,y,60);gr.addColorStop(0,'rgba(170,90,255,'+(.22+.18*p)+')');gr.addColorStop(1,'rgba(120,40,220,0)');X.fillStyle=gr;X.beginPath();X.ellipse(x,y,64,32,0,0,7);X.fill();
  X.strokeStyle='rgba(200,150,255,'+(.25+.3*p)+')';X.lineWidth=2;X.beginPath();X.ellipse(x,y,78*.6,39*.6,0,0,7);X.stroke();X.restore()},
 // obélisque : socle de pierre, prisme de cristal violet, lueur
 drawObelisk(x,y){X.fillStyle='rgba(0,0,0,.35)';X.beginPath();X.ellipse(x+3,y+1,26,11,0,0,7);X.fill();
  const box=(w,h,z,c1,c2,c3)=>{X.fillStyle=c1;X.beginPath();X.moveTo(x-w,y-z);X.lineTo(x,y-z+w/2);X.lineTo(x,y-z+w/2-h);X.lineTo(x-w,y-z-h);X.fill();X.fillStyle=c2;X.beginPath();X.moveTo(x+w,y-z);X.lineTo(x,y-z+w/2);X.lineTo(x,y-z+w/2-h);X.lineTo(x+w,y-z-h);X.fill();
   X.fillStyle=c3;X.beginPath();X.moveTo(x-w,y-z-h);X.lineTo(x,y-z-h+w/2);X.lineTo(x+w,y-z-h);X.lineTo(x,y-z-h-w/2);X.fill()};
  box(20,8,0,'#6a6670','#4c4952','#8a8690');box(13,7,8,'#76727c','#56525c','#9a96a0');
  const p=.5+.5*Math.sin(T*2.1),z=15;X.save();X.globalCompositeOperation='lighter';const gl=X.createRadialGradient(x,y-z-38,0,x,y-z-38,46);gl.addColorStop(0,'rgba(190,110,255,'+(.3+.15*p)+')');gl.addColorStop(1,'rgba(140,60,255,0)');X.fillStyle=gl;X.fillRect(x-50,y-z-90,100,100);X.restore();
  const hh=64;X.fillStyle='#5a2a9a';X.beginPath();X.moveTo(x-8,y-z);X.lineTo(x,y-z+4);X.lineTo(x,y-z-hh);X.lineTo(x-7,y-z-hh+6);X.closePath();X.fill();
  X.fillStyle='#8a4ad8';X.beginPath();X.moveTo(x+8,y-z);X.lineTo(x,y-z+4);X.lineTo(x,y-z-hh);X.lineTo(x+7,y-z-hh+6);X.closePath();X.fill();
  X.fillStyle='#d7b2ff';X.beginPath();X.moveTo(x-7,y-z-hh+6);X.lineTo(x,y-z-hh-12);X.lineTo(x+7,y-z-hh+6);X.lineTo(x,y-z-hh);X.closePath();X.fill();
  X.fillStyle='rgba(255,255,255,.45)';X.fillRect(x+2,y-z-hh+4,2,hh-12);X.strokeStyle='#2a1050';X.lineWidth=1;X.beginPath();X.moveTo(x-8,y-z);X.lineTo(x-7,y-z-hh+6);X.lineTo(x,y-z-hh-12);X.lineTo(x+7,y-z-hh+6);X.lineTo(x+8,y-z);X.stroke()},
 // totem de bois sculpté : visage, mousse
 drawTotem(x,y,v){const w=9,h=44+v*6;X.fillStyle='rgba(0,0,0,.35)';X.beginPath();X.ellipse(x+3,y+1,14,6,0,0,7);X.fill();
  const gr=X.createLinearGradient(x-w,0,x+w,0);gr.addColorStop(0,'#8a5a32');gr.addColorStop(.5,'#6e4426');gr.addColorStop(1,'#43281a');X.fillStyle=gr;
  X.beginPath();X.moveTo(x-w,y);X.lineTo(x-w,y-h+6);X.quadraticCurveTo(x,y-h-6,x+w,y-h+6);X.lineTo(x+w,y);X.closePath();X.fill();X.strokeStyle='#2a180e';X.lineWidth=1.2;X.stroke();
  for(let k=0;k<2;k++){const fy=y-h+16+k*18;X.fillStyle='#2a180e';X.fillRect(x-6,fy,4,3);X.fillRect(x+2,fy,4,3);X.fillRect(x-4,fy+7,8,2);X.strokeStyle='rgba(255,220,170,.25)';X.beginPath();X.moveTo(x-w+1,fy-3);X.lineTo(x+w-1,fy-3);X.stroke()}
  X.fillStyle='#5b8a40';X.beginPath();X.ellipse(x-2,y-h+2,8,3.5,0,0,7);X.fill();X.fillStyle='#7aa855';X.beginPath();X.ellipse(x-4,y-h+1,4,2,0,0,7);X.fill()},
 // grand arbre creux : dessiné une fois sur une toile (racines, écorce, mousse, creux sombre tourné vers +i), puis posé
 drawTree(){const [ai,aj]=RN_TREE,[x,y]=P(ai+1.5,aj+.5);if(!this.treeImg)this.treeImg=this.mkTree();const im=this.treeImg;X.drawImage(im,Math.round(x-RN_TREE_AX),Math.round(y-RN_TREE_AY))},
 mkTree(){const c=document.createElement('canvas'),Wd=500,Hd=520;c.width=Wd;c.height=Hd;const q=c.getContext('2d'),rn=seeded(4242),bx=RN_TREE_AX,by=RN_TREE_AY,OL='#140b06';
  const shape=(pts,fill,lw=2.5)=>{q.beginPath();pts.forEach(([x,y],k)=>k?q.lineTo(x,y):q.moveTo(x,y));q.closePath();q.lineJoin='round';q.strokeStyle=OL;q.lineWidth=lw*2;q.stroke();q.fillStyle=fill;q.fill()};
  const lobe=(x,y,rx,ry,c1,c2,c3)=>{q.strokeStyle='#0b170d';q.lineWidth=5;q.beginPath();q.ellipse(x,y,rx,ry,0,0,7);q.stroke();q.fillStyle=c1;q.fill();
   q.fillStyle=c2;q.beginPath();q.ellipse(x-rx*.12,y-ry*.18,rx*.8,ry*.72,0,0,7);q.fill();q.fillStyle=c3;q.beginPath();q.ellipse(x-rx*.3,y-ry*.38,rx*.42,ry*.36,0,0,7);q.fill();
   for(let k=0;k<7;k++){q.fillStyle='rgba(10,24,12,.45)';q.beginPath();q.ellipse(x+(rn()-.3)*rx*1.2,y+(rn()-.2)*ry,3+rn()*3,2+rn()*2,0,0,7);q.fill()}};
  // ombre au sol
  q.fillStyle='rgba(0,0,0,.4)';q.beginPath();q.ellipse(bx+10,by+6,170,50,0,0,7);q.fill();
  // racines : formes effilées qui s'étalent sur le sol
  const root=(ang,len,w)=>{const ca=Math.cos(ang),sa=Math.sin(ang),ex=bx+ca*len,ey=by+sa*len*.32,sx=bx+ca*48,sy=by-28,mx=(sx+ex)/2,my=Math.min(sy,ey)-6;
   const nx=-sa*.32,ny=ca;q.beginPath();q.moveTo(sx-w*ny*.0-w*.5,sy-6);q.quadraticCurveTo(mx,my-w*.6,ex,ey);q.quadraticCurveTo(mx,my+w*.5,sx+w*.5,sy+10);q.closePath();
   q.strokeStyle=OL;q.lineWidth=4;q.stroke();const gr=q.createLinearGradient(sx,sy-w,sx,sy+w);gr.addColorStop(0,'#7a5434');gr.addColorStop(1,'#3a2416');q.fillStyle=gr;q.fill();
   q.strokeStyle='rgba(150,110,70,.35)';q.lineWidth=1.5;q.beginPath();q.moveTo(sx,sy-4);q.quadraticCurveTo(mx,my-w*.3,ex,ey);q.stroke();
   if(rn()<.6){q.fillStyle='#4f7a36';q.beginPath();q.ellipse(mx,my-w*.2,10+rn()*8,4,ang*.2,0,7);q.fill()}};
  for(const a of [Math.PI*1.08,Math.PI*1.3,Math.PI*1.75,Math.PI*1.94])root(a,120+rn()*40,20);
  for(const a of [Math.PI*.12,Math.PI*.33,Math.PI*.55,Math.PI*.78,Math.PI*.95])root(a,150+rn()*45,26);
  // tronc : évasé au pied, noueux
  const T0=[[bx-92,by-12],[bx-74,by-70],[bx-70,by-150],[bx-60,by-215],[bx-66,by-250],[bx+60,by-252],[bx+56,by-212],[bx+66,by-150],[bx+76,by-68],[bx+98,by-10],[bx+40,by+6],[bx-40,by+6]];
  shape(T0,'#5a3a24',3);q.save();q.beginPath();T0.forEach(([x,y],k)=>k?q.lineTo(x,y):q.moveTo(x,y));q.closePath();q.clip();
  const gt=q.createLinearGradient(bx-95,0,bx+95,0);gt.addColorStop(0,'rgba(170,120,80,.45)');gt.addColorStop(.35,'rgba(110,75,45,.1)');gt.addColorStop(.7,'rgba(20,10,5,.35)');gt.addColorStop(1,'rgba(10,5,2,.65)');q.fillStyle=gt;q.fillRect(bx-100,by-260,200,270);
  for(let k=0;k<34;k++){const x0=bx-88+k*5.3+rn()*3,yt=by-255;q.strokeStyle=k%3?'rgba(28,16,8,.7)':'rgba(160,118,78,.35)';q.lineWidth=k%3?2:1.5;q.beginPath();q.moveTo(x0,yt);
   let x=x0;for(let y=yt;y<by;y+=18){x+=(rn()-.5)*6+(x0-bx)*.012;q.lineTo(x,y+18)}q.stroke()}
  for(let k=0;k<5;k++){const x=bx-50+rn()*90,y=by-200+rn()*120;q.fillStyle='#24150c';q.beginPath();q.ellipse(x,y,7,4,0,0,7);q.fill();q.strokeStyle='rgba(170,125,80,.5)';q.lineWidth=1.5;q.beginPath();q.ellipse(x,y-1,8,5,0,Math.PI,7);q.stroke()}
  q.restore();
  // creux : arche sombre, tournée vers l'avant-droite (Lucifer en sort)
  const hx=bx+26,hy=by-14;q.beginPath();q.moveTo(hx-34,hy);q.bezierCurveTo(hx-38,hy-70,hx-14,hy-112,hx+4,hy-112);q.bezierCurveTo(hx+24,hy-112,hx+42,hy-70,hx+36,hy);q.closePath();
  q.strokeStyle=OL;q.lineWidth=6;q.stroke();q.fillStyle='#8a6038';q.fill();
  q.beginPath();q.moveTo(hx-25,hy+2);q.bezierCurveTo(hx-28,hy-60,hx-10,hy-98,hx+4,hy-98);q.bezierCurveTo(hx+18,hy-98,hx+32,hy-60,hx+27,hy+2);q.closePath();
  const gh=q.createLinearGradient(0,hy-98,0,hy);gh.addColorStop(0,'#050302');gh.addColorStop(.75,'#0e0804');gh.addColorStop(1,'#2a1a0c');q.fillStyle=gh;q.fill();
  q.fillStyle='rgba(255,200,120,.08)';q.beginPath();q.ellipse(hx+2,hy-8,18,8,0,0,7);q.fill();
  // mousse qui coule du haut du tronc
  for(let k=0;k<9;k++){const x=bx-70+k*17+rn()*6,y=by-238+rn()*8,l=18+rn()*40;q.strokeStyle='#0b170d';q.lineWidth=9;q.lineCap='round';q.beginPath();q.moveTo(x,y);q.lineTo(x+(rn()-.5)*6,y+l);q.stroke();
   q.strokeStyle=k%2?'#3f6a34':'#527f40';q.lineWidth=5;q.stroke()}
  // branches maîtresses
  for(const [dx,ex,ey] of [[-40,-150,-340],[-10,-60,-380],[20,70,-385],[45,160,-330]]){q.lineCap='round';q.strokeStyle=OL;q.lineWidth=20;q.beginPath();q.moveTo(bx+dx,by-235);q.quadraticCurveTo(bx+dx*1.6,by-300,bx+ex,by+ey);q.stroke();
   q.strokeStyle='#4e3220';q.lineWidth=13;q.stroke()}
  // couronne : lobes du fond (sombres) puis de l'avant (plus clairs)
  const back=[[-150,-330,62,46],[-70,-380,70,50],[30,-395,74,52],[130,-370,68,48],[180,-320,55,40],[-185,-285,50,38],[0,-340,80,56]];
  for(const [dx,dy,rx,ry] of back)lobe(bx+dx,by+dy,rx,ry,'#16301c','#1e3c24','#28502f');
  const front=[[-120,-290,58,40],[-40,-320,64,44],[50,-330,66,44],[135,-295,58,40],[-170,-262,40,30],[185,-268,40,30],[-80,-262,48,30],[70,-268,50,32]];
  for(const [dx,dy,rx,ry] of front)lobe(bx+dx,by+dy,rx,ry,'#23452a','#2f5a34','#4b7c45');
  for(let k=0;k<6;k++){const x=bx-150+k*58+rn()*10,y=by-262+rn()*14;q.strokeStyle='#0b170d';q.lineWidth=5;q.beginPath();q.moveTo(x,y);q.lineTo(x+(rn()-.5)*4,y+20+rn()*30);q.stroke();q.strokeStyle='#3c6a35';q.lineWidth=2.5;q.stroke()}
  return c}
};
// le tronc d'entrée du chapitre 2 est ce grand arbre : sa place est fixée par la carte, pas cherchée
{const ts=Trunk.setup.bind(Trunk);Trunk.setup=function(){if(LEVELS[Jeu.lvl].rn&&Ruines.on&&Ruines.trunk){this.reset();Object.assign(this,Ruines.trunk);this.entry=1;return}ts()}}
