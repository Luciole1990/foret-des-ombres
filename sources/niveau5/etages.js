/* ===== NIVEAU 6 : LA COLLINE DE LA TOUR — TROIS ÉTAGES =====
   Hauts des montagnes, sol normal, grottes. La carte du dessus est faite de poches isolées par des parois : aucune ne communique avec une autre
   par la surface. On passe de l'une à l'autre en entrant dans une grotte (une carte à part, avec plusieurs sorties numérotées, dont une seule est la bonne).
   Chaîne : A (départ, sommet) → grotte 1 → C (centre) → grotte 2 → B (montagne sud-ouest) → grotte 3 → D (plateau nord-est, cercle de pierres) → grotte 4 → E (centre-droit).
   Sorties 1 à 7 : 1 C, 2 impasse N1, 3 impasse N2, 4 B, 5 impasse N3, 6 D (cercle de pierres), 7 E (deux rochers à briser avec la pioche, puis la sortie du niveau).
   Coordonnées : cases (i, j) cartésiennes de la carte ; les formes d'ET_OPS et les cibles d'ET_LINKS sont écrites (x, y) = (j, i), comme sur la vue du dessus (i vers le bas, j vers la droite) ; le relief HM est en pixels, une marche = ET_LV (= MT_STEP). Les parois sont dessinées par Relief (tuiles pentues). */
const ET_LV=40,ET_CN=34,ET_GAP=3,ET_ROCK_R=1.5,ET_WIN_R=1.2;  // hauteur d'une marche (px) ; taille des grottes (cases) ; écart min. entre deux éléments sur une paroi ; portée de la pioche ; portée de la sortie
const ET_GOAL=[24.0,43.5];                                      // la sortie du niveau (i, j), derrière les deux rochers
// formes peintes dans l'ordre : ['d', cx, cy, rayon, hauteur px, région] disque ; ['r', i0, j0, i1, j1, hauteur, région] rectangle (inclus)
const ET_OPS=[
 ['d',10.5,10.5,12,40,'A'],['d',10.5,10.5,8.6,80,'A'],['d',10.5,10.5,5,120,'A'],                      // montagne du nord-ouest : pied, replat, sommet
 ['d',9.5,37,5.5,40,'B'],['r',6,28,12,31,80,'B'],['r',7,26,11,27,120,'B'],                                // petite montagne du sud-ouest : pied, crête, bloc
 ['d',24,28.5,6.2,40,'C'],['r',21,20,27,22,80,'C'],                                                       // centre : clairière, crête au nord
 ['r',35,3,43,15,80,'D'],['r',37,3,41,5,120,'D'],                                                         // plateau du nord-est, rocher du fond
 ['d',36.5,23.5,4,40,'E'],['r',35,18,38,19,80,'E'],['r',41,23,43,24,40,'E'],                             // centre-droit : poche, rocher du fond, couloir vers la sortie
 ['d',39.5,36.5,3.8,40,'N1'],['r',37,32,42,33,80,'N1'],                                                   // impasses
 ['d',28.5,6.8,3.3,40,'N2'],['r',26,3,31,4,80,'N2'],
 ['d',20.5,40.2,3.1,40,'N3'],['r',19,36,22,37,80,'N3']];
// ouvertures : id, grotte, numéro de sortie (0 = entrée), région de surface, paroi voulue (hauteur du haut, cible)
const ET_LINKS=[
 {id:'A',cave:'c1',n:0,reg:'A',lu:80,near:[19,7]},{id:'1',cave:'c1',n:1,reg:'C',lu:80,near:[22,23]},{id:'2',cave:'c1',n:2,reg:'N1',lu:80,near:[39,34]},
 {id:'C',cave:'c2',n:0,reg:'C',lu:80,near:[26,23]},{id:'3',cave:'c2',n:3,reg:'N2',lu:80,near:[28,5]},{id:'4',cave:'c2',n:4,reg:'B',lu:80,near:[6,32]},
 {id:'B',cave:'c3',n:0,reg:'B',lu:120,near:[9,28]},{id:'5',cave:'c3',n:5,reg:'N3',lu:80,near:[20,38]},{id:'6',cave:'c3',n:6,reg:'D',lu:120,near:[40,6]},
 {id:'D',cave:'c4',n:0,reg:'D',lu:120,near:[38,6]},{id:'7',cave:'c4',n:7,reg:'E',lu:80,near:[36,20]}];
