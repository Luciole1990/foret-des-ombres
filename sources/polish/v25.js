/* ===== v25 — TRONC CREUX : sortie du niveau 1 (derrière le renard), entrée du niveau 2 (Lucifer en sort) =====
   Repère : coordonnées monde (i,j) en cases. Le tronc est couché le long de i sur TRUNK_LEN cases de la rangée aj,
   ouverture côté +i (avant-droite à l'écran). La case devant l'ouverture (fi,fj)=(ai+TRUNK_LEN,aj) sert de seuil. */
const TRUNK_EXIT_LEVEL=0,TRUNK_ENTRY_LEVEL=1;      // niveau 1 : sortie ; niveau 2 : entrée
const TRUNK_LEN=3;                                  // cases bloquées par le tronc (le long de i)
const TRUNK_CLR=[1,1,2,1];                          // marge sans décor autour : [arrière i, avant i, arrière j, avant j]
const TRUNK_MOUTH_I=TRUNK_X[1];                     // profondeur de l'ouverture (fraction de case depuis ai)
const TRUNK_IN_T=.6,TRUNK_WAIT_T=.35,FOX_LEAVE_T=1.3; // s : entrée dans le tronc, attente au fond avant de sortir, départ du renard
const TRUNK_S0=.5,TRUNK_RING_DY=52;                 // taille du joueur au fond du trou, hauteur de l'anneau d'aide (px monde)
const FOX_LEAVES=34,TRUNK_PUFF=14;                  // particules : feuilles quand le renard s'efface, poussière à la sortie du tronc
const TRUNK_OPEN_GLOW=[.28,.1];                     // lueur du portail une fois ouvert : base, pulsation (0 = trou noir)
const Trunk={exit:0,entry:0,ai:0,aj:0,fi:0,fj:0,st:'',t:0,foxT:-1,open:0,inside:0,fx:[],
 reset(){Object.assign(this,{exit:0,entry:0,st:'',t:0,foxT:-1,open:0,inside:0,fx:[]})},
 // Pose le tronc après Carte.gen (cartes standard des niveaux 1 et 2 seulement)
 setup(){this.reset();const L=LEVELS[Jeu.lvl];if(L.mt||L.et||L.bq||L.hl)return;
  const ex=Jeu.lvl===TRUNK_EXIT_LEVEL,en=Jeu.lvl===TRUNK_ENTRY_LEVEL;if(!ex&&!en)return;
  // seuil visé : coin haut-droite (où le renard apparaît) pour la sortie, case de départ pour l'entrée
  const tx=ex?SAGE_ANCHOR[0]*N:S,ty=ex?SAGE_ANCHOR[1]*N:S,cand=[];
  for(let i=TRUNK_LEN+2;i<N-3;i++)for(let j=3;j<N-3;j++)cand.push([i,j,(i-tx)**2+(j-ty)**2]);
  cand.sort((a,b)=>a[2]-b[2]);
  for(const [fi,fj] of cand.slice(0,400))if(this.tryAt(fi,fj)){this[ex?'exit':'entry']=1;return}},
 zone(fi,fj){const ai=fi-TRUNK_LEN;return[ai-TRUNK_CLR[0],fi+TRUNK_CLR[1],fj-TRUNK_CLR[2],fj+TRUNK_CLR[3]]},
 tryAt(fi,fj){const C=Carte,g=C.g,ai=fi-TRUNK_LEN,aj=fj,[i0,i1,j0,j1]=this.zone(fi,fj);
  if(i0<1||j0<1||i1>N-2||j1>N-2)return 0;
  // pas sur un bâtiment ni un objet scripté (panneau, quête...)
  for(const o of C.objs){const w=o.t=='loc'?2:1;if(o.i+w>i0&&o.i<=i1&&o.j+w>j0&&o.j<=j1&&(o.t=='loc'||o.bd))return 0}
  // essai : décor retiré dans la zone, tronc bloqué ; le seuil et la case devant lui doivent rester accessibles depuis le départ
  const keep=[];for(let i=i0;i<=i1;i++)for(let j=j0;j<=j1;j++)keep.push([i,j,g[i][j]]);
  const isDeco=o=>o.t!='loc'&&!o.bd&&o.i>=i0&&o.i<=i1&&o.j>=j0&&o.j<=j1;
  for(let i=i0;i<=i1;i++)for(let j=j0;j<=j1;j++)if(C.objs.some(o=>isDeco(o)&&o.i==i&&o.j==j))g[i][j]=0;
  const reach=()=>{const s=Array.from({length:N},()=>new Uint8Array(N)),q=[[S,S]];let n=1;s[S][S]=1;
   while(q.length){const [i,j]=q.pop();for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const x=i+a,y=j+b;if(!C.bl(x,y)&&!s[x][y]){s[x][y]=1;n++;q.push([x,y])}}}return{s,n}};
  const r0=reach().n;for(let k=0;k<TRUNK_LEN;k++)g[ai+k][aj]=1;const r1=reach();
  const ok=g[fi][fj]===0&&r1.s[fi][fj]&&r1.s[fi+1][fj]&&r1.n>=r0-TRUNK_LEN;
  if(!ok){for(const [i,j,v] of keep)g[i][j]=v;return 0}
  C.objs=C.objs.filter(o=>!isDeco(o));
  Object.assign(this,{ai,aj,fi,fj});
  C.free=C.free.filter(([i,j])=>i<i0||i>i1||j<j0||j>j1);
  C.objs.push({t:'trunk',i:ai,j:aj,h:0,get d(){return Trunk.depth()},bd:()=>Trunk.drawMap()});
  return 1},
 // Profondeur de tri : fixe pour le décor ; près du tronc, juste avant ou après le joueur selon son côté
 depth(){const p=Joueur,ai=this.ai,aj=this.aj,d0=ai+aj+2.2,fox=this.fi+this.fj+1;
  if(Math.abs(p.x-ai-1.5)>3.2||Math.abs(p.y-aj-.5)>2.6)return d0;
  const behind=(p.y<aj&&p.x<this.fi+.2)||(p.x<ai&&p.y<aj+1.3),pd=p.x+p.y;
  return behind?pd+.01:Math.min(pd-.01,fox-.05)},
 // Niveau 2 : Lucifer attend au fond du tronc pendant le titre
 spawn(){if(!this.entry)return;Object.assign(Joueur,{x:this.ai+TRUNK_LEN-.5,y:this.aj+.5,path:[],act:0,c:0,k:-1});this.st='pre';this.t=0},
 // Renard : il apparaît sur le seuil ; si Lucifer y est, il recule d'une case
 front(){const j=Joueur,f=[this.fi,this.fj],on=Math.floor(j.x)==f[0]&&Math.floor(j.y)==f[1],via=j.path.some(([a,b])=>a==f[0]&&b==f[1]);
  if(via){j.path=[];j.act=0;j.k=-1}
  if(on){let best=null,bd=1e9;for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++){const x=f[0]+a,y=f[1]+b;if((a||b)&&!Carte.bl(x,y)&&a*a+b*b<bd){bd=a*a+b*b;best=[x,y]}}
   if(best)Object.assign(j,{x:best[0]+.5,y:best[1]+.5,path:[],act:0,c:0,k:-1})}
  return f},
 foxA(){return this.foxT<0?1:Math.max(0,1-this.foxT/FOX_LEAVE_T)},
 busy(){return this.st=='pre'||this.st=='out'||this.st=='in'},
 hideP(){return this.st=='pre'||this.inside},
 drawsP(){return this.st=='out'||this.st=='in'},
 // Appelé à chaque image de jeu (hors pause) : départ du renard, ouverture, entrée dans le tronc
 tick(dt){this.fxUpd(dt);if(!this.exit||Jeu.won)return;
  if(Sage.state=='done'&&this.foxT<0){this.foxT=0;this.leaves();
   Snd.tone(660,.18,'triangle',.07,0,990,'s');Snd.tone(880,.22,'triangle',.06,.12,1320,'s');Snd.tone(1175,.3,'sine',.05,.26,1760,'s')}
  if(this.foxT>=0&&!this.open){this.foxT+=dt;if(this.foxT>=FOX_LEAVE_T){this.open=1;Sage.gone=1;Carte.g[this.fi][this.fj]=0;Jeu.msg(tr("Le renard s'est écarté : entre dans le tronc creux."))}}
  const j=Joueur;if(this.open&&!this.st&&Math.floor(j.x)==this.fi&&Math.floor(j.y)==this.fj)this.enter()},
 enter(){const j=Joueur;this.st='in';this.t=0;drag=0;Object.assign(j,{path:[[this.ai+TRUNK_LEN-1,this.aj]],act:1,c:0,k:-1});
  Snd.tone(330,.35,'triangle',.08,0,140,'s');Snd.tone(220,.4,'sine',.06,.1,90,'s')},
 upd(dt){const j=Joueur;this.t+=dt;
  if(this.st=='pre'){if(this.t>=TRUNK_WAIT_T){this.st='out';this.t=0;Object.assign(j,{path:[[this.fi,this.fj]],act:1,c:0,k:-1});this.puff();Snd.tone(260,.12,'triangle',.07,0,520,'s')}}
  else if(this.st=='out'){j.upd(dt);if(!j.act&&!j.path.length)this.st=''}
  else if(this.st=='in'){j.upd(dt);if(this.t>=TRUNK_IN_T){this.st='';this.inside=1;Jeu.win()}}
  this.fxUpd(dt);const k=Math.min(1,dt*8);cam.x+=(j.x-cam.x)*k;cam.y+=(j.y-cam.y)*k},
 // 0 au fond du tronc, 1 sur le seuil
 prog(){return Math.max(0,Math.min(1,Joueur.x-(this.ai+TRUNK_LEN-.5)))},
 drawPlayer(){const j=Joueur,[x,y]=P(j.x,j.y);let k=this.prog();if(this.st=='in')k=Math.min(k,1-Math.min(1,this.t/TRUNK_IN_T));
  const e=easeIO(k),s=lerp(TRUNK_S0,1,e);X.save();X.translate(x,y);X.scale(s,s);X.translate(-x,-y);j.draw(Math.max(0,Math.min(1,e*1.15)));X.restore()},
 drawMap(){const [x,y]=P(this.ai,this.aj-.5),g=this.open?TRUNK_OPEN_GLOW[0]+TRUNK_OPEN_GLOW[1]*Math.sin(T*2.4):0;TrunkExit.draw(x,y,g);
  if(this.open&&!this.st&&!this.inside&&Opt.ring){const [rx,ry]=P(this.fi+.5,this.fj+.5);X.save();ringAt(rx,ry-TRUNK_RING_DY);X.restore()}},
 // Particules : feuilles dorées qui montent quand le renard s'efface, poussière quand Lucifer sort
 leaves(){const [x,y]=P(Sage.x,Sage.y);for(let k=0;k<FOX_LEAVES;k++)this.fx.push({x:x+(R()-.5)*26,y:y-R()*40,vx:(R()-.5)*30,vy:-20-R()*45,a:0,l:.9+R()*.6,s:3+(R()*2|0),c:['#ffd86a','#f2a33a','#fff1b8','#c9e27a'][k%4],sw:R()*6})},
 puff(){const [x,y]=P(this.ai+TRUNK_MOUTH_I,this.aj+.5);for(let k=0;k<TRUNK_PUFF;k++)this.fx.push({x:x+(R()-.5)*10,y:y-6-R()*10,vx:12+R()*30,vy:-8-R()*14,a:0,l:.5+R()*.4,s:3,c:k%3?'#b8a58a':'#e8d7b0',sw:0})},
 fxUpd(dt){for(const p of this.fx){p.a+=dt;p.x+=(p.vx+Math.sin(p.a*6+p.sw)*12)*dt;p.y+=p.vy*dt;p.vy*=1-dt*.8}this.fx=this.fx.filter(p=>p.a<p.l)},
 drawFx(){if(!this.fx.length)return;X.save();for(const p of this.fx){X.globalAlpha=Math.max(0,1-p.a/p.l);X.fillStyle=p.c;X.fillRect(p.x|0,p.y|0,p.s,p.s)}X.restore()}};
Object.assign(D,{"Le renard s'est écarté : entre dans le tronc creux.":["The fox has stepped aside: go into the hollow trunk.","El zorro se ha apartado: entra en el tronco hueco."]});
Object.assign(TX,{"Le renard s'est écarté : entre dans le tronc creux.":["Лис отошёл в сторону: залезай в полое бревно.","La vulpo flankeniris: eniru la kavan trunkon."]});
