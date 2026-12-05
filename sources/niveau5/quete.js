/* ===== QUÊTE DU NIVEAU 5 : le bâton du petit malade, le nid, les petits griffons, le griffon, l'éruption et le nuage =====
   Étapes : pioche (le petit malade) → mur fissuré (1,7 s) → boule à quatre étoiles → bâton → escalade du pilier → nid
   → cinématique (le griffon vole le cristal) → combat 1 : deux petits griffons → combat 2 : leur mère, le griffon → cristal → danse
   → éruption → le gobelin arrive sur son nuage, reprend son bâton ; seul un cœur pur peut y monter : sauter ou non. */
const DIG_T=1.7,CLIMB_T=4.8;                               // creuser le mur (s) ; escalade au bâton (s)
const CL_PLANT=.5,CL_HOP=.9,CL_GROW=2.9,CL_JUMP=3.5,CL_HOP_H=20,CL_OVER=26; // étapes de l'escalade (s) : planter, sauter dessus, s'allonger, sauter sur le sommet ; hauteur du bâton planté, dépassement au-dessus du sommet (px)
const EAG_HP=3,GRIF_HP=3,EAG_R=1.9,DIVE_WARN=.9,DIVE_T=.5,EAG_STUN=1.8,POUNCE_H=46; // petits griffons : vie, rayon de leur ronde autour du nid, alerte et durée du bond, temps étourdis, hauteur du bond (px)
const BOMB_R=14,NEST_RX=112,NEST_H=16,GRIF_SC=.52,CUB_SC=.82,SPR_FPS=10;                  // échelle d'affichage des sprites (adulte, petits) ; images par seconde
const GRIF_WARN=1.1,GRIF_LEAP=.6,GRIF_STUN=2.6,HIT_R=.9; // griffon : alerte avant le bond (s), durée du bond (s), étourdi s'il rate sa cible (s) ; portée d'un contact
const CLOUD_ALT=46,RIDE_GAP=1.9,RIDE_WALK=.9,RIDE_HESIT=2.7,RIDE_LAND=3.7,RIDE_ARC=44,RIDE_TALK=4.4; // scène du nuage : altitude du nuage, distance d'élan, chronologie (s) : marche, hésitation, saut, atterrissage, départ
const Quete={s:{},fx:[],ui:null,
 reset(){this.nest=null;this.cl=null;this.gr=null;this.s={pick:0,dug:0,digT:0,ball:0,stick:0,gate:0,gateT:-1,top:0,ph:'off',t:0,crystal:0,climbT:0,warned:0};this.fx=[];this.birds=[];this.hideUi()},
 locked(){const p=this.s.ph;return this.s.digT>0||this.s.climbT>0||['well','drown','fall','etend','intro','steal','shrug','silence','dance','quake','volcano','erupt','cloud','choice','ride'].includes(p)},
 heroAlt(){return this.s.climbT>0?this.s.alt||0:0}, // hauteur du héros au-dessus du sol pendant l'escalade (px)
 msgOnce(k,t){if(this.s['m_'+k])return;this.s['m_'+k]=1;Jeu.msg(t)},
 // ----- dialogues -----
 sickTalk(){const s=this.s;
  if(!s.pick){s.pick=1;Snd.sfx('pick');setTimeout(()=>Jeu.msg('⛏ Pioche du petit malade'),400);return['n',"Le petit malade : Kof… kof… Une guimauve ? La boule de mon grand-père, celle à quatre étoiles, est restée derrière le vieux mur fissuré, au bout de la galerie ouest. Prends ma pioche… et rapporte-la-moi, s'il te plaît."]}
  if(!s.ball)return['n',"Le petit malade : Le mur sonne creux, au bout de la galerie ouest. Frappe-le avec la pioche."];
  if(!s.stick){s.stick=1;Snd.sfx('win');setTimeout(()=>Jeu.msg('🪄 Bâton magique'),400);return['n',"Le petit malade : La boule de grand-père ! Je me sens déjà mieux… Tiens, je te prête mon bâton magique : il s'allonge autant qu'on veut. Derrière la salle cachée, une vieille galerie remonte au pied de la Cime de l'aigle. Mais la porte de pierre est fermée : seul le roi peut la faire lever. Va le voir dans la salle du trône."]}
  if(!s.gate)return['n',"Le petit malade : Le roi est dans la salle du trône, la porte à la couronne. Lui seul peut lever la porte de pierre."];
  return['n',"Le petit malade : Plante le bâton au pied de la Cime, et accroche-toi bien ! Attention au griffon : il protège ses petits."]},
 kingTalk(){const s=this.s;
  if(!s.stick)return["Une guimauve… Tu veux monter à la Cime de l'aigle ? Le griffon y garde ses petits, et la porte de pierre reste fermée.","Rends d'abord service au village, et je verrai. Le petit malade a perdu un trésor de son grand-père."][(T|0)%2];
  if(!s.gate){s.gate=1;s.gateT=-1;for(const i of Grotte.gate)Grotte.gateG[i][GR_GATE_J]=0;Snd.sfx('win');Weather.quake=.6;setTimeout(()=>Jeu.msg('Au loin, la porte de pierre se lève…'),600);
   return"Tu as rendu au petit la boule de son grand-père. Le village te doit bien ça. Je fais lever la porte de pierre, au fond de la salle cachée : le passage mène au pied de la Cime de l'aigle. Prends garde au griffon."}
  return["Que la Lanterne te garde, guimauve. Quand le griffon bondit, écarte-toi, puis frappe tant qu'il est étourdi.","La porte de pierre est levée. Le reste, c'est ton courage."][(T|0)%2]},
 grannySay(){const s=this.s;return !s.ball?"Mon petit-fils n'a plus de forces depuis qu'il a perdu la boule de son grand-père. Elle est derrière le vieux mur, à l'ouest.":!s.stick?"Tu l'as trouvée ? Donne-la-lui, vite !":"Merci, la guimauve. Regarde-le sourire… Le roi saura te remercier, lui aussi."},
 crierSay(){return["Oyez ! Le griffon de la Cime de l'aigle a encore crié cette nuit ! Nul n'approche de son nid !","Le roi reçoit dans la salle du trône : la porte à la couronne.","On dit que le griffon cache dans son nid un cristal qui brille comme la Lanterne."][(T/2|0)%3]},
 enterCave(){const s=this.s;if(s.gate&&s.gateT<0)s.gateT=0}, // la porte se lève sous nos yeux au retour dans la grotte
 crackTalk(){const s=this.s;if(s.dug)return['n',"Le vieux mur s'est effondré."];
  if(!s.pick)return['n',"La roche sonne creux… Derrière, on entend un courant d'air. Il faudrait une pioche."];
  s.digT=DIG_T;s.swT=0;return['n',"Tu frappes la roche avec la pioche…"]},
 guardSay(){return this.s.gate?"La porte de pierre est levée. Le roi a parlé.":"Le roi est dans la salle du trône. Entre, mais essuie tes pieds."},
 // ----- mise à jour (hors cinématique) -----
 upd(dt){const s=this.s,j=Joueur;this.tickFx(dt);
  if(Zone.cur=='bas'&&s.gate&&s.gateT>=0&&s.gateT<1){if(s.gateT==0){Snd.sfx('kill');Jeu.msg('La porte de pierre se lève…')}s.gateT=Math.min(1,s.gateT+dt/2.4);Weather.quake=Math.max(Weather.quake,.25)}
  if(Zone.cur=='bas'&&Grotte.ball&&!s.ball&&s.dug&&Math.hypot(j.x-Grotte.ball.i-.5,j.y-Grotte.ball.j-.5)<1.4){s.ball=1;Carte.g[Math.floor(Grotte.ball.i)][Math.floor(Grotte.ball.j)]=0;Snd.sfx('win');Jeu.msg('🟠 Boule à quatre étoiles !');this.burst(Grotte.ball.i+.5,Grotte.ball.j+.5,'#ffb030',24)}
  if(Zone.cur=='haut'&&Monde.climb&&!s.top){const [x,y]=Monde.climb.spot,d=Math.hypot(j.x-x,j.y-y);
   if(d<.8){if(s.stick&&s.climbT<=0){s.climbT=CLIMB_T;j.path=[];j.act=0}else if(!s.stick&&!s.warned){s.warned=1;Jeu.msg("La paroi est bien trop haute… Il faudrait de quoi grimper.")}}else if(d>2)s.warned=0}
  if(s.ph=='eaglets'||s.ph=='griffon'||s.ph=='loot')this.fight(dt)},
 // ----- cinématiques (la partie est figée : appelé à la place de la mise à jour normale) -----
 cine(dt){const s=this.s,j=Joueur;this.tickFx(dt);
  if(s.ph=='etend'&&Etages.on){Etages.endCine(dt);return}
  if((s.ph=='fall'||s.ph=='drown')&&Bosquet.on){Bosquet.cine(dt);return}
  if(s.ph=='well'&&Etages.on){Puits.cine(dt);return}
  if(s.digT>0){s.digT-=dt;s.swT-=dt;if(s.swT<=0){s.swT=.42;Jeu.swing=SWING_T;Snd.sfx('sword');const [x,y]=Etages.on?Etages.digAt:[GR_CRACK_X+.5,j.y];this.burst(x,y,'#8a8090',6)}
   if(s.digT<=0){if(Etages.on)Etages.rockDone();else this.collapse()}return}
  if(s.climbT>0){const c=Monde.climb,t=CLIMB_T-(s.climbT-=dt),u=[c.i-c.a+.5,c.j-c.b+.5],[sx,sy]=c.spot,ez=k=>k*k*(3-2*k);
   s.clT=t;j.x=sx;j.y=sy;s.alt=0;
   if(t<CL_PLANT){if(t<.05){Snd.sfx('pick');this.burst(sx,sy,'#9a8a70',6)}}
   else if(t<CL_HOP){const k=(t-CL_PLANT)/(CL_HOP-CL_PLANT);s.alt=CL_HOP_H*k+Math.sin(Math.PI*k)*18;if(k<.1&&!s.hop1){s.hop1=1;Snd.sfx('pick')}}
   else if(t<CL_GROW){const k=ez((t-CL_HOP)/(CL_GROW-CL_HOP));s.alt=CL_HOP_H+(c.hu-c.hl+CL_OVER-CL_HOP_H)*k;if(Math.random()<dt*20)this.burst(sx,sy,'#ffd36a',1)}
   else if(t<CL_JUMP){const k=(t-CL_GROW)/(CL_JUMP-CL_GROW),e=ez(k);j.x=sx+(u[0]-sx)*e;j.y=sy+(u[1]-sy)*e;
    const want=c.hl+(c.hu-c.hl+CL_OVER)*(1-e)+c.hu*e-c.hl*e+Math.sin(Math.PI*k)*30;s.alt=Math.max(0,want-hAt(j.x,j.y));if(!s.jumped){s.jumped=1;Snd.sfx('pick')}}
   else{j.x=u[0];j.y=u[1];if(!s.fell){s.fell=1;Snd.sfx('kill');setTimeout(()=>Jeu.msg("Le bâton est tombé ! Impossible de redescendre…"),500)}}
   cam.x+=(j.x-cam.x)*Math.min(1,dt*4);cam.y+=(j.y-cam.y)*Math.min(1,dt*4);
   if(s.climbT<=0){s.top=1;s.alt=0;s.stickDown=1;j.x=u[0];j.y=u[1];this.startNest()}return}
  if(s.ph!='off')this.scene(dt)},
 // le mur s'effondre : nuage de poussière, tremblement, passage ouvert ; deux mineurs viennent chercher les coffres
 collapse(){const s=this.s;s.dug=1;Snd.sfx('kill');Weather.quake=1.4;for(const jj of Grotte.crack)Carte.g[GR_CRACK_X][jj]=0;
  for(const jj of Grotte.crack)this.burst(GR_CRACK_X+.5,jj+.5,'#9a909a',18,1);Jeu.msg("Le mur s'effondre !");
  setTimeout(()=>{for(const [k,id] of [[0,'m1'],[1,'m2']]){const o=Grotte.gobs.find(g=>g.id==id),c=Grotte.chests[k],home=Grotte.doors.mine.front,old=o.route;
    o.route=[[[c.i+.5,c.j+1.2],.6,'work'],[home,1.5,'idle']];o.wp=-1+o.route.length;o.path=[];o.wait=0;
    o.task=w=>{if(w==0){c.gone=1;Carte.g[Math.floor(c.i)][Math.floor(c.j)]=0;o.carry=1}else if(w==1){o.carry=0;o.task=null;o.route=old;o.wp=0}}}},2000)},
 // ----- le nid -----
 startNest(){const s=this.s,[nx,ny]=Monde.climb.top;s.ph='intro';s.t=0;this.N=[nx,ny];
  if(!this.nest)this.mkNest();
  this.birds=[0,1].map(k=>this.bird('eag',nx+(k?.5:-.4),ny+(k?.3:-.3),0,k));
  Jeu.msg('Le nid…')},
 // le nid est là dès le début du niveau : on le voit d'en bas, au sommet de la Cime de l'aigle
 mkNest(){if(!Monde.climb)return;const [nx,ny]=Monde.climb.top;this.nest={t:'nest',i:nx-.5,j:ny-.5,h:0,d:nx+ny-2.5,bd:(x,y)=>this.drawNest(x,y,0)};this.nestF={t:'nest',i:nx-.5,j:ny-.5,h:0,d:nx+ny+2.6,bd:(x,y)=>this.drawNest(x,y,1)};Carte.objs.push(this.nest,this.nestF)},
 bird(k,x,y,alt,n){const o={t:k,x,y,alt,n,hp:k=='eag'?EAG_HP:GRIF_HP,st:'perch',tt:0,a:n*Math.PI,fl:0,hurt:0,i:x-.5,j:y-.5,h:0,d:x+y};o.bd=(sx,sy)=>k=='eag'?this.drawEaglet(o,sx,sy):this.drawGriffon(o,sx,sy);Carte.objs.push(o);return o},
 place(o){if(o.px!=null){const vx=o.x-o.px,vy=o.y-o.py;if(Math.abs(vx-vy)>1e-3){o.vx=vx;o.vy=vy}}o.px=o.x;o.py=o.y;o.i=o.x-.5;o.j=o.y-.5;o.d=o.x+o.y+(o.alt>20?1.5:.5)},
 scene(dt){const s=this.s,[nx,ny]=this.N||[0,0];s.t+=dt;const t=s.t;
  if(s.ph=='intro'){if(t>1.6)this.go('steal')}
  else if(s.ph=='steal'){ // les petits piaillent dans le nid ; le griffon plonge, prend le cristal, repart
   for(const b of this.birds){if(b.t!='eag')continue;b.st='perch';b.alt=Math.abs(Math.sin(T*9+b.n*1.7))*6;this.place(b)} // les petits piaillent dans le nid
   if(t>1.2&&!this.gr){this.gr=this.bird('grif',nx+9,ny-9,260,0);this.gr.st='fly'}
   if(this.gr){const g=this.gr,k=Math.min(1,(t-1.2)/1.4);if(t<2.6){g.x=nx+9*(1-k);g.y=ny-9*(1-k);g.alt=260*(1-k)+30*k}else{const q=(t-2.6)/1.5;g.x=nx-q*12;g.y=ny-q*12;g.alt=30+q*240;if(!s.stolen){s.stolen=1;Snd.sfx('bad');Weather.quake=.4}}this.place(g)}
   if(t>4.3){this.gr.gone=1;this.gr=null;this.go('shrug')}}
  else if(s.ph=='shrug'){if(t<.05){Jeu.msg('…');Joueur.c=0}if(t>1.8){this.go('silence');try{LevelMusic.stop()}catch(e){}}}
  else if(s.ph=='silence'){if(t>1){ // les petits griffons sautent hors du nid : combat
   if(this.gr){this.gr.gone=1;this.gr=null}
   for(const b of this.birds){b.st='circle';b.tt=2+b.n*1.6;b.a=b.n*Math.PI}
   Zone.music(MUS_BOSS);Jeu.msg('Les petits griffons attaquent !');s.ph='eaglets';s.t=0}}
  else if(s.ph=='dance'){if(t>.2&&Skills.jt<=0&&t<3)Skills.jt=JUMP_T*.55;if(Math.random()<dt*14)this.burst(Joueur.x,Joueur.y,['#ffd36a','#9fd0ff','#ff9fd0'][Math.random()*3|0],1);if(t>3.4)this.go('quake')}
  else if(s.ph=='quake'){if(t<.05){Jeu.msg('La terre tremble…');Snd.sfx('bad');Volcan.rumble(5,.5)}Weather.quake=Math.max(Weather.quake,.5+Math.min(t,3)*.45);if(Math.random()<dt*10)this.burst(cam.x+(Math.random()-.5)*10,cam.y+(Math.random()-.5)*8,'#8a7a66',3);
   if(t>1.2&&!s.said){s.said=1;this.say("Lucifer : Je ne peux pas descendre… le sol s'effondre derrière moi !",[])}
   if(t>4.6){this.hideUi();this.go('volcano');Volcan.play(()=>this.go('erupt'))}}
  else if(s.ph=='volcano'){}
  else if(s.ph=='erupt'){if(t<.05){Weather.quake=2;Jeu.msg('Le volcan se réveille ! Des bombes de lave pleuvent partout…')}if(Math.random()<dt*16)this.bomb();if(Math.random()<dt*5)this.jet();if(t>2.6&&!s.saidStuck){s.saidStuck=1;Jeu.msg("Le bâton est en bas… Impossible de redescendre.")}if(t>4.8)this.go('cloud')}
  else if(s.ph=='cloud'||s.ph=='choice'){if(Math.random()<dt*8)this.bomb();if(Math.random()<dt*2.5)this.jet();if(!this.cl){this.cl={t:'cloud',x:nx+10,y:ny+3,alt:CLOUD_ALT,i:0,j:0,h:0,d:0,bd:(x,y)=>this.drawCloud(this.cl,x,y)};Carte.objs.push(this.cl)}
   if(t>1.5&&!s.stickBack){s.stickBack=1;Snd.sfx('pick');const [px,py]=Monde.climb.spot;this.burst(px,py,'#ffd36a',14);this.burst(this.cl.x,this.cl.y,'#ffd36a',14);Jeu.msg('Le bâton revient dans la main du petit gobelin !')} // il rappelle son bâton tombé au pied de la Cime
   const c=this.cl,k=Math.min(1,t/2.4);this.clear(dt);c.x=nx+10*(1-k)+2.6*k;c.y=ny+3*(1-k)+1.4*k;c.alt=CLOUD_ALT+Math.sin(T*2)*2;this.place(c);
   if(t>2.6&&!s.talked){s.talked=1;this.say("Le petit gobelin : Lucifer ! Monte vite sur mon nuage !",[["Suite",()=>this.say("Le petit gobelin : Attention : seuls les cœurs purs tiennent sur mon nuage. Si ton cœur ne l'est pas, tu tomberas. Est-ce que tu es sûr d'avoir le cœur pur ?",[["Oui, je saute !",()=>this.jump()],["Non…",()=>this.no()],["Je sais pas, j'hésite…",()=>this.maybe()]])]])}}
  else if(s.ph=='ride'){const c=this.cl,ez=k=>k*k*(3-2*k);this.clear(dt);s.hh=0;
   if(!s.ex){const dx=Joueur.x-c.x,dy=Joueur.y-c.y,d=Math.hypot(dx,dy)||1;s.ex=c.x+dx/d*RIDE_GAP;s.ey=c.y+dy/d*RIDE_GAP;s.sx=Joueur.x;s.sy=Joueur.y}
   if(t<RIDE_WALK){const k=ez(t/RIDE_WALK);Joueur.x=s.sx+(s.ex-s.sx)*k;Joueur.y=s.sy+(s.ey-s.sy)*k;c.alt=CLOUD_ALT+Math.sin(T*2)*2}
   else if(t<RIDE_HESIT){const u=t-RIDE_WALK,w=Math.sin(u*7)*.5+.5,f=Math.min(1,u*2)*(.12+.1*w); // il avance d'un demi-pas, recule, regarde en bas
    Joueur.x=s.ex+(c.x-s.ex)*f;Joueur.y=s.ey+(c.y-s.ey)*f;s.hh=Math.max(0,Math.sin(u*14))*2;c.alt=CLOUD_ALT+Math.sin(T*2)*2;if(!s.sweat&&u>.5){s.sweat=1;this.burst(Joueur.x,Joueur.y,'#9fd0ff',5)}}
   else if(t<RIDE_LAND){const u=(t-RIDE_HESIT)/(RIDE_LAND-RIDE_HESIT),k=ez(u);Joueur.x=s.ex+(c.x-s.ex)*k;Joueur.y=s.ey+(c.y-s.ey)*k;s.hh=CLOUD_ALT*k+Math.sin(Math.PI*u)*RIDE_ARC;c.alt=CLOUD_ALT+Math.sin(T*2)*2;
    if(!s.jumped){s.jumped=1;Snd.sfx('pick')}}
   else{Joueur.x=c.x;Joueur.y=c.y;s.hideHero=1;const u=t-RIDE_LAND;
    if(!s.landed){s.landed=1;Snd.sfx('win');this.burst(c.x,c.y,'#fff6d0',16)}
    c.alt=CLOUD_ALT-Math.max(0,1-u*2.2)*7*Math.sin(Math.min(1,u*2.2)*Math.PI)+Math.sin(T*2)*2;  // le nuage s'enfonce sous son poids, puis rebondit
    if(u>.8&&!s.pure){s.pure=1;Jeu.msg("Le nuage le porte : Lucifer a le cœur pur, car il est un morceau de la Lanterne.")}
    if(u>2.2&&!s.said){s.said=1;this.say("Le petit gobelin : Alors… je te dépose où ?",[])}
    if(u>RIDE_TALK){const v=u-RIDE_TALK,sp=v*v*10+1.5,hh=(x,y)=>HM_ON?hAt(Math.max(1,Math.min(N-2,x)),Math.max(1,Math.min(N-2,y))):0;if(!s.fly){s.fly=1;s.altb=c.alt;s.h0=hh(c.x,c.y)}c.x+=sp*dt;c.y-=sp*dt;s.altb+=dt*(8+v*30);c.alt=s.altb+s.h0-hh(c.x,c.y);Joueur.x=c.x;Joueur.y=c.y} // l'altitude compense le relief : le nuage reste à la même hauteur à l'écran // départ vers la droite de l'écran (x+, y−), de plus en plus vite
    if(u>RIDE_TALK+2.4&&!s.done){s.done=1;s.ph='done';Jeu.win()}}
   this.place(c);if(!s.fly){cam.x=Joueur.x;cam.y=Joueur.y;s.cx=cam.x;s.cy=cam.y}else{cam.x=s.cx;cam.y=s.cy}}},
 go(ph){this.s.ph=ph;this.s.t=0},
 // la carte est découverte : le brouillard s'efface pendant la scène du nuage (0 → 1), lu par Lum.fog ; hh = hauteur du héros au-dessus du sol pendant son saut
 clear(dt){this.s.clr=Math.min(1,(this.s.clr||0)+dt*.7)},
 clearK(){return this.s.clr||0},
 heroH(){return this.s.hh||0},
 jump(){if(this.s.ph=='ride'||this.s.ph=='done')return;this.hideUi();Skills.jt=JUMP_T;Snd.sfx('pick');this.go('ride')},
 // « non » et « j'hésite » : le petit gobelin répond, puis le nuage embarque Lucifer quand même (le volcan n'attend pas)
 no(){this.hideUi();this.say("Le petit gobelin : Bah, je crois que tu n'as plus grand-chose à perdre.",[]);setTimeout(()=>this.jump(),3000)},
 maybe(){this.hideUi();this.say("Le petit gobelin : Il n'y a qu'une seule façon de le savoir.",[]);setTimeout(()=>this.jump(),3000)},
 // ----- combats -----
 hurt(){const J=Jeu;if(J.inv>0||J.fx.crown>0||J.fx.shard>0||Cheat.inv)return;if(!Cheat.life)J.lives--;Snd.sfx('hurt');J.inv=1.8;Weather.quake=.4;if(J.lives<=0){J.over=1;Snd.sfx('over');$('over').style.display='flex'}},
 strike(b){b.hp--;b.hurt=.3;Jeu.swing=SWING_T;Snd.sfx(b.hp>0?'sword':'kill');this.burst(b.x,b.y,'#e8d8b0',10);Jeu.msg(b.hp>0?tr('Touché ! Encore {0}',b.hp):(b.t=='eag'?'Un petit griffon est à terre !':'Le griffon s\'effondre !'))},
 fight(dt){const s=this.s,[nx,ny]=this.N,j=Joueur,air=Skills.air();s.t+=dt;
  if(s.ph=='eaglets'){let alive=0;
   for(const b of this.birds){if(b.gone)continue;alive++;b.tt-=dt;if(b.hurt>0)b.hurt-=dt;
    if(b.hp<=0){b.st='dead';b.alt=Math.max(0,b.alt-dt*60);b.fall=(b.fall||0)+dt;if(b.fall>1.2){b.gone=1;this.burst(b.x,b.y,'#c8a878',16)}this.place(b);continue}
    if(b.st=='circle'){ // huit autour du nid, dans le sens des aiguilles d'une montre
     const px=b.x,py=b.y;b.a+=dt*1.3;const k=b.a,r=EAG_R*(1+.2*Math.sin(k*2));b.x=nx+Math.cos(k)*r*(b.n?1:-1);b.y=ny+Math.sin(k)*r;b.alt=0;b.vx=b.x-px;b.vy=b.y-py;
     if(b.tt<=0&&!this.birds.some(o=>o!==b&&(o.st=='warn'||o.st=='dive'))){b.st='warn';b.tt=DIVE_WARN;b.tx=j.x;b.ty=j.y;b.ox=b.x;b.oy=b.y;b.oa=b.alt;Snd.sfx('bad')}}
    else if(b.st=='warn'){if(b.tt<=0){b.st='dive';b.tt=DIVE_T}}
    else if(b.st=='dive'){const k=1-b.tt/DIVE_T;b.x=b.ox+(b.tx-b.ox)*k;b.y=b.oy+(b.ty-b.oy)*k;b.alt=Math.sin(Math.PI*k)*POUNCE_H;b.vx=b.tx-b.ox;b.vy=b.ty-b.oy;
     if(b.tt<=0){b.st='ground';b.tt=EAG_STUN;b.alt=0;this.burst(b.x,b.y,'#9a909a',8);if(Math.hypot(j.x-b.x,j.y-b.y)<HIT_R&&!air)this.hurt()}}
    else if(b.st=='ground'){if(Math.hypot(j.x-b.x,j.y-b.y)<HIT_R&&!air&&b.hurt<=0){this.strike(b);b.st='up';b.tt=.8}if(b.tt<=0){b.st='up';b.tt=.8}}
    else if(b.st=='up'){b.alt=Math.sin(Math.PI*Math.max(0,b.tt)/.8)*20;if(b.tt<=0){b.st='circle';b.tt=2.2+Math.random()*1.5;b.alt=0;b.a=Math.atan2(b.y-ny,(b.x-nx)*(b.n?1:-1))}}
    this.place(b)}
   if(!alive&&!this.gr){s.t=0;this.gr=this.bird('grif',nx-8,ny-8,200,0);this.gr.st='arrive';this.gr.tt=2;Jeu.msg('La mère arrive : le griffon !');Weather.quake=.8;s.ph='griffon'}}
  else if(s.ph=='griffon'){const g=this.gr;g.tt-=dt;if(g.hurt>0)g.hurt-=dt;
   if(g.st=='arrive'){const k=1-g.tt/2;g.x=nx-8+5*k;g.y=ny-8+5*k;g.alt=200-150*k;if(g.tt<=0){g.st='hover';g.tt=1.2}}
   else if(g.st=='hover'){g.alt=50+Math.sin(s.t*3)*8;const a=Math.atan2(g.y-ny,g.x-nx)+dt*.8;g.x=nx+Math.cos(a)*3.4;g.y=ny+Math.sin(a)*3.4;
    if(g.tt<=0){g.st='aim';g.tt=GRIF_WARN;g.tx=j.x;g.ty=j.y;Snd.sfx('bad')}} // il vise : un cercle rouge marque l'endroit où il va bondir
   else if(g.st=='aim'){g.alt=Math.max(30,g.alt-dt*30);if(g.tt<=0){g.st='leap';g.tt=GRIF_LEAP;g.ox=g.x;g.oy=g.y;g.oa=g.alt}}
   else if(g.st=='leap'){const k=1-Math.max(0,g.tt)/GRIF_LEAP;g.x=g.ox+(g.tx-g.ox)*k;g.y=g.oy+(g.ty-g.oy)*k;g.alt=g.oa*(1-k)+Math.sin(Math.PI*k)*70;g.dx=g.tx-g.ox;g.dy=g.ty-g.oy;
    if(g.tt<=0){g.alt=0;Weather.quake=.7;this.burst(g.x,g.y,'#9a909a',16,1);
     if(Math.hypot(j.x-g.x,j.y-g.y)<HIT_R+.3&&!air){this.hurt();g.st='hover';g.tt=1.4} // touché : il repart
     else{g.st='stun';g.tt=GRIF_STUN;Jeu.msg('Esquivé ! Le griffon est étourdi !')}}}
   else if(g.st=='stun'){g.alt=0;if(Math.hypot(j.x-g.x,j.y-g.y)<HIT_R+.3&&!air&&g.hurt<=0){this.strike(g);g.tt=Math.min(g.tt,.4)}if(g.tt<=0){g.st='hover';g.tt=1.6}}
   if(g.hp<=0&&g.st!='dead'){g.st='dead';g.tt=1.3;g.alt=0;g.df=0;Weather.quake=.8}
   if(g.st=='dead'){g.df+=dt;this.place(g);if(g.tt>0)return;g.gone=1;this.burst(g.x,g.y,'#e0c890',30,1);Snd.sfx('win');{const dx=g.x-nx,dy=g.y-ny,d=Math.hypot(dx,dy),k=d>2.4?2.4/d:1;this.drop={x:nx+dx*k,y:ny+dy*k,t:0}}this.cry={t:'crys2',i:this.drop.x-.5,j:this.drop.y-.5,h:0,d:this.drop.x+this.drop.y+1,bd:(x,y)=>this.drawCrystalDrop(x,y)};Carte.objs.push(this.cry);s.ph='loot';s.t=0;Jeu.msg('Le griffon lâche le cristal !')}
   else this.place(g)}
  else if(s.ph=='loot'){if(Math.hypot(j.x-this.drop.x,j.y-this.drop.y)<1){s.crystal=1;this.cry.gone=1;Snd.sfx('win');Jeu.msg('✨ Cristal de la Lanterne !');this.go('dance');try{LevelMusic.stop()}catch(e){}}}},
 // ----- effets -----
 burst(x,y,c,n,big){for(let k=0;k<n;k++){const a=Math.random()*6.28,v=(big?2.2:1.2)*(.4+Math.random());this.fx.push({x,y,alt:4+Math.random()*10,vx:Math.cos(a)*v,vy:Math.sin(a)*v,va:20+Math.random()*40,t:0,l:.6+Math.random()*(big?1.4:.6),c,r:big?3+Math.random()*5:1.5+Math.random()*2})}},
 bomb(){const near=Math.random()<.25,a=Math.random()*6.28,r=near?2+Math.random()*3:Math.random()*BOMB_R,cx=near?Joueur.x:cam.x,cy=near?Joueur.y:cam.y,va=-(220+Math.random()*120);
  this.fx.push({x:cx+Math.cos(a)*r,y:cy+Math.sin(a)*r,alt:260+Math.random()*120,vx:(Math.random()-.5)*1.5,vy:(Math.random()-.5)*1.5,va,t:0,l:2.2,c:Math.random()<.5?'#ff6a20':'#ff9a30',r:3+Math.random()*3,bomb:1})}, // partout sur la carte visible, pas seulement sur le héros
 // jet de pierres : un bloc retombe après un temps de vol, son ombre au sol le annonce
 jet(){const a=Math.random()*6.28,r=3+Math.random()*(BOMB_R-3);this.fx.push({x:cam.x+Math.cos(a)*r,y:cam.y+Math.sin(a)*r,alt:360+Math.random()*80,vx:0,vy:0,va:-(260+Math.random()*80),t:0,l:2.4,c:'#4a3c34',r:4+Math.random()*3,bomb:1,rock:1})},
 // jauge de lave du volcan de la carte et progression de l'éruption (0 → 1), lues par Monde.mkVolcano
 volK(){const p=this.s.ph;return p=='quake'?.55+Math.min(this.s.t,4)*.1:['volcano','erupt','cloud','choice','ride','done'].includes(p)?1:.32},
 tickFx(dt){for(const p of this.fx){p.t+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.alt=Math.max(0,p.alt+p.va*dt);if(!p.bomb)p.va-=90*dt;if(p.bomb&&p.alt<=0&&!p.hit){p.hit=1;p.l=p.t+1.2;p.vx=p.vy=0;this.burst(p.x,p.y,'#ff9a40',7);if(Math.hypot(p.x-Joueur.x,p.y-Joueur.y)<6)Weather.quake=Math.max(Weather.quake,.2)}}this.fx=this.fx.filter(p=>p.t<p.l)},
 drawFx(){if(!this.fx.length)return;for(const p of this.fx){const [x,y]=P(p.x,p.y),k=1-p.t/p.l;X.globalAlpha=Math.max(0,k);X.fillStyle=p.c;
   if(p.bomb){if(p.hit){X.globalAlpha=Math.max(0,1-(p.t-p.l+1.2)/1.2);X.fillStyle='rgba(30,10,5,.7)';X.beginPath();X.ellipse(x,y,10,5,0,0,7);X.fill();X.fillStyle='rgba(255,120,40,.8)';X.beginPath();X.ellipse(x,y,4,2,0,0,7);X.fill()}
    else{X.fillStyle='rgba(0,0,0,'+Math.min(.4,.4*(1-p.alt/420))+')';X.beginPath();X.ellipse(x,y,6+Math.max(0,1-p.alt/420)*8,3+Math.max(0,1-p.alt/420)*4,0,0,7);X.fill();X.fillStyle=p.c;const g=X.createLinearGradient(x,y-p.alt-30,x,y-p.alt);g.addColorStop(0,'rgba(80,60,60,0)');g.addColorStop(1,'rgba(255,150,60,.7)');X.fillStyle=g;X.fillRect(x-1.5-p.vx,y-p.alt-30,3,30);X.fillStyle=p.c;X.beginPath();X.arc(x,y-p.alt,p.r+1,0,7);X.fill();X.fillStyle='#ffe0a0';X.beginPath();X.arc(x-1,y-p.alt-1,p.r*.45,0,7);X.fill()}}else{X.beginPath();X.arc(x,y-p.alt,p.r*(p.r>3?1+p.t:1),0,7);X.fill()}}X.globalAlpha=1;
},
 // après le brouillard (mode « lighter ») : ciel rougi par l'éruption, lueur des bombes volcaniques, du cristal
 glow(vis,LG){if(!LEVELS[Jeu.lvl].mt||Zone.cur!='haut')return;const s=this.s;
  if(['erupt','cloud','choice','ride','done'].includes(s.ph)){X.save();X.setTransform(1,0,0,1,0,0);const k=Math.min(1,s.ph=='erupt'?s.t/1.5:1),g=X.createLinearGradient(0,0,0,cv.height);g.addColorStop(0,'rgba(150,40,0,'+.45*k+')');g.addColorStop(.6,'rgba(90,20,0,'+.2*k+')');g.addColorStop(1,'rgba(40,5,0,0)');X.fillStyle=g;X.fillRect(0,0,cv.width,cv.height);X.restore()}
  {const [vx,vy]=P(...VOLC_B);VolcanArt.glow(vx,vy,VOLC_SC,this.volK(),T,LG)}
  for(const p of this.fx)if(p.bomb){const [x,y]=P(p.x,p.y),yy=y-p.alt,g=X.createRadialGradient(x,yy,0,x,yy,30);g.addColorStop(0,'rgba(255,140,40,'+.6*LG+')');g.addColorStop(1,'rgba(255,60,0,0)');X.fillStyle=g;X.fillRect(x-30,yy-30,60,60)}
  if(s.ph=='loot'&&this.drop||s.ph=='intro'){const [x,y]=this.drop?P(this.drop.x,this.drop.y):P(...this.N),g=X.createRadialGradient(x,y-20,0,x,y-20,60);g.addColorStop(0,'rgba(120,190,255,'+.45*LG+')');g.addColorStop(1,'rgba(0,0,0,0)');X.fillStyle=g;X.fillRect(x-60,y-80,120,120)}},
 // ----- dessins -----
 drawClimb(x,y){const s=this.s,f=.6+.4*Math.sin(T*3);X.strokeStyle='rgba(255,215,120,'+(s.stick?.75*f:.25)+')';X.lineWidth=2;X.beginPath();X.ellipse(x,y,16,7,0,0,7);X.stroke();
  if(s.climbT>0||s.top){const c=Monde.climb,t=s.top?99:s.clT||0,Lmax=c.hu-c.hl+CL_OVER,bx=x+4,by=y;
   if(s.stickBack)return;
   if(t<CL_JUMP){const L=t<CL_PLANT?CL_HOP_H*Math.min(1,t/CL_PLANT*1.6):t<CL_HOP?CL_HOP_H:t<CL_GROW?s.alt:Lmax,sw=t>CL_HOP&&t<CL_JUMP?Math.sin(T*9)*Math.min(4,L/30):0;this.drawStick(bx,by,bx+sw,by-L)}
   else{const k=Math.min(1,(t-CL_JUMP)/(CLIMB_T-CL_JUMP-.25)),th=Math.PI/2*(k<1?k*k:1)+(k>=1?0:0),bo=t>CLIMB_T-.25&&t<CLIMB_T?Math.sin((t-CLIMB_T+.25)/.25*Math.PI)*.08:0,
     g=[c.a?32:-32,16],gl=Math.hypot(...g),ux=g[0]/gl,uy=g[1]/gl,L=Lmax*.85,a=th-bo;
    this.drawStick(bx,by,bx+ux*Math.sin(a)*L,by-Math.cos(a)*L+uy*Math.sin(a)*L*.5)}}
  else{X.fillStyle='#6a6070';for(const [a,b,r] of [[-10,-2,4],[-4,-5,3],[9,-1,4]]){X.beginPath();X.arc(x+a,y+b,r,0,7);X.fill()}}},
 // nid façon nid de cigogne : épaisse couronne de branches tressées qui couvre presque tout le sommet, garnie de paille, de duvet, d'œufs et d'os.
 // Dessiné une seule fois dans deux tampons (arrière : sol, cuvette, rebord du fond ; avant : flanc et rebord) puis recopié : l'arrière passe sous les personnages, l'avant devant eux.
 drawNest(x,y,front){const RX=NEST_RX,K=2,CW=Math.ceil(RX*3.8),CH=Math.ceil(RX*2.6),AX=CW/2,AY=Math.ceil(RX*1.75);this.nc=this.nc||{};let c=this.nc[front?1:0];
  if(!c){c=this.nc[front?1:0]=document.createElement('canvas');c.width=CW*K;c.height=CH*K;const o=X;X=c.getContext('2d');X.scale(K,K);try{this.nestBody(AX,AY,front)}finally{X=o}}
  const sv=X.globalAlpha;if(front){const [hx,hy]=P(Joueur.x,Joueur.y),dx=(hx-x)/RX,dy=(hy-y)/(RX*.5);if(dx*dx+dy*dy<1.3&&hy>y-RX*.2)X.globalAlpha=.45}
  X.drawImage(c,x-AX,y-AY,CW,CH);X.globalAlpha=sv;
  if(!front&&(this.s.ph=='intro'||this.s.ph=='steal'&&!this.s.stolen))this.drawCrystalDrop(x,y-6,1)},
 nestBody(x,y,front){const RX=NEST_RX,RY=RX*.5,RI=.62,H=NEST_H,E=(a,r,dy)=>[x+Math.cos(a)*RX*r,y+Math.sin(a)*RY*r-dy],h=(k,m)=>{const s=Math.sin(k*12.9898+m*78.233)*43758.5453;return s-Math.floor(s)};
  const band=(a0,a1,r0,r1,d0,d1,c)=>{X.fillStyle=c;X.beginPath();for(let k=0;k<=24;k++){const p=E(a0+(a1-a0)*k/24,r0,d0);k?X.lineTo(...p):X.moveTo(...p)}for(let k=24;k>=0;k--)X.lineTo(...E(a0+(a1-a0)*k/24,r1,d1));X.closePath();X.fill()};
  const sticks=(a0,a1,n,r0,r1,dy,cols,lw,seed,Lmul=1)=>{for(let k=0;k<n;k++){const a=a0+(a1-a0)*h(k,seed),r=r0+(r1-r0)*h(k,seed+1),[px,py]=E(a,r,dy+h(k,seed+2)*4),L=(14+h(k,seed+3)*22)*Lmul,t=Math.atan2(Math.cos(a)*RY,-Math.sin(a)*RX)+(h(k,seed+4)-.5)*.9;
   X.strokeStyle=cols[k%cols.length];X.lineWidth=lw+h(k,seed+5)*1.6;X.beginPath();X.moveTo(px-Math.cos(t)*L/2,py-Math.sin(t)*L/2);X.lineTo(px+Math.cos(t)*L/2,py+Math.sin(t)*L/2);X.stroke()}};
  // brins de paille : petits arcs dorés, posés à plat sur un anneau (r0..r1, en rayons du nid)
  const straw=(n,a0,a1,r0,r1,dy,L,seed,al)=>{const cols=['#e3c06a','#d2a94a','#f0d78c','#b98c3a','#c99a46'];X.lineCap='round';X.globalAlpha=al;
   for(let k=0;k<n;k++){const a=a0+(a1-a0)*h(k,seed),r=r0+(r1-r0)*Math.sqrt(h(k,seed+1)),[px,py]=E(a,r,dy),t=(h(k,seed+2)-.5)*2.6,l=L*(.5+h(k,seed+3)),cx=px+Math.cos(t)*l*.5,cy=py+Math.sin(t)*l*.2-(h(k,seed+4)-.4)*3;
    X.strokeStyle=cols[k%cols.length];X.lineWidth=.9+h(k,seed+5)*1.1;X.beginPath();X.moveTo(px-Math.cos(t)*l*.5,py-Math.sin(t)*l*.25);X.quadraticCurveTo(cx,cy,px+Math.cos(t)*l*.5,py+Math.sin(t)*l*.25);X.stroke()}X.globalAlpha=1};
  const feather=(px,py,t,L,col,tip)=>{X.save();X.translate(px,py);X.rotate(t);X.fillStyle=col;X.beginPath();X.ellipse(0,0,L,L*.22,0,0,7);X.fill();X.fillStyle=tip;X.beginPath();X.ellipse(L*.55,0,L*.45,L*.18,0,0,7);X.fill();X.strokeStyle='rgba(60,40,24,.55)';X.lineWidth=.7;X.beginPath();X.moveTo(-L,0);X.lineTo(L,0);X.stroke();X.restore()};
  const bone=(px,py,t,L)=>{X.save();X.translate(px,py);X.rotate(t);X.strokeStyle='#e9e1cf';X.lineWidth=2.2;X.beginPath();X.moveTo(-L,0);X.lineTo(L,0);X.stroke();X.fillStyle='#e9e1cf';for(const s of[-1,1]){X.beginPath();X.arc(s*L,-1.3,1.7,0,7);X.arc(s*L,1.3,1.7,0,7);X.fill()}X.restore()};
  const egg=(px,py,s)=>{X.fillStyle='rgba(0,0,0,.35)';X.beginPath();X.ellipse(px+1,py+s*.8,s*.95,s*.38,0,0,7);X.fill();
   const g=X.createRadialGradient(px-s*.3,py-s*.5,1,px,py,s*1.2);g.addColorStop(0,'#fff6dc');g.addColorStop(.6,'#eadbb4');g.addColorStop(1,'#b59f74');X.fillStyle=g;X.beginPath();X.ellipse(px,py,s*.72,s,0,0,7);X.fill();
   X.fillStyle='rgba(120,86,52,.7)';for(let k=0;k<9;k++){const a=h(k,s*7)*6.28,r=Math.sqrt(h(k,s*7+1))*s*.6;X.beginPath();X.arc(px+Math.cos(a)*r*.7,py+Math.sin(a)*r,.9+h(k,5)*.9,0,7);X.fill()}};
  const dark=['#3a2614','#4a3019','#2e1e10'],mid=['#6a4828','#7d5632','#93683c','#5a3c20'],lite=['#a87c48','#b88c54','#c49a60'];
  X.lineCap='round';
  if(!front){
   // sol du sommet autour du nid : terre sombre, paille éparpillée, brindilles, plumes, os, cailloux
   const gg=X.createRadialGradient(x,y,RX*.5,x,y,RX*1.75);gg.addColorStop(0,'rgba(20,12,6,.55)');gg.addColorStop(.7,'rgba(30,20,10,.22)');gg.addColorStop(1,'rgba(30,20,10,0)');X.fillStyle=gg;X.beginPath();X.ellipse(x,y+4,RX*1.75,RY*1.75,0,0,7);X.fill();
   straw(190,0,6.283,1.0,1.75,0,15,101,.9);
   for(let k=0;k<26;k++){const a=h(k,111)*6.28,r=1.05+h(k,112)*.6,[px,py]=E(a,r,0),t=h(k,113)*3.1,L=10+h(k,114)*14;X.strokeStyle=k%2?'#4a3019':'#5e4024';X.lineWidth=1.4+h(k,115);X.beginPath();X.moveTo(px-Math.cos(t)*L,py-Math.sin(t)*L*.4);X.lineTo(px+Math.cos(t)*L,py+Math.sin(t)*L*.4);X.stroke()}
   for(let k=0;k<9;k++){const a=h(k,121)*6.28,r=1.08+h(k,122)*.5,[px,py]=E(a,r,0);feather(px,py,(h(k,123)-.5)*1.2,6+h(k,124)*5,k%3?'#efe6d2':'#8a6a48',k%2?'#6a4a30':'#d9cdb4')}
   for(let k=0;k<5;k++){const a=h(k,131)*6.28,r=1.1+h(k,132)*.45,[px,py]=E(a,r,0);bone(px,py,(h(k,133)-.5)*1.4,4+h(k,134)*4)}
   for(let k=0;k<14;k++){const a=h(k,141)*6.28,r=1.05+h(k,142)*.6,[px,py]=E(a,r,0);X.fillStyle=k%2?'#6a6070':'#4e4658';X.beginPath();X.ellipse(px,py,2.5+h(k,143)*2,1.4+h(k,144),0,0,7);X.fill()}
   X.fillStyle='rgba(0,0,0,.4)';X.beginPath();X.ellipse(x,y+5,RX+12,RY+7,0,0,7);X.fill();
   // cuvette : fond creux, épais lit de paille et de duvet
   const g=X.createRadialGradient(x,y-H*.4,4,x,y-H*.4,RX*RI);g.addColorStop(0,'#8a6a3c');g.addColorStop(.75,'#4e3820');g.addColorStop(1,'#2a1a0c');
   X.fillStyle=g;X.beginPath();X.ellipse(x,y-H*.4,RX*RI,RY*RI,0,0,7);X.fill();
   // paroi intérieure du fond (visible au-dessus de la cuvette) puis dessus du rebord arrière
   band(Math.PI,2*Math.PI,RI,RI,H,H*.4,'#3e2a16');sticks(Math.PI,2*Math.PI,40,RI,RI,H*.7,dark,2,3);
   straw(300,0,6.283,.05,RI*.97,H*.4,15,201,.95);                       // le lit de paille, par couches
   X.fillStyle='rgba(244,236,220,.9)';for(let k=0;k<34;k++){const a=h(k,11)*6.28,r=Math.sqrt(h(k,12))*RX*RI*.78,px=x+Math.cos(a)*r,py=y-H*.4+Math.sin(a)*r*.5;X.beginPath();X.ellipse(px,py,3+h(k,13)*2,1.5+h(k,14),a,0,7);X.fill()} // duvet
   for(let k=0;k<7;k++){const a=h(k,151)*6.28,r=Math.sqrt(h(k,152))*RX*RI*.6;feather(x+Math.cos(a)*r,y-H*.4+Math.sin(a)*r*.5,(h(k,153)-.5)*2,5+h(k,154)*4,k%2?'#f2ead8':'#9a7550',k%2?'#b9a98a':'#5e4024')}
   for(let k=0;k<3;k++){const px=x-40+k*34+(h(k,161)-.5)*10,py=y-H*.4+4+Math.sin(k*2)*8;bone(px,py,(h(k,162)-.5)*2,4+h(k,163)*3)}
   egg(x-30,y-H*.4+4,12.5);egg(x+3,y-H*.4-4,12);egg(x+34,y-H*.4+6,11.5);                                  // trois œufs tachetés
   X.strokeStyle='#f7f0dc';X.lineWidth=1.6;X.beginPath();X.arc(x-6,y-H*.4+11,5,3.3,6.1);X.stroke();X.beginPath();X.arc(x+18,y-H*.4+13,4,3.6,6.3);X.stroke(); // coquilles cassées
   band(Math.PI-.05,2*Math.PI+.05,RI,1,H,H,'#5e4024');sticks(Math.PI-.1,2*Math.PI+.1,150,RI,1.04,H,mid,2.2,17);sticks(Math.PI,2*Math.PI,60,RI+.05,.98,H+2,lite,1.4,29);
   straw(36,Math.PI,2*Math.PI,.65,1.0,H+1,12,211,.95);sticks(Math.PI,2*Math.PI,14,1,1.12,H*.4,dark,1.7,223,1.1)}
  else{ // flanc extérieur avant puis dessus du rebord avant, branches qui dépassent
   band(0,Math.PI,1,1,0,H,'#3a2614');sticks(0,Math.PI,90,1,1.02,H*.5,dark.concat(mid),2,41);
   // mousse et fientes sur le flanc
   for(let k=0;k<26;k++){const a=h(k,301)*Math.PI,[px,py]=E(a,1.01,h(k,302)*H*.9);X.fillStyle=k%3?'rgba(94,120,58,.75)':'rgba(214,206,190,.55)';X.beginPath();X.ellipse(px,py,2+h(k,303)*3,1+h(k,304),0,0,7);X.fill()}
   band(-.05,Math.PI+.05,RI,1,H,H,'#5e4024');sticks(-.1,Math.PI+.1,170,RI,1.05,H,mid,2.2,53);sticks(0,Math.PI,70,RI+.05,1,H+2,lite,1.4,67);
   straw(70,0,Math.PI,.7,1.04,H+2,13,311,.95);                       // paille qui déborde du rebord
   for(let k=0;k<5;k++){const a=.25+h(k,321)*2.6,r=.82+h(k,322)*.15,[px,py]=E(a,r,H+3);feather(px,py,(h(k,323)-.5)*1.6-.3,6+h(k,324)*4,k%2?'#f2ead8':'#9a7550',k%2?'#b9a98a':'#5e4024')}
   for(let k=0;k<3;k++){const a=.5+k*1.0,[px,py]=E(a,.9,H+4);bone(px,py,(h(k,331)-.5)*1.6,4+h(k,332)*3)}
   sticks(0,Math.PI,30,1.02,1.2,H*.3,dark,1.8,79,1.2);X.globalAlpha=1}},
 // cristal de la Lanterne : prisme à six pans bien taillé, deux pointes, facettes claires à gauche, sombres en bas, reflet blanc ; tilt = inclinaison
 gem(x,y,r,tilt){X.save();X.translate(x,y);if(tilt)X.rotate(tilt);X.scale(r,r);X.lineJoin='round';X.lineWidth=Math.max(.05,.9/r);X.strokeStyle='#143a78';
  const Tp=[0,-1.95],B=[.03,1.5],U=[[-.8,-.7],[-.22,-.56],[.36,-.56],[.8,-.7]],Lw=[[-.8,.55],[-.22,.7],[.36,.7],[.8,.55]],poly=(c,pts)=>{X.fillStyle=c;X.beginPath();pts.forEach((p,i)=>i?X.lineTo(p[0],p[1]):X.moveTo(p[0],p[1]));X.closePath();X.fill();X.stroke()};
  const body=['#8fd0ff','#d9f3ff','#4a9bec'],top=['#c6ecff','#ffffff','#9bd4ff'],bot=['#3b86d8','#2b69c2','#1f4fa0'];
  for(let i=0;i<3;i++){poly(body[i],[U[i],U[i+1],Lw[i+1],Lw[i]]);poly(top[i],[Tp,U[i],U[i+1]]);poly(bot[i],[Lw[i],Lw[i+1],B])}
  X.fillStyle='rgba(255,255,255,.8)';X.beginPath();X.moveTo(-.62,-.5);X.lineTo(-.46,-.55);X.lineTo(-.46,.3);X.lineTo(-.62,.38);X.closePath();X.fill();
  X.fillStyle='rgba(255,255,255,.55)';X.beginPath();X.moveTo(-.1,-1.5);X.lineTo(.02,-1.25);X.lineTo(-.14,-.9);X.closePath();X.fill();
  X.globalCompositeOperation='lighter';const g=X.createRadialGradient(0,0,0,0,0,1.3);g.addColorStop(0,'rgba(170,225,255,.35)');g.addColorStop(1,'rgba(170,225,255,0)');X.fillStyle=g;X.fillRect(-1.4,-2,2.8,3.8);X.restore()},
 // le cristal posé (nid, butin) : halo, lames de lumière qui tournent, deux éclats au pied, étoiles qui scintillent ; sit = posé dans le nid (toujours visible)
 drawCrystalDrop(x,y,sit){if(!sit&&this.cry&&this.cry.gone)return;const f=.7+.3*Math.sin(T*4),by=y-(sit?22:20)-Math.sin(T*2.4)*3,R0=sit?66:54;
  X.save();X.globalCompositeOperation='lighter';let g=X.createRadialGradient(x,by,0,x,by,R0);g.addColorStop(0,'rgba(170,225,255,'+.8*f+')');g.addColorStop(.45,'rgba(100,170,255,'+.3*f+')');g.addColorStop(1,'rgba(80,140,255,0)');X.fillStyle=g;X.fillRect(x-R0,by-R0,R0*2,R0*2);
  for(let k=0;k<8;k++){const a=T*.45+k*.785,L=(k%2?30:46)*(.85+.15*f),w=.1;X.fillStyle='rgba(190,230,255,'+(.2*f)+')';X.beginPath();X.moveTo(x,by);X.lineTo(x+Math.cos(a-w)*L,by+Math.sin(a-w)*L*.8);X.lineTo(x+Math.cos(a+w)*L,by+Math.sin(a+w)*L*.8);X.closePath();X.fill()}X.restore();
  X.fillStyle='rgba(0,0,0,.3)';X.beginPath();X.ellipse(x,by+22,16,5,0,0,7);X.fill();
  this.gem(x-15,by+13,5.5,-.5);this.gem(x+14,by+15,5,.45);this.gem(x,by,sit?13:11);
  X.save();X.globalCompositeOperation='lighter';for(let k=0;k<5;k++){const q=T*1.6+k*1.26,sx=x+Math.cos(q)*26,sy=by+Math.sin(q*1.3)*22,s=1.6+2.2*Math.abs(Math.sin(T*5+k*1.7));X.fillStyle='rgba(255,255,255,.9)';X.fillRect(sx-s,sy-.6,s*2,1.2);X.fillRect(sx-.6,sy-s,1.2,s*2)}X.restore()},
 // ----- sprites du griffon (planche GRIF_DATA : adulte et petit, de profil vers la droite) -----
 spr(n,f,x,y,sc,flip,flash){const A=GRIF_DATA.a[n];if(!this.gim){this.gim=new Image();this.gim.src=GRIF_DATA.img}if(!this.gim.complete)return;
  const k=((f|0)%A.n+A.n)%A.n,w=A.w*sc,h=A.h*sc;X.save();X.imageSmoothingEnabled=sc<1;X.imageSmoothingQuality='high';X.translate(x,y+4*sc);if(flip)X.scale(-1,1);
  X.drawImage(this.gim,k*A.w,A.y,A.w,A.h,-w/2,-h,w,h);
  if(flash){X.globalCompositeOperation='lighter';X.globalAlpha=flash;X.drawImage(this.gim,k*A.w,A.y,A.w,A.h,-w/2,-h,w,h)}X.restore()},
 face(o){let vx=o.vx||0,vy=o.vy||0;if(o.st=='aim'||o.st=='warn'||o.st=='stun'||o.st=='ground'){vx=Joueur.x-o.x;vy=Joueur.y-o.y}if(Math.abs(vx-vy)>1e-3)o.fl=(vx-vy)<0;return o.fl}, // vers la gauche de l'écran : on retourne le sprite
 stars(x,y,r){X.fillStyle='#ffe08a';for(let k=0;k<4;k++){const q=T*5+k*1.6;X.fillRect(x+Math.cos(q)*r,y+Math.sin(q)*r*.25,3,3)}},
 drawEaglet(b,x,y){if(b.gone)return;const a=b.alt,fl=this.face(b),fx=b.hurt>0?.6:0;
  X.fillStyle='rgba(0,0,0,'+Math.max(.15,.35-a/300)+')';X.beginPath();X.ellipse(x,y,22-a/10,8-a/30,0,0,7);X.fill();
  if(b.st=='warn'){const [tx,ty]=P(b.tx,b.ty),k=1-b.tt/DIVE_WARN;X.strokeStyle='rgba(255,80,60,'+(.4+.5*k)+')';X.lineWidth=2;X.beginPath();X.ellipse(tx,ty,24*(1.2-k*.4),11*(1.2-k*.4),0,0,7);X.stroke()}
  let f=0,dy=0;
  if(b.st=='dead'){X.globalAlpha=Math.max(0,1-(b.fall||0)/1.2);this.spr('cub',0,x,y,CUB_SC,fl);X.globalAlpha=1;return}
  if(b.st=='circle'||b.st=='up')f=T*SPR_FPS*1.4+b.n*3;else if(b.st=='perch')f=T*4+b.n*3;else if(b.st=='warn'){f=1;dy=Math.sin(T*40)*1.2}else if(b.st=='dive')f=4;else f=2;
  if(b.st=='warn'){X.save();X.translate(x,y);X.scale(1.06,.9);this.spr('cub',f,dy,0,CUB_SC,fl,fx);X.restore()}else this.spr('cub',f,x,y-a,CUB_SC,fl,fx);
  if(b.st=='ground')this.stars(x,y-48,12)},
 drawGriffon(g,x,y){if(g.gone)return;const a=g.alt,fl=this.face(g),fx=g.hurt>0?.7:0,st=g.st;
  X.fillStyle='rgba(0,0,0,'+Math.max(.15,.42-a/500)+')';X.beginPath();X.ellipse(x,y,46-a/10,16-a/28,0,0,7);X.fill();
  if(st=='aim'||st=='leap'){const [tx,ty]=P(g.tx,g.ty),k=st=='aim'?1-g.tt/GRIF_WARN:1;X.strokeStyle='rgba(255,80,50,'+(.35+.55*k)+')';X.lineWidth=3;X.beginPath();X.ellipse(tx,ty,40*(1.25-k*.35),19*(1.25-k*.35),0,0,7);X.stroke();X.fillStyle='rgba(255,60,30,'+.18*k+')';X.fill()}
  let n='flap',f=T*SPR_FPS*1.3,yy=y-a;
  if(st=='aim'){n='rear';f=Math.min(3,(1-g.tt/GRIF_WARN)*5)}
  else if(st=='leap'){n='atk';f=(1-Math.max(0,g.tt)/GRIF_LEAP)*9}
  else if(st=='stun'){n='hurt';f=T*3}
  else if(st=='dead'){n='die';f=Math.min(7,(g.df||0)*8)}
  else if(a<6){n='idle';f=T*SPR_FPS}
  else yy+=Math.sin(T*6)*3;
  this.spr(n,f,x,yy,GRIF_SC,fl,fx);
  if(!this.s.crystal&&g.hp>0&&st!='stun')this.gem(x+(fl?-26:26),yy-10,6); // le cristal dans les serres
  if(st=='stun')this.stars(x,y-140,24)},
 // ----- le petit gobelin (« Kogo ») : peau verte, grandes oreilles, cheveux noirs en pics, kimono orange d'arts martiaux, ceinture et poignets bleus -----
 drawKogo(x,y,sc,pose){X.save();X.translate(x,y);X.scale(sc,sc);const sick=pose=='lie',skin=sick?'#94b58c':'#6fbf5c',skinD=sick?'#6f9068':'#4a9a3e',skinL=sick?'#b4cfac':'#9ad885',OL='#1d1622';
  X.lineJoin='round';X.lineWidth=1.4;X.strokeStyle=OL;
  const sh=(c,f)=>{X.fillStyle=c;X.beginPath();f();X.fill();X.stroke()},R=(x0,y0,w,h)=>()=>X.rect(x0,y0,w,h);
  if(sick){X.translate(-2,-6);X.rotate(-1.25)} // couché : on ne dessine que le haut du corps, la couverture cache le reste
  else{X.fillStyle='rgba(0,0,0,.3)';X.beginPath();X.ellipse(0,0,13,4,0,0,7);X.fill()}
  if(pose=='stand'||pose=='hold'){sh('#e8761e',R(-7,-15,6,12));sh('#e8761e',R(1,-15,6,12));sh('#24317a',()=>{X.moveTo(-9,-4);X.lineTo(-1,-4);X.lineTo(-1,1);X.lineTo(-10,1);X.closePath()});sh('#24317a',()=>{X.moveTo(1,-4);X.lineTo(9,-4);X.lineTo(10,1);X.lineTo(1,1);X.closePath()});
   X.fillStyle='rgba(0,0,0,.18)';X.fillRect(4,-14,2.5,10)}
  else if(pose=='sit'){sh('#e8761e',()=>X.ellipse(-6,-9,8,4.5,0,0,7));sh('#e8761e',()=>X.ellipse(6,-9,8,4.5,0,0,7));sh('#24317a',()=>X.ellipse(-12,-8,3,2.6,0,0,7));sh('#24317a',()=>X.ellipse(12,-8,3,2.6,0,0,7))}
  // kimono (dégradé : lumière à gauche)
  const gg=X.createLinearGradient(-11,0,11,0);gg.addColorStop(0,'#ffa040');gg.addColorStop(.6,'#ee7d1e');gg.addColorStop(1,'#c45e10');
  sh(gg,()=>{X.moveTo(-11,-31);X.lineTo(11,-31);X.lineTo(10.5,-13);X.lineTo(-10.5,-13);X.closePath()});
  sh('#2a3a9a',()=>{X.moveTo(-4.5,-31);X.lineTo(0,-23);X.lineTo(4.5,-31);X.closePath()}); // maillot bleu au col
  X.strokeStyle='#a8500c';X.lineWidth=1;X.beginPath();X.moveTo(-4.5,-31);X.lineTo(2,-21);X.lineTo(4,-14);X.stroke();X.strokeStyle=OL;X.lineWidth=1.4; // croisé du kimono
  sh('#3048b8',R(-11,-18,22,4.5));sh('#3048b8',()=>{X.moveTo(4,-14);X.lineTo(9,-7);X.lineTo(6,-6);X.lineTo(2.5,-13.5);X.closePath()}); // ceinture nouée
  sh('#fff3d8',()=>X.arc(-6,-25,2.8,0,7));X.fillStyle='#e8761e';X.beginPath();X.arc(-6,-25,1.1,0,7);X.fill(); // écusson rond, sans symbole
  const up=pose=='hold'?-7:0;
  sh('#f08a24',R(-15.5,-30,5,10));sh('#f08a24',R(10.5,-30+up,5,10));sh('#3048b8',R(-15.5,-21,5,3.2));sh('#3048b8',R(10.5,-21+up,5,3.2));
  sh(skin,()=>X.arc(-13,-16,2.9,0,7));sh(skin,()=>X.arc(13,-16+up,2.9,0,7));
  // tête : oreilles pointues, visage, cheveux noirs en pics
  sh(skin,()=>{X.moveTo(-8,-43);X.lineTo(-25,-50);X.lineTo(-17,-42);X.lineTo(-10,-36);X.closePath()});sh(skin,()=>{X.moveTo(8,-43);X.lineTo(25,-50);X.lineTo(17,-42);X.lineTo(10,-36);X.closePath()});
  X.fillStyle=skinD;X.beginPath();X.moveTo(-10,-41);X.lineTo(-21,-47);X.lineTo(-11,-38);X.fill();X.beginPath();X.moveTo(10,-41);X.lineTo(21,-47);X.lineTo(11,-38);X.fill();
  const hg=X.createRadialGradient(-3,-44,2,0,-40,12);hg.addColorStop(0,skinL);hg.addColorStop(1,skin);sh(hg,()=>X.ellipse(0,-40,10.5,10,0,0,7));
  X.fillStyle=skinD;X.beginPath();X.ellipse(0,-34.5,2,1.3,0,0,7);X.fill(); // nez
  const spikes=[[-10,-46,-1.1,9],[-8,-51,-.6,11],[-3,-54,-.2,12],[3,-54.5,.2,11],[8,-51,.6,11],[10.5,-46,1.1,9]];
  X.fillStyle='#17121c';for(const [px,py,r,l] of spikes){X.save();X.translate(px,py);X.rotate(r);X.beginPath();X.moveTo(-4,5);X.lineTo(0,-l*.6);X.lineTo(4,5);X.closePath();X.fill();X.stroke();X.restore()}
  X.beginPath();X.ellipse(0,-46.5,10.5,5.5,0,Math.PI,0);X.fill();X.beginPath();X.moveTo(-8,-46);X.lineTo(-5,-43);X.lineTo(-2,-45.5);X.lineTo(1,-43);X.lineTo(4,-45.5);X.lineTo(7,-43.5);X.lineTo(8.5,-46.5);X.fill(); // mèches sur le front
  if(sick){X.strokeStyle='#2a1a10';X.lineWidth=1.2;X.beginPath();X.arc(-4,-39,2,.2,Math.PI-.2);X.moveTo(6,-39);X.arc(4,-39,2,.2,Math.PI-.2);X.stroke();X.fillStyle='rgba(230,100,100,.55)';X.beginPath();X.arc(-6.5,-35.5,2,0,7);X.arc(6.5,-35.5,2,0,7);X.fill();
   X.fillStyle='rgba(190,230,255,.85)';X.beginPath();X.ellipse(8,-45,1.3,2,0,0,7);X.fill()} // goutte de fièvre
  else{const bl=(T%3.2)<.12;X.fillStyle='#fff';X.beginPath();X.ellipse(-4,-40,2.6,bl?.5:3.1,0,0,7);X.ellipse(4,-40,2.6,bl?.5:3.1,0,0,7);X.fill();
   if(!bl){X.fillStyle='#1a1008';X.beginPath();X.arc(-3.5,-39.5,1.6,0,7);X.arc(4.5,-39.5,1.6,0,7);X.fill();X.fillStyle='#fff';X.fillRect(-3.4,-40.8,.9,.9);X.fillRect(4.6,-40.8,.9,.9)}
   X.strokeStyle='#2a1a10';X.lineWidth=1.2;X.beginPath();X.arc(0,-35.5,3.4,.25,Math.PI-.25);X.stroke();X.fillStyle='#fff';X.fillRect(1.3,-33.2,1.6,1.4)}
  X.restore()},
 // bâton magique : laque rouge, embouts dorés, petite lueur
 drawStick(x0,y0,x1,y1){const L=Math.hypot(x1-x0,y1-y0),a=Math.atan2(y1-y0,x1-x0);X.save();X.translate(x0,y0);X.rotate(a);
  X.fillStyle='rgba(0,0,0,.35)';X.fillRect(1,1.5,L,4);const g=X.createLinearGradient(0,-2.5,0,2.5);g.addColorStop(0,'#ff6a50');g.addColorStop(.45,'#c8261c');g.addColorStop(1,'#7a1010');X.fillStyle=g;X.fillRect(0,-2.5,L,5);
  for(const e of [0,L-7]){const gg=X.createLinearGradient(0,-3.5,0,3.5);gg.addColorStop(0,'#fff2a8');gg.addColorStop(.5,'#e0a820');gg.addColorStop(1,'#8a5a10');X.fillStyle=gg;X.fillRect(e,-3.5,7,7);X.fillStyle='#5a3a08';X.fillRect(e+(e?0:6),-3.5,1,7)}
  X.fillStyle='rgba(255,255,255,.35)';X.fillRect(7,-2,L-14,1);X.restore();
  const f=.5+.5*Math.sin(T*5);X.fillStyle='rgba(255,230,140,'+.6*f+')';X.beginPath();X.arc(x1,y1,2+f*2,0,7);X.fill()},
 // nuage magique : volutes crème et dorées, ombre dorée dessous, traînée en spirale, étincelles
 drawCloud(c,x,y){const yy=y-c.alt,b=Math.sin(T*2)*3,sk=Math.max(.5,1-c.alt/240);
  X.fillStyle='rgba(0,0,0,'+.38*sk+')';X.beginPath();X.ellipse(x,y+4,52*sk,15*sk,0,0,7);X.fill();X.fillStyle='rgba(0,0,0,'+.2*sk+')';X.beginPath();X.ellipse(x,y+4,34*sk,9*sk,0,0,7);X.fill(); // ombre au sol : le nuage ne touche pas la terre
  const sh=X.createRadialGradient(x,yy+16,4,x,yy+16,60);sh.addColorStop(0,'rgba(255,200,90,.35)');sh.addColorStop(1,'rgba(255,200,90,0)');X.fillStyle=sh;X.fillRect(x-60,yy-44,120,120);
  X.strokeStyle='rgba(255,210,110,.7)';X.lineWidth=5;X.lineCap='round';X.beginPath();X.moveTo(x+40,yy+6+b);X.bezierCurveTo(x+66,yy+18,x+82,yy-4,x+70,yy-12+Math.sin(T*3)*4);X.stroke();
  X.strokeStyle='rgba(255,240,190,.85)';X.lineWidth=2;X.stroke();
  const puff=(dx,dy,r)=>{const g=X.createRadialGradient(x+dx-r*.3,yy+dy+b-r*.4,r*.1,x+dx,yy+dy+b,r);g.addColorStop(0,'#fffbe8');g.addColorStop(.55,'#ffe6a0');g.addColorStop(1,'#e8a838');X.fillStyle=g;X.beginPath();X.arc(x+dx,yy+dy+b,r,0,7);X.fill()};
  for(const [dx,dy,r] of [[-40,6,10],[40,6,10],[-28,4,15],[28,5,14],[-12,-2,18],[12,-3,17],[0,6,16]])puff(dx,dy,r);
  for(let k=0;k<5;k++){const q=T*2+k*1.3,sx=x+Math.cos(q)*44,sy=yy+8+Math.sin(q)*10+b;X.fillStyle='rgba(255,250,210,'+(.5+.5*Math.sin(T*6+k))+')';X.fillRect(sx,sy,2,2)}
  if(this.s.hideHero){const mx=x-14,my=yy-16+b;X.fillStyle='#fff6ec';X.beginPath();X.ellipse(mx,my,10,13,0,0,7);X.fill();X.strokeStyle='rgba(255,248,225,.95)';X.lineWidth=1.5;X.stroke();X.fillStyle='#2a1a10';X.fillRect(mx-4,my-4,2,3);X.fillRect(mx+2,my-4,2,3);X.fillStyle='#ff9fb0';X.fillRect(mx-6,my+1,3,2);X.fillRect(mx+3,my+1,3,2)}
  this.drawKogo(x+14,yy+2+b,.95,'sit');
  if(this.s.stickBack)this.drawStick(x+28,yy-4+b,x+36,yy-58+b)},
 // ----- boîte de dialogue avec choix (même esprit que les panneaux du jeu) -----
 say(text,btns){this.hideUi();const d=document.createElement('div');d.style.cssText='position:fixed;left:50%;bottom:7vh;transform:translateX(-50%);z-index:45;max-width:min(560px,90vw);padding:14px 18px;background:rgba(24,16,10,.94);border:2px solid #c9a35a;border-radius:10px;color:#f3e6c4;font:16px/1.45 Georgia,serif;box-shadow:0 6px 24px rgba(0,0,0,.6)';
  d.textContent=text;const row=document.createElement('div');row.style.cssText='display:flex;gap:10px;justify-content:center;margin-top:12px';
  for(const [lab,fn] of btns){const b=document.createElement('button');b.textContent=lab;b.style.cssText='font:15px Georgia,serif;padding:8px 16px;border-radius:8px;border:2px solid #c9a35a;background:#4a2e18;color:#ffe7b0;cursor:pointer';b.onclick=e=>{e.stopPropagation();fn()};b.onpointerdown=e=>e.stopPropagation();row.appendChild(b)}
  if(btns.length)d.appendChild(row);document.body.appendChild(d);this.ui=d;if(btns.length&&this.s.ph=='cloud')this.s.ph='choice';if(!btns.length){clearTimeout(this.uiT);this.uiT=setTimeout(()=>{if(this.ui===d)this.hideUi()},3200)}},
 hideUi(){if(this.ui){this.ui.remove();this.ui=null}}};
