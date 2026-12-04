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
 start(C){this.cur='haut';this.saved={};this.cool=ZONE_COOL;this.zm=1;Grotte.gobs=null;Relief.style='haut';Quete.reset();
  if(!Skills._zw){const f=Skills.zoom.bind(Skills);Skills.zoom=()=>f()*Zone.zm;Skills._zw=1}
  // cinématiques de la quête : la partie est figée comme pendant celles du boss ; le héros peut être caché (il est sur le nuage)
  if(!Boss._qw){const u=Boss.upd.bind(Boss),l=Boss.locked.bind(Boss),h=Plaine.hides.bind(Plaine),mt=()=>LEVELS[Jeu.lvl].mt;
   Boss.upd=dt=>{u(dt);if(mt()&&Quete.locked())Quete.cine(dt)};Boss.locked=()=>l()||!!(mt()&&Quete.locked());Plaine.hides=()=>h()||!!(mt()&&Quete.s.hideHero);Boss._qw=1}
  Monde.gen(C)},
 afterNew(){this.music()},
 music(k){try{if(Opt.mv>0)LevelMusic.play(k??(this.cur=='bas'?MUS_GROTTE:MUS_MONT))}catch(e){}},
 // passage d'une zone à l'autre par la porte 'A' ou 'B'
 go(to,via){if(this.busy||to==this.cur)return;this.busy=1;const el=this.fade();el.style.opacity=1;
  setTimeout(()=>{this.saved[this.cur]=this.snap();this.cur=to;
   if(this.saved[to])this.restore(this.saved[to]);else this.make(to);
   const a=to=='bas'?(via=='B'?Grotte.arriveB:Grotte.arriveA):(via=='B'?Monde.caveB.back:Monde.cave.back);
   Object.assign(Joueur,{x:a[0],y:a[1],path:[],k:-1,act:0,c:0});cam.x=Joueur.x;cam.y=Joueur.y;
   Life.reset();Weather.reset(to=='bas'?{}:LEVELS[Jeu.lvl].wx);this.cool=ZONE_COOL;this.music();
   Jeu.msg(to=='bas'?tr('Grotte des gobelins'):tr(LEVELS[Jeu.lvl].name));Jeu.hud();
   el.style.opacity=0;setTimeout(()=>{this.busy=0},ZONE_FADE*1000)},ZONE_FADE*1000)},
 // première visite de la grotte : génération (sans ennemis)
 make(to){if(to!='bas')return;setSize(GR_N);HM=null;HM_ON=0;Relief.style='bas';const r0=rng;rng=seeded(LEVELS[Jeu.lvl].seed+4242);
  Grotte.gen(Carte);Objets.list=[];Panneaux.list=[];Panneaux.cur=null;Panneaux.near=null;
  Grotte.items();Grotte.npcs();Ennemis.list=[];rng=r0;Lum.reset()},
 fade(){if(!this.el){const e=this.el=document.createElement('div');e.style.cssText='position:fixed;inset:0;background:#000;opacity:0;pointer-events:none;z-index:40;transition:opacity '+ZONE_FADE+'s';document.body.appendChild(e)}return this.el},
 upd(dt){if(this.cool>0)this.cool-=dt;Grotte.upd(dt);Quete.upd(dt);
  // plus on monte, plus la caméra recule : on voit la vallée s'éloigner
  const tz=this.cur=='haut'?1-ZONE_ALT_ZOOM*Math.min(1,hAt(Joueur.x,Joueur.y)/192):1;this.zm+=(tz-this.zm)*Math.min(1,dt*1.5);
  if(this.busy||this.cool>0||Quete.locked())return;
  const j=Joueur,near=(p,r=.8)=>p&&Math.hypot(j.x-p[0],j.y-p[1])<r;
  if(this.cur=='haut'){if(Monde.cave&&near([Monde.cave.door[0]+.5,Monde.cave.door[1]]))this.go('bas','A');else if(Monde.caveB&&near([Monde.caveB.door[0]+.5,Monde.caveB.door[1]]))this.go('bas','B')}
  else{if(near(Grotte.exitA))this.go('haut','A');else if(near(Grotte.exitB))this.go('haut','B')}}};

