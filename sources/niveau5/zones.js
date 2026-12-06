/* ===== ZONES : un niveau peut avoir plusieurs cartes (ici le monde du dessus et la grotte des gobelins) =====
   Changer de zone : on range l'état de la carte courante (relief, objets, ennemis, panneaux, exploration…) et on ressort celui de l'autre,
   ou on la génère la première fois. Fondu au noir pendant l'échange. Deux portes : A (entrée de la mine) et B (sortie au pied du nid). */
const ZONE_FADE=.35,ZONE_COOL=1.2,ZONE_ALT_ZOOM=.22; // durée du fondu (s) ; délai avant de repasser une porte (s) ; recul max de la caméra en altitude
const MUS_MONT=3,MUS_GROTTE=4,MUS_BOSS=5;               // morceaux : « Le col sous la neige », « Les profondeurs », « La montagne s'embrase »
const Zone={cur:'haut',saved:{},busy:0,cool:0,el:null,zm:1,
 MODS:()=>({Carte,Objets,Panneaux,Ennemis,Lum}),
 snap(){const o={N,TH,HM,HM_ON,rel:{tiles:Relief.tiles,cliff:Relief.cliff,puffs:Relief.puffs,style:Relief.style},m:{},px:Joueur.x,py:Joueur.y,gobs:Grotte.gobs};
  for(const [k,M] of Object.entries(this.MODS())){const c={};for(const f of Object.keys(M))if(typeof M[f]!='function')c[f]=M[f];o.m[k]=c}
  const e=document.createElement('canvas');e.width=ec.width;e.height=ec.height;e.getContext('2d').drawImage(ec,0,0);o.ec=e;return o},
 restore(o){setSize(o.N);TH=o.TH;HM=o.HM;HM_ON=o.HM_ON;Object.assign(Relief,o.rel);for(const [k,M] of Object.entries(this.MODS()))Object.assign(M,o.m[k]);
  Panneaux.cur=null;Panneaux.near=null;E.clearRect(0,0,ec.width,ec.height);E.drawImage(o.ec,0,0);Grotte.gobs=o.gobs},
 // début du niveau : monde du dessus
 start(C){this.cur='haut';this.saved={};Interieur.rooms={};Interieur.cur=null;this.cool=ZONE_COOL;this.zm=1;Grotte.gobs=null;Relief.style='haut';Quete.reset();
  this.hook();Monde.gen(C)},
 // accroches dans le moteur (une seule fois) : zoom, cinématiques de la quête (niveaux à zones : montagne 5, colline 6)
 hook(){if(!Skills._zw){const f=Skills.zoom.bind(Skills);Skills.zoom=()=>f()*Zone.zm;Skills._zw=1}
  // cinématiques de la quête : la partie est figée comme pendant celles du boss ; le héros peut être caché (il est sur le nuage)
  if(!Boss._qw){const u=Boss.upd.bind(Boss),l=Boss.locked.bind(Boss),h=Plaine.hides.bind(Plaine),mt=()=>LEVELS[Jeu.lvl].mt||LEVELS[Jeu.lvl].et||LEVELS[Jeu.lvl].bq;
   Boss.upd=dt=>{u(dt);if(mt()&&Quete.locked())Quete.cine(dt)};Boss.locked=()=>l()||!!(mt()&&Quete.locked());Plaine.hides=()=>h()||!!(mt()&&Quete.s.hideHero);const bh=Boss.hole.bind(Boss);Boss.hole=F=>{bh(F);if(mt())Interieur.hole(F)};const hop=Boss.hop.bind(Boss);Boss.hop=()=>hop()+(mt()?Quete.heroAlt():0);Boss._qw=1}},
 afterNew(){this.music();Quete.mkNest();Monde.mkVolcano();for(const o of Monde.mineSigns||[])Panneaux.list.push(o)},
 music(k){try{if(Opt.mv>0)LevelMusic.play(k??(this.cur=='haut'?MUS_MONT:MUS_GROTTE))}catch(e){}},
 // passage d'une zone à l'autre par la porte 'A' ou 'B'
 go(to,via){if(this.busy||to==this.cur)return;this.busy=1;const el=this.fade();el.style.opacity=1;
  setTimeout(()=>{this.saved[this.cur]=this.snap();this.cur=to;
   if(this.saved[to])this.restore(this.saved[to]);else this.make(to);
   const a=this.arrive(to,via);
   Object.assign(Joueur,{x:a[0],y:a[1],path:[],k:-1,act:0,c:0});cam.x=Joueur.x;cam.y=Joueur.y;
   Life.reset();Weather.reset(to=='haut'?LEVELS[Jeu.lvl].wx:{});this.cool=ZONE_COOL;this.music();
   Jeu.msg(Bosquet.on?Bosquet.title(to):Etages.on?Etages.title(to):to=='bas'?(via&&via.startsWith('in_')?'':tr('Kräkfosskreux, le village des gobelins')):to=='haut'?tr(LEVELS[Jeu.lvl].name):tr(Interieur.SPEC[to.slice(3)].name));Jeu.hud();if(to=='bas')Quete.enterCave();
   el.style.opacity=0;setTimeout(()=>{this.busy=0},ZONE_FADE*1000)},ZONE_FADE*1000)},
 // point d'arrivée : depuis une porte du monde du dessus (A, B), d'une maison du village (in_…) ou dans une maison
 arrive(to,via){if(Bosquet.on)return Bosquet.arrive(to,via);if(Etages.on)return Etages.arrive(to,via);if(to=='haut')return via=='B'?Monde.caveB.back:Monde.cave.back;
  if(to=='bas')return via=='A'?Grotte.arriveA:via=='B'?Grotte.arriveB:Grotte.doors[via.slice(3)].front;
  Interieur.cur=to.slice(3);return Interieur.rooms[Interieur.cur].arrive},
 // première visite d'une zone : génération (sans ennemis)
 make(to){if(Bosquet.on)return Bosquet.make(to);if(Etages.on)return Etages.makeCave(to);if(to.startsWith('in_'))return Interieur.make(to.slice(3));if(to!='bas')return;setSize(GR_N);HM=null;HM_ON=0;Relief.style='bas';const r0=rng;rng=seeded(LEVELS[Jeu.lvl].seed+4242);
  Grotte.gen(Carte);Objets.list=[];Panneaux.list=[];Panneaux.cur=null;Panneaux.near=null;
  Grotte.items();Grotte.npcs();Ennemis.list=[];rng=r0;Lum.reset()},
 fade(){if(!this.el){const e=this.el=document.createElement('div');e.style.cssText='position:fixed;inset:0;background:#000;opacity:0;pointer-events:none;z-index:40;transition:opacity '+ZONE_FADE+'s';document.body.appendChild(e)}return this.el},
 upd(dt){if(this.cool>0)this.cool-=dt;Grotte.upd(dt);Quete.upd(dt);
  // plus on monte, plus la caméra recule : on voit la vallée s'éloigner
  const tz=this.cur=='haut'?1-ZONE_ALT_ZOOM*Math.min(1,hAt(Joueur.x,Joueur.y)/192):1;this.zm+=(tz-this.zm)*Math.min(1,dt*1.5);
  if(this.busy||this.cool>0||Quete.locked())return;
  const j=Joueur,near=(p,r=.8)=>p&&Math.hypot(j.x-p[0],j.y-p[1])<r;
  if(this.cur=='haut'){if(Monde.cave&&near([Monde.cave.door[0]+.5,Monde.cave.door[1]]))this.go('bas','A');else if(Monde.caveB&&near([Monde.caveB.door[0]+.5,Monde.caveB.door[1]]))this.go('bas','B')}
  else if(this.cur=='bas'){if(near(Grotte.exitA))this.go('haut','A');else if(near(Grotte.exitB))this.go('haut','B');
   else for(const k in Grotte.doors)if(near(Grotte.doors[k].at,.62)){this.go('in_'+k,'bas');break}}
  else{const r=Interieur.rooms[this.cur.slice(3)];if(near(r.exit,.7))this.go('bas',this.cur)}}};