const ET_CAVES={c1:{name:'Les racines',s:1,nc:5,hint:[7,7]},c2:{name:"Le puits d'écho",s:2,nc:6,hint:[26,7]},c3:{name:'Les veines rouges',s:3,nc:6,hint:[7,26]},c4:{name:'Le passage du bord',s:4,nc:5,hint:[7,26]}};
// panneaux de la montagne : un mot sur le principe du niveau
const ET_SIGN="Les grottes de la colline s'enchaînent : chaque poche de terre n'a pour issue qu'une entrée de souterrain. Les sorties sont numérotées. Cherche la 7.";
const Etages={on:0,pass:new Map(),links:[],digAt:[0,0],rocks:[],
 // ---------- carte du dessus ----------
 gen(C){this.on=1;const W=N+1;HM_ON=0;this.pass=new Map();this.links=[];this.rocks=[];this.caves={};
  Object.assign(Zone,{cur:'haut',saved:{},cool:ZONE_COOL,zm:1,busy:0});Grotte.gobs=null;Relief.style='haut';Quete.reset();Quete.s.pick=1;Zone.hook();
  const lev=Array.from({length:N},()=>Array(N).fill(0)),rid=Array.from({length:N},()=>Array(N).fill('G'));this.lev=lev;this.rid=rid;
  for(const [k,...p] of ET_OPS){
   if(k=='d'){const [cx,cy,r,h,id]=p;for(let i=0;i<N;i++)for(let j=0;j<N;j++)if(Math.hypot(j+.5-cx,i+.5-cy)<=r){lev[i][j]=h;rid[i][j]=id}}
   else{const [x0,y0,x1,y1,h,id]=p;for(let i=y0;i<=y1;i++)for(let j=x0;j<=x1;j++){lev[i][j]=h;rid[i][j]=id}}}
  // relief : un sommet de tuile prend la hauteur de la plus haute des quatre cases qui le touchent → la paroi est la première case basse
  HM=new Float32Array(W*W);
  for(let i=0;i<=N;i++)for(let j=0;j<=N;j++){let m=0;for(const a of [-1,0])for(const b of [-1,0]){const x=i+a,y=j+b;if(x>=0&&y>=0&&x<N&&y<N)m=Math.max(m,lev[x][y])}HM[i*W+j]=m}
  HM_ON=1;Relief.init();
  const g=C.g=Array.from({length:N},()=>Array(N).fill(0)),O=C.objs=[],L=C.locs=[],ed=(i,j)=>Math.min(i,j,N-1-i,N-1-j),pm=Array.from({length:N},()=>Array(N).fill(0));
  for(let i=0;i<N;i++)for(let j=0;j<N;j++)if(Relief.cliff[i*N+j])g[i][j]=1;
  const add=(t,i,j,b=1,x)=>{const o=Object.assign({t,i,j,h:R(),d:i+j+1},x||{});O.push(o);if(b)g[i][j]=1;return o},used=[];
  // une paroi droite, vue de face (case basse r en +i ou +j) ; la plus proche de la cible
  const wall=(reg,lu,near,gap=ET_GAP)=>{let best=null,bs=1e9;
   for(let i=2;i<N-2;i++)for(let j=2;j<N-2;j++){if(!Relief.cliff[i*N+j]||this.pass.has(i*N+j))continue;
    for(const [a,b] of [[1,0],[0,1]]){const r=[i+a,j+b],u=[i-a,j-b];
     if(rid[r[0]][r[1]]!=reg||rid[i][j]!=reg||lev[i][j]!=lev[r[0]][r[1]]||lev[u[0]][u[1]]!=lu||Relief.cliff[r[0]*N+r[1]])continue;
     const top=a?[HM[i*W+j],HM[i*W+j+1]]:[HM[i*W+j],HM[(i+1)*W+j]],bot=a?[HM[(i+1)*W+j],HM[(i+1)*W+j+1]]:[HM[i*W+j+1],HM[(i+1)*W+j+1]];
     if(Math.abs(top[0]-top[1])>1||Math.abs(bot[0]-bot[1])>1||used.some(p=>Math.hypot(p[0]-i,p[1]-j)<gap))continue;
     const d=Math.hypot(j-near[0],i-near[1]);if(d<bs){bs=d;best={i,j,a,b,r,u,hu:top[0],hl:bot[0]}}}}
   if(!best)throw new Error('Etages : pas de paroi pour '+reg+' '+lu+' '+near);used.push([best.i,best.j]);return best};
  // escaliers et échelles (seulement à l'intérieur d'une même poche)
  for(const [reg,lu,near,kind] of [['A',120,[15,12],'ladder'],['A',80,[19,14],'stairs'],['B',80,[9,32],'ladder']]){const p=Object.assign(wall(reg,lu,near),{kind});
   this.pass.set(p.i*N+p.j,p);g[p.i][p.j]=0;for(const [x,y] of [p.u,p.r,[p.i,p.j]])pm[x][y]=1;add('pass',p.i,p.j,0,{d:p.i+p.j+.6,bd:()=>Monde.drawPass(p)})}
  // entrées de grotte : une paroi, une ouverture sombre et sa plaque (numéro de la sortie, flèche pour une entrée)
  for(const l of ET_LINKS){const f=wall(l.reg,l.lu,l.near),{i,j,a,b,r}=f,bk=[r[0]+.5+a*1.3,r[1]+.5+b*1.3];
   Object.assign(f,{door:[r[0],r[1]+.5],trig:[r[0]+.5,r[1]+.5],back:rid[Math.floor(bk[0])]&&rid[Math.floor(bk[0])][Math.floor(bk[1])]==l.reg?bk:[r[0]+.5,r[1]+.5]});l.f=f;this.links.push(l);
   g[i][j]=1;for(let k=0;k<=3;k++){const x=r[0]+a*k,y=r[1]+b*k;if(x<N&&y<N)pm[x][y]=1}
   add('cave',i,j,1,{d:i+j+.65,bd:()=>{Grotte.drawMouth(f);this.plaque(f,l.n)}})}
  // cercle de pierres au bout du plateau nord-est : la sortie 6 en son centre, une ouverture au sud (côté +j)
  {const f=this.link('6').f,cx=f.r[0]+.5+f.a*.9,cy=f.r[1]+.5+f.b*.9,ga=Math.atan2(f.b,f.a);
   for(let i=0;i<N;i++)for(let j=0;j<N;j++){const d=Math.hypot(i+.5-cx,j+.5-cy),a=Math.atan2(j+.5-cy,i+.5-cx);if(d>2.3&&d<3.3&&rid[i][j]=='D'&&!g[i][j]&&!pm[i][j]&&Math.abs(a-ga)>.62){
     add((i+j)%3?'rock':'pine',i,j);pm[i][j]=1}}}
  // les deux rochers à briser, à l'entrée du couloir est, et la sortie du niveau derrière
  for(const i of [23,24]){const o=add('brock',i,41,1,{hp:1,cr:0,big:1,talk:()=>this.rockTalk(o),bd:(x,y)=>Interieur.drawRock(x,y,o)});this.rocks.push(o);o.txt=-1;o.read=0;pm[i][41]=1}
  for(let j=41;j<=43;j++)for(const i of [23,24])pm[i][j]=1;
  add('goal',23,43,0,{d:23+43+1.4,bd:(x,y)=>this.drawGoal(x,y)});
  const flood=(starts)=>{const s=Array.from({length:N},()=>Array(N).fill(0)),q=starts.map(([a,b])=>[Math.floor(a),Math.floor(b)]);for(const [a,b] of q)s[a][b]=1;
   while(q.length){const [i,j]=q.pop();for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const x=i+a,y=j+b;if(!C.bl(x,y)&&!s[x][y]){s[x][y]=1;q.push([x,y])}}}return s};
  const seeds=[[10.5,10.5],...this.links.map(l=>l.f.back)],seen0=flood(seeds);
  // lieux : répartis sur les poches (A trois, C trois, B deux dont un en haut, D deux, une dans chaque impasse)
  const names=Jeu.locs(),plan=['A','A','A','C','C','C','B','B','D','D','N1','N2','N3'],S0=[10.5,10.5],spaced=(i,j)=>L.every(l=>Math.hypot(l.i-i,l.j-j)>=5);
  const okLoc=(reg,i,j,lv)=>{for(let a=0;a<2;a++)for(let b=0;b<3;b++){const x=i+a,y=j+b;if(rid[x][y]!=reg||g[x][y]||pm[x][y]||lev[x][y]!=lv||Relief.cliff[x*N+y]||!seen0[x][y])return false}return true};
  names.forEach(([k,name],n)=>{const reg=plan[n%plan.length],lvs=reg=='B'?(n==6?[80]:[40]):reg=='A'?(n==0?[80]:n==1?[40]:[80,40]):null;let done=0;
   const find=ok=>{const c=[];for(let i=3;i<N-5;i++)for(let j=3;j<N-5;j++)if(rid[i][j]==reg&&ok(lev[i][j])&&okLoc(reg,i,j,lev[i][j])&&spaced(i,j)&&Math.hypot(i+1-S0[0],j+1-S0[1])>=4)c.push([i,j]);return c};
   let cand=find(v=>!lvs||lvs.includes(v));if(!cand.length)cand=find(()=>true); // niveau voulu introuvable : n'importe lequel
   for(let t=0;t<cand.length&&!done;t++){const k2=t+(R()*(cand.length-t)|0);[cand[t],cand[k2]]=[cand[k2],cand[t]];const [i,j]=cand[t],lv=lev[i][j];
    const l={t:'loc',k,name,i,j,d:i+j+2,found:0,w:k=='cabane'?P(i+2,j+1.1,17):k=='tour'?P(i+1.7,j+1,60):null};L.push(l);O.push(l);
    for(let a=0;a<2;a++)for(let b=0;b<2;b++)g[i+a][j+b]=1;for(let a=-1;a<3;a++)for(let b=-1;b<4;b++)if(i+a>=0&&j+b>=0)pm[i+a][j+b]=pm[i+a][j+b]||2;done=1}
   if(!done)throw new Error('Etages : pas de place pour le lieu '+name+' ('+reg+')')});
  const inner=(i,j)=>{for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++){const x=i+a,y=j+b;if(x<0||y<0||x>=N||y>=N||rid[x][y]!=rid[i][j]||lev[x][y]!=lev[i][j]||Relief.cliff[x*N+y])return false}return true};
  // décor : forêt dense sur le sol d'en bas (inaccessible), clairsemée sur les poches
  for(let i=0;i<N;i++)for(let j=0;j<N;j++){if(g[i][j]||pm[i][j]||Relief.cliff[i*N+j])continue;const r=rid[i][j];
   if(r=='G'){if(R()<.5)add(R()<.75?'pine':R()<.7?'dead':'rock',i,j)}
   else if(r!='E'&&inner(i,j)&&ed(i,j)>=3&&Math.hypot(i+.5-S0[0],j+.5-S0[1])>5&&R()<(lev[i][j]>=120?.03:.1))add(R()<.6?'pine':R()<.6?'dead':'stump',i,j)}
  for(let i=0;i<N;i++)for(let j=0;j<N;j++)if(!g[i][j]&&ed(i,j)<2)add('pine',i,j);
  // cases atteignables depuis un point d'arrivée de chaque poche ; le reste est comblé de rochers
  const seen=flood(seeds);
  C.free=[];for(let i=0;i<N;i++)for(let j=0;j<N;j++)if(!g[i][j]){const r=rid[i][j];
   if(r=='G'||!seen[i][j]){if(r!='G'&&!(r=='E'&&j>=41&&i>=23&&i<=24))add('rock',i,j)}else if('ABCD'.includes(r)&&Math.hypot(i+.5-S0[0],j+.5-S0[1])>6&&!pm[i][j])C.free.push([i,j])}
  C.trails=[];HM_ON=0;C.ground=Terrain.build(C);HM_ON=1;
  // pas de chemin de terre dessiné : la poche entière sert de sol ; les panneaux disent le principe du niveau
  this.signs=[];const sg=this.links.find(l=>l.id=='A').f;{const i=sg.r[0]+sg.b*2-sg.a*0,j=sg.r[1]+sg.a*2;
   if(!g[i][j]&&rid[i][j]=='A'&&!Relief.cliff[i*N+j]){const o=add('sign',i,j,1,{kind:1,txt:-1,read:0,talk:()=>['h',ET_SIGN]});this.signs.push(o)}}
  Colline.spawn=S0;Colline.cfg=COL_CFG[Jeu.lvl]},
 link(id){return this.links.find(l=>l.id==id)},
 afterNew(){for(const o of [...this.rocks,...this.signs])Panneaux.list.push(o)},
 // plaque au-dessus de l'ouverture
 plaque(f,n){const {i,j,a,hu,hl}=f,sc=(x,y,h)=>[(x-y)*32+OX,(x+y)*16-h],A=a?sc(i+1,j,hl):sc(i,j+1,hl),B=sc(i+1,j+1,hl),hh=Math.min(46,(hu-hl)*.9),x=(A[0]+B[0])/2,y=(A[1]+B[1])/2-hh-17;
  X.fillStyle='#2b1d12';X.fillRect(x-11,y-9,22,17);X.strokeStyle=n?'#e6c46a':'#9a8a70';X.lineWidth=1.5;X.strokeRect(x-11,y-9,22,17);
  X.fillStyle=n?'#ffd36a':'#cfc2a4';X.font='bold 13px sans-serif';X.textAlign='center';X.textBaseline='middle';X.fillText(n?String(n):'↓',x,y);X.textAlign='start';X.textBaseline='alphabetic'},
 drawGoal(x,y){const f=.7+.3*Math.sin(T*3),g=X.createRadialGradient(x,y-6,2,x,y-6,46);const lit=this.rocks.every(o=>o.hp<=0);
  g.addColorStop(0,'rgba(255,240,170,'+(lit?.65:.18)*f+')');g.addColorStop(1,'rgba(255,200,90,0)');X.fillStyle=g;X.fillRect(x-48,y-52,96,92);
  X.fillStyle='#d7c58a';X.fillRect(x-4,y-44,8,48);X.fillRect(x-14,y-44,28,5);X.fillStyle='#fff5c0';X.beginPath();X.arc(x,y-24,7,0,7);X.fill()},
 rockTalk(o){const s=Quete.s;if(o.hp<=0)return['n',"Le rocher est en miettes."];
  if(!s.pick)return['n',"Un gros rocher. Il faudrait une pioche."];
  s.digT=DIG_T;s.swT=0;this.digAt=[o.i+.5,o.j+.5];this.digging=o;return['n',"Tu frappes la roche avec la pioche…"]},
 rockDone(){const o=this.digging;if(!o)return;o.hp=0;Carte.g[o.i][o.j]=0;Snd.sfx('kill');Weather.quake=1;Quete.burst(o.i+.5,o.j+.5,'#8a8090',16,1);this.digging=null;
  if(this.rocks.every(r=>r.hp<=0)){Quete.s.ph='etend';this.et=0;this.eFrom=[Joueur.x,Joueur.y];this.eSaid=0}},
 // scène de fin : Lucifer saute de joie, parle, marche jusqu'à la sortie (commandes rendues inutiles le temps de la scène), puis victoire
 endCine(dt){const j=Joueur,t=this.et+=dt,[gx,gy]=ET_GOAL,k=Math.max(0,Math.min(1,(t-2.4)/2.6)),e=k*k*(3-2*k);
  if(t>.7&&!this.eSaid){this.eSaid=1;Quete.say("Lucifer : Deux cailloux de moins… et de la lumière au bout du tunnel !",[]);Snd.sfx('pick')}
  if(t>.7&&t<2.2&&Skills.jt<=0){Skills.jt=JUMP_T*.6;Quete.burst(j.x,j.y,'#fff0a0',10,1)}
  if(t>2.4){j.x=this.eFrom[0]+(gx-this.eFrom[0])*e;j.y=this.eFrom[1]+(gy-this.eFrom[1])*e}
  if(t>5.4){Quete.hideUi();Quete.s.ph='done';Jeu.win()}},
 // ---------- grottes ----------
 title(to){return to=='haut'?tr(LEVELS[Jeu.lvl].name):tr(ET_CAVES[to].name)},
 arrive(to,via){const l=this.link(via);return to=='haut'?l.f.back:this.caves[to].open[via].arr},
 // première visite d'une grotte : généré par Zone.make (sans ennemis)
 makeCave(k){const sp=ET_CAVES[k],n=ET_CN,C=Carte,r0=rng;setSize(n);HM=null;HM_ON=0;Relief.style='bas';rng=seeded(LEVELS[Jeu.lvl].seed+7000+sp.s*37);
  const links=ET_LINKS.filter(l=>l.cave==k),W=n+1,seg=(px,py,[ax,ay],[bx,by])=>{const dx=bx-ax,dy=by-ay,t=Math.max(0,Math.min(1,((px-ax)*dx+(py-ay)*dy)/(dx*dx+dy*dy||1)));return Math.hypot(px-ax-dx*t,py-ay-dy*t)};
  // chambres : disques écartés les uns des autres
  const ch=[];for(let t=0;t<600&&ch.length<sp.nc;t++){const c={x:6+R()*(n-12),y:6+R()*(n-12),r:3+R()*1.5};if(ch.every(o=>Math.hypot(o.x-c.x,o.y-c.y)>o.r+c.r+4))ch.push(c)}
  // galeries : arbre couvrant minimal + une boucle
  const edges=[],inT=[0];while(inT.length<ch.length){let b=null,bd=1e9;for(const a of inT)for(let c=0;c<ch.length;c++)if(!inT.includes(c)){const d=Math.hypot(ch[a].x-ch[c].x,ch[a].y-ch[c].y);if(d<bd){bd=d;b=[a,c]}}edges.push(b);inT.push(b[1])}
  {let b=null,bd=1e9;for(let a=0;a<ch.length;a++)for(let c=a+1;c<ch.length;c++)if(!edges.some(e=>e.includes(a)&&e.includes(c))){const d=Math.hypot(ch[a].x-ch[c].x,ch[a].y-ch[c].y);if(d<bd){bd=d;b=[a,c]}}if(b)edges.push(b)}
  const tun=edges.map(([a,c])=>{const A=ch[a],B=ch[c],m=[(A.x+B.x)/2+(R()-.5)*5,(A.y+B.y)/2+(R()-.5)*5];return[[A.x,A.y],m,[B.x,B.y]]});
  // ouvertures : l'entrée dans la chambre la plus proche de l'indice, la sortie juste dans la plus éloignée, les impasses dans les autres
  const dist=(a,c)=>Math.hypot(ch[a].x-ch[c].x,ch[a].y-ch[c].y),e0=ch.map((c,i)=>i).sort((a,c)=>Math.hypot(ch[a].x-sp.hint[0],ch[a].y-sp.hint[1])-Math.hypot(ch[c].x-sp.hint[0],ch[c].y-sp.hint[1]))[0];
  const rest=ch.map((c,i)=>i).filter(i=>i!=e0).sort((a,c)=>dist(c,e0)-dist(a,e0)),ent=links.find(l=>!l.n),outs=links.filter(l=>l.n).sort((a,c)=>c.n-a.n),assign={};
  assign[ent.id]=e0;const fwd=outs.find(l=>l.n==Math.max(...outs.filter(o=>!['2','3','5'].includes(o.id)).map(o=>o.n)));
  assign[fwd.id]=rest.shift();const dec=outs.filter(l=>l!=fwd);dec.forEach((l,k)=>{assign[l.id]=rest.splice(Math.min(rest.length-1,k),1)[0]});
  const fl=Array.from({length:n},()=>Array(n).fill(0));
  for(let i=2;i<n-2;i++)for(let j=2;j<n-2;j++){const x=i+.5,y=j+.5;let o=-1;for(const c of ch)o=Math.max(o,1-Math.hypot(x-c.x,y-c.y)/c.r);for(const t of tun)for(let q=0;q<2;q++)o=Math.max(o,1-seg(x,y,t[q],t[q+1])/2.4);
   if(o+(Grotte.fbm(x,y,21+sp.s)-.5)*.5>0)fl[i][j]=1}
  // chaque centre de chambre est dégagé et relié à l'entrée (sinon on creuse une galerie droite)
  const carve=(ax,ay,bx,by)=>{const L=Math.hypot(bx-ax,by-ay);for(let t=0;t<=L*2;t++){const x=ax+(bx-ax)*t/(L*2),y=ay+(by-ay)*t/(L*2);for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const i=Math.floor(x)+a,j=Math.floor(y)+b;if(i>2&&j>2&&i<n-3&&j<n-3&&Math.hypot(i+.5-x,j+.5-y)<1.5)fl[i][j]=1}}};
  for(const c of ch)carve(c.x,c.y,c.x,c.y);
  const reach=()=>{const s=Array.from({length:n},()=>Array(n).fill(0)),st=[[Math.floor(ch[e0].x),Math.floor(ch[e0].y)]];s[st[0][0]][st[0][1]]=1;
   while(st.length){const [i,j]=st.pop();for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const x=i+a,y=j+b;if(fl[x]&&fl[x][y]&&!s[x][y]){s[x][y]=1;st.push([x,y])}}}return s};
  for(const c of ch){if(!reach()[Math.floor(c.x)][Math.floor(c.y)])carve(c.x,c.y,ch[e0].x,ch[e0].y)}
  // parois (comme la grotte des gobelins)
  HM=new Float32Array(W*W);const dd=new Float32Array(W*W).fill(99);
  for(let i=0;i<=n;i++)for(let j=0;j<=n;j++){let m=99;for(let a=-3;a<=3;a++)for(let b=-3;b<=3;b++){const x=i+a,y=j+b;if(x>=0&&y>=0&&x<n&&y<n&&fl[x][y])m=Math.min(m,Math.hypot(a+.5,b+.5))}dd[i*W+j]=m}
  for(let i=0;i<=n;i++)for(let j=0;j<=n;j++){let o=1;for(let a=-1;a<=0;a++)for(let b=-1;b<=0;b++){const x=i+a,y=j+b;if(x<0||y<0||x>=n||y>=n||!fl[x][y])o=0}
   HM[i*W+j]=o?0:Math.min(GR_WALL+60,GR_WALL*.75+Math.min(4,dd[i*W+j])*14+Grotte.fbm(i,j,33+sp.s)*36)}
  HM_ON=1;Relief.init();Relief.puffs=[];
  const g=C.g=Array.from({length:n},()=>Array(n).fill(0)),O=C.objs=[],add=(t,i,j,b=1,x)=>{const o=Object.assign({t,i,j,h:R(),d:i+j+1},x||{});O.push(o);if(b)g[Math.floor(i)][Math.floor(j)]=1;return o};
  for(let i=0;i<n;i++)for(let j=0;j<n;j++)if(!fl[i][j]||Relief.cliff[i*n+j])g[i][j]=1;
  // ouvertures : puits de lumière et échelle, plaque numérotée
  const open={},cv0=this.caves[k]={open,ch};
  for(const l of links){const c=ch[assign[l.id]],pos=[c.x,c.y],arr=[[0,2.2],[2.2,0],[0,-2.2],[-2.2,0],[0,1.4]].map(([a,b])=>[c.x+a,c.y+b]).find(([x,y])=>!g[Math.floor(x)][Math.floor(y)])||[c.x,c.y+1];open[l.id]={pos,arr,n:l.n};
   O.push({t:'shaft',i:c.x-.5,j:c.y-.5,h:0,d:c.x+c.y-1,bd:(x,y)=>{Grotte.drawShaft(x,y);this.plaqueCave(x+24,y-18,l.n)}})}
  // chambre de cristaux : celle qui n'a pas d'ouverture
  const free=(x,y)=>fl[Math.floor(x)]&&fl[Math.floor(x)][Math.floor(y)]&&!g[Math.floor(x)][Math.floor(y)],far=(x,y,m)=>Object.values(open).every(o=>Math.hypot(o.pos[0]-x,o.pos[1]-y)>m);
  const used=new Set(Object.values(assign)),cry=[],torches=[];
  ch.forEach((c,idx)=>{if(!used.has(idx)){for(let q=0;q<12;q++){const a=q/12*Math.PI*2+R()*.4,r=c.r-.8-R()*1.1,x=c.x+Math.cos(a)*r,y=c.y+Math.sin(a)*r;if(free(x,y)){const o=add('crys',x-.5,y-.5,1,{d:x+y});o.hue=R()<.6?200:275;o.sz=.7+R()*.6;o.bd=(a2,b2)=>Grotte.drawCrystal(a2,b2,o);cry.push(o)}}}
   // une torche par chambre, au bord
   for(let q=0;q<10;q++){const a=R()*6.28,x=c.x+Math.cos(a)*(c.r-1),y=c.y+Math.sin(a)*(c.r-1);if(free(x,y)&&far(x,y,3.2)){torches.push([x,y]);add('torch',x-.5,y-.5,1,{d:x+y,bd:(p,q2)=>Grotte.drawTorch(p,q2,x)});break}}});
  // étais au milieu de chaque galerie, stalagmites au bord des parois
  for(const t of tun){const [x,y]=t[1];if(free(x,y)&&far(x,y,3))add('beam',x-.5,y-.5,0,{d:x+y+.3,bd:(p,q2)=>Grotte.drawBeam(p,q2,0)})}
  const wide=(i,j)=>{let c=0;for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++)if(fl[i+a]&&fl[i+a][j+b])c++;return c>=18};
  const nearWall=(i,j)=>{for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)if(!fl[i+a]||!fl[i+a][j+b])return 1;return 0};
  for(let i=2;i<n-2;i++)for(let j=2;j<n-2;j++){if(g[i][j]||!far(i+.5,j+.5,3))continue;const r=R();if(nearWall(i,j)&&r<.17&&wide(i,j))add('stal',i,j,1,{bd:(x,y,o)=>Grotte.drawStal(x,y,o)});else if(nearWall(i,j)&&r<.27)add('mush',i,j,0)}
  // tout doit être relié à l'entrée : le reste est comblé
  const seen=Array.from({length:n},()=>Array(n).fill(0)),a0=open[ent.id].arr,q=[[Math.floor(a0[0]),Math.floor(a0[1])]];seen[q[0][0]][q[0][1]]=1;
  while(q.length){const [i,j]=q.pop();for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const x=i+a,y=j+b;if(x>=0&&y>=0&&x<n&&y<n&&!g[x][y]&&!seen[x][y]){seen[x][y]=1;q.push([x,y])}}}
  if(Object.values(open).some(o=>!seen[Math.floor(o.arr[0])][Math.floor(o.arr[1])])){ // un obstacle bouche une galerie : on les retire tous
   for(let q2=O.length-1;q2>=0;q2--)if(['stal','crys','torch'].includes(O[q2].t)){g[Math.floor(O[q2].i)][Math.floor(O[q2].j)]=0;O.splice(q2,1)}cv0.torches=[];cry.length=0;
   const st=[[Math.floor(a0[0]),Math.floor(a0[1])]];for(const r of seen)r.fill(0);seen[st[0][0]][st[0][1]]=1;
   while(st.length){const [i,j]=st.pop();for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const x=i+a,y=j+b;if(x>=0&&y>=0&&x<n&&y<n&&!g[x][y]&&!seen[x][y]){seen[x][y]=1;st.push([x,y])}}}}
  for(const o of Object.values(open))if(!seen[Math.floor(o.arr[0])][Math.floor(o.arr[1])])throw new Error('Etages : ouverture isolée dans '+k);
  for(let i=0;i<n;i++)for(let j=0;j<n;j++)if(!g[i][j]&&!seen[i][j])g[i][j]=1;
  C.locs=[];C.free=[];C.trails=[];cv0.torches=cv0.torches||torches;cv0.crys=cry;
  // sol de pierre sombre (mêmes couleurs que la grotte des gobelins)
  Grotte.fl=fl;Grotte.rails=[];Grotte.VIL=[ch[e0].x,ch[e0].y];Grotte.CRYS=[ch.at(-1).x,ch.at(-1).y];
  HM_ON=0;C.ground=Terrain.build(C);Grotte.paintGround(C.ground);HM_ON=1;
  Objets.list=[];Panneaux.list=[];Panneaux.cur=null;Panneaux.near=null;Ennemis.list=[];rng=r0;Lum.reset()},
 plaqueCave(x,y,n){X.fillStyle='#2b1d12';X.fillRect(x-11,y-9,22,17);X.strokeStyle=n?'#e6c46a':'#9a8a70';X.lineWidth=1.5;X.strokeRect(x-11,y-9,22,17);
  X.fillStyle=n?'#ffd36a':'#cfc2a4';X.font='bold 13px sans-serif';X.textAlign='center';X.textBaseline='middle';X.fillText(n?String(n):'↑',x,y);X.textAlign='start';X.textBaseline='alphabetic'},
 glow(vis,LG){const cv=this.caves[Zone.cur];if(!cv)return;const lit=(x,y,r,c)=>{if(!vis(x,y))return;const g=X.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,c);g.addColorStop(1,'rgba(0,0,0,0)');X.fillStyle=g;X.fillRect(x-r,y-r,r*2,r*2)};
  for(const [tx,ty] of cv.torches){const [x,y]=P(tx,ty),f=.8+.2*Math.sin(T*11+tx*3);lit(x,y-29,70,'rgba(255,170,80,'+.45*f*LG+')')}
  for(const c of cv.crys){const [x,y]=P(c.i+.5,c.j+.5);lit(x,y-16,46,c.hue>250?'rgba(190,120,255,'+.32*LG+')':'rgba(110,190,255,'+.32*LG+')')}
  for(const o of Object.values(cv.open)){const [x,y]=P(...o.pos);lit(x,y-20,86,'rgba(200,220,255,'+.3*LG+')')}},
 // ---------- boucle de jeu ----------
 upd(dt){if(!this.on)return;const Z=Zone;if(Z.cool>0)Z.cool-=dt;Quete.tickFx(dt);
  const tz=Z.cur=='haut'?1-ZONE_ALT_ZOOM*Math.min(1,hAt(Joueur.x,Joueur.y)/192):1;Z.zm+=(tz-Z.zm)*Math.min(1,dt*1.5);
  if(Z.busy||Z.cool>0||Quete.locked()||Jeu.won)return;
  const j=Joueur,near=(p,r)=>Math.hypot(j.x-p[0],j.y-p[1])<r;
  if(Z.cur=='haut'){for(const l of this.links)if(near(l.f.trig,.8)){Z.go(l.cave,l.id);return}
   if(this.rocks.every(o=>o.hp<=0)&&Quete.s.ph!='etend'&&near(ET_GOAL,ET_WIN_R))Jeu.win()}
  else{const cv=this.caves[Z.cur];if(cv)for(const id in cv.open)if(near(cv.open[id].pos,.9)){Z.go('haut',id);return}}}};
