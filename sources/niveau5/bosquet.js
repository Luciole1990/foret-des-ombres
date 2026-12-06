/* ===== NIVEAU 7 : LE BOSQUET AUX LUCIOLES — carte dessinée par Mél =====
   Carte du dessus 48×48 (BQ_GRID, tirée du dessin de Mél, voir bosquet_grid.json) : cases (i, j) = (colonne, ligne) du dessin, i vers la droite, j vers le bas.
   '.' sol · 'T' lignée d'arbres (le labyrinthe) · 'w' eau peu profonde (on y marche, plus lentement) · 'W' eau profonde (on s'y noie : une vie perdue) · 'R' vieilles ruines de bois.
   Déroulé : Lucifer tombe du puits du niveau 6 dans l'oubliette d'un château fermé (zone 'in_chateau', murs de briques, ~1 min 30 de jeu) :
   grille rouillée → couloir des pics → salle des gardes (levier → porte) → grande salle (trois leviers de couleur → herse) ; la clé est dans la réserve (ouest),
   la règle des couleurs dans l'armurerie (est) ; herse → porte à clé → sortie devant la porte est du château. Puis le labyrinthe d'arbres jusqu'au chemin violet
   (BQ_GOAL, en bas à droite) : fondu au noir, victoire. Quatre maisons habitées (fondu au noir puis intérieur). Dialogues encore provisoires. */