/* ===== LA GROTTE DES GOBELINS : le monde du dessous =====
   Parois de roche (relief), sol de pierre sombre, village au centre, galeries de mine.
   À l'ouest, un mur fissuré cache une salle (coffres, boule à quatre étoiles) et la galerie qui mène à la seconde sortie, au pied du nid. */
const GR_N=46,GR_WALL=72,GR_CRACK_X=9,GR_GATE_J=27,GR_PLAZA_R=9.5,GR_DOOR_SC=1.3; // taille de la carte (cases) ; hauteur des parois (px) ; colonne du mur fissuré ; ligne de la porte de pierre ; rayon de la place du village
// maisons du village : direction de leur porte depuis le centre de la place (degrés, repère des cases) ; rideau, icône de l'enseigne
const GR_DOORS=[['malade',148],['marchand',203],['forge',226],['roi',249],['mine',300]]; // seulement entre 135° et 315° : la paroi est alors vue de face
const GR_HOUSE={malade:{cloth:'#6a7a5a',icon:'☾',ic:'#f2e6b0'},marchand:{cloth:'#7a5a2a',icon:'⚖',ic:'#ffd36a'},forge:{cloth:'#5a4a40',icon:'⚒',ic:'#e8e8f0'},roi:{cloth:'#8a2a24',icon:'♛',ic:'#ffd36a'},mine:{cloth:'#4a4038',icon:'⛏',ic:'#d8d8e0'}};
const GR_SIGNS=[['roi',['l',"Kräkfosskreux, village des Mines vertes. Ici on creuse, on forge, et on salue le roi."],4],['forge',['h',"Forge : si tu as des pièces dans ta bourse, la forgeronne fait de belles lames."],0],['mine',['l',"Le griffon de la Cime de l'aigle garde son nid. Personne n'y monte sans la permission du roi."],2]];
const Grotte={gobs:null,
 VIL:[24,22],                                    // centre du village
 ROOM:[5.6,22.5],ROOM_R:3.2,                     // salle cachée derrière le mur fissuré
 CRYS:[31,39],CRYS_R:3.6,                        // grotte aux cristaux (au sud)
 // galeries : [points…], demi-largeur
 GAL:[[[[24,3.6],[23.5,9],[24.5,13]],1.5],        // A : vers l'entrée de la mine (puits de lumière)
      [[[33,22],[37,21],[41.5,23.5]],1.4],         // est : la mine, ses rails
      [[[22,31],[25,35.5],[29,38]],1.5],           // sud : vers les cristaux
      [[[14.5,22],[11.5,22.6],[8.4,22.6]],1.1],    // ouest : jusqu'au mur fissuré
      [[[5.5,25],[4.8,30],[5.8,36],[6.6,40.6]],1.2]],// B : de la salle cachée à la seconde sortie
 // bruit doux (valeurs aléatoires interpolées) : bords de roche irréguliers, sol et parois naturels
 noise(x,y,s){const a=Math.floor(x),b=Math.floor(y),fx=x-a,fy=y-b,u=fx*fx*(3-2*fx),v=fy*fy*(3-2*fy),h=(p,q)=>hash2(p,q,s);
  return(h(a,b)*(1-u)+h(a+1,b)*u)*(1-v)+(h(a,b+1)*(1-u)+h(a+1,b+1)*u)*v},
 fbm(x,y,s){return this.noise(x/4,y/4,s)*.6+this.noise(x/2,y/2,s+1)*.3+this.noise(x,y,s+2)*.1},
 gen(C){const W=N+1,fl=Array.from({length:N},()=>Array(N).fill(0)),[vx,vy]=this.VIL;
  // sol : « ouverture » de chaque forme (1 au centre, 0 au bord), le maximum des formes, plus du bruit → bords de roche naturels
  const segD=(px,py,[ax,ay],[bx,by])=>{const dx=bx-ax,dy=by-ay,t=Math.max(0,Math.min(1,((px-ax)*dx+(py-ay)*dy)/(dx*dx+dy*dy||1)));return Math.hypot(px-ax-dx*t,py-ay-dy*t)};
  const open=(x,y)=>{let o=-1;const a=Math.atan2(y-vy,x-vx),rv=10+1.4*Math.sin(a*3+1)+.8*Math.sin(a*5+2);o=Math.max(o,1-Math.hypot(x-vx,y-vy)/GR_PLAZA_R);
   o=Math.max(o,1-Math.hypot(x-this.ROOM[0],y-this.ROOM[1])/this.ROOM_R,1-Math.hypot(x-this.CRYS[0],y-this.CRYS[1])/this.CRYS_R);
   for(const [pts,rad] of this.GAL)for(let k=0;k<pts.length-1;k++)o=Math.max(o,1-segD(x,y,pts[k],pts[k+1])/(rad+1.1));return o};
  for(let i=2;i<N-2;i++)for(let j=2;j<N-2;j++){const x=i+.5,y=j+.5,o=open(x,y)+(this.fbm(x,y,21)-.5)*.55*Math.min(1,Math.max(.25,(Math.hypot(x-vx,y-vy)-6)/5));
   // à l'ouest du mur fissuré, seules la salle cachée et la galerie B existent (sinon on contournerait le mur)
   if(o>0&&(i>GR_CRACK_X||Math.min(Math.hypot(x-this.ROOM[0],y-this.ROOM[1])-this.ROOM_R-.6,...this.GAL[4][0].slice(1).map((p,k)=>segD(x,y,this.GAL[4][0][k],p)-this.GAL[4][1]-.8),segD(x,y,[GR_CRACK_X+1,22.6],[GR_CRACK_X-.5,22.6])-2)<0))fl[i][j]=1}
  // portes des maisons : on part du centre de la place dans la direction voulue jusqu'à la roche ; la paroi doit être vue de face
  this.doors={};for(const [k,deg] of GR_DOORS){const a=deg*Math.PI/180,di=Math.cos(a),dj=Math.sin(a);let r=null;
   for(let s=0;s<20;s+=.25){const i=Math.floor(vx+di*s),j=Math.floor(vy+dj*s);if(!fl[i][j])break;r=[i,j]}if(!r)continue;
   const [fa,fb]=Math.abs(di)>Math.abs(dj)?[1,0]:[0,1]; // paroi derrière la case r, côté -i ou -j
   for(const q of [-1,0,1]){const c=[r[0]+fb*q,r[1]+fa*q];fl[c[0]][c[1]]=1;fl[c[0]+fa][c[1]+fb]=1;fl[c[0]-fa][c[1]-fb]=0;fl[c[0]-2*fa][c[1]-2*fb]=0} // pan de paroi droit
   const fm=fa?[r[0]+1,r[1]+.5]:[r[0]+.5,r[1]+1]; /* pied de la paroi : la case r est déjà en pente */this.doors[k]={k,r,a:fa,b:fb,fm,at:[fm[0]+fa*.3,fm[1]+fb*.3],front:[fm[0]+fa*1.8,fm[1]+fb*1.8]}}
  this.fl=fl;HM=new Float32Array(W*W);
  // parois : plus on s'éloigne du sol, plus la roche monte ; dessus bosselé (pas de grands à-plats)
  const dist=new Float32Array(W*W).fill(99);
  for(let i=0;i<=N;i++)for(let j=0;j<=N;j++){let m=99;for(let a=-3;a<=3;a++)for(let b=-3;b<=3;b++){const x=i+a,y=j+b;if(x>=0&&y>=0&&x<N&&y<N&&fl[x][y])m=Math.min(m,Math.hypot(a+.5,b+.5))}dist[i*W+j]=m}
  for(let i=0;i<=N;i++)for(let j=0;j<=N;j++){let o=1;for(let a=-1;a<=0;a++)for(let b=-1;b<=0;b++){const x=i+a,y=j+b;if(x<0||y<0||x>=N||y>=N||!fl[x][y])o=0}
   const d=dist[i*W+j],n=this.fbm(i,j,33);HM[i*W+j]=o?0:Math.min(GR_WALL+60,GR_WALL*.75+Math.min(4,d)*14+n*36)}
  HM_ON=1;Relief.init();Relief.puffs=[];
  const g=C.g=Array.from({length:N},()=>Array(N).fill(0)),O=C.objs=[],L=C.locs=[];
  const add=(t,i,j,b=1,extra)=>{const o=Object.assign({t,i,j,h:R(),d:i+j+1},extra||{});O.push(o);if(b)g[Math.floor(i)][Math.floor(j)]=1;return o};
  for(let i=0;i<N;i++)for(let j=0;j<N;j++)if(!fl[i][j]||Relief.cliff[i*N+j])g[i][j]=1;
  // sorties : puits de lumière au bout des galeries A et B
  const sA=this.GAL[0][0][0],sB=this.GAL[4][0].at(-1);
  this.exitA=[sA[0],sA[1]+.4];this.arriveA=[sA[0],sA[1]+2.4];this.exitB=[sB[0],sB[1]-.2];this.arriveB=[sB[0],sB[1]-2.2];
  for(const s of [sA,sB])O.push({t:'shaft',i:s[0]-.5,j:s[1]-.5,h:0,d:s[0]+s[1]-1,bd:(x,y)=>this.drawShaft(x,y)});
  // mur fissuré : toute la colonne GR_CRACK_X de la galerie ouest est bouchée par la roche
  this.crack=[];for(let j=0;j<N;j++)if(fl[GR_CRACK_X][j]&&!Relief.cliff[GR_CRACK_X*N+j]){g[GR_CRACK_X][j]=1;this.crack.push(j)}
  this.crackObj=add('crack',GR_CRACK_X,this.crack[0],0,{d:GR_CRACK_X+this.crack.at(-1)+1,bd:(x,y)=>this.drawCrack(),talk:()=>Quete.crackTalk()});
  // village : façades creusées dans la roche (une par maison), panneaux de la place
  for(const d of Object.values(this.doors))O.push({t:'door',i:d.fm[0]-.5,j:d.fm[1]-.5,h:0,d:d.fm[0]+d.fm[1]-.4,bd:()=>this.drawDoor(d)});
  this.signs=[];for(const [k,txt,kind] of GR_SIGNS){const d=this.doors[k];if(!d)continue;const x=d.front[0]+d.b*1.6-d.a*.4,y=d.front[1]+d.a*1.6-d.b*.4,i=Math.floor(x),j=Math.floor(y);if(!fl[i][j]||g[i][j])continue;
   const o=add('sign',i,j,1,{d:i+j+1,kind,txt:-1,read:0,talk:()=>txt});this.signs.push(o)}
  // salle cachée : boule à quatre étoiles sur son socle, deux coffres
  const [rx,ry]=this.ROOM;this.ball=add('ball',rx-.5,ry-1.4,1,{bd:(x,y)=>this.drawBall(x,y)});
  this.chests=[add('chest',rx-1.8,ry+.6,1,{bd:(x,y,o)=>this.drawChest(x,y,this.chests[0])}),add('chest',rx+1,ry+1.4,1,{bd:(x,y)=>this.drawChest(x,y,this.chests[1])})];
  // porte de pierre au début de la galerie B (« le mur qui se lève ») : une rangée de cases bouchées
  this.gate=[];for(let i=1;i<GR_CRACK_X;i++)if(fl[i][GR_GATE_J]){this.gate.push(i);if(!Quete.s.gate)g[i][GR_GATE_J]=1}this.gateG=g;
  if(this.gate.length)O.push({t:'gate',i:this.gate[0],j:GR_GATE_J,h:0,d:this.gate[0]+GR_GATE_J+1.5,bd:()=>this.drawGate()});
  // rails de la mine, torches, étais en bois, cristaux, tonneaux, chariot
  this.rails=Monde.dense([[vx+3,vy+.5],...this.GAL[1][0]],.5);
  const free=(x,y)=>{const i=Math.floor(x),j=Math.floor(y);return fl[i]&&fl[i][j]&&!g[i][j]};
  this.torches=[[vx+3.4,vy-6.2],[vx-6.4,vy-2.4],[vx-3.6,vy+6],[vx+6.6,vy-1.2],[sA[0]+1.7,sA[1]+4],[39,22.6],[13,21],[7,33],[27.6,36.6]].filter(p=>free(...p));
  for(const [x,y] of this.torches)add('torch',x-.5,y-.5,1,{d:x+y,bd:(a,b)=>this.drawTorch(a,b,x)});
  for(const [x,y,s] of [[sA[0],sA[1]+6,0],[sA[0],sA[1]+10,0],[35.5,21.6,1],[39.5,22.4,1],[5.2,29,0],[5.8,34,0],[11,22.6,1]])if(fl[Math.floor(x)]&&fl[Math.floor(x)][Math.floor(y)])add('beam',x-.5,y-.5,0,{d:x+y+.3,bd:(a,b)=>this.drawBeam(a,b,s)});
  this.crystals=[];for(let k=0;k<16;k++){const a=k/16*Math.PI*2+R()*.3,r=this.CRYS_R-.6-R()*1.2,x=this.CRYS[0]+Math.cos(a)*r,y=this.CRYS[1]+Math.sin(a)*r;if(free(x,y)){const c=add('crys',x-.5,y-.5,1,{d:x+y,bd:(a2,b2)=>this.drawCrystal(a2,b2,c)});c.hue=R()<.6?200:275;c.sz=.7+R()*.6;this.crystals.push(c)}}
  for(const [x,y,t] of [[vx+4.6,vy+3.2,'barrel'],[vx+5.4,vy+2.6,'barrel'],[vx-5.6,vy+3.6,'crate'],[vx+6.4,vy+1.5,'crate'],[36.5,22.8,'cart']])if(free(x,y))add(t,x-.5,y-.5,1,{d:x+y,bd:(a,b)=>this.drawProp(t,a,b)});
  // décor : stalagmites et cailloux au bord des parois, jamais sur la place ni sur les rails
  const nearWall=(i,j)=>{for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)if(!fl[i+a]||!fl[i+a][j+b])return 1;return 0},onRail=(i,j)=>this.rails.some(([x,y])=>Math.hypot(i+.5-x,j+.5-y)<1.2);
  for(let i=2;i<N-2;i++)for(let j=2;j<N-2;j++){if(g[i][j]||onRail(i,j)||Math.hypot(i+.5-vx,j+.5-vy)<GR_PLAZA_R-1||Object.values(this.doors).some(d=>Math.hypot(i+.5-d.front[0],j+.5-d.front[1])<2.4)||Math.abs(j-GR_GATE_J)<2&&i<GR_CRACK_X||Math.hypot(i+.5-sA[0],j+.5-sA[1])<3||Math.hypot(i+.5-sB[0],j+.5-sB[1])<3||Math.abs(i-GR_CRACK_X)<2)continue;const r=R();
   if(nearWall(i,j)&&r<.2)add('stal',i,j,1,{bd:(x,y,o)=>this.drawStal(x,y,o)});else if(nearWall(i,j)&&r<.3)add('mush',i,j,0)}
  // zone atteignable depuis la porte A et (séparément) depuis la porte B
  const seen=Array.from({length:N},()=>Array(N).fill(0)),q=[this.arriveA,this.arriveB].map(([x,y])=>[Math.floor(x),Math.floor(y)]);for(const [a,b] of q)seen[a][b]=1;
  while(q.length){const [i,j]=q.pop();for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const x=i+a,y=j+b;if((!C.bl(x,y)||x==GR_CRACK_X&&fl[x][y])&&!seen[x][y]){seen[x][y]=1;q.push([x,y])}}}
  C.free=[];for(let i=0;i<N;i++)for(let j=0;j<N;j++)if(!g[i][j]){if(!seen[i][j])g[i][j]=1;else if(i>GR_CRACK_X+2)C.free.push([i,j])}
  C.trails=[Monde.dense([this.arriveA,[vx,vy-3]],PATH_STEP)];
  HM_ON=0;C.ground=Terrain.build(C,'cave');this.paintGround(C.ground);HM_ON=1},
 // sol de pierre sombre et chaud, dessus des parois en roche noire, rails, flaques
 paintGround(G){const c=G.getContext('2d'),im=c.getImageData(0,0,G.width,G.height),d=im.data,fl=this.fl,w=G.width;
  for(let k=0;k<d.length;k+=4){const px=(k>>2)%w,py=(k>>2)/w|0,u=(px-OX)/32,v=py/16,x=Math.floor((v+u)/2),y=Math.floor((v-u)/2),l=(d[k]+d[k+1]+d[k+2])/3;
   const xf=(v+u)/2,yf=(v-u)/2,f=this.fbm(xf*1.6,yf*1.6,44);
   if(x>=0&&y>=0&&x<N&&y<N&&!fl[x][y]){const n=hash2(px>>2,py>>2,11)*10+f*34,cr=this.noise(xf*3,yf*3,8)>.82?-14:0;d[k]=28+n+cr;d[k+1]=24+n+cr;d[k+2]=30+n+cr} // dessus de la roche : bosses, creux
   else{const n=hash2(px>>3,py>>3,5),w=this.fbm(xf*2.2,yf*2.2,55);d[k]=l*.5+18+n*8+w*26;d[k+1]=l*.42+12+n*6+w*18;d[k+2]=l*.36+10+n*5+w*12;
    let near=0;for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const p=Math.floor(xf+a*.45),q2=Math.floor(yf+b*.45);if(p<0||q2<0||p>=N||q2>=N||!fl[p][q2])near=1}if(near){d[k]*=.72;d[k+1]*=.72;d[k+2]*=.72}}}
  c.putImageData(im,0,0);
  const iso=([x,y])=>[(x-y)*32+OX,(x+y)*16];c.lineCap='round';
  for(const [x,y,r] of [[this.CRYS[0]+.5,this.CRYS[1]+.6,1.2],[this.VIL[0]-4,this.VIL[1]-1,.6],[14,30,.7]]){const p=iso([x,y]);c.fillStyle='rgba(40,70,110,.55)';c.beginPath();c.ellipse(p[0],p[1],r*40,r*20,0,0,7);c.fill();c.fillStyle='rgba(150,190,230,.25)';c.beginPath();c.ellipse(p[0]-r*8,p[1]-r*3,r*16,r*5,0,0,7);c.fill()}
  c.strokeStyle='#2a1c12';c.lineWidth=4;for(let k=0;k<this.rails.length-1;k++){const [x,y]=this.rails[k],n=this.rails[k+1],dx=n[0]-x,dy=n[1]-y,l=Math.hypot(dx,dy)||1,px=-dy/l*.45,py=dx/l*.45;
   c.beginPath();c.moveTo(...iso([x+px,y+py]));c.lineTo(...iso([x-px,y-py]));c.stroke()}
  for(const s of [-.28,.28]){c.strokeStyle='#7d7a86';c.lineWidth=2;c.beginPath();this.rails.forEach(([x,y],k)=>{const n=this.rails[Math.min(k+1,this.rails.length-1)],p=this.rails[Math.max(k-1,0)],dx=n[0]-p[0],dy=n[1]-p[1],l=Math.hypot(dx,dy)||1,q=iso([x-dy/l*s,y+dx/l*s]);k?c.lineTo(...q):c.moveTo(...q)});c.stroke()}},
 // ----- dessins -----
 drawMouth(cv){ // entrée de mine (monde du dessus) : ouverture sombre creusée dans la paroi, cadre de poutres, lanterne
  const {i,j,a,hu,hl}=cv,sc=(x,y,h)=>[(x-y)*32+OX,(x+y)*16-h],A=a?sc(i+1,j,hl):sc(i,j+1,hl),B=sc(i+1,j+1,hl),
   bx=(A[0]+B[0])/2,by=(A[1]+B[1])/2,dx=(B[0]-A[0])/2,dy=(B[1]-A[1])/2,hh=Math.min(46,(hu-hl)*.9),w=.85;
  const pt=(s,t)=>[bx+dx*s*w,by+dy*s*w-t*hh];
  X.fillStyle='#050307';X.beginPath();X.moveTo(...pt(-1,0));X.lineTo(...pt(-1,.72));for(let k=0;k<=8;k++){const q=Math.PI*k/8;X.lineTo(...pt(-Math.cos(q),.72+.28*Math.sin(q)))}X.lineTo(...pt(1,0));X.closePath();X.fill();
  X.strokeStyle='#6b4a2c';X.lineWidth=4;X.lineCap='butt';X.beginPath();X.moveTo(...pt(-1.05,0));X.lineTo(...pt(-1.05,.95));X.lineTo(...pt(1.05,.95));X.lineTo(...pt(1.05,0));X.stroke();
  X.strokeStyle='#8f6a3e';X.lineWidth=1.5;X.beginPath();X.moveTo(...pt(-1.1,.98));X.lineTo(...pt(1.1,.98));X.stroke();
  const L=pt(-1.25,1.05),f=.7+.3*Math.sin(T*9);X.fillStyle='rgba(255,170,70,'+.6*f+')';X.beginPath();X.arc(L[0],L[1],3.5+f,0,7);X.fill();X.fillStyle='#ffd27a';X.fillRect(L[0]-1,L[1]-1.5,2,3)},
 drawShaft(x,y){ // puits de lumière et échelle : une sortie
  const g=X.createLinearGradient(x,y-150,x,y+10);g.addColorStop(0,'rgba(190,215,255,0)');g.addColorStop(.5,'rgba(190,215,255,.16)');g.addColorStop(1,'rgba(220,235,255,.3)');
  X.fillStyle=g;X.beginPath();X.moveTo(x-18,y-150);X.lineTo(x+18,y-150);X.lineTo(x+30,y+6);X.lineTo(x-30,y+6);X.fill();
  for(let k=0;k<5;k++){const t=(T*.15+k/5)%1;X.fillStyle='rgba(230,240,255,'+(.5-Math.abs(t-.5))+')';X.fillRect(x-14+k*7+Math.sin(T+k)*3,y-140+t*140,1.5,1.5)}
  X.strokeStyle='#7a5532';X.lineWidth=3;X.beginPath();X.moveTo(x-8,y+2);X.lineTo(x-6,y-70);X.moveTo(x+8,y+2);X.lineTo(x+6,y-70);X.stroke();
  X.lineWidth=2;for(let k=0;k<7;k++){const yy=y-4-k*10;X.beginPath();X.moveTo(x-8+k*.3,yy);X.lineTo(x+8-k*.3,yy);X.stroke()}},
 drawTorch(x,y,s){X.fillStyle='#4a3020';X.fillRect(x-2,y-22,4,22);X.fillStyle='#2a1a10';X.fillRect(x-4,y-24,8,4);
  const f=Math.sin(T*11+s*3)*.5+.5;X.fillStyle='rgba(255,120,30,.9)';X.beginPath();X.ellipse(x,y-29,4+f,7+f*2,0,0,7);X.fill();X.fillStyle='#ffe08a';X.beginPath();X.ellipse(x,y-28,2,4,0,0,7);X.fill()},
 drawBeam(x,y,s){ // étai de mine : deux poteaux et une traverse (cadre en travers de la galerie)
  const dx=s?10:-10,dy=5;X.fillStyle='#4e3420';X.fillRect(x-dx-2,y-dy-44,4,44);X.fillRect(x+dx-2,y+dy-44,4,44);
  X.strokeStyle='#5e4026';X.lineWidth=5;X.beginPath();X.moveTo(x-dx-3,y-dy-44);X.lineTo(x+dx+3,y+dy-44);X.stroke();X.strokeStyle='#7a5532';X.lineWidth=1.5;X.beginPath();X.moveTo(x-dx-3,y-dy-46);X.lineTo(x+dx+3,y+dy-46);X.stroke()},
 drawCrystal(x,y,c){const h=c.hue,s=c.sz,f=.75+.25*Math.sin(T*2+x);X.save();X.translate(x,y);X.scale(s,s);
  for(const [ox,hh,w,r] of [[-6,22,5,-.25],[0,34,7,0],[7,18,5,.3],[3,12,4,.5]]){X.save();X.translate(ox,0);X.rotate(r);
   X.fillStyle='hsl('+h+',70%,'+(38+f*10)+'%)';X.beginPath();X.moveTo(-w,0);X.lineTo(-w*.7,-hh*.8);X.lineTo(0,-hh);X.lineTo(w*.7,-hh*.8);X.lineTo(w,0);X.fill();
   X.fillStyle='hsla('+h+',90%,85%,.55)';X.beginPath();X.moveTo(-w*.2,-2);X.lineTo(-w*.35,-hh*.75);X.lineTo(0,-hh*.95);X.lineTo(w*.05,-4);X.fill();X.restore()}
  X.restore()},
 drawStal(x,y,o){const s=.7+o.h*.6;X.fillStyle='#4a423e';X.beginPath();X.moveTo(x-8*s,y+2);X.lineTo(x-2*s,y-26*s);X.lineTo(x+1,y-30*s);X.lineTo(x+8*s,y+2);X.fill();
  X.fillStyle='rgba(200,190,180,.18)';X.beginPath();X.moveTo(x-5*s,y);X.lineTo(x-1*s,y-26*s);X.lineTo(x-.5,y);X.fill();X.fillStyle='rgba(0,0,0,.3)';X.beginPath();X.ellipse(x,y+2,10*s,4*s,0,0,7);X.fill()},
 drawProp(t,x,y){X.fillStyle='rgba(0,0,0,.35)';X.beginPath();X.ellipse(x,y+1,13,5,0,0,7);X.fill();
  if(t=='barrel'){X.fillStyle='#6a4426';X.fillRect(x-8,y-20,16,20);X.fillStyle='#4a2e18';X.fillRect(x-8,y-15,16,2);X.fillRect(x-8,y-6,16,2);X.fillStyle='#82593a';X.beginPath();X.ellipse(x,y-20,8,3,0,0,7);X.fill()}
  else if(t=='crate'){X.fillStyle='#7a5532';X.fillRect(x-10,y-18,20,18);X.strokeStyle='#4a321e';X.lineWidth=2;X.strokeRect(x-10,y-18,20,18);X.beginPath();X.moveTo(x-10,y-18);X.lineTo(x+10,y);X.stroke()}
  else{X.fillStyle='#55525e';X.beginPath();X.moveTo(x-14,y-16);X.lineTo(x+14,y-16);X.lineTo(x+10,y-4);X.lineTo(x-10,y-4);X.fill();X.fillStyle='#6d5a48';X.fillRect(x-12,y-20,24,5);
   X.fillStyle='#8a7a66';for(let k=0;k<4;k++){X.beginPath();X.arc(x-8+k*5,y-21,3,0,7);X.fill()}X.fillStyle='#222';X.beginPath();X.arc(x-8,y-3,3,0,7);X.arc(x+8,y-3,3,0,7);X.fill()}},
 // façade d'une maison creusée dans la roche : dessinée dans le plan de la paroi (x le long de la paroi, y vers le haut)
 drawDoor(d){const [bx,by]=P(...d.fm),ux=d.a?-32:32,uy=16,L=Math.hypot(ux,uy),st=GR_HOUSE[d.k],h=(k,m)=>hash2(k,m,d.r[0]*7+d.r[1]);
  X.save();X.translate(bx,by);X.transform(ux/L,uy/L,0,1,0,0);X.scale(GR_DOOR_SC,GR_DOOR_SC);
  // maçonnerie : gros blocs irréguliers autour de l'ouverture
  X.fillStyle='rgba(0,0,0,.35)';X.fillRect(-44,-4,88,8);
  for(let k=0;k<26;k++){const ang=Math.PI*(k/25),r=29+h(k,1)*5,px=-Math.cos(ang)*r,py=-Math.sin(ang)*(r+14)-(k%2)*2;const w=9+h(k,2)*5,hh=7+h(k,3)*4;
   X.fillStyle=['#5b5350','#686060','#4e4744','#736a64'][k%4];X.beginPath();X.moveTo(px-w/2,py+hh/2);X.lineTo(px-w/2+1,py-hh/2);X.lineTo(px+w/2,py-hh/2-1);X.lineTo(px+w/2-1,py+hh/2);X.closePath();X.fill();
   X.fillStyle='rgba(255,240,220,.12)';X.fillRect(px-w/2+1,py-hh/2,w-2,1.5)}
  for(const s of [-1,1]){X.fillStyle='#5f5754';X.fillRect(s*30-7,-22,14,22);X.fillStyle='rgba(0,0,0,.25)';X.fillRect(s*30+(s>0?3:-7),-22,4,22)} // piliers
  // ouverture : sombre au fond, lueur chaude de l'intérieur, rideau en peau
  X.fillStyle='#120a06';X.beginPath();X.moveTo(-20,0);X.lineTo(-20,-30);X.quadraticCurveTo(-20,-50,0,-50);X.quadraticCurveTo(20,-50,20,-30);X.lineTo(20,0);X.closePath();X.fill();
  const f=.85+.15*Math.sin(T*7+d.r[0]),g=X.createLinearGradient(0,-50,0,0);g.addColorStop(0,'rgba(255,150,60,0)');g.addColorStop(1,'rgba(255,170,80,'+.55*f+')');X.fillStyle=g;X.fill();
  X.fillStyle=st.cloth;X.beginPath();X.moveTo(-20,-30);X.quadraticCurveTo(-20,-50,0,-50);X.lineTo(-2,-50);X.quadraticCurveTo(-8,-26,-16+Math.sin(T*1.3)*1.5,-6);X.lineTo(-20,-6);X.closePath();X.fill();
  X.fillStyle='rgba(0,0,0,.25)';X.fillRect(-12,-44,2,36);
  // linteau de bois, marche de pierre
  X.fillStyle='#5a3c22';X.fillRect(-26,-54,52,7);X.fillStyle='#7a5432';X.fillRect(-26,-54,52,2);for(const s of [-1,1]){X.fillStyle='#3a2616';X.fillRect(s*22-2,-53,4,4)}
  X.fillStyle='#6e6662';X.fillRect(-24,-3,48,5);X.fillStyle='rgba(255,255,255,.12)';X.fillRect(-24,-3,48,1.5);
  // enseigne suspendue : icône de la maison
  X.strokeStyle='#3a2616';X.lineWidth=2;X.beginPath();X.moveTo(26,-60);X.lineTo(44,-60);X.moveTo(31,-60);X.lineTo(31,-56);X.moveTo(41,-60);X.lineTo(41,-56);X.stroke();
  const sw=Math.sin(T*1.7+d.r[1])*.06;X.save();X.translate(36,-56);X.rotate(sw);X.fillStyle='#7a5432';X.fillRect(-11,0,22,18);X.strokeStyle='#4a301a';X.lineWidth=1.5;X.strokeRect(-11,0,22,18);
  X.fillStyle=st.ic;X.font='bold 13px serif';X.textAlign='center';X.textBaseline='middle';X.fillText(st.icon,0,10);X.restore();
  // lanterne à côté de la porte
  const lf=.75+.25*Math.sin(T*9+d.r[0]*3);X.fillStyle='#2a1a10';X.fillRect(-36,-48,2,10);X.fillStyle='rgba(255,180,80,'+.9*lf+')';X.fillRect(-39,-40,8,9);X.strokeStyle='#2a1a10';X.lineWidth=1;X.strokeRect(-39,-40,8,9);
  X.restore()},
 drawBed(x,y){ // lit de paille sous un auvent, le petit malade couché (sprite gobelin couché), une couverture
  X.fillStyle='rgba(0,0,0,.35)';X.beginPath();X.ellipse(x,y+2,30,11,0,0,7);X.fill();
  X.fillStyle='#5a3c22';X.fillRect(x-28,y-12,56,12);X.fillStyle='#c9b27a';X.fillRect(x-26,y-18,52,8);
  X.fillStyle='#e9dcc0';X.beginPath();X.ellipse(x-17,y-19,9,5,0,0,7);X.fill();X.strokeStyle='#9a8a68';X.lineWidth=1;X.stroke(); // oreiller
  Quete.drawKogo(x+11,y-6+Math.sin(T*1.6)*.5,.72,'lie');
  const bg=X.createLinearGradient(0,y-28,0,y-10);bg.addColorStop(0,'#a04a42');bg.addColorStop(1,'#6a2e2a'); // couverture bombée, qui respire
  const br=Math.sin(T*1.6)*1.2;X.fillStyle=bg;X.beginPath();X.moveTo(x-14,y-9);X.quadraticCurveTo(x-8,y-28-br,x+8,y-25-br);X.quadraticCurveTo(x+24,y-24,x+26,y-9);X.closePath();X.fill();X.strokeStyle='#3e1a18';X.lineWidth=1.2;X.stroke();
  X.strokeStyle='rgba(230,190,150,.5)';X.beginPath();for(let k=0;k<3;k++){X.moveTo(x-4+k*9,y-24-br+k);X.lineTo(x-2+k*9,y-13)}X.stroke();
  X.fillStyle='#eee';X.font='10px serif';const z=(T*.7)%1;X.globalAlpha=1-z;X.fillText('z',x-20+z*6,y-30-z*14);X.globalAlpha=1},
 drawPick(x,y){X.strokeStyle='#6a4a2a';X.lineWidth=3;X.beginPath();X.moveTo(x-4,y);X.lineTo(x+6,y-30);X.stroke();X.strokeStyle='#9a9aa6';X.lineWidth=4;X.beginPath();X.moveTo(x-6,y-26);X.quadraticCurveTo(x+6,y-36,x+18,y-28);X.stroke()},
 drawBall(x,y){if(Quete.s.ball)return; // socle de pierre, boule orangée à quatre étoiles rouges, lueur
  X.fillStyle='#5a545e';X.fillRect(x-10,y-14,20,14);X.fillStyle='#6e6872';X.beginPath();X.ellipse(x,y-14,12,5,0,0,7);X.fill();
  const f=.7+.3*Math.sin(T*3),g=X.createRadialGradient(x,y-26,0,x,y-26,26);g.addColorStop(0,'rgba(255,170,60,'+.5*f+')');g.addColorStop(1,'rgba(255,120,30,0)');X.fillStyle=g;X.fillRect(x-26,y-52,52,52);
  const b=X.createRadialGradient(x-3,y-30,1,x,y-26,9);b.addColorStop(0,'#fff2c0');b.addColorStop(.35,'#ffb030');b.addColorStop(1,'#d86a10');X.fillStyle=b;X.beginPath();X.arc(x,y-26,9,0,7);X.fill();
  X.fillStyle='#d01818';for(const [a,b2] of [[-3,-29],[3,-28],[-2,-23],[3,-22]])this.star(a+x,b2+y,2)},
 star(x,y,r){X.beginPath();for(let k=0;k<10;k++){const a=-Math.PI/2+k*Math.PI/5,rr=k%2?r*.45:r;X.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr)}X.fill()},
 drawChest(x,y,c){if(c.gone)return;X.fillStyle='rgba(0,0,0,.35)';X.beginPath();X.ellipse(x,y+1,14,5,0,0,7);X.fill();
  X.fillStyle='#6a3e1e';X.fillRect(x-12,y-14,24,14);X.fillStyle='#7e4c26';X.beginPath();X.moveTo(x-12,y-14);X.quadraticCurveTo(x,y-24,x+12,y-14);X.fill();
  X.fillStyle='#d9a93a';X.fillRect(x-12,y-14,24,2);X.fillRect(x-2,y-12,4,5);X.fillRect(x-13,y-14,2,14);X.fillRect(x+11,y-14,2,14)},
 drawCrack(){if(Quete.s.dug>=1)return this.drawRubble(); // mur fissuré : un éboulis de gros blocs qui bouche la galerie, une fissure lumineuse au milieu
  const i=GR_CRACK_X,sh=Quete.s.digT>0?2.5*Math.sin(T*40):0,js=this.crack,mid=js[js.length>>1];
  for(const j of js){const [x,y]=P(i+.5,j+.5),r=hash2(i,j,3),h=58+r*22,w=30;X.save();X.translate(x+sh,y);
   X.fillStyle='rgba(0,0,0,.4)';X.beginPath();X.ellipse(0,2,w,10,0,0,7);X.fill();
   const pts=[[-w,0],[-w+4,-h*.55],[-w*.5,-h*.92],[w*.1,-h],[w*.6,-h*.8],[w,-h*.35],[w-2,0]];
   X.fillStyle='#4a4250';X.beginPath();pts.forEach((p,k)=>k?X.lineTo(...p):X.moveTo(...p));X.closePath();X.fill();
   X.fillStyle='#5e5664';X.beginPath();X.moveTo(-w+4,-h*.55);X.lineTo(-w*.5,-h*.92);X.lineTo(w*.1,-h);X.lineTo(w*.05,-h*.45);X.lineTo(-w*.4,-h*.3);X.closePath();X.fill();
   X.fillStyle='#362f3a';X.beginPath();X.moveTo(w*.05,-h*.45);X.lineTo(w*.1,-h);X.lineTo(w*.6,-h*.8);X.lineTo(w,-h*.35);X.lineTo(w-2,0);X.lineTo(0,0);X.closePath();X.fill();
   X.strokeStyle='rgba(20,16,22,.8)';X.lineWidth=1.5;X.beginPath();X.moveTo(-w*.6,-h*.2);X.lineTo(-w*.2,-h*.35);X.moveTo(w*.3,-h*.6);X.lineTo(w*.5,-h*.4);X.stroke();
   if(j==mid){X.strokeStyle='rgba(10,8,12,.95)';X.lineWidth=2.5;X.beginPath();X.moveTo(-2,-h*.95);X.lineTo(4,-h*.7);X.lineTo(-5,-h*.5);X.lineTo(3,-h*.28);X.lineTo(-1,-4);X.moveTo(4,-h*.7);X.lineTo(14,-h*.62);X.moveTo(-5,-h*.5);X.lineTo(-16,-h*.44);X.stroke();
    X.strokeStyle='rgba(255,190,100,'+(.35+.25*Math.sin(T*2))+')';X.lineWidth=1;X.stroke()}
   X.restore()}},
 // porte de pierre de la galerie B : grande dalle gravée ; quand le roi l'ordonne, elle remonte dans la roche
 drawGate(){const s=Quete.s,up=s.gate?Math.max(0,s.gateT):0,i0=this.gate[0],i1=this.gate.at(-1)+1,y=GR_GATE_J+1;if(up>=1)return;
  const A=P(i0,y),B=P(i1,y),H=70,lift=up*H,sh=s.gate&&up<1?Math.sin(T*50)*1.5:0;X.save();X.beginPath();X.moveTo(A[0],A[1]-H-30);X.lineTo(B[0],B[1]-H-30);X.lineTo(B[0],B[1]+4);X.lineTo(A[0],A[1]+4);X.clip();
  X.translate(sh,-lift);X.fillStyle='#4e4652';X.beginPath();X.moveTo(A[0],A[1]);X.lineTo(B[0],B[1]);X.lineTo(B[0],B[1]-H);X.lineTo(A[0],A[1]-H);X.closePath();X.fill();
  X.strokeStyle='#2e2832';X.lineWidth=2;for(let k=1;k<4;k++){const t=k/4;X.beginPath();X.moveTo(A[0],A[1]-H*t);X.lineTo(B[0],B[1]-H*t);X.stroke()}
  const m=[(A[0]+B[0])/2,(A[1]+B[1])/2-H*.55],f=.6+.4*Math.sin(T*2);X.strokeStyle='rgba(120,220,160,'+.5*f+')';X.lineWidth=2;X.beginPath();X.arc(m[0],m[1],11,0,7);X.moveTo(m[0]-6,m[1]+4);X.lineTo(m[0],m[1]-7);X.lineTo(m[0]+6,m[1]+4);X.stroke(); // sceau du roi
  X.fillStyle='rgba(255,255,255,.08)';X.beginPath();X.moveTo(A[0],A[1]-H);X.lineTo(B[0],B[1]-H);X.lineTo(B[0],B[1]-H+4);X.lineTo(A[0],A[1]-H+4);X.fill();X.restore()},
 drawRubble(){const i=GR_CRACK_X;for(const j of this.crack){const [x,y]=P(i+.5,j+.5);X.fillStyle='#4a434c';for(let k=0;k<3;k++){X.beginPath();X.ellipse(x-10+k*9+(j%2)*4,y-2-(k%2)*3,6,4,0,0,7);X.fill()}}},
 items(){const pick=()=>Carte.free[R()*Carte.free.length|0];for(const t of ['lantern','lantern']){const f=pick();Objets.list.push({t,x:f[0]+.5,y:f[1]+.5,ph:R()*6,d:0})}},
 // lueurs (après le brouillard, en mode « lighter ») : torches, cristaux, boule, forge
 glow(vis,LG){if(Bosquet.on)return Bosquet.glow(vis,LG);if(Etages.on)return Etages.glow(vis,LG);if(Zone.cur.startsWith('in_'))return Interieur.glow(vis,LG);if(Zone.cur!='bas'||!this.torches)return;const lit=(x,y,r,c)=>{if(!vis(x,y))return;const g=X.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,c);g.addColorStop(1,'rgba(0,0,0,0)');X.fillStyle=g;X.fillRect(x-r,y-r,r*2,r*2)};
  for(const [tx,ty] of this.torches){const [x,y]=P(tx,ty),f=.8+.2*Math.sin(T*11+tx*3);lit(x,y-29,70,'rgba(255,170,80,'+.45*f*LG+')')}
  for(const c of this.crystals){const [x,y]=P(c.i+.5,c.j+.5);lit(x,y-16,46,c.hue>250?'rgba(190,120,255,'+.32*LG+')':'rgba(110,190,255,'+.32*LG+')')}
  if(!Quete.s.ball){const [x,y]=P(this.ball.i+.5,this.ball.j+.5);lit(x,y-26,60,'rgba(255,160,60,'+.5*LG+')')}
  for(const s of [this.exitA,this.exitB]){const [x,y]=P(...s);lit(x,y-20,80,'rgba(200,220,255,'+.3*LG+')')}},
 // gobelins : routines (aller d'un point à l'autre, s'arrêter, travailler) et quelques phrases (bouton Lire)
 // habitants de la place : ils vont d'une porte à l'autre, s'arrêtent, discutent (bouton Lire)
 npcs(){const D=this.doors,fr=k=>D[k]?D[k].front:this.VIL,[vx,vy]=this.VIL,G=[];
  const def=(k,name,say,route,id)=>G.push({t:'gob'+k,name,say,route,id});
  def('m','Le crieur du village',()=>Quete.crierSay(),[[[vx+.5,vy+.5],5,'look'],[[vx-1.5,vy+1.8],3,'idle']]);
  def('f','Une gobeline',["Tu cherches la forge ? C'est la porte avec l'enclume. Si tu as des pièces, la forgeronne te fera quelque chose de beau.","Le marchand vend de tout… quand il est de bonne humeur."],[[fr('marchand'),3,'look'],[[vx-2,vy-2],2,'idle'],[fr('forge'),3,'look']]);
  def('m','Un mineur',["Le mur au bout de la galerie ouest sonne creux. Moi, je n'y touche pas.","On ne creuse plus de ce côté depuis l'éboulement. La mine, c'est la porte à la pioche."],[[fr('mine'),3,'idle'],[[vx+3,vy-1],2,'look'],[[40.5,23.6],4,'work']],'m1');
  def('m','Un mineur',["Encore un panier et je m'assois.","Le griffon ? On l'entend crier la nuit, tout là-haut. Les petits sont nés au printemps."],[[[39.5,22.6],3,'work'],[fr('mine'),2,'idle'],[[33,21.5],2,'look']],'m2');
  def('m','Le garde du roi',()=>Quete.guardSay(),[[[fr('roi')[0]+D.roi.b*1.2,fr('roi')[1]+D.roi.a*1.2],6,'idle'],[[fr('roi')[0]-D.roi.b*1.2,fr('roi')[1]-D.roi.a*1.2],4,'look']]);
  this.mkGobs(G);
  for(const o of [this.crackObj,...this.signs]){o.txt=-1;o.read=0;Panneaux.list.push(o)}},
 mkGobs(G){this.gobs=[];
  for(const d of G){let n=0;const r0=d.route[0][0];const o={t:d.t,i:r0[0]-.5,j:r0[1]-.5,h:0,d:r0[0]+r0[1],txt:-1,read:0,id:d.id,carry:0,crown:d.crown,talk:()=>['n',d.name+' : '+(typeof d.say=='function'?d.say():d.say[n++%d.say.length])],
    route:d.route,wp:0,path:[],wait:d.route[0][1]*R(),act:d.route[0][2],fl:R()<.5,ph:R()*6,mv:0,task:d.task||null};
   o.bd=(x,y)=>this.drawGob(o,x,y);Carte.objs.push(o);Panneaux.list.push(o);this.gobs.push(o)}},
 upd(dt){if(!this.gobs||Zone.cur=='haut')return;Interieur.upd(dt);for(const o of this.gobs){const x=o.i+.5,y=o.j+.5;o.mv=0;
   if(Panneaux.cur===o||Math.hypot(Joueur.x-x,Joueur.y-y)<1.3&&!o.task){o.fl=Joueur.x-Joueur.y<x-y;continue} // il s'arrête pour te regarder
   if(o.wait>0){o.wait-=dt;continue}
   if(!o.path.length){const nx=(o.wp+1)%o.route.length,[tx,ty]=o.route[nx][0];o.path=Carte.path(Math.floor(x),Math.floor(y),Math.floor(tx),Math.floor(ty)).map(([i,j])=>[i+.5,j+.5]);
    if(!o.path.length||Math.hypot(tx-x,ty-y)<.6){o.wp=nx;o.wait=o.route[nx][1]*(.7+R()*.6);o.act=o.route[nx][2];o.path=[];if(o.task)o.task(nx);continue}o.act='walk'}
   const [px,py]=o.path[0],dx=px-x,dy=py-y,d=Math.hypot(dx,dy),st=(o.task?2.2:1.5)*dt;o.mv=1;
   if(Math.abs(dx-dy)>.02)o.fl=dx-dy<0;
   if(d<=st){o.i=px-.5;o.j=py-.5;o.path.shift();if(!o.path.length){o.wp=(o.wp+1)%o.route.length;o.wait=o.route[o.wp][1]*(.7+R()*.6);o.act=o.route[o.wp][2];if(o.task)o.task(o.wp)}}else{o.i+=dx/d*st;o.j+=dy/d*st}
   o.d=o.i+o.j+1}},
 drawGob(o,x,y){const k=o.t.slice(3),g=GOB[k];if(!g||!g.im.complete)return;const sc=k=='f'?.52:.5,w=g.w*sc,h=g.h*sc,t=T+o.ph;
  let by=0,sx=1,sy=1,rot=0;
  if(o.mv){by=-Math.abs(Math.sin(t*9))*3;rot=Math.sin(t*9)*.05}
  else if(o.act=='work'){const p=Math.sin(t*7);by=p>0?-p*2:0;sy=1+Math.min(0,p)*.06;sx=2-sy;rot=-.08*Math.max(0,p)}
  else if(o.act=='look'){rot=Math.sin(t*1.3)*.06;sy=1+Math.sin(t*2)*.015}
  else sy=1+Math.sin(t*2.2)*.02;
  shadowAt(x,y+1,w*.38*(1+by/20),4.5,.5);X.save();X.translate(x,y+4+by);X.rotate(rot);X.scale(o.fl?-sx:sx,sy);X.drawImage(g.im,-w/2,-h,w,h);X.restore();
  if(o.carry){X.save();X.translate(x,y-h+by);X.scale(.7,.7);this.drawChest(0,0,{});X.restore()}
  if(o.crown){const cx=x,cy=y+4+by-h*.93;X.fillStyle='#e8b830';X.beginPath();X.moveTo(cx-11,cy);X.lineTo(cx-11,cy-9);X.lineTo(cx-6,cy-4);X.lineTo(cx,cy-12);X.lineTo(cx+6,cy-4);X.lineTo(cx+11,cy-9);X.lineTo(cx+11,cy);X.closePath();X.fill();X.strokeStyle='#8a5a10';X.lineWidth=1;X.stroke();X.fillStyle='#d02a2a';X.fillRect(cx-1.5,cy-5,3,3)} // couronne du roi
  if(o.act=='work'&&!o.mv&&Math.sin(t*7)>.85){X.fillStyle='rgba(255,200,90,.9)';for(let s=0;s<3;s++)X.fillRect(x+(o.fl?-1:1)*(w*.35+s*3)+Math.sin(t*31+s)*3,y-h*.35-s*3,2,2)}}};
