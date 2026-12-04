/* ===== QUÊTE DU NIVEAU 5 : le bâton du petit malade, le nid, les aiglons, le griffon, l'éruption et le nuage =====
   Étapes : pioche (le petit malade) → mur fissuré (1,7 s) → boule à quatre étoiles → bâton → escalade du pilier → nid
   → cinématique (le grand oiseau vole le cristal) → combat 1 : deux aiglons → combat 2 : le griffon → cristal → danse
   → éruption → le gobelin arrive sur son nuage, reprend son bâton ; seul un cœur pur peut y monter : sauter ou non. */
const DIG_T=1.7,CLIMB_T=3.2;                               // creuser le mur (s) ; escalade au bâton (s)
const EAG_HP=3,GRIF_HP=3,EAG_R=2.6,EAG_ALT=70,DIVE_WARN=.9,DIVE_T=.45,EAG_STUN=1.8; // aiglons : vie, rayon et altitude du vol, alerte et durée du piqué, temps au sol
const GRIF_WARN=1.1,GRIF_LEAP=.6,GRIF_STUN=2.6,HIT_R=.9; // griffon : alerte avant le bond (s), durée du bond (s), étourdi s'il rate sa cible (s) ; portée d'un contact
const Quete={s:{},fx:[],ui:null,
 reset(){this.s={pick:0,dug:0,digT:0,ball:0,stick:0,top:0,ph:'off',t:0,crystal:0,climbT:0,warned:0};this.fx=[];this.birds=[];this.hideUi()},
 locked(){const p=this.s.ph;return this.s.digT>0||this.s.climbT>0||['intro','steal','shrug','silence','dance','erupt','cloud','choice','ride'].includes(p)},
 msgOnce(k,t){if(this.s['m_'+k])return;this.s['m_'+k]=1;Jeu.msg(t)},
 // ----- dialogues -----
 sickTalk(){const s=this.s;
  if(!s.pick){s.pick=1;Snd.sfx('pick');setTimeout(()=>Jeu.msg('⛏ Pioche du petit malade'),400);return['n',"Le petit malade : Kof… kof… Une guimauve ? La boule de mon grand-père, celle à quatre étoiles, est restée derrière le vieux mur fissuré, au bout de la galerie ouest. Prends ma pioche… et rapporte-la-moi, s'il te plaît."]}
  if(!s.ball)return['n',"Le petit malade : Le mur sonne creux, au bout de la galerie ouest. Frappe-le avec la pioche."];
  if(!s.stick){s.stick=1;Snd.sfx('win');setTimeout(()=>Jeu.msg('🪄 Bâton magique'),400);return['n',"Le petit malade : La boule de grand-père ! Je me sens déjà mieux… Tiens, je te prête mon bâton magique : il s'allonge autant qu'on veut. Derrière le mur, la vieille galerie remonte au pied de la grande aiguille. Plante-le là-bas."]}
  return['n',"Le petit malade : Plante le bâton au pied de l'aiguille, et accroche-toi bien ! Je le reprendrai plus tard."]},
 crackTalk(){const s=this.s;if(s.dug)return['n',"Le vieux mur s'est effondré."];
  if(!s.pick)return['n',"La roche sonne creux… Derrière, on entend un courant d'air. Il faudrait une pioche."];
  s.digT=DIG_T;s.swT=0;return['n',"Tu frappes la roche avec la pioche…"]},
 chefSay(){return this.s.dug?"Tu as ouvert le vieux mur ? Ce qu'il y avait dedans revient au village, guimauve.":["Une guimauve, chez nous, sous la montagne ? Personne ne descend ici sans y être invité.","On creuse, on forge, on se tait. C'est la règle du village."][(T|0)%2]},
 guardSay(){return this.s.stick?"Il va mieux depuis que tu as rapporté la boule. Merci, la guimauve.":"Chut… le petit est malade. Parle-lui doucement."},
 // ----- mise à jour (hors cinématique) -----
 upd(dt){const s=this.s,j=Joueur;this.tickFx(dt);
  if(Zone.cur=='bas'&&Grotte.ball&&!s.ball&&s.dug&&Math.hypot(j.x-Grotte.ball.i-.5,j.y-Grotte.ball.j-.5)<1.4){s.ball=1;Carte.g[Math.floor(Grotte.ball.i)][Math.floor(Grotte.ball.j)]=0;Snd.sfx('win');Jeu.msg('🟠 Boule à quatre étoiles !');this.burst(Grotte.ball.i+.5,Grotte.ball.j+.5,'#ffb030',24)}
  if(Zone.cur=='haut'&&Monde.climb&&!s.top){const [x,y]=Monde.climb.spot,d=Math.hypot(j.x-x,j.y-y);
   if(d<.8){if(s.stick&&s.climbT<=0){s.climbT=CLIMB_T;j.path=[];j.act=0}else if(!s.stick&&!s.warned){s.warned=1;Jeu.msg("La paroi est bien trop haute… Il faudrait de quoi grimper.")}}else if(d>2)s.warned=0}
  if(s.ph=='eaglets'||s.ph=='griffon'||s.ph=='loot')this.fight(dt)},
 // ----- cinématiques (la partie est figée : appelé à la place de la mise à jour normale) -----
 cine(dt){const s=this.s,j=Joueur;this.tickFx(dt);
  if(s.digT>0){s.digT-=dt;s.swT-=dt;if(s.swT<=0){s.swT=.42;Jeu.swing=SWING_T;Snd.sfx('sword');const [x,y]=[GR_CRACK_X+.5,j.y];this.burst(x,y,'#8a8090',6)}
   if(s.digT<=0)this.collapse();return}
  if(s.climbT>0){const c=Monde.climb,k=1-(s.climbT-=dt)/CLIMB_T,u=[c.i-c.a+.5,c.j-c.b+.5],[sx,sy]=c.spot;
   const e=Math.min(1,k*1.25);j.x=sx+(u[0]-sx)*e;j.y=sy+(u[1]-sy)*e;cam.x=j.x;cam.y=j.y;
   if(s.climbT<=0){s.top=1;j.x=u[0];j.y=u[1];this.startNest()}return}
  if(s.ph!='off')this.scene(dt)},
 // le mur s'effondre : nuage de poussière, tremblement, passage ouvert ; deux mineurs viennent chercher les coffres
 collapse(){const s=this.s;s.dug=1;Snd.sfx('kill');Weather.quake=1.4;for(const jj of Grotte.crack)Carte.g[GR_CRACK_X][jj]=0;
  for(const jj of Grotte.crack)this.burst(GR_CRACK_X+.5,jj+.5,'#9a909a',18,1);Jeu.msg("Le mur s'effondre !");
  setTimeout(()=>{for(const [k,id] of [[0,'m1'],[1,'m2']]){const o=Grotte.gobs.find(g=>g.id==id),c=Grotte.chests[k],home=[Grotte.huts.mine.i+1,Grotte.huts.mine.j+2.3],old=o.route;
    o.route=[[[c.i+.5,c.j+1.2],.6,'work'],[home,1.5,'idle']];o.wp=-1+o.route.length;o.path=[];o.wait=0;
    o.task=w=>{if(w==0){c.gone=1;Carte.g[Math.floor(c.i)][Math.floor(c.j)]=0;o.carry=1}else if(w==1){o.carry=0;o.task=null;o.route=old;o.wp=0}}}},2000)},
 // ----- le nid -----
 startNest(){const s=this.s,[nx,ny]=Monde.climb.top;s.ph='intro';s.t=0;this.N=[nx,ny];
  this.nest={t:'nest',i:nx-.5,j:ny-.5,h:0,d:nx+ny+.8,bd:(x,y)=>this.drawNest(x,y)};Carte.objs.push(this.nest);
  this.birds=[0,1].map(k=>this.bird('eag',nx+(k?.5:-.4),ny+(k?.3:-.3),18,k));
  Jeu.msg('Le nid…')},
 bird(k,x,y,alt,n){const o={t:k,x,y,alt,n,hp:k=='eag'?EAG_HP:GRIF_HP,st:'perch',tt:0,a:n*Math.PI,fl:0,hurt:0,i:x-.5,j:y-.5,h:0,d:x+y};o.bd=(sx,sy)=>k=='eag'?this.drawEaglet(o,sx,sy):this.drawGriffon(o,sx,sy);Carte.objs.push(o);return o},
 place(o){o.i=o.x-.5;o.j=o.y-.5;o.d=o.x+o.y+(o.alt>20?1.5:.5)},
 scene(dt){const s=this.s,[nx,ny]=this.N||[0,0];s.t+=dt;const t=s.t;
  if(s.ph=='intro'){if(t>1.6)this.go('steal')}
  else if(s.ph=='steal'){ // les aiglons s'envolent ; le grand oiseau plonge, prend le cristal, repart
   for(const b of this.birds){if(b.t!='eag')continue;b.st='fly';b.a+=dt*1.6;b.alt=Math.min(170,b.alt+dt*90);b.x=nx+Math.cos(b.a)*(1+t*1.5);b.y=ny+Math.sin(b.a)*(1+t*1.5);this.place(b)}
   if(t>1.2&&!this.gr){this.gr=this.bird('grif',nx+9,ny-9,260,0);this.gr.st='fly'}
   if(this.gr){const g=this.gr,k=Math.min(1,(t-1.2)/1.4);if(t<2.6){g.x=nx+9*(1-k);g.y=ny-9*(1-k);g.alt=260*(1-k)+30*k}else{const q=(t-2.6)/1.5;g.x=nx-q*12;g.y=ny-q*12;g.alt=30+q*240;if(!s.stolen){s.stolen=1;Snd.sfx('bad');Weather.quake=.4}}this.place(g)}
   if(t>4.3){for(const b of this.birds)b.gone=1;this.gr.gone=1;this.gr=null;this.go('shrug')}}
  else if(s.ph=='shrug'){if(t<.05){Jeu.msg('…');Joueur.c=0}if(t>1.8){this.go('silence');try{LevelMusic.stop()}catch(e){}}}
  else if(s.ph=='silence'){if(t>1){ // les aiglons reviennent : combat
   this.birds=[0,1].map(k=>{const b=this.bird('eag',nx+Math.cos(k*Math.PI)*EAG_R,ny+Math.sin(k*Math.PI)*EAG_R,EAG_ALT,k);b.st='circle';b.tt=2+k*1.6;return b});
   Zone.music(MUS_BOSS);Jeu.msg('Les aiglons attaquent !');s.ph='eaglets';s.t=0}}
  else if(s.ph=='dance'){if(t>.2&&Skills.jt<=0&&t<3)Skills.jt=JUMP_T*.55;if(Math.random()<dt*14)this.burst(Joueur.x,Joueur.y,['#ffd36a','#9fd0ff','#ff9fd0'][Math.random()*3|0],1);if(t>3.4)this.go('erupt')}
  else if(s.ph=='erupt'){if(t<.05){Weather.quake=3;Snd.sfx('over');Jeu.msg('Le volcan se réveille !')}if(Math.random()<dt*6)this.bomb();if(t>2.6&&!s.saidStuck){s.saidStuck=1;Jeu.msg("Impossible de redescendre…")}if(t>4.6)this.go('cloud')}
  else if(s.ph=='cloud'){if(Math.random()<dt*4)this.bomb();if(!this.cl){this.cl={t:'cloud',x:nx+10,y:ny+3,alt:40,i:0,j:0,h:0,d:0,bd:(x,y)=>this.drawCloud(this.cl,x,y)};Carte.objs.push(this.cl)}
   const c=this.cl,k=Math.min(1,t/2.4);c.x=nx+10*(1-k)+2.6*k;c.y=ny+3*(1-k)+1.4*k;c.alt=40;this.place(c);
   if(t>2.6&&!s.talked){s.talked=1;this.say("Le petit gobelin : Hé, la guimauve ! Je reprends mon bâton, merci. Le volcan s'est réveillé, il faut partir.",[["Suite",()=>this.say("Le petit gobelin : Mon nuage ne porte que les cœurs purs. Si ton cœur ne l'est pas, tu tomberas… À toi de voir si tu sautes, ou pas.",[["Sauter",()=>this.jump()],["Ne pas sauter",()=>this.wait()]])]])}}
  else if(s.ph=='ride'){const c=this.cl;if(t<.9){Joueur.x+=(c.x-Joueur.x)*Math.min(1,dt*4);Joueur.y+=(c.y-Joueur.y)*Math.min(1,dt*4)}else{s.hideHero=1;c.x-=dt*2.5;c.y-=dt*2.5;c.alt+=dt*55;Joueur.x=c.x;Joueur.y=c.y;Joueur.c=0}
   this.place(c);cam.x=Joueur.x;cam.y=Joueur.y;
   if(t>1&&!s.pure){s.pure=1;Jeu.msg("Le nuage le porte : Lucifer a le cœur pur. Il est né de la Lanterne.")}
   if(t>4.6&&!s.done){s.done=1;s.ph='done';Jeu.win()}}},
 go(ph){this.s.ph=ph;this.s.t=0},
 jump(){this.hideUi();Skills.jt=JUMP_T;Snd.sfx('pick');this.go('ride')},
 wait(){this.hideUi();this.say("Le petit gobelin : Prends ton temps… mais le volcan, lui, ne t'attendra pas.",[]);setTimeout(()=>{this.say("Le petit gobelin : Alors, tu sautes ?",[["Sauter",()=>this.jump()],["Ne pas sauter",()=>this.wait()]])},3200)},
 // ----- combats -----
 hurt(){const J=Jeu;if(J.inv>0||J.fx.crown>0||J.fx.shard>0||Cheat.inv)return;if(!Cheat.life)J.lives--;Snd.sfx('hurt');J.inv=1.8;Weather.quake=.4;if(J.lives<=0){J.over=1;Snd.sfx('over');$('over').style.display='flex'}},
 strike(b){b.hp--;b.hurt=.3;Jeu.swing=SWING_T;Snd.sfx(b.hp>0?'sword':'kill');this.burst(b.x,b.y,'#e8d8b0',10);Jeu.msg(b.hp>0?tr('Touché ! Encore {0}',b.hp):(b.t=='eag'?'Un aiglon est à terre !':'Le griffon s\'effondre !'))},
 fight(dt){const s=this.s,[nx,ny]=this.N,j=Joueur,air=Skills.air();s.t+=dt;
  if(s.ph=='eaglets'){let alive=0;
   for(const b of this.birds){if(b.gone)continue;alive++;b.tt-=dt;if(b.hurt>0)b.hurt-=dt;
    if(b.hp<=0){b.st='dead';b.alt=Math.max(0,b.alt-dt*60);b.fall=(b.fall||0)+dt;if(b.fall>1.2){b.gone=1;this.burst(b.x,b.y,'#c8a878',16)}this.place(b);continue}
    if(b.st=='circle'){ // huit autour du nid, dans le sens des aiguilles d'une montre
     b.a+=dt*1.4;const k=b.a,r=EAG_R*(1+.25*Math.sin(k*2));b.x=nx+Math.cos(k)*r*(b.n?1:-1);b.y=ny+Math.sin(2*k)*r*.6+Math.sin(k)*r*.4;b.alt=EAG_ALT+Math.sin(k*3)*12;
     if(b.tt<=0&&!this.birds.some(o=>o!==b&&(o.st=='warn'||o.st=='dive'))){b.st='warn';b.tt=DIVE_WARN;b.tx=j.x;b.ty=j.y;b.ox=b.x;b.oy=b.y;b.oa=b.alt;Snd.sfx('bad')}}
    else if(b.st=='warn'){if(b.tt<=0){b.st='dive';b.tt=DIVE_T}}
    else if(b.st=='dive'){const k=1-b.tt/DIVE_T;b.x=b.ox+(b.tx-b.ox)*k;b.y=b.oy+(b.ty-b.oy)*k;b.alt=b.oa*(1-k);
     if(b.tt<=0){b.st='ground';b.tt=EAG_STUN;b.alt=0;this.burst(b.x,b.y,'#9a909a',8);if(Math.hypot(j.x-b.x,j.y-b.y)<HIT_R&&!air)this.hurt()}}
    else if(b.st=='ground'){if(Math.hypot(j.x-b.x,j.y-b.y)<HIT_R&&!air&&b.hurt<=0){this.strike(b);b.st='up';b.tt=.8}if(b.tt<=0){b.st='up';b.tt=.8}}
    else if(b.st=='up'){b.alt+=dt*90;if(b.tt<=0){b.st='circle';b.tt=2.2+Math.random()*1.5;b.alt=EAG_ALT}}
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
   if(g.hp<=0){g.st='dead';g.gone=1;this.burst(g.x,g.y,'#e0c890',30,1);Snd.sfx('win');{const dx=g.x-nx,dy=g.y-ny,d=Math.hypot(dx,dy),k=d>2.4?2.4/d:1;this.drop={x:nx+dx*k,y:ny+dy*k,t:0}}this.cry={t:'crys2',i:this.drop.x-.5,j:this.drop.y-.5,h:0,d:this.drop.x+this.drop.y+1,bd:(x,y)=>this.drawCrystalDrop(x,y)};Carte.objs.push(this.cry);s.ph='loot';s.t=0;Jeu.msg('Le griffon lâche le cristal !')}
   else this.place(g)}
  else if(s.ph=='loot'){if(Math.hypot(j.x-this.drop.x,j.y-this.drop.y)<1){s.crystal=1;this.cry.gone=1;Snd.sfx('win');Jeu.msg('✨ Cristal de la Lanterne !');this.go('dance');try{LevelMusic.stop()}catch(e){}}}},
 // ----- effets -----
 burst(x,y,c,n,big){for(let k=0;k<n;k++){const a=Math.random()*6.28,v=(big?2.2:1.2)*(.4+Math.random());this.fx.push({x,y,alt:4+Math.random()*10,vx:Math.cos(a)*v,vy:Math.sin(a)*v,va:20+Math.random()*40,t:0,l:.6+Math.random()*(big?1.4:.6),c,r:big?3+Math.random()*5:1.5+Math.random()*2})}},
 bomb(){const [nx,ny]=this.N,a=Math.random()*6.28,r=1+Math.random()*4;this.fx.push({x:nx+Math.cos(a)*r,y:ny+Math.sin(a)*r,alt:260,vx:0,vy:0,va:-260,t:0,l:1.2,c:'#ff6a20',r:4,bomb:1})},
 tickFx(dt){for(const p of this.fx){p.t+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.alt=Math.max(0,p.alt+p.va*dt);if(!p.bomb)p.va-=90*dt;if(p.bomb&&p.alt<=0&&!p.hit){p.hit=1;p.l=p.t+.4;this.burst(p.x,p.y,'#ff9a40',6)}}this.fx=this.fx.filter(p=>p.t<p.l)},
 drawFx(){if(!this.fx.length)return;for(const p of this.fx){const [x,y]=P(p.x,p.y),k=1-p.t/p.l;X.globalAlpha=Math.max(0,k);X.fillStyle=p.c;
   if(p.bomb){X.beginPath();X.arc(x,y-p.alt,p.r+1,0,7);X.fill();X.fillStyle='rgba(255,200,80,.5)';X.fillRect(x-1,y-p.alt-14,2,14)}else{X.beginPath();X.arc(x,y-p.alt,p.r*(p.r>3?1+p.t:1),0,7);X.fill()}}X.globalAlpha=1;
},
 // après le brouillard (mode « lighter ») : ciel rougi par l'éruption, lueur des bombes volcaniques, du cristal
 glow(vis,LG){if(!LEVELS[Jeu.lvl].mt||Zone.cur!='haut')return;const s=this.s;
  if(['erupt','cloud','choice','ride','done'].includes(s.ph)){X.save();X.setTransform(1,0,0,1,0,0);const k=Math.min(1,s.ph=='erupt'?s.t/1.5:1),g=X.createLinearGradient(0,0,0,cv.height);g.addColorStop(0,'rgba(150,40,0,'+.45*k+')');g.addColorStop(.6,'rgba(90,20,0,'+.2*k+')');g.addColorStop(1,'rgba(40,5,0,0)');X.fillStyle=g;X.fillRect(0,0,cv.width,cv.height);X.restore()}
  for(const p of this.fx)if(p.bomb){const [x,y]=P(p.x,p.y),yy=y-p.alt,g=X.createRadialGradient(x,yy,0,x,yy,30);g.addColorStop(0,'rgba(255,140,40,'+.6*LG+')');g.addColorStop(1,'rgba(255,60,0,0)');X.fillStyle=g;X.fillRect(x-30,yy-30,60,60)}
  if(s.ph=='loot'&&this.drop||s.ph=='intro'){const [x,y]=this.drop?P(this.drop.x,this.drop.y):P(...this.N),g=X.createRadialGradient(x,y-20,0,x,y-20,60);g.addColorStop(0,'rgba(120,190,255,'+.45*LG+')');g.addColorStop(1,'rgba(0,0,0,0)');X.fillStyle=g;X.fillRect(x-60,y-80,120,120)}},
 // ----- dessins -----
 drawClimb(x,y){const s=this.s,f=.6+.4*Math.sin(T*3);X.strokeStyle='rgba(255,215,120,'+(s.stick?.75*f:.25)+')';X.lineWidth=2;X.beginPath();X.ellipse(x,y,16,7,0,0,7);X.stroke();
  if(s.climbT>0||s.top){const c=Monde.climb,k=s.top?1:Math.min(1,(1-s.climbT/CLIMB_T)*1.4),hh=(c.hu-c.hl)*k+20;this.drawStick(x+6,y,x+6,y-hh)}
  else{X.fillStyle='#6a6070';for(const [a,b,r] of [[-10,-2,4],[-4,-5,3],[9,-1,4]]){X.beginPath();X.arc(x+a,y+b,r,0,7);X.fill()}}},
 drawNest(x,y){X.fillStyle='rgba(0,0,0,.35)';X.beginPath();X.ellipse(x,y+3,46,18,0,0,7);X.fill();
  for(let k=0;k<70;k++){const a=k*2.4,r=30+((k*37)%14),px=x+Math.cos(a)*r,py=y-6+Math.sin(a)*r*.42;X.strokeStyle=k%3?'#6a4a2a':'#8a6238';X.lineWidth=2.5;X.beginPath();X.moveTo(px,py);X.lineTo(px+Math.cos(a+1.6)*14,py+Math.sin(a+1.6)*5-3);X.stroke()}
  X.fillStyle='#3a2616';X.beginPath();X.ellipse(x,y-8,26,10,0,0,7);X.fill();
  if(this.s.ph=='intro'||this.s.ph=='steal'&&!this.s.stolen){const f=.7+.3*Math.sin(T*4),g=X.createRadialGradient(x,y-22,0,x,y-22,34);g.addColorStop(0,'rgba(150,210,255,'+.6*f+')');g.addColorStop(1,'rgba(100,170,255,0)');X.fillStyle=g;X.fillRect(x-34,y-56,68,68);this.gem(x,y-20,9)}},
 gem(x,y,r){X.fillStyle='#bfe6ff';X.beginPath();X.moveTo(x,y-r*1.4);X.lineTo(x+r,y-r*.2);X.lineTo(x,y+r);X.lineTo(x-r,y-r*.2);X.closePath();X.fill();X.fillStyle='#7cc4ff';X.beginPath();X.moveTo(x,y-r*1.4);X.lineTo(x+r,y-r*.2);X.lineTo(x,y+r);X.closePath();X.fill();X.fillStyle='#fff';X.beginPath();X.moveTo(x-r*.5,y-r*.4);X.lineTo(x-r*.1,y-r*.9);X.lineTo(x,y-r*.3);X.fill()},
 drawCrystalDrop(x,y){if(this.cry&&this.cry.gone)return;const f=.7+.3*Math.sin(T*4),g=X.createRadialGradient(x,y-20,0,x,y-20,40);g.addColorStop(0,'rgba(150,210,255,'+.7*f+')');g.addColorStop(1,'rgba(100,170,255,0)');X.fillStyle=g;X.fillRect(x-40,y-60,80,80);this.gem(x,y-18-Math.sin(T*3)*3,10)},
 wing(x,y,w,f,dir,c1,c2){X.fillStyle=c1;X.beginPath();X.moveTo(x,y);X.quadraticCurveTo(x+dir*w*.5,y-w*.6*f-4,x+dir*w,y-w*.2*f);X.lineTo(x+dir*w*.85,y+2);X.lineTo(x+dir*w*.6,y-1);X.lineTo(x+dir*w*.4,y+3);X.closePath();X.fill();
  X.strokeStyle=c2;X.lineWidth=1;for(let k=1;k<4;k++){X.beginPath();X.moveTo(x+dir*w*.2*k,y-w*.15*f*k/2);X.lineTo(x+dir*w*(.25*k+.1),y+2);X.stroke()}},
 drawEaglet(b,x,y){if(b.gone)return;const a=b.alt,fly=b.st!='perch'&&b.st!='ground'&&a>4,f=fly?Math.sin(T*(b.st=='dive'?4:14)+b.n*2):.1,sc=b.hurt>0?1.1:1;
  if(a>3){X.fillStyle='rgba(0,0,0,'+Math.max(.12,.35-a/600)+')';X.beginPath();X.ellipse(x,y,12-a/30,5-a/80,0,0,7);X.fill()}
  if(b.st=='warn'){const [tx,ty]=P(b.tx,b.ty),k=1-b.tt/DIVE_WARN;X.strokeStyle='rgba(255,80,60,'+(.4+.5*k)+')';X.lineWidth=2;X.beginPath();X.ellipse(tx,ty,22*(1.2-k*.5),10*(1.2-k*.5),0,0,7);X.stroke()}
  const yy=y-a-10;X.save();X.translate(x,yy);X.scale(sc*(b.fl?-1:1),sc);
  if(fly){this.wing(-3,-4,20,f,-1,'#6b4a2a','#4a321c');this.wing(3,-4,20,f,1,'#6b4a2a','#4a321c')}
  X.fillStyle='#7a5530';X.beginPath();X.ellipse(0,0,8,10,0,0,7);X.fill();X.fillStyle='#c9a878';X.beginPath();X.ellipse(0,3,5,6,0,0,7);X.fill();
  X.fillStyle='#f0ead8';X.beginPath();X.arc(0,-11,6,0,7);X.fill();X.fillStyle='#e8b030';X.beginPath();X.moveTo(3,-12);X.lineTo(9,-10);X.lineTo(3,-8);X.fill();
  X.fillStyle='#1a1008';X.fillRect(1,-13,2,2);if(!fly){X.fillStyle='#6b4a2a';X.beginPath();X.ellipse(-7,0,4,8,.3,0,7);X.ellipse(7,0,4,8,-.3,0,7);X.fill()}
  X.fillStyle='#e8b030';X.fillRect(-4,9,2,4);X.fillRect(2,9,2,4);X.restore();
  if(b.st=='ground'){X.fillStyle='#ffe08a';for(let k=0;k<3;k++){const q=T*5+k*2.1;X.fillRect(x+Math.cos(q)*10,y-30+Math.sin(q)*3,2,2)}}},
 // griffon : corps de lion (fauve), tête et ailes d'aigle, queue à houppe ; le cristal entre les serres
 drawGriffon(g,x,y){if(g.gone)return;const a=g.alt,f=g.st=='stun'?0:Math.sin(T*(g.st=='leap'?16:7)),dir=g.dx?(g.dx-g.dy>0?1:-1):1;
  X.fillStyle='rgba(0,0,0,'+Math.max(.15,.4-a/500)+')';X.beginPath();X.ellipse(x,y,34-a/12,13-a/30,0,0,7);X.fill();
  if(g.st=='aim'||g.st=='leap'){const [tx,ty]=P(g.tx,g.ty),k=g.st=='aim'?1-g.tt/GRIF_WARN:1;X.strokeStyle='rgba(255,80,50,'+(.35+.55*k)+')';X.lineWidth=3;X.beginPath();X.ellipse(tx,ty,40*(1.25-k*.35),19*(1.25-k*.35),0,0,7);X.stroke();X.fillStyle='rgba(255,60,30,'+.18*k+')';X.fill()}
  X.save();X.translate(x,y-a-24);X.scale(dir*(g.hurt>0?1.08:1),g.hurt>0?1.08:1);
  if(g.st!='stun'){this.wing(-6,-14,52,f,-1,'#8a6436','#5a3e1e');}
  X.fillStyle='#c9964a';X.beginPath();X.ellipse(-4,0,24,13,0,0,7);X.fill();X.fillStyle='#b07e3a';for(const [lx,ly] of [[-20,8],[-10,10],[6,10],[14,8]]){X.fillRect(-4+lx,ly,5,12)}
  X.strokeStyle='#b07e3a';X.lineWidth=3;X.beginPath();X.moveTo(-26,-2);X.quadraticCurveTo(-42,-6+Math.sin(T*4)*4,-40,-18);X.stroke();X.fillStyle='#6a4a22';X.beginPath();X.arc(-40,-19,4,0,7);X.fill();
  X.fillStyle='#f2ecdc';X.beginPath();X.ellipse(18,-12,11,10,0,0,7);X.fill();X.beginPath();X.moveTo(10,-6);X.lineTo(20,4);X.lineTo(26,-6);X.fill();
  X.fillStyle='#e0a020';X.beginPath();X.moveTo(27,-15);X.quadraticCurveTo(38,-12,32,-4);X.lineTo(27,-8);X.fill();X.fillStyle='#1a1008';X.fillRect(21,-16,3,3);X.fillStyle='#ff5030';X.fillRect(22,-16,1,1);
  if(g.st!='stun')this.wing(2,-14,48,f,1,'#9a7240','#6a4a26');
  if(!this.s.crystal&&g.hp>0)this.gem(6,18,6);X.restore();
  if(g.st=='stun'){X.fillStyle='#ffe08a';for(let k=0;k<4;k++){const q=T*5+k*1.6;X.fillRect(x+Math.cos(q)*18,y-62+Math.sin(q)*4,3,3)}}},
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
 drawCloud(c,x,y){const yy=y-c.alt,b=Math.sin(T*2)*3;
  const sh=X.createRadialGradient(x,yy+16,4,x,yy+16,60);sh.addColorStop(0,'rgba(255,200,90,.35)');sh.addColorStop(1,'rgba(255,200,90,0)');X.fillStyle=sh;X.fillRect(x-60,yy-44,120,120);
  X.strokeStyle='rgba(255,210,110,.7)';X.lineWidth=5;X.lineCap='round';X.beginPath();X.moveTo(x+40,yy+6+b);X.bezierCurveTo(x+66,yy+18,x+82,yy-4,x+70,yy-12+Math.sin(T*3)*4);X.stroke();
  X.strokeStyle='rgba(255,240,190,.85)';X.lineWidth=2;X.stroke();
  const puff=(dx,dy,r)=>{const g=X.createRadialGradient(x+dx-r*.3,yy+dy+b-r*.4,r*.1,x+dx,yy+dy+b,r);g.addColorStop(0,'#fffbe8');g.addColorStop(.55,'#ffe6a0');g.addColorStop(1,'#e8a838');X.fillStyle=g;X.beginPath();X.arc(x+dx,yy+dy+b,r,0,7);X.fill()};
  for(const [dx,dy,r] of [[-40,6,10],[40,6,10],[-28,4,15],[28,5,14],[-12,-2,18],[12,-3,17],[0,6,16]])puff(dx,dy,r);
  for(let k=0;k<5;k++){const q=T*2+k*1.3,sx=x+Math.cos(q)*44,sy=yy+8+Math.sin(q)*10+b;X.fillStyle='rgba(255,250,210,'+(.5+.5*Math.sin(T*6+k))+')';X.fillRect(sx,sy,2,2)}
  if(this.s.hideHero){const mx=x-14,my=yy-16+b;X.fillStyle='#fff6ec';X.beginPath();X.ellipse(mx,my,10,13,0,0,7);X.fill();X.strokeStyle='rgba(255,248,225,.95)';X.lineWidth=1.5;X.stroke();X.fillStyle='#2a1a10';X.fillRect(mx-4,my-4,2,3);X.fillRect(mx+2,my-4,2,3);X.fillStyle='#ff9fb0';X.fillRect(mx-6,my+1,3,2);X.fillRect(mx+3,my+1,3,2)}
  this.drawKogo(x+14,yy+2+b,.95,'sit');
  if(!this.s.talked||this.s.ph=='cloud'&&this.s.t<2.6)this.drawStick(x+28,yy-4+b,x+36,yy-58+b)},
 // ----- boîte de dialogue avec choix (même esprit que les panneaux du jeu) -----
 say(text,btns){this.hideUi();const d=document.createElement('div');d.style.cssText='position:fixed;left:50%;bottom:7vh;transform:translateX(-50%);z-index:45;max-width:min(560px,90vw);padding:14px 18px;background:rgba(24,16,10,.94);border:2px solid #c9a35a;border-radius:10px;color:#f3e6c4;font:16px/1.45 Georgia,serif;box-shadow:0 6px 24px rgba(0,0,0,.6)';
  d.textContent=text;const row=document.createElement('div');row.style.cssText='display:flex;gap:10px;justify-content:center;margin-top:12px';
  for(const [lab,fn] of btns){const b=document.createElement('button');b.textContent=lab;b.style.cssText='font:15px Georgia,serif;padding:8px 16px;border-radius:8px;border:2px solid #c9a35a;background:#4a2e18;color:#ffe7b0;cursor:pointer';b.onclick=e=>{e.stopPropagation();fn()};b.onpointerdown=e=>e.stopPropagation();row.appendChild(b)}
  if(btns.length)d.appendChild(row);document.body.appendChild(d);this.ui=d;if(btns.length&&this.s.ph=='cloud')this.s.ph='choice'},
 hideUi(){if(this.ui){this.ui.remove();this.ui=null}}};