const BQ_N=48,BQ_CN=40,BQ_WALL=96;
const BQ_HOUSES=[[21,9],[26,12],[30,14],[30,18]];                  // coin (i, j) de chaque maison (2×2 cases), porte vers +j
const BQ_CAS=[3,4,6,5];                                            // château vu de dehors : coin (i, j), largeur, profondeur (cases bloquées)
const BQ_CSO=[230,340],BQ_CSW=500,BQ_CSH=570;                      // toile du château : position du coin (i, j) dans la toile, taille (px)
const BQ_DOOR=[9.6,6.5],BQ_BACK=[10.7,6.5];                        // porte est du château : déclencheur ; arrivée en sortant
const BQ_RUINS=[[40,13],[15,32],[16,39]];                          // centres des ruines de bois
const BQ_GOAL=[44.5,44.5];                                         // le chemin violet : la sortie du niveau
const BQ_DEEP=.55,BQ_SAFE=.25;                                     // eau profonde : seuil de noyade et de « terre ferme » (champ lissé 0..1, comme le dessin)
// pièces du château (i0, j0, i1, j1 inclus) : oubliette, couloir des pics, salle des gardes, couloir, grande salle, couloir ouest, réserve, couloir est, armurerie, couloir de la herse
const BQ_ROOMS=[[4,5,8,9],[9,7,16,8],[17,3,25,12],[17,13,18,17],[12,18,29,29],[9,22,11,23],[4,19,8,26],[30,23,32,24],[33,20,37,27],[19,30,22,36]];
const BQ_ARR0=[6.5,7.2],BQ_ARRG=[21,35.6],BQ_EXITIN=[21,36.5];     // chute dans l'oubliette ; retour par la sortie ; sortie du château
const BQ_GRATE=[9,7,8],BQ_DOOR1=[17,18,13],BQ_PORT=[19,22,31],BQ_KEYDOOR=[19,22,34]; // grille (i, j0, j1) ; portes et herse (i0, i1, j)
// rangées de pics : [i0, i1, j0, j1, décalage (s)] ; un cycle de BQ_SPK_P secondes, sortis entre BQ_SPK_UP[0] et [1] du cycle
const BQ_SPIKES=[[11,11,7,8,0],[13,13,7,8,.8],[15,15,7,8,1.6],[10,10,22,23,.4],[31,31,23,24,1.2],[19,22,32,32,.6]];
const BQ_SPK_P=2.4,BQ_SPK_UP=[.5,.9];
const BQ_LEV_COL=['#b02a24','#2a4ab0','#b02a24'],BQ_LEV_GOAL=[1,0,1],BQ_LEV_START=[1,1,0];   // leviers de la grande salle : couleur, position voulue (1 = en haut), départ
const BQ_FALL={shaft:.9,drop:.6,daze:3.9};                         // atterrissage : fin du puits plein écran, chute dans l'oubliette, sonné (s)
const BQ_LV=['Le château des Oubliés','La maison du bûcheron','La maison aux bocaux','La maison du pêcheur','La maison du passeur'];
const Bosquet={on:0,wsh:null,wdp:null,dk:null,act:null,wl:[],deep:[],lever:0,lv:null,puz:0,key:0,kdoor:0,planes:[],spk:[],safe:null,ft:0,pend:0,leaving:0,flash:0,csp:null,cflags:[],
 field(a,x,y){const n=BQ_N,i=x-.5,j=y-.5,p=Math.floor(i),q=Math.floor(j),fa=i-p,fb=j-q,v=(u,t)=>u>=0&&t>=0&&u<n&&t<n?a[u][t]:0;return(v(p,q)*(1-fa)+v(p+1,q)*fa)*(1-fb)+(v(p,q+1)*(1-fa)+v(p+1,q+1)*fa)*fb},
 slow(){return this.on&&Zone.cur=='haut'&&this.wsh&&this.wsh[Math.floor(Joueur.x)]&&this.wsh[Math.floor(Joueur.x)][Math.floor(Joueur.y)]?.62:1},
 // ---------- carte du dessus ----------
 gen(C){this.on=1;HM=null;HM_ON=0;Object.assign(this,{lever:0,lv:BQ_LEV_START.slice(),puz:0,key:0,kdoor:0,pend:1,leaving:0,flash:0,cut:0});
  Object.assign(Zone,{cur:'haut',saved:{},cool:ZONE_COOL,zm:1,busy:0});Interieur.rooms={};Interieur.cur=null;Grotte.gobs=null;Relief.style='haut';Quete.reset();Zone.hook();this.hookPath();
  const n=BQ_N,g=C.g=Array.from({length:n},()=>Array(n).fill(0)),O=C.objs=[],L=C.locs=[],cell=(i,j)=>i<0||j<0||i>=n||j>=n?'T':BQ_GRID[j][i],ed=(i,j)=>Math.min(i,j,n-1-i,n-1-j);
  const arr=ch=>Array.from({length:n},(_,i)=>Array.from({length:n},(_,j)=>ch.includes(cell(i,j))?1:0));
  this.wsh=arr('wW');this.wdp=arr('W');this.dk=arr('R');
  this.act=Array.from({length:n},(_,i)=>Array.from({length:n},(_,j)=>{for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const x=i+a,y=j+b;if(x>=0&&y>=0&&x<n&&y<n&&(this.wsh[x][y]||this.dk[x][y]))return 1}return 0}));
  this.wl=[];for(let i=0;i<n;i++)for(let j=0;j<n;j++)if(this.wsh[i][j])this.wl.push([i,j,this.wdp[i][j]]);
  const add=(t,i,j,b=1,x)=>{const o=Object.assign({t,i,j,h:R(),d:i+j+1},x||{});O.push(o);if(b)g[i][j]=1;return o};
  // arbres : les lignées dessinées par Mél, et la ceinture de forêt ; l'eau profonde est bloquée le temps de la génération (on vérifie qu'on passe sans s'y noyer)
  for(let i=0;i<n;i++)for(let j=0;j<n;j++){const c=cell(i,j);
   if(c=='T'||ed(i,j)<2){const r=R();add(r<.82?'pine':r<.92?'dead':'stump',i,j)}
   else if(c=='W')g[i][j]=1}
  // lieux : le château (bloc de 6×5 cases), quatre maisons, trois ruines de bois
  const [ci,cj,cw,ch]=BQ_CAS;for(let i=ci;i<ci+cw;i++)for(let j=cj;j<cj+ch;j++){g[i][j]=1;for(let k=O.length-1;k>=0;k--)if(O[k].i==i&&O[k].j==j)O.splice(k,1)}
  const mk=(k,name,i,j,x)=>{const l=Object.assign({t:'loc',k,name,i,j,d:i+j+2,found:0,w:k=='cabane'?P(i+2,j+1.1,17):null},x||{});L.push(l);O.push(l);return l};
  mk('tour',BQ_LV[0],ci+cw/2-1,cj+ch/2-1,{d:ci+cj+5,bd:()=>this.drawCastle()});
  BQ_HOUSES.forEach(([i,j],k)=>{for(let a=0;a<2;a++)for(let b=0;b<2;b++){g[i+a][j+b]=1;for(let q=O.length-1;q>=0;q--)if(O[q].i==i+a&&O[q].j==j+b&&O[q].t!='loc')O.splice(q,1)}mk('cabane',BQ_LV[k+1],i,j,{door:[i+1,j+2.6]})});
  const RN=['Le ponton brisé','La cabane engloutie','Le quai effondré'],rr=seeded(LEVELS[Jeu.lvl].seed+31);
  BQ_RUINS.forEach(([x,y],k)=>{mk('ruine',RN[k],x-1,y-1,{d:x+y+1.5,bd:(sx,sy)=>this.drawFrame(sx,sy,k)});
   for(let q=0;q<5;q++){const i=Math.round(x+(rr()-.5)*5),j=Math.round(y+(rr()-.5)*4);if(cell(i,j)=='R'&&!g[i][j]&&Math.hypot(i-x,j-y)>1.1){const o=add('wpost',i,j,1,{ph:16+rr()*30,lean:(rr()-.5)*.4});o.bd=(sx,sy)=>this.drawPost(sx,sy,o)}}
   if(!g[Math.round(x)+1][Math.round(y)])add('crate',Math.round(x)+1,Math.round(y),1,{bd:(sx,sy)=>Grotte.drawProp('crate',sx,sy)})});
  // décor du sol : champignons, rochers, souches ; retiré si un passage se ferme (vérifié par parcours)
  const decor=[];for(let i=2;i<n-2;i++)for(let j=2;j<n-2;j++){if(g[i][j]||cell(i,j)!='.')continue;if(Math.hypot(i+.5-BQ_BACK[0],j+.5-BQ_BACK[1])<4||Math.hypot(i+.5-BQ_GOAL[0],j+.5-BQ_GOAL[1])<3)continue;
   if(BQ_HOUSES.some(([a,b])=>i>=a-1&&i<=a+2&&j>=b-1&&j<=b+4))continue;const r=R();if(r<.05)decor.push(add('mush',i,j,0));else if(r<.075)decor.push(add('rock',i,j));else if(r<.09)decor.push(add('stump',i,j))}
  O.push({t:'goal',i:Math.floor(BQ_GOAL[0]),j:Math.floor(BQ_GOAL[1]),h:0,d:BQ_GOAL[0]+BQ_GOAL[1]+1,bd:(x,y)=>this.drawGoal(x,y)});
  const flood=()=>{const s=Array.from({length:n},()=>Array(n).fill(0)),q=[[Math.floor(BQ_BACK[0]),Math.floor(BQ_BACK[1])]];s[q[0][0]][q[0][1]]=1;
   while(q.length){const [i,j]=q.pop();for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const x=i+a,y=j+b;if(!C.bl(x,y)&&!s[x][y]){s[x][y]=1;q.push([x,y])}}}return s};
  const need=()=>{const s=flood();return[...BQ_HOUSES.map(([i,j])=>[i+1,j+3]),[Math.floor(BQ_GOAL[0]),Math.floor(BQ_GOAL[1])],...BQ_RUINS.map(([x,y])=>[x,y])].every(([i,j])=>s[i][j])};
  if(!need()){for(const o of decor)if(o.t!='mush'){g[o.i][o.j]=0;o.dead=1}for(let k=O.length-1;k>=0;k--)if(O[k].dead)O.splice(k,1)}
  if(!need())throw new Error('Bosquet : la carte dessinée n\'est pas franchissable de la porte du château à la sortie');
  const seen=flood();C.free=[];
  for(let i=0;i<n;i++)for(let j=0;j<n;j++)if(!g[i][j]){if(!seen[i][j])add(R()<.8?'pine':'rock',i,j);else if(cell(i,j)=='.'&&Math.hypot(i+.5-BQ_BACK[0],j+.5-BQ_BACK[1])>7&&Math.hypot(i+.5-BQ_GOAL[0],j+.5-BQ_GOAL[1])>4)C.free.push([i,j])}
  // l'eau profonde redevient franchissable… et mortelle ; le calcul des chemins (toucher l'écran) la contourne
  this.deep=[];for(let i=0;i<n;i++)for(let j=0;j<n;j++)if(cell(i,j)=='W'&&ed(i,j)>=2&&!O.some(o=>o.i==i&&o.j==j)){g[i][j]=0;this.deep.push([i,j])}
  this.safe=BQ_BACK.slice();C.trails=[];C.ground=Terrain.build(C,'out');this.paintGround(C.ground)},
 hookPath(){if(Carte._bq)return;Carte._bq=1;const f=Carte.path.bind(Carte);
  Carte.path=(a,b,c,d)=>{if(!(Bosquet.on&&Zone.cur=='haut'))return f(a,b,c,d);const g=Carte.g,ch=[];for(const [i,j] of Bosquet.deep)if(!g[i][j]){g[i][j]=1;ch.push([i,j])}const r=f(a,b,c,d);for(const [i,j] of ch)g[i][j]=0;return r}},
 // début de partie : écran noir, puis la fin de la chute du puits (Puits.drawFall) et l'oubliette
 afterNew(){this.pend=1;const el=Zone.fade();el.style.transition='none';el.style.opacity=1},
 enterStart(){this.pend=0;Zone.saved.haut=Zone.snap();Zone.cur='in_chateau';this.makeCastle();Interieur.cur='chateau';
  Object.assign(Joueur,{x:BQ_ARR0[0],y:BQ_ARR0[1],path:[],k:-1,act:0,c:0});cam.x=Joueur.x;cam.y=Joueur.y;Life.reset();Weather.reset({});Zone.cool=ZONE_COOL;Zone.music();
  this.ft=0;this.landed=0;this.cut=0;this.boom=-1;Quete.s.ph='fall';Quete.s.hh=620;Jeu.hud();
  const el=Zone.fade();el.style.transition='opacity .4s';el.style.opacity=0;setTimeout(()=>{el.style.transition='opacity '+ZONE_FADE+'s'},450)},
 // éclair blanc de l'impact : sur la toile de Puits, au-dessus de tout
 fade(dt){if(this.flash<=0)return;this.flash=Math.max(0,this.flash-dt*2.2);Puits.flash(this.flash)},
 cine(dt){this.fade(dt);if(Quete.s.ph=='drown')return this.drownCine(dt);const j=Joueur,s=Quete.s,t=this.ft+=dt,F=BQ_FALL,t1=F.shaft+F.drop;j.path=[];
  if(t<F.shaft){Puits.drawFall(FALL_T-1.25+t,{noIn:1});s.hh=620;return}
  if(!this.cut){this.cut=1;this.flash=.5;Jeu.msg(tr(BQ_LV[0]))}
  if(t<t1){const k=(t-F.shaft)/F.drop;s.hh=620*(1-k*k);return}
  if(!this.landed){this.landed=1;s.hh=0;Weather.quake=1.8;this.flash=.9;this.boom=0;Snd.sfx('kill');Snd.sfx('hurt');Quete.burst(j.x,j.y,'#b8a888',26,1);Quete.burst(j.x,j.y,'#8fbfe8',18,1)}
  const k=t-t1;this.boom=k;
  if(k<1.2){const a=1-k/1.2;s.sq=[1+.5*a,1-.58*a,0]}else if(k<3.1)s.sq=[1+.05*Math.sin(k*7)*(3.1-k),1,0];else s.sq=[1+.1*Math.sin(k*42),1,0];
  if(k>F.daze){s.sq=null;s.ph='off';s.hh=0;this.boom=-1;Quete.say(tr("Lucifer : Ouille… Ma tête… Une oubliette ? Il faut sortir d'ici."),[])}},
 // noyade : Lucifer coule, perd une vie, revient au dernier endroit sûr
 drown(){const J=Jeu,j=Joueur,s=Quete.s;if(J.won||J.over)return;s.ph='drown';s.hide=1;this.dt0=0;j.path=[];Snd.sfx('hurt');Weather.quake=.5;Quete.burst(j.x,j.y,'#9fd0ff',22,1);Jeu.msg(tr("L'eau profonde t'a englouti !"));
  if(!Cheat.life)J.lives--;Jeu.hud();if(J.lives<=0){J.over=1;Snd.sfx('over');$('over').style.display='flex'}},
 drownCine(dt){const s=Quete.s,j=Joueur;this.dt0+=dt;j.path=[];if(this.dt0>.9&&s.hide){s.hide=0;[j.x,j.y]=this.safe;cam.x=j.x;cam.y=j.y;Jeu.inv=1.5}if(this.dt0>1.2)s.ph='off'},
 title(to){return to=='haut'?tr(LEVELS[Jeu.lvl].name):to=='in_chateau'?tr(BQ_LV[0]):tr(Interieur.SPEC[to.slice(3)].name)},
 arrive(to,via){if(to=='haut'){if(via=='in_chateau')return BQ_BACK;const k=+via.slice(5),[i,j]=BQ_HOUSES[k];return[i+1,j+3.5]}
  Interieur.cur=to.slice(3);if(to=='in_chateau')return BQ_ARRG;return Interieur.rooms[Interieur.cur].arrive},
 make(to){if(to=='in_chateau')return this.makeCastle();return Interieur.make(to.slice(3))},
 upd(dt){if(!this.on)return;const Z=Zone;if(this.pend&&Z.cur=='haut'){this.enterStart();return}Quete.tickFx(dt);if(Z.cool>0)Z.cool-=dt;this.fade(dt);
  const j=Joueur;if(Z.cur=='in_chateau')this.sortPlanes();
  if(Z.busy||Z.cool>0||Quete.locked()||Jeu.won||this.leaving)return;const near=(p,r)=>Math.hypot(j.x-p[0],j.y-p[1])<r;
  if(Z.cur=='haut'){const dd=this.field(this.wdp,j.x,j.y);if(dd>BQ_DEEP&&!Skills.air()){this.drown();return}if(dd<BQ_SAFE&&this.field(this.wsh,j.x,j.y)<.5)this.safe=[j.x,j.y];
   if(near(BQ_DOOR,.75)){Z.go('in_chateau','gate');return}
   for(let k=0;k<4;k++){const l=Carte.locs.find(q=>q.k=='cabane'&&q.i==BQ_HOUSES[k][0]&&q.j==BQ_HOUSES[k][1]);if(l&&near(l.door,.7)){Z.go('in_mb'+k,'haut');return}}
   if(near(BQ_GOAL,1.1))this.leave()}
  else if(Z.cur=='in_chateau'){this.spikeHit();for(const e of Ennemis.list)if(e.dead&&e.bq)e.rt=1e9;if(near(BQ_EXITIN,.8))Z.go('haut','in_chateau')}
  else{const r=Interieur.rooms[Z.cur.slice(3)];if(r&&near(r.exit,.7))Z.go('haut',Z.cur)}},
 leave(){this.leaving=1;Joueur.path=[];Quete.say(tr("Lucifer : Le chemin violet… Par ici la sortie."),[]);const el=Zone.fade();el.style.transition='opacity 1.4s';el.style.opacity=1;
  setTimeout(()=>{Jeu.win();el.style.transition='opacity .8s';el.style.opacity=0;setTimeout(()=>{el.style.transition='opacity '+ZONE_FADE+'s'},850)},1500)},
 // ---------- eau, pontons : peints sur le sol pré-rendu ----------
 paintGround(G){const c=G.getContext('2d'),w=G.width,h=G.height,im=c.getImageData(0,0,w,h),d=im.data,n=BQ_N,act=this.act;
  for(let py=0;py<h;py++)for(let px=0;px<w;px++){const u=(px-OX)/32,v=py/16,x=(v+u)/2,y=(v-u)/2;if(x<0||y<0||x>=n||y>=n||!act[x|0][y|0])continue;
   const k=(py*w+px)*4,nz=hash2(px>>1,py>>1,3),s=this.field(this.wsh,x,y)+(nz-.5)*.18,dd=this.field(this.wdp,x,y)+(nz-.5)*.15;
   if(dd>BQ_DEEP){const m=Math.min(1,(dd-BQ_DEEP)/.35);d[k]=10+8*(1-m)+nz*6;d[k+1]=26+20*(1-m)+nz*8;d[k+2]=60+30*(1-m)+nz*10;if(Math.sin(px*.21+py*.47)>.94&&nz>.55){d[k]=110;d[k+1]=150;d[k+2]=200}}
   else if(s>.5){const t=.74;d[k]=d[k]*(1-t)+44*t+nz*8;d[k+1]=d[k+1]*(1-t)+112*t+nz*10;d[k+2]=d[k+2]*(1-t)+124*t+nz*10;if(Math.sin(px*.3-py*.4)>.95&&nz>.5){d[k]=170;d[k+1]=210;d[k+2]=220}
    if(dd>BQ_DEEP-.12){const e=(dd-BQ_DEEP+.12)/.12;d[k]=d[k]*(1-e*.5)+12*e*.5;d[k+1]=d[k+1]*(1-e*.5)+30*e*.5;d[k+2]=d[k+2]*(1-e*.5)+70*e*.5}}
   else if(s>.32){const t=.4;d[k]=d[k]*(1-t)+70*t;d[k+1]=d[k+1]*(1-t)+74*t;d[k+2]=d[k+2]*(1-t)+60*t}
   const kd=this.field(this.dk,x,y)+(nz-.5)*.4;
   if(kd>.5){const pl=Math.floor(y*3.2),seam=(y*3.2)%1<.09,hole=hash2(pl,Math.floor(x*1.6+pl*.4),9)>.91,v2=hash2(pl,3,4)*26,moss=hash2(px>>3,py>>3,5)>.72;
    if(hole){d[k]=12;d[k+1]=22;d[k+2]=30}else{let r=96+v2+nz*10,gg=72+v2*.8+nz*8,b=46+nz*6;if(moss){r=r*.6+36;gg=gg*.7+48;b=b*.7+20}if(seam){r*=.55;gg*=.55;b*=.55}d[k]=r;d[k+1]=gg;d[k+2]=b}}}
  c.putImageData(im,0,0)},
 // reflets et clapotis ; anneaux autour du héros qui patauge ; dans le château : l'atterrissage
 drawFx(){if(!this.on)return;if(Zone.cur=='in_chateau'){this.drawLand();return}if(Zone.cur!='haut')return;const jx=Joueur.x,jy=Joueur.y;X.save();X.lineWidth=1;
  for(const [i,j,dp] of this.wl){if(Math.abs(i-jx)>11||Math.abs(j-jy)>11)continue;const ph=hash2(i,j,7)*6.28,t=(T*.5+ph)%1;if(hash2(i,j,8)>.55)continue;const [x,y]=P(i+.2+hash2(i,j,9)*.6,j+.2+hash2(i,j,10)*.6);
   X.strokeStyle=dp?'rgba(120,160,230,'+.3*(1-t)+')':'rgba(200,230,255,'+.35*(1-t)+')';X.beginPath();X.ellipse(x,y,3+t*9,1.4+t*4,0,0,7);X.stroke()}
  if(this.slow()<1&&!Quete.s.hide){const [x,y]=P(jx,jy);for(let q=0;q<2;q++){const t=(T*1.2+q*.5)%1;X.strokeStyle='rgba(220,240,255,'+.55*(1-t)+')';X.beginPath();X.ellipse(x,y+2,8+t*14,3+t*6,0,0,7);X.stroke()}}
  X.restore()},
 // BOUM, bulle « Ah ! », étoiles qui tournent et yeux en spirale pendant que Lucifer est sonné
 drawLand(){const s=Quete.s,j=Joueur;if(s.ph!='fall')return;const [x,y]=P(j.x,j.y),p=j.pose(),w=15*p.sx,ry=30*p.sy/1.6,cy=y-p.h-ry*.6,k=this.boom;
  if(s.ph=='fall'&&!this.landed&&this.cut&&s.hh<560){const by=y-s.hh-60;X.fillStyle='rgba(255,255,255,.96)';X.beginPath();X.ellipse(x+30,by,30,17,0,0,7);X.fill();X.beginPath();X.moveTo(x+14,by+12);X.lineTo(x+6,by+28);X.lineTo(x+26,by+14);X.fill();
   X.fillStyle='#2a1a10';X.font='bold 18px Georgia,serif';X.textAlign='center';X.textBaseline='middle';X.fillText(tr('Ah !'),x+30,by);X.textAlign='start';X.textBaseline='alphabetic'}
  if(this.landed&&k>=0&&k<1.1){const sc=Math.min(1,k*6)*(1+.15*Math.sin(k*20)*(1-k)),a=Math.min(1,(1.1-k)*3);X.save();X.globalAlpha=a;X.translate(x,y-70-k*16);X.scale(sc,sc);X.rotate(-.12);
   X.font='bold 34px Georgia,serif';X.textAlign='center';X.lineWidth=6;X.strokeStyle='#2a1208';X.strokeText(tr('BOUM !'),0,0);X.fillStyle='#ffd24a';X.fillText(tr('BOUM !'),0,0);X.restore();
   X.strokeStyle='rgba(230,220,200,'+.6*(1-k)+')';X.lineWidth=3;X.beginPath();X.ellipse(x,y,20+k*90,8+k*36,0,0,7);X.stroke()}
  if(this.landed&&k>.2&&k<BQ_FALL.daze-.4){for(let q=0;q<5;q++){const a=T*3.2+q/5*Math.PI*2,sx=x+Math.cos(a)*20,sy=cy-ry-10+Math.sin(a)*6;if(Math.sin(a)<0)X.globalAlpha=.7;X.fillStyle='#ffe066';X.beginPath();
    for(let m=0;m<10;m++){const r=m%2?2.2:5.5,b=m/10*Math.PI*2+T*4;X.lineTo(sx+Math.cos(b)*r,sy+Math.sin(b)*r)}X.fill();X.globalAlpha=1}}
  if(this.landed&&k>.1&&k<3.1){const fy=cy-ry*.05;X.save();X.lineWidth=1.3;for(const sd of [-1,1]){const ex=x+sd*w*.32;X.fillStyle='#fff';X.beginPath();X.arc(ex,fy,4.6,0,7);X.fill();X.strokeStyle='#3a2010';X.beginPath();
    for(let m=0;m<22;m++){const a=m*.55+T*8*sd,r=m*.2;X.lineTo(ex+Math.cos(a)*r,fy+Math.sin(a)*r)}X.stroke()}X.restore()}},
 // lueurs : torches de la porte, fenêtres, chemin violet, ruines ; dans le château, puits de lumière de l'oubliette
 glow(vis,LG){if(Zone.cur.startsWith('in_')){if(Zone.cur=='in_chateau'){const [x,y]=P(...BQ_ARR0);if(vis(x,y)){const g=X.createLinearGradient(x,y-560,x,y);g.addColorStop(0,'rgba(170,200,255,0)');g.addColorStop(1,'rgba(170,200,255,'+.22*LG+')');X.fillStyle=g;X.beginPath();X.moveTo(x-26,y-560);X.lineTo(x+26,y-560);X.lineTo(x+44,y);X.lineTo(x-44,y);X.fill()}}return Interieur.glow(vis,LG)}
  const lit=(x,y,r,c)=>{if(!vis(x,y))return;const g=X.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,c);g.addColorStop(1,'rgba(0,0,0,0)');X.fillStyle=g;X.fillRect(x-r,y-r,r*2,r*2)};
  const [i0,j0]=BQ_CAS,gt=P(i0+5.95,j0+2.5,24),f=.8+.2*Math.sin(T*9);lit(gt[0],gt[1],110,'rgba(255,170,80,'+.45*f*LG+')');
  for(const [lx,ly,lz] of [[2.6,3.5,70],[1.9,3.5,110],[4.1,2.4,90]]){const p=P(i0+lx,j0+ly,lz);lit(p[0],p[1],40,'rgba(255,200,110,'+.35*f*LG+')')}
  const [gx,gy]=P(...BQ_GOAL),pu=.7+.3*Math.sin(T*2.2);lit(gx,gy-18,120,'rgba(170,110,255,'+.42*pu*LG+')');
  for(const [x,y] of BQ_RUINS){const [sx,sy]=P(x,y);lit(sx,sy-12,70,'rgba(120,255,170,'+.1*LG+')')}},
 // ---------- château vu de dehors : dessiné une fois dans une toile (briques, tours rondes, toits d'ardoise, porte en arc) ----------
 // repère local de la toile : (x, y) en cases depuis le coin BQ_CAS, z en px ; drapeaux et torches s'animent par-dessus (drawCastle)
 castleSprite(){if(this.csp)return this.csp;const c=document.createElement('canvas');c.width=BQ_CSW;c.height=BQ_CSH;const q=c.getContext('2d'),O0=BQ_CSO,SQ=Math.SQRT2,rn=seeded(91);
  const L=(x,y,z=0)=>[(x-y)*32+O0[0],(x+y)*16-z+O0[1]],rgb=(hex,k)=>{const v=parseInt(hex.slice(1),16),f=a=>Math.max(0,Math.min(255,a*k|0));return[f(v>>16),f(v>>8&255),f(v&255)]},
   sh=(hex,k)=>'rgb('+rgb(hex,k).join(',')+')',hx=(hex,k)=>'#'+rgb(hex,k).map(v=>v.toString(16).padStart(2,'0')).join('');
  const quad=(a,b,d,e,col)=>{q.fillStyle=col;q.beginPath();q.moveTo(...a);q.lineTo(...b);q.lineTo(...d);q.lineTo(...e);q.closePath();q.fill()};
  this.cflags=[];
  // face plane en briques, de (ax, ay) à (bx, by) au sol, de z0 à z1
  const face=(ax,ay,bx,by,z0,z1,col)=>{quad(L(ax,ay,z0),L(bx,by,z0),L(bx,by,z1),L(ax,ay,z1),sh(col,.5));const len=Math.hypot(bx-ax,by-ay),BL=.44,RH=7,pt=t=>[ax+(bx-ax)*t/len,ay+(by-ay)*t/len];
   for(let z=z0,r=0;z<z1-1;z+=RH,r++){const zt=Math.min(z1,z+RH);for(let s=-(r%2)*BL/2;s<len;s+=BL){const t0=Math.max(0,s)+.025,t1=Math.min(len,s+BL)-.025;if(t1<=t0)continue;const [x0,y0]=pt(t0),[x1,y1]=pt(t1),k=.84+rn()*.26-(z<14?.12:0);
    quad(L(x0,y0,z+1),L(x1,y1,z+1),L(x1,y1,zt-1),L(x0,y0,zt-1),sh(col,k));if(rn()<.05){q.fillStyle='rgba(60,100,50,.55)';const p=L(x0,y0,z+2);q.fillRect(p[0],p[1]-4,5,3)}}}
   q.strokeStyle='rgba(20,18,26,.55)';q.lineWidth=1;q.beginPath();q.moveTo(...L(ax,ay,z0));q.lineTo(...L(bx,by,z0));q.stroke()};
  const cube=(x0,y0,x1,y1,z0,z1,col,brick)=>{if(brick){face(x0,y1,x1,y1,z0,z1,col);face(x1,y1,x1,y0,z0,z1,hx(col,.74))}
   else{quad(L(x0,y1,z0),L(x1,y1,z0),L(x1,y1,z1),L(x0,y1,z1),col);quad(L(x1,y1,z0),L(x1,y0,z0),L(x1,y0,z1),L(x1,y1,z1),sh(col,.72))}quad(L(x0,y0,z1),L(x1,y0,z1),L(x1,y1,z1),L(x0,y1,z1),sh(col,1.18))};
  const merlons=(x0,y0,x1,y1,z,col,front)=>{const M=.27,G=.5,T2=.2;
   const row=(ax,ay,bx,by,nx,ny)=>{const len=Math.hypot(bx-ax,by-ay),ux=(bx-ax)/len,uy=(by-ay)/len;for(let s=.08;s+M<=len;s+=G){const p0=[ax+ux*s,ay+uy*s],p1=[ax+ux*(s+M),ay+uy*(s+M)];
     cube(Math.min(p0[0],p1[0],p0[0]+nx*T2),Math.min(p0[1],p1[1],p0[1]+ny*T2),Math.max(p0[0],p1[0],p0[0]+nx*T2),Math.max(p0[1],p1[1],p0[1]+ny*T2),z,z+10,col,0)}};
   if(!front){row(x0,y0,x1,y0,0,1);row(x0,y0,x0,y1,1,0)}else{row(x0,y1,x1,y1,0,-1);row(x1,y0,x1,y1,-1,0)}};
  const wall=(x0,y0,x1,y1,h,col)=>{cube(x0,y0,x1,y1,0,h,col,1);merlons(x0,y0,x1,y1,h,hx(col,1.05),0);merlons(x0,y0,x1,y1,h,hx(col,1.05),1)};
  const win=(x,y,lit,s=1)=>{q.fillStyle='#1a1420';q.beginPath();q.moveTo(x-4*s,y);q.lineTo(x-4*s,y-9*s);q.arc(x,y-9*s,4*s,Math.PI,0);q.lineTo(x+4*s,y);q.closePath();q.fill();
   if(lit){q.fillStyle='#ffcf70';q.fillRect(x-2.5*s,y-9*s,5*s,8*s);q.fillStyle='#ffeeb0';q.fillRect(x-1*s,y-8*s,2*s,6*s)}q.fillStyle='#b9b4c2';q.fillRect(x-5*s,y,10*s,2)};
  const tower=(cx,cy,r,z0,z1,roof)=>{const [X0,Y0]=L(cx,cy,0),rx=r*SQ*32,ry=r*SQ*16,yb=Y0-z0,yt=Y0-z1;
   let g=q.createLinearGradient(X0-rx,0,X0+rx,0);g.addColorStop(0,'#aaa6b4');g.addColorStop(.38,'#8f8b99');g.addColorStop(1,'#4a4756');q.fillStyle=g;
   q.beginPath();q.ellipse(X0,yb,rx,ry,0,0,Math.PI);q.lineTo(X0-rx,yt);q.ellipse(X0,yt,rx,ry,0,Math.PI,2*Math.PI);q.closePath();q.fill();
   for(let z=z0+7,r2=0;z<z1;z+=7,r2++){q.strokeStyle='rgba(28,26,38,.42)';q.lineWidth=1;q.beginPath();q.ellipse(X0,Y0-z,rx,ry,0,.04,Math.PI-.04);q.stroke();
    for(let th=(r2%2)*.17+.08;th<Math.PI;th+=.34){const x=X0+rx*Math.cos(th),y=Y0-z+ry*Math.sin(th);q.strokeStyle='rgba(28,26,38,'+.4*Math.sin(th)+')';q.beginPath();q.moveTo(x,y);q.lineTo(x,y+7);q.stroke()}}
   if(z0==0)for(let k=0;k<7;k++){const th=.4+rn()*2.2,z=4+rn()*20;q.fillStyle=rn()<.5?'#2f5a2a':'#467d38';q.beginPath();q.arc(X0+rx*Math.cos(th),Y0-z+ry*Math.sin(th),2+rn()*2.5,0,7);q.fill()}
   win(X0-rx*.18,Y0-z0-(z1-z0)*.45,rn()<.6);if(z1-z0>90)win(X0+rx*.25,Y0-z0-(z1-z0)*.78,rn()<.5,.9);
   // encorbellement
   const rx3=rx*1.12,ry3=ry*1.12;g=q.createLinearGradient(X0-rx3,0,X0+rx3,0);g.addColorStop(0,'#9a96a4');g.addColorStop(1,'#3e3b48');q.fillStyle=g;
   q.beginPath();q.ellipse(X0,yt+12,rx3,ry3,0,0,Math.PI);q.lineTo(X0-rx3,yt);q.ellipse(X0,yt,rx3,ry3,0,Math.PI,2*Math.PI);q.closePath();q.fill();
   for(let th=.15;th<Math.PI;th+=.32){q.fillStyle='rgba(20,18,26,.5)';q.fillRect(X0+rx3*Math.cos(th)-1.5,yt+12+ry3*Math.sin(th)-2,3,6)}
   if(roof){const rr=r*1.3,rxr=rr*SQ*32,ryr=rr*SQ*16,H=r*132,ay=yt-H;g=q.createLinearGradient(X0-rxr,0,X0+rxr,0);g.addColorStop(0,'#7690c8');g.addColorStop(.42,'#4a6198');g.addColorStop(1,'#1c2546');q.fillStyle=g;
    q.beginPath();q.ellipse(X0,yt+2,rxr,ryr,0,0,Math.PI);q.lineTo(X0,ay);q.closePath();q.fill();
    for(let k=1;k<11;k++){const f=k/11;q.strokeStyle='rgba(14,18,40,.45)';q.lineWidth=1;q.beginPath();q.ellipse(X0,yt+2-f*H,rxr*(1-f),ryr*(1-f),0,.05,Math.PI-.05);q.stroke();
     for(let th=(k%2)*.12+.1;th<Math.PI;th+=.24){const x=X0+rxr*(1-f)*Math.cos(th),y=yt+2-f*H+ryr*(1-f)*Math.sin(th);q.strokeStyle='rgba(14,18,40,'+.3*Math.sin(th)+')';q.beginPath();q.moveTo(x,y);q.lineTo(x,y-H/11+1);q.stroke()}}
    q.strokeStyle='rgba(190,210,255,.25)';q.lineWidth=2;q.beginPath();q.moveTo(X0-rxr*.55,yt+2+ryr*.6);q.lineTo(X0-2,ay+4);q.stroke();
    q.strokeStyle='#141a30';q.lineWidth=2;q.beginPath();q.ellipse(X0,yt+2,rxr,ryr,0,0,Math.PI);q.stroke();
    q.fillStyle='#d9a93a';q.beginPath();q.arc(X0,ay-2,3,0,7);q.fill();q.strokeStyle='#2a2030';q.lineWidth=1.5;q.beginPath();q.moveTo(X0,ay-4);q.lineTo(X0,ay-24);q.stroke();this.cflags.push([X0,ay-24])}
   else{q.fillStyle='#5a5664';q.beginPath();q.ellipse(X0,yt,rx3,ry3,0,0,7);q.fill();q.fillStyle='#3a3744';q.beginPath();q.ellipse(X0,yt,rx3*.78,ry3*.78,0,0,7);q.fill();
    for(const back of [1,0])for(let th=-Math.PI;th<Math.PI;th+=.5){if((Math.sin(th)<0)!=!!back)continue;const x=X0+rx3*.9*Math.cos(th),y=yt+ry3*.9*Math.sin(th);q.fillStyle=Math.cos(th)<0?'#a29eac':'#6e6a79';q.fillRect(x-4,y-10,8,10);q.fillStyle='#b8b4c2';q.fillRect(x-4,y-11,8,2)}}};
  // pierres au pied des murs
  const rocks=(ax,ay,bx,by,n)=>{for(let k=0;k<n;k++){const t=rn(),[x,y]=L(ax+(bx-ax)*t,ay+(by-ay)*t,0),r=3+rn()*5;q.fillStyle=rn()<.5?'#5d5a66':'#77737f';q.beginPath();q.ellipse(x+rn()*6-3,y+2,r*1.4,r*.8,0,0,7);q.fill()}};
  const C1='#8b8796';
  wall(.4,.1,5.6,.7,70,C1);wall(.1,.4,.7,4.6,70,C1);tower(.4,.4,.72,0,118,1);
  // donjon : grand bloc, fenêtres éclairées, tour haute et tourelle
  cube(1.5,1.0,4.1,3.5,0,138,'#938f9f',1);merlons(1.5,1.0,4.1,3.5,138,'#9a96a6',0);
  for(const [t,z,l] of [[.45,48,1],[.8,48,0],[.45,96,1],[.8,96,1]]){const p=L(1.5+2.6*t,3.5,z);win(p[0],p[1],l,1.3)}for(const [t,z,l] of [[.3,70,1],[.7,70,0],[.5,112,1]]){const p=L(4.1,3.5-2.5*t,z);win(p[0],p[1],l,1.2)}
  tower(3.55,1.55,.58,138,232,1);merlons(1.5,1.0,4.1,3.5,138,'#9a96a6',1);tower(1.85,3.15,.36,138,182,1);
  // porte est : arc de pierre, passage éclairé, herse relevée, marches, blason
  wall(5.3,.4,5.9,4.6,70,C1);
  {const G2=(y,z)=>L(5.9,y,z),yc=2.5,hw=.55,hz=32,ar=16;q.fillStyle='#120c12';q.beginPath();q.moveTo(...G2(yc+hw,0));q.lineTo(...G2(yc+hw,hz));
   for(let a=0;a<=12;a++){const t=a/12;q.lineTo(...G2(yc+hw-2*hw*t,hz+Math.sin(t*Math.PI)*ar))}q.lineTo(...G2(yc-hw,0));q.closePath();q.fill();
   const gl=q.createRadialGradient(...G2(yc,10),2,...G2(yc,10),40);gl.addColorStop(0,'rgba(255,190,100,.75)');gl.addColorStop(1,'rgba(255,150,60,0)');q.fillStyle=gl;q.fill();
   q.strokeStyle='#4a4048';q.lineWidth=2;for(let k=0;k<6;k++){const y=yc-hw+.1+k*.19,[x0,y0]=G2(y,hz+Math.sin(((y-yc+hw)/(2*hw))*Math.PI)*ar),[x1,y1]=G2(y,hz+4);q.beginPath();q.moveTo(x0,y0);q.lineTo(x1,y1-6);q.stroke()}
   for(let a=0;a<11;a++){const P0=t=>[yc+hw-2*hw*t,Math.sin(t*Math.PI)],[ya,za]=P0(a/11),[yb,zb]=P0((a+1)/11),o=.14,oz=7;
    quad(G2(ya,hz+za*ar),G2(yb,hz+zb*ar),G2(yb+(yb-yc)/hw*o,hz+zb*(ar+oz)+oz*.3),G2(ya+(ya-yc)/hw*o,hz+za*(ar+oz)+oz*.3),a%2?'#b4afbd':'#8a8594')}
   for(const y of [yc-hw,yc+hw])quad(G2(y-.06,0),G2(y+.06,0),G2(y+.06,hz),G2(y-.06,hz),'#a29dab');
   quad(L(5.9,1.8,4),L(6.55,1.8,4),L(6.55,3.2,4),L(5.9,3.2,4),'#9c98a6');quad(L(5.9,3.2,0),L(6.55,3.2,0),L(6.55,3.2,4),L(5.9,3.2,4),'#6e6a78');quad(L(6.55,3.2,0),L(6.55,1.8,0),L(6.55,1.8,4),L(6.55,3.2,4),'#5a5664');
   const [bx,by]=G2(yc,hz+ar+18);q.fillStyle='#6a1e1a';q.beginPath();q.moveTo(bx-8,by-10);q.lineTo(bx+8,by-6);q.lineTo(bx+8,by+4);q.lineTo(bx,by+12);q.lineTo(bx-8,by+6);q.closePath();q.fill();q.strokeStyle='#d9a93a';q.lineWidth=1.5;q.stroke();q.fillStyle='#d9a93a';q.beginPath();q.arc(bx,by,2.5,0,7);q.fill()}
  tower(5.9,1.45,.46,0,96,0);tower(5.9,3.55,.46,0,96,0);tower(.4,4.6,.72,0,118,1);
  wall(.4,4.3,5.6,4.9,70,C1);tower(5.6,.4,.72,0,118,1);tower(5.6,4.6,.72,0,124,1);
  rocks(.4,4.9,5.6,4.9,22);rocks(5.9,4.6,5.9,.4,14);
  return this.csp=c},
 drawCastle(){const sp=this.castleSprite(),[i0,j0]=BQ_CAS,[x0,y0]=P(i0,j0),f=.75+.25*Math.sin(T*10);X.drawImage(sp,x0-BQ_CSO[0],y0-BQ_CSO[1]);
  for(const [fx,fy] of this.cflags){const x=x0-BQ_CSO[0]+fx,y=y0-BQ_CSO[1]+fy,wv=Math.sin(T*3+fx*.1);X.fillStyle='#a02a24';X.beginPath();X.moveTo(x,y);X.quadraticCurveTo(x+8,y-2+wv*2,x+16,y+2+wv*3);X.quadraticCurveTo(x+8,y+5+wv*2,x,y+8);X.closePath();X.fill();X.fillStyle='#d9a93a';X.fillRect(x+1,y+3,3,2)}
  for(const t of [1.75,3.25]){const [x,y]=P(i0+5.95,j0+t,30);X.fillStyle='#3a2616';X.fillRect(x-1.5,y,3,9);X.fillStyle='rgba(255,170,60,'+f+')';X.beginPath();X.ellipse(x,y-3,4,6+f*2,0,0,7);X.fill();X.fillStyle='#ffe08a';X.beginPath();X.ellipse(x,y-2,2,3.5,0,0,7);X.fill()}},
 drawPost(x,y,o){X.fillStyle='rgba(0,0,0,.35)';X.beginPath();X.ellipse(x,y+1,9,4,0,0,7);X.fill();X.save();X.translate(x,y);X.rotate(o.lean||0);const ph=o.ph;
  X.fillStyle='#4a3826';X.beginPath();X.moveTo(-4,0);X.lineTo(-4,-ph);X.lineTo(-2,-ph-4);X.lineTo(0,-ph+1);X.lineTo(2,-ph-3);X.lineTo(4,-ph);X.lineTo(4,0);X.closePath();X.fill();
  X.fillStyle='#6a5238';X.fillRect(-4,-ph,3,ph);X.fillStyle='rgba(70,110,60,.55)';X.fillRect(-4,-ph*.45,8,ph*.45);X.strokeStyle='#2a2018';X.lineWidth=1;X.beginPath();X.moveTo(-1,-ph*.7);X.lineTo(-1,-ph*.2);X.stroke();X.restore()},
 drawFrame(x,y,k){// charpente d'une cabane effondrée : deux poteaux, une poutre inclinée, un reste de toit
  const s=(a,b)=>{X.fillStyle='#4a3826';X.fillRect(a-3,b-52,6,52);X.fillStyle='#6a5238';X.fillRect(a-3,b-52,2,52)};
  X.fillStyle='rgba(0,0,0,.3)';X.beginPath();X.ellipse(x,y+2,46,18,0,0,7);X.fill();s(x-28,y+6);s(x+30,y-6);
  X.strokeStyle='#5a4630';X.lineWidth=5;X.beginPath();X.moveTo(x-28,y-44);X.lineTo(x+30,y-56);X.stroke();X.strokeStyle='#3e2f20';X.lineWidth=3;X.beginPath();X.moveTo(x-26,y-30);X.lineTo(x-4,y-8);X.stroke();
  X.fillStyle='#7a6a3a';X.beginPath();X.moveTo(x-30,y-44);X.lineTo(x-6,y-50);X.lineTo(x-14,y-38);X.lineTo(x-34,y-36);X.closePath();X.fill();X.fillStyle='rgba(70,110,60,.6)';X.fillRect(x-26,y-18,10,3);
  if(k==1){X.fillStyle='#5a4630';X.beginPath();X.ellipse(x+10,y+8,18,6,.2,0,7);X.fill();X.strokeStyle='#3e2f20';X.lineWidth=2;X.stroke()}},
 drawGoal(x,y){const f=.7+.3*Math.sin(T*2.2);X.save();X.globalCompositeOperation='lighter';const g=X.createRadialGradient(x,y-8,2,x,y-8,60);g.addColorStop(0,'rgba(190,140,255,'+.5*f+')');g.addColorStop(1,'rgba(120,60,255,0)');X.fillStyle=g;X.fillRect(x-60,y-70,120,124);X.restore();
  for(let k=0;k<5;k++){const t=(T*.5+k/5)%1;X.fillStyle='rgba(200,170,255,'+(1-t)*.8+')';X.fillRect(x-14+k*7+Math.sin(T*2+k)*3,y-6-t*46,2,2)}
  X.fillStyle='#6a4aa8';for(let k=0;k<4;k++){X.beginPath();X.moveTo(x-26+k*16,y+8-k*3);X.lineTo(x-14+k*16,y+3-k*3);X.lineTo(x-2+k*16,y+8-k*3);X.lineTo(x-14+k*16,y+13-k*3);X.fill()}},
 // ---------- château vu de dedans (une carte à part, comme les maisons) ----------
 makeCastle(){const r0=rng;rng=seeded(LEVELS[Jeu.lvl].seed+777);const n=BQ_CN,W=n+1;setSize(n);Relief.style='brique';
  const fl=Array.from({length:n},()=>Array(n).fill(0));for(const [a,b,c,d] of BQ_ROOMS)for(let i=a;i<=c;i++)for(let j=b;j<=d;j++)fl[i][j]=1;
  HM=new Float32Array(W*W);
  for(let i=0;i<=n;i++)for(let j=0;j<=n;j++){let lo=0;for(let a=-1;a<=0;a++)for(let b=-1;b<=0;b++){const x=i+a,y=j+b;if(x>=0&&y>=0&&x<n&&y<n&&fl[x][y])lo=1}HM[i*W+j]=lo?0:BQ_WALL}
  HM_ON=1;Relief.init();Relief.puffs=[];
  const C=Carte,g=C.g=Array.from({length:n},()=>Array(n).fill(0)),O=C.objs=[];C.locs=[];
  for(let i=0;i<n;i++)for(let j=0;j<n;j++)if(!fl[i][j]||Relief.cliff[i*n+j])g[i][j]=1;
  const room={k:'chateau',sp:{floor:'stone',name:BQ_LV[0]},i1:0,j1:0,ex:0,exit:BQ_EXITIN,arrive:BQ_ARRG,lights:[],rocks:[],npcs:[]};Interieur.rooms.chateau=room;Interieur.cur='chateau';
  const add=(t,x,y,b,bd,extra)=>{const o=Object.assign({t,i:x-.5,j:y-.5,h:0,d:x+y,bd},extra||{});O.push(o);if(b)for(const [a,c] of (Array.isArray(b)?b:[[0,0]]))g[Math.floor(x)+a][Math.floor(y)+c]=1;return o};
  const light=(x,y,r,c,hgt)=>room.lights.push({x,y,r,c,h:hgt||30}),I=Interieur,setRow=(i0,i1,j,v)=>{for(let i=i0;i<=i1;i++)g[i][j]=v};
  const torch=(x,y,r=140)=>{add('torch',x,y,1,(px,py)=>Grotte.drawTorch(px,py,x));light(x,y,r,'255,170,80',30)};
  const brazier=(x,y,r=150)=>{add('braz',x,y,1,(px,py)=>I.drawBrazier(px,py));light(x,y,r,'255,150,60',34)};
  const sign=(i,j,txt)=>{const o=add('sign',i+.5,j+.5,1,null,{kind:1,talk:()=>['h',txt]});delete o.bd;return o};
  this.planes=[];this.spk=[];this.cSafe=null;
  // oubliette : puits de lumière, flaque, os, chaînes, paille ; la grille rouillée se force
  light(BQ_ARR0[0],BQ_ARR0[1],170,'190,210,255',20);
  add('bones',4.7,8.5,1,(x,y)=>this.drawBones(x,y));add('bones',7.9,5.7,0,(x,y)=>this.drawBones(x,y,1));add('chains',4.55,6.4,0,(x,y)=>this.drawChains(x,y));add('chains',5.9,5.55,0,(x,y)=>this.drawChains(x,y,1));add('pail',8,9,1,(x,y)=>Grotte.drawProp('barrel',x,y));
  sign(8,5,"Couloir des pics : ils sortent en rythme. Attends qu'ils rentrent, puis passe vite.");
  const grate=add('grate',BQ_GRATE[0]+.5,BQ_GRATE[1]+1,0,null,{open:0,btn:'💪 Forcer',plane:'x',px:BQ_GRATE[0]+.5});grate.bd=()=>this.drawGrate(grate);
  grate.talk=o=>{if(o.open)return['n',"La grille est grande ouverte."];o.open=1;for(let j=BQ_GRATE[1];j<=BQ_GRATE[2];j++)g[BQ_GRATE[0]][j]=0;Snd.sfx('kill');Weather.quake=.2;return['n',"Tu forces la vieille grille. Elle cède dans un grincement."]};
  for(let j=BQ_GRATE[1];j<=BQ_GRATE[2];j++)g[BQ_GRATE[0]][j]=1;this.planes.push(grate);
  // pics : une case = un objet au sol
  for(const [i0,i1,j0,j1,ph] of BQ_SPIKES)for(let i=i0;i<=i1;i++)for(let j=j0;j<=j1;j++){const o=add('spike',i+.5,j+.5,0,null,{ph,d:i+j+.3});o.bd=(x,y)=>this.drawSpikes(x,y,this.spikeExt(o));this.spk.push(o)}
  torch(10,6.7,110);torch(14,6.7,110);
  // salle des gardes : table, râteliers, braseros, levier de la porte sud ; deux gardes d'ombre
  add('table',21,7.4,1,(x,y)=>I.drawTable(x,y));add('crate',19.2,8.3,1,(x,y)=>Grotte.drawProp('crate',x,y));add('crate',22.8,8.4,1,(x,y)=>Grotte.drawProp('crate',x,y));
  add('rack',19.2,3.55,0,(x,y)=>I.drawRack(x,y));add('rack',24.2,3.55,0,(x,y)=>I.drawRack(x,y));add('banner',22.6,3.55,0,(x,y)=>I.drawBanner(x,y));
  brazier(18.4,11.4);brazier(24.6,11.4);add('barrel',24.7,5.2,1,(x,y)=>Grotte.drawProp('barrel',x,y));
  const l1=add('lever',20.6,3.55,0,null,{btn:'✋ Actionner'});l1.bd=(x,y)=>this.drawLever(x,y,this.lever);
  l1.talk=()=>{this.lever=1-this.lever;setRow(BQ_DOOR1[0],BQ_DOOR1[1],BQ_DOOR1[2],this.lever?0:1);Snd.sfx('pick');Weather.quake=.2;return['n',this.lever?"Tu lèves le levier. Au sud de la salle, la porte de bois s'ouvre.":"Tu baisses le levier. La porte de bois se referme."]};
  const d1=add('door',(BQ_DOOR1[0]+BQ_DOOR1[1]+1)/2,BQ_DOOR1[2]+.5,0,null,{plane:'y',py:BQ_DOOR1[2]+.5,btn:'🚪 Porte'});d1.bd=()=>this.drawDoor(BQ_DOOR1,this.lever);d1.talk=()=>['n',this.lever?"La porte est ouverte.":"Une porte de bois, solide. Un mécanisme la retient… un levier, peut-être."];
  setRow(BQ_DOOR1[0],BQ_DOOR1[1],BQ_DOOR1[2],1);this.planes.push(d1);
  torch(17.6,16.2,110);
  // grande salle : tapis rouge jusqu'au trône, piliers, braseros, trois leviers de couleur au mur nord
  add('throne',21,19.6,[[0,0],[-1,0],[1,0]],(x,y)=>I.drawThrone(x,y));brazier(17.8,20.2,170);brazier(24.2,20.2,170);
  for(const y of [22.5,25.5,28.2])for(const x of [15.5,26.5])add('pillar',x,y,1,(px,py)=>I.drawPillar(px,py));
  for(const x of [13.6,28.2])add('banner',x,18.55,0,(px,py)=>I.drawBanner(px,py));for(const y of [21,26])add('banner2',12.55,y,0,(px,py)=>I.drawBanner(px,py,1));
  [15.6,18.4,24.2].forEach((x,k)=>{const o=add('lever',x,18.55,0,null,{btn:'✋ Actionner'});o.bd=(px,py)=>this.drawLever(px,py,this.lv[k],BQ_LEV_COL[k]);
   o.talk=()=>{this.lv[k]=1-this.lv[k];Snd.sfx('pick');const ok=!this.puz&&this.lv.every((v,q)=>v==BQ_LEV_GOAL[q]);if(ok){this.puz=1;setRow(BQ_PORT[0],BQ_PORT[1],BQ_PORT[2],0);Weather.quake=.6;Jeu.msg(tr('La herse du sud se lève !'))}
    return['n',(this.lv[k]?"Le levier monte. ":"Le levier descend. ")+(ok?"Un grondement : loin au sud, la herse remonte.":"")]}});
  sign(13,19,"La herse du sud obéit aux trois leviers du mur nord. L'armurerie, à l'est, garde la règle des couleurs.");
  light(21,24,200,'255,170,90',60);light(14,27,120,'255,150,70',30);light(28,27,120,'255,150,70',30);
  // réserve (ouest) : la clé dans un coffre ; armurerie (est) : la règle des couleurs
  for(const [x,y] of [[5,20],[6.1,20],[5.4,25.6]])add('barrel',x,y,1,(px,py)=>Grotte.drawProp('barrel',px,py));for(const [x,y] of [[7.7,20.5],[7.8,25.3]])add('crate',x,y,1,(px,py)=>Grotte.drawProp('crate',px,py));
  add('sack',5.3,23.6,1,(x,y)=>I.drawSack(x,y));add('shelf',6.4,19.55,0,(x,y)=>I.drawShelf(x,y,1));torch(10,21.7,110);light(6.5,22.5,150,'255,170,90',40);
  const chest=add('chest',4.6,22.2,1,null,{open:0,btn:'🧰 Ouvrir'});chest.bd=(x,y)=>this.drawChest(x,y,chest.open);
  chest.talk=o=>{if(o.open)return['n',"Le coffre est vide."];o.open=1;this.key=1;Snd.sfx('pick');Jeu.msg(tr('🗝 Clé rouillée obtenue'));return['n',"Dans le coffre, une grosse clé rouillée. Tu la prends."]};
  for(const x of [34.2,36.4])add('rack',x,20.55,0,(px,py)=>I.drawRack(px,py));add('banner2',33.55,24,0,(x,y)=>I.drawBanner(x,y,1));add('barrel',36.6,26.4,1,(x,y)=>Grotte.drawProp('barrel',x,y));add('crate',34.2,26.6,1,(x,y)=>Grotte.drawProp('crate',x,y));
  sign(35,21,"Règle de la grande salle : bannière rouge, levier en haut. Bannière bleue, levier en bas.");
  torch(31,22.7,110);light(35.5,23.5,150,'255,160,80',40);
  // couloir de la herse : herse (les trois leviers), pics, porte à clé, sortie
  brazier(19.6,30.4,110);brazier(22.4,35.4,110);
  const port=add('port',(BQ_PORT[0]+BQ_PORT[1]+1)/2,BQ_PORT[2]+.5,0,null,{plane:'y',py:BQ_PORT[2]+.5,btn:'🔎 Herse'});port.bd=()=>this.drawPort();port.talk=()=>['n',this.puz?"La herse est levée.":"Une herse de fer, baissée. Trois leviers au mur nord de la grande salle doivent la commander."];
  setRow(BQ_PORT[0],BQ_PORT[1],BQ_PORT[2],1);this.planes.push(port);
  const kd=add('kdoor',(BQ_KEYDOOR[0]+BQ_KEYDOOR[1]+1)/2,BQ_KEYDOOR[2]+.5,0,null,{plane:'y',py:BQ_KEYDOOR[2]+.5,btn:'🚪 Porte'});kd.bd=()=>this.drawDoor(BQ_KEYDOOR,this.kdoor,1);
  kd.talk=()=>{if(this.kdoor)return['n',"La porte est ouverte. Dehors, l'air de la nuit."];if(!this.key)return['n',"Fermée à clé. La réserve, à l'ouest de la grande salle, cache peut-être quelque chose."];
   this.kdoor=1;setRow(BQ_KEYDOOR[0],BQ_KEYDOOR[1],BQ_KEYDOOR[2],0);Snd.sfx('win');return['n',"La clé tourne dans la serrure. La porte s'ouvre sur la nuit."]};
  setRow(BQ_KEYDOOR[0],BQ_KEYDOOR[1],BQ_KEYDOOR[2],1);this.planes.push(kd);
  O.push({t:'exit',i:BQ_EXITIN[0]-.5,j:BQ_EXITIN[1]-.5,h:0,d:BQ_EXITIN[0]+BQ_EXITIN[1]+.2,bd:(x,y)=>Interieur.drawExit(x,y)});
  C.free=[];for(let i=0;i<n;i++)for(let j=0;j<n;j++)if(!g[i][j])C.free.push([i,j]);C.trails=[];
  HM_ON=0;C.ground=Terrain.build(C);Interieur.paint(C.ground,room,fl);this.paintCastle(C.ground);HM_ON=1;
  Objets.list=[];Panneaux.list=[];Panneaux.cur=null;Panneaux.near=null;
  for(const o of O)if(o.talk){o.txt=-1;o.read=0;Panneaux.list.push(o)}Grotte.mkGobs([]);
  // gardes d'ombre : ils ne reviennent pas une fois terrassés
  const tys=ENEMY_TYPES.filter(t=>t.lvl<=7).slice(-2);Ennemis.list=[];
  [[19.5,6],[23.5,9.5],[15,24],[27,26],[35,24.5]].forEach(([x,y],k)=>{const e={d:0,ph:R()*6,ty:tys[k%tys.length],bq:1};Ennemis.spawn(e);e.x=x;e.y=y;Ennemis.list.push(e)});
  rng=r0;Lum.reset()},
 // portes, herse, grille : larges plans, triés d'un côté ou de l'autre du héros
 sortPlanes(){const j=Joueur,d=j.x+j.y;for(const o of this.planes){const front=o.plane=='y'?j.y<o.py:j.x<o.px;o.d=front?d+.3:d-.3}},
 spikeExt(o){const q=((T+o.ph)%BQ_SPK_P)/BQ_SPK_P,[a,b]=BQ_SPK_UP;if(q<a||q>b+.06)return 0;if(q<a+.05)return(q-a)/.05;if(q>b)return 1-(q-b)/.06;return 1},
 spikeHit(){const j=Joueur;let on=null;for(const o of this.spk)if(Math.floor(j.x)==Math.floor(o.i+.5)&&Math.floor(j.y)==Math.floor(o.j+.5)){on=o;break}
  if(!on){this.cSafe=[j.x,j.y];return}if(this.spikeExt(on)>.5&&!Skills.air()&&Jeu.inv<=0){Quete.hurt();Quete.burst(j.x,j.y,'#e8e0d0',8);if(this.cSafe){[j.x,j.y]=this.cSafe;j.path=[]}}},
 // tapis rouge de la grande salle, paille et flaque de l'oubliette
 paintCastle(G){const c=G.getContext('2d'),iso=([x,y])=>[(x-y)*32+OX,(x+y)*16],rs=seeded(5);
  c.fillStyle='#7a1e1a';c.beginPath();[[19.6,18.2],[22.4,18.2],[22.4,30],[19.6,30]].map(iso).forEach((p,k)=>k?c.lineTo(...p):c.moveTo(...p));c.fill();c.strokeStyle='#d9a93a';c.lineWidth=3;c.stroke();
  c.strokeStyle='rgba(217,169,58,.45)';c.lineWidth=1;for(let y=19;y<29.5;y+=1.5){c.beginPath();c.moveTo(...iso([20.2,y]));c.lineTo(...iso([21,y+.5]));c.lineTo(...iso([20.2,y+1]));c.stroke()}
  for(let k=0;k<70;k++){const x=4.3+rs()*4.4,y=5.3+rs()*4.4,[a,b]=iso([x,y]),l=3+rs()*5,t=rs()*3;c.strokeStyle=rs()<.5?'#8a6a30':'#a78a46';c.lineWidth=1;c.beginPath();c.moveTo(a,b);c.lineTo(a+Math.cos(t)*l,b+Math.sin(t)*l*.5);c.stroke()}
  const [px,py]=iso([5.6,8]);c.fillStyle='rgba(30,60,100,.55)';c.beginPath();c.ellipse(px,py,46,18,.1,0,7);c.fill();c.fillStyle='rgba(150,190,240,.25)';c.beginPath();c.ellipse(px-8,py-3,20,6,.1,0,7);c.fill();
  c.fillStyle='rgba(255,255,255,.07)';c.beginPath();const [lx,ly]=iso(BQ_ARR0);c.ellipse(lx,ly,48,22,0,0,7);c.fill()},
 drawBones(x,y,v){X.fillStyle='rgba(0,0,0,.3)';X.beginPath();X.ellipse(x,y+1,16,6,0,0,7);X.fill();X.fillStyle='#d8d0b8';X.beginPath();X.arc(x-6,y-6,5,0,7);X.fill();X.fillStyle='#1a1410';X.fillRect(x-8,y-8,2,2);X.fillRect(x-4,y-8,2,2);
  X.strokeStyle='#cfc6aa';X.lineWidth=2.5;for(const [a,b,c,d] of v?[[2,-2,12,-5],[4,-6,10,0]]:[[0,-3,16,-1],[2,-7,13,-8],[3,0,14,-4]]){X.beginPath();X.moveTo(x+a,y+b);X.lineTo(x+c,y+d);X.stroke()}},
 drawChains(x,y,s){X.strokeStyle='#4a4650';X.lineWidth=2;for(let k=0;k<6;k++){X.beginPath();X.ellipse(x+(s?k*2.4:0),y-70+k*5+(s?k:0),2.6,1.8,0,0,7);X.stroke()}X.fillStyle='#38343c';X.fillRect(x-3,y-74,6,3)},
 drawGrate(o){const i=BQ_GRATE[0]+.5,P0=(t,z)=>P(i,BQ_GRATE[1]+(BQ_GRATE[2]+1-BQ_GRATE[1])*t,z);
  X.strokeStyle='#4a4650';X.lineWidth=2.5;
  if(o.open){for(let t=0;t<=1;t+=.14){const p=P0(t,0),q=P0(t,14);X.beginPath();X.moveTo(p[0],p[1]);X.lineTo(q[0],q[1]);X.stroke()}return}
  X.fillStyle='rgba(8,6,10,.35)';X.beginPath();for(const [t,z] of [[0,0],[1,0],[1,66],[0,66]]){const p=P0(t,z);X.lineTo(p[0],p[1])}X.fill();
  for(let t=0;t<=1.01;t+=.14){const p=P0(t,0),q=P0(t,66);X.beginPath();X.moveTo(p[0],p[1]);X.lineTo(q[0],q[1]);X.stroke()}for(const z of [8,34,62]){const p=P0(0,z),q=P0(1,z);X.beginPath();X.moveTo(p[0],p[1]);X.lineTo(q[0],q[1]);X.stroke()}
  X.strokeStyle='rgba(150,90,50,.5)';X.lineWidth=1;for(let t=.1;t<1;t+=.28){const p=P0(t,10),q=P0(t,50);X.beginPath();X.moveTo(p[0],p[1]);X.lineTo(q[0],q[1]);X.stroke()}},
 drawSpikes(x,y,e){X.fillStyle='#2e2e36';X.beginPath();X.moveTo(x,y-12);X.lineTo(x+24,y);X.lineTo(x,y+12);X.lineTo(x-24,y);X.closePath();X.fill();X.strokeStyle='#55555f';X.lineWidth=1;X.stroke();
  for(let a=0;a<3;a++)for(let b=0;b<3;b++){const u=(a-1)*.27,v=(b-1)*.27,sx=x+(u-v)*32,sy=y+(u+v)*16;X.fillStyle='#16161c';X.beginPath();X.ellipse(sx,sy,2.6,1.4,0,0,7);X.fill();
   if(e>0){const h=15*e;X.fillStyle='#c9ccd6';X.beginPath();X.moveTo(sx-2.6,sy);X.lineTo(sx,sy-h);X.lineTo(sx+2.6,sy);X.closePath();X.fill();X.fillStyle='#7a7d88';X.beginPath();X.moveTo(sx,sy-h);X.lineTo(sx+2.6,sy);X.lineTo(sx,sy+.6);X.closePath();X.fill()}}},
 drawLever(x,y,up,col){if(col){X.fillStyle=col;X.beginPath();X.moveTo(x-9,y-84);X.lineTo(x+9,y-84);X.lineTo(x+9,y-52);X.lineTo(x,y-46);X.lineTo(x-9,y-52);X.closePath();X.fill();X.strokeStyle='#d9a93a';X.lineWidth=1.5;X.stroke();X.fillStyle='#2a2030';X.fillRect(x-11,y-86,22,3)}
  X.fillStyle='#4a3a30';X.fillRect(x-7,y-38,14,26);X.fillStyle='#2a2018';X.fillRect(x-5,y-30,10,6);X.strokeStyle='#8a8590';X.lineWidth=3;X.beginPath();X.moveTo(x,y-27);X.lineTo(x+(up?-8:8),y-(up?46:13));X.stroke();
  X.fillStyle=up?'#5fd070':'#c04040';X.beginPath();X.arc(x+(up?-8:8),y-(up?46:13),3.6,0,7);X.fill()},
 // porte de bois dans un mur (plan j = cte) : planches, ferrures ; ouverte = seul le cadre reste
 drawDoor([i0,i1,j],open,lock){const a=[i0,j+.5],b=[i1+1,j+.5],P0=(t,z)=>P(a[0]+(b[0]-a[0])*t,a[1],z),H=62;
  const f=(t0,t1,z0,z1,c)=>{X.fillStyle=c;X.beginPath();for(const [t,z] of [[t0,z0],[t1,z0],[t1,z1],[t0,z1]]){const p=P0(t,z);X.lineTo(p[0],p[1])}X.closePath();X.fill()};
  f(-.04,.02,0,H+8,'#6e6a78');f(.98,1.04,0,H+8,'#5a5664');f(-.04,1.04,H,H+8,'#7a7684');
  if(open)return;const m=Math.max(2,Math.round((i1-i0+1)*2.5));for(let k=0;k<m;k++)f(.02+k*.96/m,.02+(k+1)*.96/m-.008,0,H,k%2?'#5c3a1e':'#6a4424');
  for(const z of [12,H-12])f(.02,.98,z,z+4,'#2e2a30');if(lock){const p=P0(.5,30);X.fillStyle='#d9a93a';X.fillRect(p[0]-4,p[1]-6,8,10);X.fillStyle='#1a1410';X.fillRect(p[0]-1,p[1]-3,2,5)}},
 drawPort(){const j=BQ_PORT[2]+.5,a=[BQ_PORT[0],j],b=[BQ_PORT[1]+1,j],P0=(t,z)=>P(a[0]+(b[0]-a[0])*t,a[1],z),h=this.puz?74:0,top=this.puz?100:70;
  X.strokeStyle='#3a3640';X.lineWidth=3;for(let t=0;t<=1.01;t+=.12){const p=P0(t,h),q=P0(t,top+h*.2);X.beginPath();X.moveTo(p[0],p[1]);X.lineTo(q[0],q[1]);X.stroke()}for(const z of [h+6,h+30,h+58]){const p=P0(0,z),q=P0(1,z);X.beginPath();X.moveTo(p[0],p[1]);X.lineTo(q[0],q[1]);X.stroke()}
  X.fillStyle='#2a2630';const p=P0(0,top+h*.2),q=P0(1,top+h*.2);X.fillRect(p[0],p[1]-6,q[0]-p[0],7)},
 drawChest(x,y,open){X.fillStyle='rgba(0,0,0,.35)';X.beginPath();X.ellipse(x,y+2,20,8,0,0,7);X.fill();
  X.fillStyle='#6a3a1a';poly([[x-18,y-4],[x,y+5],[x,y-11],[x-18,y-20]]);X.fillStyle='#4e2a12';poly([[x,y+5],[x+18,y-4],[x+18,y-20],[x,y-11]]);
  if(open){X.fillStyle='#1a0e08';poly([[x-18,y-20],[x,y-11],[x+18,y-20],[x,y-29]]);X.fillStyle='#7a4422';poly([[x-18,y-20],[x,y-29],[x,y-46],[x-18,y-37]]);X.fillStyle='#5a3218';poly([[x,y-29],[x+18,y-20],[x+18,y-37],[x,y-46]])}
  else{X.fillStyle='#8a5228';poly([[x-18,y-20],[x,y-11],[x+18,y-20],[x,y-29]])}
  X.strokeStyle='#d9a93a';X.lineWidth=2;X.beginPath();X.moveTo(x-18,y-12);X.lineTo(x,y-3);X.lineTo(x+18,y-12);X.stroke();X.fillStyle='#d9a93a';X.fillRect(x-3,y-14,6,7)},
 // ---------- intérieurs des quatre maisons ----------
 drawBedS(x,y){X.fillStyle='rgba(0,0,0,.3)';X.beginPath();X.ellipse(x,y+1,26,10,0,0,7);X.fill();X.fillStyle='#4a3019';X.beginPath();X.moveTo(x-26,y-4);X.lineTo(x,y+8);X.lineTo(x+26,y-4);X.lineTo(x,y-16);X.closePath();X.fill();
  X.fillStyle='#b89a6a';X.beginPath();X.moveTo(x-22,y-8);X.lineTo(x,y+2);X.lineTo(x+22,y-8);X.lineTo(x,y-18);X.closePath();X.fill();X.fillStyle='#8a2a24';X.beginPath();X.moveTo(x-6,y-6);X.lineTo(x+6,y-1);X.lineTo(x+22,y-8);X.lineTo(x+8,y-14);X.closePath();X.fill();X.fillStyle='#e8e0cc';X.beginPath();X.ellipse(x-14,y-11,6,3,.4,0,7);X.fill()},
 drawHearth(x,y){const f=.75+.25*Math.sin(T*12);X.save();X.translate(x,y);X.fillStyle='#4e4642';X.fillRect(-26,-54,52,54);X.fillStyle='#625854';X.fillRect(-30,-58,60,6);X.fillStyle='#14080a';X.fillRect(-16,-34,32,34);
  const g=X.createRadialGradient(0,-12,1,0,-12,22);g.addColorStop(0,'rgba(255,240,150,'+f+')');g.addColorStop(.45,'rgba(255,140,30,'+.9*f+')');g.addColorStop(1,'rgba(160,30,0,0)');X.fillStyle=g;X.fillRect(-16,-34,32,34);
  for(let k=0;k<3;k++){const t=(T*.5+k/3)%1;X.fillStyle='rgba(170,170,180,'+.3*(1-t)+')';X.beginPath();X.arc(Math.sin(T+k)*4,-60-t*34,4+t*7,0,7);X.fill()}X.restore()},
 drawJar(x,y){X.fillStyle='#2a1a10';X.fillRect(x-1,y-42,2,12);X.strokeStyle='rgba(200,230,255,.6)';X.lineWidth=1.2;X.fillStyle='rgba(60,70,50,.35)';X.beginPath();X.ellipse(x,y-24,8,10,0,0,7);X.fill();X.stroke();
  for(let k=0;k<5;k++){const a=T*1.7+k*1.3,fx=x+Math.cos(a)*4,fy=y-24+Math.sin(a*1.4)*5,al=.5+.5*Math.sin(T*5+k);X.fillStyle='rgba(220,255,120,'+al+')';X.fillRect(fx,fy,1.8,1.8)}},
 fillHouse(n,r,add,light){const a=IN_I0,b=IN_J0,I=Interieur,V=[
  // 0 bûcheron : âtre, lit, table, haches
  ()=>{add('hearth',a+3.8,b+.55,0,(x,y)=>this.drawHearth(x,y));light(a+3.8,b+1.6,170,'255,150,60',26);add('bed',a+1.6,b+1.9,[[0,0],[1,0]],(x,y)=>this.drawBedS(x,y));add('rack',a+6.3,b+.55,0,(x,y)=>I.drawRack(x,y));for(const k of [0,1,2])add('log',a+6.5,b+3.2+k*.9,1,(x,y)=>Grotte.drawProp('crate',x,y));add('table',a+4.4,b+3.9,1,(x,y)=>I.drawTable(x,y))},
  // 1 bocaux de lucioles
  ()=>{for(const [x,y] of [[a+1.4,b+.7],[a+3.2,b+.7],[a+5,b+.7],[a+.7,b+2.8],[a+.7,b+4.8]]){add('jar',x,y,0,(px,py)=>this.drawJar(px,py));light(x,y,95,'200,255,120',34)}add('bed',a+6,b+2.4,[[0,0],[-1,0]],(x,y)=>this.drawBedS(x,y));add('shelf',a+3.4,b+.55,0,(x,y)=>I.drawShelf(x,y,1));add('table',a+3.4,b+3.8,1,(x,y)=>I.drawTable(x,y));add('sack',a+6.4,b+5,1,(x,y)=>I.drawSack(x,y))},
  // 2 pêcheur : tonneaux, filets, table
  ()=>{for(const [x,y] of [[a+.8,b+1.2],[a+1.8,b+1],[a+.8,b+2.4]])add('barrel',x,y,1,(px,py)=>Grotte.drawProp('barrel',px,py));add('rack',a+4,b+.55,0,(x,y)=>I.drawRack(x,y));add('bed',a+6.2,b+2,[[0,0],[-1,0]],(x,y)=>this.drawBedS(x,y));add('table',a+3.2,b+3.6,1,(x,y)=>I.drawTable(x,y));add('crate',a+6.5,b+4.8,1,(x,y)=>Grotte.drawProp('crate',x,y));add('hearth',a+7.2,b+.55,0,(x,y)=>this.drawHearth(x,y));light(a+7,b+1.6,150,'255,150,60',26)},
  // 3 passeur : comptoir, étagères, sacs
  ()=>{for(let k=0;k<3;k++)add('counter',a+2+k,b+2.4,1,(x,y)=>I.drawCounter(x,y,k+1));for(let k=0;k<3;k++)add('shelf',a+1.6+k*2.2,b+.55,0,(x,y)=>I.drawShelf(x,y,k+2));add('sack',a+.8,b+4.2,1,(x,y)=>I.drawSack(x,y));add('sack2',a+6.4,b+4.6,1,(x,y)=>I.drawSack(x,y,1));add('bed',a+6.4,b+1.8,[[0,0],[-1,0]],(x,y)=>this.drawBedS(x,y))}][n];
  add('lamp',a+.6,b+.6,1,(x,y)=>I.drawLamp(x,y));light(a+.6,b+.6,130,'255,170,90',36);V();
  const TXT=[["Le bûcheron : Les files d'arbres ? Je les plante moi-même pour qu'on s'y perde. Moins de visiteurs, moins d'ennuis.","Le bûcheron : Quand une file d'arbres se referme, cherche l'ouverture. Il y en a toujours une."],
   ["La vieille aux bocaux : Mes lucioles m'éclairent la nuit. Les ombres ne les aiment pas, tu sais.","La vieille aux bocaux : Il y avait quelqu'un dans le château, autrefois. Il ne reste que des fantômes et une herse."],
   ["Le pêcheur : L'eau claire se traverse, l'eau noire non : elle t'avale. Reste là où tu vois tes pieds.","Le pêcheur : Les vieux pontons ? Personne n'y va. Le bois pourrit et on dit que quelque chose dort dessous."],
   ["Le passeur : Le chemin violet, tout au bout, au sud-est, derrière l'étang. C'est le seul qui sort d'ici.","Le passeur : Je te le dis tout de suite : tu n'iras pas loin sans lumière."]][n];
  const PS=[[[a+5,b+2.2],[a+2.6,b+5.2]],[[a+4.8,b+5.2],[a+1.8,b+2.2]],[[a+4.2,b+1.8],[a+1.6,b+4.6]],[[a+1.4,b+3.6],[a+4.8,b+4.4]]][n],pos=[[PS[0],6,'idle'],[PS[1],4,'look']];
  r.npcs=[{t:n==1?'gobf':'gobm',name:['Le bûcheron','La vieille aux bocaux','Le pêcheur','Le passeur'][n],say:TXT,route:pos}]}};
// maisons : quatre pièces de bois (même moteur que les maisons du village du niveau 5)
['mb0','mb1','mb2','mb3'].forEach((k,n)=>{Interieur.SPEC[k]={name:BQ_LV[n+1],w:8,h:7,floor:'wood'};Interieur['fill_'+k]=function(r,add,light){Bosquet.fillHouse(n,r,add,light)}});