/* ===== LA GROTTE DES GOBELINS : le monde du dessous =====
   Parois de roche (relief), sol de pierre sombre, village au centre, galeries de mine.
   À l'ouest, un mur fissuré cache une salle (coffres, boule à quatre étoiles) et la galerie qui mène à la seconde sortie, au pied du nid. */
const GR_N=46,GR_WALL=72,GR_CRACK_X=9; // taille de la carte (cases) ; hauteur des parois (px) ; colonne du mur fissuré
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
  const open=(x,y)=>{let o=-1;const a=Math.atan2(y-vy,x-vx),rv=10+1.4*Math.sin(a*3+1)+.8*Math.sin(a*5+2);o=Math.max(o,1-Math.hypot(x-vx,(y-vy)*1.1)/rv);
   o=Math.max(o,1-Math.hypot(x-this.ROOM[0],y-this.ROOM[1])/this.ROOM_R,1-Math.hypot(x-this.CRYS[0],y-this.CRYS[1])/this.CRYS_R);
   for(const [pts,rad] of this.GAL)for(let k=0;k<pts.length-1;k++)o=Math.max(o,1-segD(x,y,pts[k],pts[k+1])/(rad+1.1));return o};
  for(let i=2;i<N-2;i++)for(let j=2;j<N-2;j++){const x=i+.5,y=j+.5,o=open(x,y)+(this.fbm(x,y,21)-.5)*.55;
   // à l'ouest du mur fissuré, seules la salle cachée et la galerie B existent (sinon on contournerait le mur)
   if(o>0&&(i>GR_CRACK_X||Math.min(Math.hypot(x-this.ROOM[0],y-this.ROOM[1])-this.ROOM_R-.6,...this.GAL[4][0].slice(1).map((p,k)=>segD(x,y,this.GAL[4][0][k],p)-this.GAL[4][1]-.8),segD(x,y,[GR_CRACK_X+1,22.6],[GR_CRACK_X-.5,22.6])-2)<0))fl[i][j]=1}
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
  // village : huttes gobelines autour de la place
  const mk=(k,name,i,j,style)=>{const l={t:'loc',k,name,i,j,d:i+j+2,found:0,w:P(i+1.4,j+1.9,10),style};l.bd=(x,y)=>this.drawHut(l,x,y);L.push(l);O.push(l);for(let a=0;a<2;a++)for(let b=0;b<2;b++)g[i+a][j+b]=1;return l};
  this.huts={chef:mk('cabane','Hutte du chef',vx-1,vy-7,'chef'),forge:mk('cabane','Forge des gobelins',vx+5,vy-4,'forge'),mine:mk('cabane','Hutte des mineurs',vx+4,vy+4,'mine'),sick:mk('cabane','Hutte du petit malade',vx-7,vy+3,'sick')};
  // le petit malade, dans son lit devant sa hutte ; sa pioche contre le mur
  const H=this.huts.sick;this.bed=add('bed',H.i+2.6,H.j+1.4,1,{bd:(x,y)=>this.drawBed(x,y),talk:()=>Quete.sickTalk()});
  this.pick=add('pick',H.i-.4,H.j+1.9,0,{bd:(x,y)=>{if(!Quete.s.pick)this.drawPick(x,y)}});
  // salle cachée : boule à quatre étoiles sur son socle, deux coffres
  const [rx,ry]=this.ROOM;this.ball=add('ball',rx-.5,ry-1.4,1,{bd:(x,y)=>this.drawBall(x,y)});
  this.chests=[add('chest',rx-1.8,ry+.6,1,{bd:(x,y,o)=>this.drawChest(x,y,this.chests[0])}),add('chest',rx+1,ry+1.4,1,{bd:(x,y)=>this.drawChest(x,y,this.chests[1])})];
  // rails de la mine, torches, étais en bois, cristaux, tonneaux, chariot
  this.rails=Monde.dense([[vx+3,vy+.5],...this.GAL[1][0]],.5);
  const free=(x,y)=>{const i=Math.floor(x),j=Math.floor(y);return fl[i]&&fl[i][j]&&!g[i][j]};
  this.torches=[[vx-3,vy-6],[vx+7.6,vy-3.2],[vx+2.4,vy+5],[vx-5.5,vy+2.6],[sA[0]+1.7,sA[1]+4],[39,22.6],[13,21],[7,33],[27.6,36.6]].filter(p=>free(...p));
  for(const [x,y] of this.torches)add('torch',x-.5,y-.5,1,{d:x+y,bd:(a,b)=>this.drawTorch(a,b,x)});
  for(const [x,y,s] of [[sA[0],sA[1]+6,0],[sA[0],sA[1]+10,0],[35.5,21.6,1],[39.5,22.4,1],[5.2,29,0],[5.8,34,0],[11,22.6,1]])if(fl[Math.floor(x)]&&fl[Math.floor(x)][Math.floor(y)])add('beam',x-.5,y-.5,0,{d:x+y+.3,bd:(a,b)=>this.drawBeam(a,b,s)});
  this.crystals=[];for(let k=0;k<16;k++){const a=k/16*Math.PI*2+R()*.3,r=this.CRYS_R-.6-R()*1.2,x=this.CRYS[0]+Math.cos(a)*r,y=this.CRYS[1]+Math.sin(a)*r;if(free(x,y)){const c=add('crys',x-.5,y-.5,1,{d:x+y,bd:(a2,b2)=>this.drawCrystal(a2,b2,c)});c.hue=R()<.6?200:275;c.sz=.7+R()*.6;this.crystals.push(c)}}
  for(const [x,y,t] of [[vx+1.6,vy-4.5,'barrel'],[vx+2.4,vy-4.1,'barrel'],[vx-3.6,vy-4.6,'crate'],[vx+6.4,vy+1.5,'crate'],[36.5,22.8,'cart']])if(free(x,y))add(t,x-.5,y-.5,1,{d:x+y,bd:(a,b)=>this.drawProp(t,a,b)});
  // décor : stalagmites et cailloux au bord des parois, jamais sur la place ni sur les rails
  const nearWall=(i,j)=>{for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)if(!fl[i+a]||!fl[i+a][j+b])return 1;return 0},onRail=(i,j)=>this.rails.some(([x,y])=>Math.hypot(i+.5-x,j+.5-y)<1.2);
  for(let i=2;i<N-2;i++)for(let j=2;j<N-2;j++){if(g[i][j]||onRail(i,j)||Math.hypot(i+.5-vx,j+.5-vy)<6||Math.hypot(i+.5-sA[0],j+.5-sA[1])<3||Math.hypot(i+.5-sB[0],j+.5-sB[1])<3||Math.abs(i-GR_CRACK_X)<2)continue;const r=R();
   if(nearWall(i,j)&&r<.2)add('stal',i,j,1,{bd:(x,y,o)=>this.drawStal(x,y,o)});else if(nearWall(i,j)&&r<.3)add('mush',i,j,0)}
  // zone atteignable depuis la porte A et (séparément) depuis la porte B
  const seen=Array.from({length:N},()=>Array(N).fill(0)),q=[this.arriveA,this.arriveB].map(([x,y])=>[Math.floor(x),Math.floor(y)]);for(const [a,b] of q)seen[a][b]=1;
  while(q.length){const [i,j]=q.pop();for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const x=i+a,y=j+b;if((!C.bl(x,y)||x==GR_CRACK_X&&fl[x][y])&&!seen[x][y]){seen[x][y]=1;q.push([x,y])}}}
  C.free=[];for(let i=0;i<N;i++)for(let j=0;j<N;j++)if(!g[i][j]){if(!seen[i][j])g[i][j]=1;else if(i>GR_CRACK_X+2)C.free.push([i,j])}
  C.trails=[Monde.dense([this.arriveA,[vx,vy-3]],PATH_STEP)];
  HM_ON=0;C.ground=Terrain.build(C);this.paintGround(C.ground);HM_ON=1},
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
 // hutte gobeline : soubassement de pierres, murs de branches, toit de peaux tendues sur des perches, os et crâne, porte de bois
 drawHut(l,x,y){const st=l.style,bx=x+0,by=y+8,roof={chef:'#7a3b2a',forge:'#5a4a3a',mine:'#6b5536',sick:'#5a6a4a'}[st];
  X.fillStyle='rgba(0,0,0,.4)';X.beginPath();X.ellipse(bx,by,46,20,0,0,7);X.fill();
  X.fillStyle='#4c4448';X.beginPath();X.ellipse(bx,by-4,40,17,0,0,7);X.fill();for(let k=0;k<14;k++){const a=k/14*Math.PI*2;X.fillStyle=k%2?'#5d5458':'#6b6266';X.beginPath();X.ellipse(bx+Math.cos(a)*38,by-4+Math.sin(a)*15,5,3.5,0,0,7);X.fill()}
  X.fillStyle='#5a3e26';X.beginPath();X.ellipse(bx,by-8,34,14,0,0,Math.PI);X.lineTo(bx-34,by-34);X.ellipse(bx,by-34,34,14,0,Math.PI,0,true);X.closePath();X.fill();
  X.strokeStyle='#3e2a18';X.lineWidth=2;for(let k=-30;k<=30;k+=6){X.beginPath();X.moveTo(bx+k,by-8+Math.sqrt(Math.max(0,1-(k/34)**2))*14);X.lineTo(bx+k,by-34+Math.sqrt(Math.max(0,1-(k/34)**2))*14);X.stroke()}
  X.fillStyle=roof;X.beginPath();X.moveTo(bx-42,by-30);X.quadraticCurveTo(bx-30,by-56,bx,by-76);X.quadraticCurveTo(bx+30,by-56,bx+42,by-30);X.quadraticCurveTo(bx,by-14,bx-42,by-30);X.fill();
  X.fillStyle='rgba(255,230,200,.12)';X.beginPath();X.moveTo(bx-38,by-31);X.quadraticCurveTo(bx-26,by-54,bx-2,by-72);X.quadraticCurveTo(bx-14,by-48,bx-20,by-26);X.fill();
  X.strokeStyle='rgba(30,15,8,.55)';X.lineWidth=1.5;for(let k=-3;k<=3;k++){X.beginPath();X.moveTo(bx+k*11,by-22+Math.abs(k)*-2);X.quadraticCurveTo(bx+k*6,by-50,bx,by-74);X.stroke()}
  X.strokeStyle='#8a6a44';X.lineWidth=3;X.beginPath();X.moveTo(bx-6,by-70);X.lineTo(bx-12,by-90);X.moveTo(bx+4,by-72);X.lineTo(bx+10,by-92);X.stroke();
  X.fillStyle='#e8e0cc';X.beginPath();X.arc(bx,by-60,6,0,7);X.fill();X.fillStyle='#2a1a10';X.fillRect(bx-3,by-62,2,2);X.fillRect(bx+1,by-62,2,2);X.fillRect(bx-2,by-57,4,1.5);
  X.fillStyle='#2c1c10';X.beginPath();X.moveTo(bx+6,by-6);X.lineTo(bx+6,by-24);X.quadraticCurveTo(bx+14,by-32,bx+22,by-22);X.lineTo(bx+22,by-2);X.fill();
  X.fillStyle='#6e4a2a';X.fillRect(bx+8,by-20,12,17);X.fillStyle='#4a321e';X.fillRect(bx+13,by-20,1.5,17);
  if(st=='forge'){const f=.7+.3*Math.sin(T*13);X.fillStyle='#3a3a40';X.fillRect(bx-34,by-14,14,10);X.fillStyle='rgba(255,'+(120+80*f|0)+',40,.9)';X.beginPath();X.ellipse(bx-27,by-15,6,3,0,0,7);X.fill();
   X.fillStyle='rgba(200,200,210,.35)';for(let k=0;k<3;k++){const t=(T*.5+k/3)%1;X.beginPath();X.arc(bx-2+Math.sin(T+k)*4,by-80-t*40,4+t*6,0,7);X.fill()}}
  if(st=='chef'){X.fillStyle='#9a2a20';X.fillRect(bx-46,by-60,2,40);X.beginPath();X.moveTo(bx-44,by-60);X.lineTo(bx-30,by-55);X.lineTo(bx-44,by-50);X.fill()}},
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
 drawRubble(){const i=GR_CRACK_X;for(const j of this.crack){const [x,y]=P(i+.5,j+.5);X.fillStyle='#4a434c';for(let k=0;k<3;k++){X.beginPath();X.ellipse(x-10+k*9+(j%2)*4,y-2-(k%2)*3,6,4,0,0,7);X.fill()}}},
 items(){const pick=()=>Carte.free[R()*Carte.free.length|0];for(const t of ['lantern','lantern']){const f=pick();Objets.list.push({t,x:f[0]+.5,y:f[1]+.5,ph:R()*6,d:0})}},
 // lueurs (après le brouillard, en mode « lighter ») : torches, cristaux, boule, forge
 glow(vis,LG){if(Zone.cur!='bas'||!this.torches)return;const lit=(x,y,r,c)=>{if(!vis(x,y))return;const g=X.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,c);g.addColorStop(1,'rgba(0,0,0,0)');X.fillStyle=g;X.fillRect(x-r,y-r,r*2,r*2)};
  for(const [tx,ty] of this.torches){const [x,y]=P(tx,ty),f=.8+.2*Math.sin(T*11+tx*3);lit(x,y-29,70,'rgba(255,170,80,'+.45*f*LG+')')}
  for(const c of this.crystals){const [x,y]=P(c.i+.5,c.j+.5);lit(x,y-16,46,c.hue>250?'rgba(190,120,255,'+.32*LG+')':'rgba(110,190,255,'+.32*LG+')')}
  if(!Quete.s.ball){const [x,y]=P(this.ball.i+.5,this.ball.j+.5);lit(x,y-26,60,'rgba(255,160,60,'+.5*LG+')')}
  for(const s of [this.exitA,this.exitB]){const [x,y]=P(...s);lit(x,y-20,80,'rgba(200,220,255,'+.3*LG+')')}},
 // gobelins : routines (aller d'un point à l'autre, s'arrêter, travailler) et quelques phrases (bouton Lire)
 npcs(){const H=this.huts,door=l=>[l.i+1,l.j+2.3],[vx,vy]=this.VIL,G=[];
  const def=(k,name,say,route,id)=>G.push({t:'gob'+k,name,say,route,id});
  def('c','Le chef gobelin',()=>Quete.chefSay(),[[door(H.chef),4,'idle'],[[vx,vy],3,'look'],[door(H.forge),2,'look'],[[vx-2,vy+1],2,'idle']]);
  def('f','La forgeronne',["Le fer de la montagne chante sous le marteau.","Pour grimper là-haut, il te faudra plus que tes petites jambes."],[[door(H.forge),2.5,'work'],[[H.forge.i+2.6,H.forge.j+1],4,'work']]);
  def('m','Un mineur',["Le mur au bout de la galerie ouest sonne creux. Moi, je n'y touche pas.","On ne creuse plus de ce côté depuis l'éboulement."],[[[40,23.2],4,'work'],[door(H.mine),2,'idle']],'m1');
  def('m','Un mineur',["Encore un panier et je m'assois.","Les rails, je les suis cent fois par jour."],[[door(H.mine),2,'idle'],[[33,21.5],2,'look'],[[40.5,23.8],3,'work']],'m2');
  def('m','Le gardien',()=>Quete.guardSay(),[[[H.sick.i+5,H.sick.j+3.4],6,'idle'],[[H.sick.i+5.4,H.sick.j+.4],3,'look']]);
  this.gobs=[];
  for(const d of G){let n=0;const r0=d.route[0][0];const o={t:d.t,i:r0[0]-.5,j:r0[1]-.5,h:0,d:r0[0]+r0[1],txt:-1,read:0,id:d.id,carry:0,talk:()=>['n',d.name+' : '+(typeof d.say=='function'?d.say():d.say[n++%d.say.length])],
    route:d.route,wp:0,path:[],wait:d.route[0][1]*R(),act:d.route[0][2],fl:R()<.5,ph:R()*6,mv:0};
   o.bd=(x,y)=>this.drawGob(o,x,y);Carte.objs.push(o);Panneaux.list.push(o);this.gobs.push(o)}
  for(const o of [this.bed,this.crackObj]){o.txt=-1;o.read=0;Panneaux.list.push(o)}},
 upd(dt){if(!this.gobs||Zone.cur!='bas')return;for(const o of this.gobs){const x=o.i+.5,y=o.j+.5;o.mv=0;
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
  if(o.act=='work'&&!o.mv&&Math.sin(t*7)>.85){X.fillStyle='rgba(255,200,90,.9)';for(let s=0;s<3;s++)X.fillRect(x+(o.fl?-1:1)*(w*.35+s*3)+Math.sin(t*31+s)*3,y-h*.35-s*3,2,2)}}};
