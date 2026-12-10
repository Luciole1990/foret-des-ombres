/* ===== CINÉMATIQUE DE LA CLAIRIÈRE : entre le niveau 1 et le niveau 2 (v31) =====
   Jouée à chaque lancement du niveau 2 (Title.play avec Jeu.lvl === CLR_LEVEL), juste avant le titre du niveau.
   Désactivable pour les tests avec ?clairiere=0 dans l'adresse.
   - Décor : petite carte générée par le moteur (Carte.gen → Clairiere.gen) : clairière ronde dans une forêt dense,
     4 ouvertures aux 4 coins de l'écran. Repère grille (x,y) en cases, projection P() du jeu :
     arrière = (-1,-1) haut de l'écran (tronc creux), avant = (+1,+1) bas, gauche = (-1,+1), droite = (+1,-1).
   - Lucifer sort du tronc creux avec l'animation du module Trunk ; Thym (PNJ caméo, planche 48×72 comme les PNJ de la ferme)
     attend près de la sortie gauche.
   - Rendu : Jeu.render normal (sol, arbres, tri de profondeur) ; seul le voile de nuit est propre à la scène (Lum.fog enveloppé),
     plus des effets dessinés après (rayons de lumière, poussières, lanterne, émoticônes).
   - Dialogues : bulle #sage du jeu (nom en gras, machine à écrire TYPE_CPS, bip, ▼) ; un toucher accélère puis passe.
   - Déroulé : un script (générateur) qui « attend » des durées ou des conditions. */
const CLR_LEVEL=1,CLR_N=30,CLR_SEED=4711;                 // niveau qui déclenche la scène (0 = niveau 1), taille de la carte, graine
const CLR_R=5.2,CLR_CORR_W=1.35,CLR_EDGE=1.6,CLR_TRAIL_LEN=12; // rayon de la clairière, demi-largeur des passages, lisière, longueur des chemins (cases)
const CLR_EXITS={left:[-1,1],back:[-1,-1],right:[1,-1],front:[1,1]}; // ouvertures (ordre du tour de caméra)
const CLR_TRUNK=[12,12];                                 // seuil du tronc creux (case devant l'ouverture), à l'entrée du passage arrière
const CLR_THYM=[12.5,18.5],CLR_MEET=[14,16],CLR_STEP=.42;  // Thym attend ici ; Lucifer s'arrête sur cette case ; pas vers Thym (cases)
const CLR_FRONT_GOAL=[23,23],CLR_THYM_GOAL=[7,24];       // où chacun s'en va
const CLR_FADE_R=[7,10.5];                                // Thym disparaît entre ces distances au centre (cases)
const CLR_ZOOM={wide:.9,walk:1.1,talk:1.45,tour:1};       // recul de la caméra selon le moment (1 = normal)
const CLR_CAM_K=2.6,CLR_TOUR_HOLD=.8,CLR_TOUR_D=5.6;      // vitesse de la caméra, pause et distance du centre pour chaque ouverture
const CLR_AMB=.7,CLR_HALO_R=150;                          // lumière de la clairière (0 noir, 1 plein jour), halo de Lucifer (px monde)
const CLR_HEAD={thym:50,luc:40};                         // hauteur des têtes au-dessus des pieds, pour la bulle et les émoticônes (px monde)
const CLR_FPS={repos:2.6,marche:8,course:13};             // images par seconde des animations de Thym
const CLR_SPEED={walk:1.6,run:3.1};                      // vitesse de Thym (cases/s)
const CLR_HOP={h:9,d:.3,land:.12};                       // petit rebond de Lucifer : hauteur (px), durée (s), écrasement à l'atterrissage (s)
const CLR_T={fadeIn:1.2,intro:1.5,fadeOut:1.2,skip:.4};  // durées (s)
const CLR_LETTERBOX='9vh';                               // bandes noires du cinéma
// Planche de Thym (sources/assets/thym/thym_planche.png) : ligne et nombre d'images par animation
const CLR_CW=48,CLR_CH=72,CLR_FEET=68;
const CLR_ROWS={repos_face:[0,3],repos_dos:[1,3],repos_profil_d:[2,3],repos_profil_g:[3,3],marche_face:[4,6],marche_dos:[5,6],
 marche_profil_d:[6,8],marche_profil_g:[7,8],course_profil_d:[8,8],course_profil_g:[9,8],surprise:[10,4],parle:[11,4],sourire_depart:[12,5]};
const CLR_SHEET=new Image();CLR_SHEET.src='__THYM_SHEET__';
// Répliques [français, anglais, espagnol] ; qui parle
const CLR_LINES=[
 ['thym',"Hein ?!... Qui es-tu ?... Je ne t'ai jamais vu dans ces bois !","Huh?!... Who are you?... I've never seen you in these woods!","¡¿Eh?!... ¿Quién eres?... ¡Nunca te había visto en este bosque!"],
 ['luc',"Moi ?... Je suis Lucifer ! Je viens d'un monde assez éloigné. Et toi, tu es qui ?","Me?... I'm Lucifer! I come from a world quite far away. And who are you?","¿Yo?... ¡Soy Lucifer! Vengo de un mundo bastante lejano. ¿Y tú, quién eres?"],
 ['thym',"Je m'appelle Thym ! Mais je n'ai pas vraiment le temps de discuter. Je dois rassembler les 3 pierres.","I'm Thym! But I don't really have time to chat. I have to gather the 3 stones.","¡Me llamo Thym! Pero no tengo mucho tiempo para charlar. Tengo que reunir las 3 piedras."],
 ['luc',"Trois pierres ?! Tu sais, moi aussi je cherche des cristaux... On pourrait peut-être faire équipe !","Three stones?! You know, I'm looking for crystals too... Maybe we could team up!","¡¿Tres piedras?! Sabes, yo también busco cristales... ¡Quizá podríamos hacer equipo!"],
 ['thym',"Désolé, petit soleil, mais cette aventure est déjà assez compliquée comme ça ! Bonne chance pour retrouver tes cristaux !","Sorry, little sunshine, but this adventure is complicated enough as it is! Good luck finding your crystals!","Lo siento, solecito, ¡pero esta aventura ya es bastante complicada! ¡Suerte con tus cristales!"],
 ['luc',"Petit soleil ?! ... Bon... ok... Bonne chance avec tes cailloux alors.","Little sunshine?! ... Well... okay... Good luck with your pebbles then.","¡¿Solecito?! ... Bueno... vale... Suerte con tus piedrecitas entonces."]];
const CLR_NAMES={thym:'Thym',luc:'Lucifer'};

const Clairiere={on:0,C:[S+.5,S+.5],cb:null,it:null,wait:null,last:0,th:null,lu:null,dlg:null,cam:null,fade:0,ending:0,motes:[],_h:0,
 // ---- Accroches (une seule fois, au démarrage) : titre du niveau, rendu, voile de nuit, DOM
 hook(){if(this._h)return;this._h=1;const self=this,tp=Title.play.bind(Title);
  Title.play=done=>{if(Jeu.lvl===CLR_LEVEL&&!self.on&&!/[?&]clairiere=0/.test(location.search))self.play(()=>{Jeu.new();tp(done)});else tp(done)};
  const rd=Jeu.render;Jeu.render=function(){if(self.on)self.tick();rd.call(this);if(self.on)self.post()};
  const fg=Lum.fog;Lum.fog=function(tf){return self.on?self.fog(tf):fg.call(this,tf)};
  const st=document.createElement('style');st.textContent=
   'body.cl-on>*:not(#c):not(#clr):not(#sage):not(#ttl):not(#cine){visibility:hidden!important}'+
   'body.cl-on #sage{visibility:visible!important;z-index:7;pointer-events:none}'+
   '#clr{position:fixed;inset:0;z-index:6;display:none;touch-action:none;user-select:none;-webkit-user-select:none}'+
   '#clr .clb{position:absolute;left:0;right:0;height:0;background:#000;transition:height .9s ease}#clr .t{top:0}#clr .b{bottom:0}#clr.on .clb{height:'+CLR_LETTERBOX+'}'+
   '#clf{position:absolute;inset:0;background:#000;opacity:1;pointer-events:none}'+
   '#clskip{position:absolute;right:12px;bottom:calc(env(safe-area-inset-bottom,0px) + 10px);z-index:2;padding:6px 14px;font:bold 14px Georgia,serif;color:#f3e2b8;background:rgba(138,90,52,.85);border:2px solid #4a2f15;border-radius:10px;cursor:pointer}';
  document.head.appendChild(st);
  const d=document.createElement('div');d.id='clr';d.innerHTML='<div class="clb t"></div><div class="clb b"></div><div id="clf"></div><button id="clskip"></button>';document.body.appendChild(d);
  d.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();if(e.target.id=='clskip')self.skip();else self.tap()});
  addEventListener('keydown',e=>{if(!self.on)return;if(e.key=='Escape')self.skip();else if(e.key==' '||e.key=='Enter'||e.key=='ArrowRight')self.tap();else return;e.preventDefault();e.stopPropagation()},true)},

 // ---- Démarrage : la carte du niveau 2 est déjà prête ; on la remplace par la clairière, puis Jeu.new() la recrée à la fin
 play(cb){this.cb=cb;this.on=1;this.ending=0;this.gust=0;this.gT=2.5;this.owlT=7+Math.random()*4;this.stT=0;this.lv=[];this.ff=null;this.lastJ=null;try{Snd.start()}catch(e){}Jeu.paused=1;drag=0;$('pz').style.display='none';
  setSize(CLR_N);this.C=[S+.5,S+.5];TH=THEMES[LEVELS[CLR_LEVEL].th];SpriteCache.clear();rng=seeded(CLR_SEED);Carte.gen();rng=Math.random;
  Ennemis.list=[];Objets.list=[];Sage.reset();Panneaux.reset();Weather.reset({});Life.reset();Lum.reset();Skills.reset();Joueur.reset();Boss.zm=1;Jeu.won=0;
  // tronc creux à l'entrée du passage arrière (même objet que Trunk.tryAt, sans la recherche de place)
  Trunk.reset();const [fi,fj]=CLR_TRUNK,ai=fi-TRUNK_LEN,aj=fj;Object.assign(Trunk,{entry:1,ai,aj,fi,fj});
  Carte.objs.push({t:'trunk',i:ai,j:aj,h:0,get d(){return Trunk.depth()},bd:()=>Trunk.drawMap()});Trunk.spawn();
  // Lucifer (après sa sortie du tronc) et Thym : objets du décor, triés en profondeur avec les arbres
  const self=this;
  Carte.objs.push({t:'clL',h:0,get i(){return Joueur.x-.5},get j(){return Joueur.y-.5},get d(){return Joueur.x+Joueur.y},bd:()=>self.drawLuc()});
  Carte.objs.push({t:'clT',h:0,get i(){return self.th.x-.5},get j(){return self.th.y-.5},get d(){return self.th.x+self.th.y},bd:()=>self.drawThym()});
  this.th={x:CLR_THYM[0],y:CLR_THYM[1],anim:'repos_dos',f:0,ft:0,fps:CLR_FPS.repos,flip:0,a:1,mv:null,talk:null,lant:1,
   set(a){Object.assign(this,{anim:a,f:0,ft:0,fps:CLR_FPS[a.split('_')[0]]||0,flip:0,talk:null})},          // animation en boucle
   pose(a,f,flip){Object.assign(this,{anim:a,f,ft:f,fps:0,flip:flip?1:0,talk:null})},                       // image fixe (flip : tourné vers la gauche)
   moveTo(x,y,sp,kind){this.mv={x,y,sp,kind,fade:1}}};
  this.lu={on:0,h:0,sx:1,sy:1,q:[],hp:0,land:0,st:0,stK:0,talk:0,frz:0,emo:null,emoT:0};
  this.dlg=null;this.fade=0;this.motes=[];this.tgo=0;
  const c=this.C,b=CLR_EXITS.back;this.cam={x:c[0]+b[0]*1.3,y:c[1]+b[1]*1.3,z:CLR_ZOOM.wide,tx:0,ty:0,tz:CLR_ZOOM.wide,follow:0};this.cam.tx=this.cam.x;this.cam.ty=this.cam.y;
  cam.x=this.cam.x;cam.y=this.cam.y;Boss.zm=this.cam.z;
  document.body.classList.add('cl-on');const r=$('clr'),f=$('clf');r.style.display='block';$('clskip').textContent=G('Passer ▸','Skip ▸','Saltar ▸');
  f.style.transition='none';f.style.opacity=1;void r.offsetWidth;r.classList.add('on');f.style.transition='opacity '+CLR_T.fadeIn+'s ease';f.style.opacity=0;
  this.it=this.script();this.wait=null;this.last=performance.now()},

 // ---- Fin : nettoyage puis rappel (Jeu.new + titre du niveau 2)
 finish(){if(!this.on)return;this.on=0;this.it=null;this.dlg=null;Boss.zm=1;Trunk.reset();
  $('sage').style.display='none';$('sagenx').style.display='none';$('clr').style.display='none';$('clr').classList.remove('on');document.body.classList.remove('cl-on');
  const cb=this.cb;this.cb=null;if(cb)cb()},
 skip(){if(!this.on||this.ending)return;this.ending=1;const f=$('clf');f.style.transition='opacity '+CLR_T.skip+'s ease';f.style.opacity=1;setTimeout(()=>this.finish(),CLR_T.skip*1000+50)},
 tap(){const d=this.dlg;if(!d||this.ending)return;if(d.shown<d.full.length){d.fast=1;return}d.done=1},

 // ---- Boucle : appelée par Jeu.render (le jeu est en pause pendant la scène)
 tick(){const now=performance.now(),dt=Math.min(.05,(now-this.last)/1000||0);this.last=now;T+=dt;
  // script : attente d'une durée (nombre) ou d'une condition (fonction)
  for(let guard=0;guard<20&&this.it;guard++){const w=this.wait;if(typeof w=='number'){if((this.wait-=dt)>0)break}else if(typeof w=='function'&&!w())break;
   const r=this.it.next();if(r.done){this.it=null;break}this.wait=r.value;if(typeof r.value=='number')break}
  if(this.tgo&&Trunk.busy())Trunk.upd(dt);else Trunk.fxUpd(dt);
  if(this.lu.on)Joueur.upd(dt);
  this.tickThym(dt);this.tickLu(dt);this.tickDlg(dt);this.tickCam(dt);Life.upd(dt);Weather.upd(dt);this.tickMotes(dt);this.tickAmb(dt)},

 // ---- Script de la scène
 *script(){const th=this.th,L=this.lu,c=this.C,J=Joueur,E=CLR_EXITS,n=v=>{const k=Math.hypot(v[0],v[1]);return[v[0]/k,v[1]/k]},at=(v,d)=>{const u=n(v);return[c[0]+u[0]*d,c[1]+u[1]*d]};
  // 1. plan d'ensemble : la clairière, Thym de dos devant son passage
  yield CLR_T.intro;
  // 2. Lucifer sort du tronc creux (animation Trunk : il grandit en avançant vers le seuil)
  this.cam.follow=1;this.cam.tz=CLR_ZOOM.walk;Trunk.t=0;this.tgo=1;
  yield()=>!Trunk.busy();
  Trunk.inside=1;L.on=1; // Trunk ne dessine plus Lucifer : la scène le reprend (rebonds, émotions)
  yield .25;
  // 3. il entre dans la clairière
  J.path=Carte.path(Math.floor(J.x),Math.floor(J.y),CLR_MEET[0],CLR_MEET[1]);J.act=1;
  yield()=>!J.act&&!J.path.length;
  // 4. il remarque Thym ; Thym se retourne
  this.cam.follow=0;this.camAt((J.x+th.x)/2,(J.y+th.y)/2-.2,CLR_ZOOM.talk);
  this.emote('!');this.hop(1);this.sfx('notice');
  yield .55;th.set('repos_profil_d');
  yield .5;
  // 5. les six répliques
  yield*this.say(0,[[0,()=>{th.pose('surprise',0);this.sfx('surprise');this.hop(1,6)}],[.1,()=>{th.pose('surprise',1);this.nudgeThym(-.22)}],[.5,()=>th.pose('surprise',2)]]);
  yield*this.say(1,[[0,()=>{th.pose('surprise',3);this.hop(1)}],[.3,()=>{L.st=1}],[.95,()=>{L.st=0}]]);
  yield*this.say(2,[[0,()=>{th.talk=[['parle',0],['parle',1]]}],[.5,()=>{th.talk=null;th.pose('parle',3,1)}],[.75,()=>{th.pose('parle',2,1)}]]);
  yield*this.say(3,[[0,()=>{th.pose('surprise',2);this.stepLuc()}],[.35,()=>this.hop(2,7)],[.8,()=>this.hop(1,10)]]);
  yield*this.say(4,[[0,()=>{th.talk=[['sourire_depart',0],['sourire_depart',1]]}],[.55,()=>{th.talk=null;th.pose('sourire_depart',2)}],[.88,()=>{th.pose('sourire_depart',3,1)}]]);
  yield*this.say(5,[[0,()=>{L.frz=1;this.emote('?!')}],[.42,()=>{L.frz=0;this.hop(1,6)}],[.8,()=>this.hop(1)]]);
  // 6. Thym file dans son passage et s'efface dans la forêt ; Lucifer le regarde partir
  th.pose('sourire_depart',4,1);this.sfx('dash');yield .25;
  this.camAt(J.x-.8,J.y+.8,CLR_ZOOM.walk);
  th.moveTo(CLR_THYM_GOAL[0],CLR_THYM_GOAL[1],CLR_SPEED.run,'course');
  yield()=>th.a<=0||!th.mv;
  th.a=0;th.mv=null;yield .5;this.hop(1,6);yield .6;
  // 7. la caméra montre les 4 ouvertures
  for(const k of Object.keys(E)){const [x,y]=at(E[k],CLR_TOUR_D);this.camAt(x,y,CLR_ZOOM.tour);yield CLR_TOUR_HOLD}
  this.camAt(J.x,J.y,CLR_ZOOM.walk);yield .9;
  // 8. Lucifer choisit le passage de devant et s'y engage ; la caméra suit, fondu vers le niveau 2
  this.emote('!');this.hop(1,10);this.sfx('notice');yield .7;
  this.cam.follow=1;J.path=Carte.path(Math.floor(J.x),Math.floor(J.y),CLR_FRONT_GOAL[0],CLR_FRONT_GOAL[1]);J.act=1;
  yield()=>Math.hypot(J.x-c[0],J.y-c[1])>CLR_FADE_R[0]+.6||!J.path.length&&!J.act;
  this.ending=1;const f=$('clf');f.style.transition='opacity '+CLR_T.fadeOut+'s ease';f.style.opacity=1;$('clr').classList.remove('on');
  yield CLR_T.fadeOut+.15;
  this.finish()},

 // ---- Dialogue : bulle du jeu, texte tapé, repères (fraction du texte tapé → action)
 *say(k,cues){const [w,fr,en,es]=CLR_LINES[k];this.dlg={w,full:G(fr,en,es),shown:0,fast:0,done:0,cues:cues||[],ci:0,bn:-1};
  $('sagech').innerHTML='';$('sagenx').style.display='none';$('sage').style.display='block';this.paintDlg();
  if(w=='luc')this.lu.talk=1;
  yield()=>this.dlg.done;
  const d=this.dlg;while(d.ci<d.cues.length)d.cues[d.ci++][1]();
  this.lu.talk=0;this.th.talk=null;this.dlg=null;$('sage').style.display='none';$('sagenx').style.display='none';yield .18},
 paintDlg(){const d=this.dlg,n=Math.floor(d.shown);$('sagetx').innerHTML='<b>'+CLR_NAMES[d.w]+'</b><br>'+d.full.slice(0,n)+'<span style="visibility:hidden">'+d.full.slice(n)+'</span>'},
 tickDlg(dt){const d=this.dlg;if(!d)return;
  if(d.shown<d.full.length){d.shown=Math.min(d.full.length,d.shown+dt*(d.fast?TYPE_FAST_CPS:TYPE_CPS));this.paintDlg();
   const n=Math.floor(d.shown);if(n!==d.bn){d.bn=n;if(n%2==0&&/\S/.test(d.full[n-1]||''))Snd.blip()}
   if(d.shown>=d.full.length)$('sagenx').style.display='block'}
  const fr=d.shown/d.full.length;while(d.ci<d.cues.length&&d.cues[d.ci][0]<=fr)d.cues[d.ci++][1]();
  this.layoutDlg()},
 layoutDlg(){const d=this.dlg,el=$('sage'),zz=Z*Skills.zoom()*Boss.zm,cs=P(cam.x,cam.y),wx=d.w=='thym'?this.th.x:Joueur.x,wy=d.w=='thym'?this.th.y:Joueur.y,sp=P(wx,wy),
  sx=W/2+(sp[0]-cs[0])*zz,sy=H/2+(sp[1]-cs[1]-CLR_HEAD[d.w]-(d.w=='luc'?this.lu.h:0))*zz,bw=el.offsetWidth,bh=el.offsetHeight,top0=Math.max(BUB_TOP_MIN,H*.09+8);
  const left=Math.min(Math.max(sx-bw/2,BUB_MARGIN),W-bw-BUB_MARGIN),top=Math.max(sy-bh-BUB_TAIL,top0);
  el.style.left=left+'px';el.style.top=top+'px';el.style.setProperty('--tx',Math.min(Math.max(sx-left,20),bw-20)+'px')},

 // ---- Thym : animation de la planche, déplacement en ligne droite
 tickThym(dt){const t=this.th;
  if(t.mv){const m=t.mv,dx=m.x-t.x,dy=m.y-t.y,d=Math.hypot(dx,dy),s=m.sp*dt;
   if(d<=s){t.x=m.x;t.y=m.y;t.mv=null;if(m.end)t.set(m.end)}else{t.x+=dx/d*s;t.y+=dy/d*s;if(m.kind){const sdx=dx-dy,sdy=(dx+dy)/2,a=Math.abs(sdx)>=Math.abs(sdy)?(sdx>0?'profil_d':'profil_g'):(sdy>0?'face':'dos'),key=m.kind+'_'+a;
    if(CLR_ROWS[key]&&t.anim!==key){t.anim=key;t.fps=CLR_FPS[m.kind];t.flip=0}}}
   const r=Math.hypot(t.x-this.C[0],t.y-this.C[1]);if(m.fade){const a=1-(r-CLR_FADE_R[0])/(CLR_FADE_R[1]-CLR_FADE_R[0]);t.a=Math.max(0,Math.min(1,a));if(a<.9&&!m.lv){m.lv=1;this.leaves(t.x,t.y)}}}
  if(t.fps){t.ft+=dt*t.fps;t.f=Math.floor(t.ft)}
  if(t.talk){const p=t.talk[(this.dlg&&this.dlg.shown<this.dlg.full.length)?Math.floor(T*4.5)%2:1];t.anim=p[0];t.f=p[1];t.fps=0;t.flip=0}
  t.lant=.75+.25*Math.sin(T*7.3)+.1*Math.sin(T*13)},
 nudgeThym(d){const t=this.th;t.mv={x:t.x+d*.707,y:t.y-d*.707,sp:2.2}}, // recul : vers la gauche de l'écran (repère grille (-1,+1))

 // ---- Lucifer : rebonds, se redresse, se fige, parle
 hop(n=1,h=CLR_HOP.h){for(let k=0;k<n;k++)this.lu.q.push({h,d:CLR_HOP.d});},
 stepLuc(){const J=Joueur,t=this.th,dx=t.x-J.x,dy=t.y-J.y,d=Math.hypot(dx,dy);this.lu.step={x0:J.x,y0:J.y,x1:J.x+dx/d*CLR_STEP,y1:J.y+dy/d*CLR_STEP,t:0}},
 tickLu(dt){const L=this.lu,J=Joueur;if(!L.on)return;let sx=1,sy=1;
  if(L.step){const s=L.step;s.t=Math.min(1,s.t+dt/.45);const e=easeIO(s.t);J.x=lerp(s.x0,s.x1,e);J.y=lerp(s.y0,s.y1,e);if(s.t>=1)L.step=null}
  if(L.q.length&&!L.frz){const c=L.q[0];L.hp+=dt/c.d;if(L.hp>=1){L.hp=0;L.q.shift();L.land=CLR_HOP.land;L.h=0;Snd.tone(420,.07,'sine',.035,0,300,'s')}else{L.h=Math.sin(Math.PI*L.hp)*c.h;sy=1+.1*Math.sin(Math.PI*L.hp);sx=1-.06*Math.sin(Math.PI*L.hp)}}else L.h=0;
  if(L.land>0){L.land-=dt;const k=Math.max(0,L.land/CLR_HOP.land);sy*=1-.2*k;sx*=1+.15*k}
  L.stK+=((L.st?1:0)-L.stK)*Math.min(1,dt*9);sy*=1+.12*L.stK;sx*=1-.08*L.stK;           // se redresse
  if(L.talk&&!L.frz&&this.dlg&&this.dlg.shown<this.dlg.full.length)sy*=1+.035*Math.sin(T*17); // parle
  L.sx=sx;L.sy=sy;if(L.emoT>0)L.emoT-=dt;else L.emo=null},
 emote(s,d=1.4){this.lu.emo=s;this.lu.emoT=d},

 // ---- Caméra : suit Lucifer ou vise un point ; le recul passe par Boss.zm (déjà dans le rendu du jeu)
 camAt(x,y,z){const c=this.cam;c.follow=0;c.tx=x;c.ty=y;if(z)c.tz=z},
 tickCam(dt){const c=this.cam,k=Math.min(1,dt*CLR_CAM_K);if(c.follow){c.tx=Joueur.x;c.ty=Joueur.y}
  c.x+=(c.tx-c.x)*k;c.y+=(c.ty-c.y)*k;c.z+=(c.tz-c.z)*Math.min(1,dt*1.8);cam.x=c.x;cam.y=c.y;Boss.zm=c.z},

 // ---- Dessin des personnages (appelé par Jeu.render, au milieu du décor trié)
 drawLuc(){const L=this.lu;if(!L.on)return;const J=Joueur,[x,y]=P(J.x,J.y);shadowAt(x,y,13*(1-.3*Math.min(1,L.h/20)),5,.45);
  X.save();X.translate(x,y-L.h);X.scale(L.sx,L.sy);X.translate(-x,-y);J.draw(1,1);X.restore()},
 drawThym(){const t=this.th;if(t.a<=0||!CLR_SHEET.complete)return;const [x,y]=P(t.x,t.y),[row,n]=CLR_ROWS[t.anim],f=((t.f%n)+n)%n,sc=PL_SPR_SCALE;
  X.save();X.globalAlpha=t.a;shadowAt(x,y,11,4,.42*t.a);const sm=X.imageSmoothingEnabled;X.imageSmoothingEnabled=false;
  if(t.flip){X.translate(x,0);X.scale(-1,1);X.translate(-x,0)}
  X.drawImage(CLR_SHEET,f*CLR_CW,row*CLR_CH,CLR_CW,CLR_CH,x-CLR_CW/2*sc,y-CLR_FEET*sc,CLR_CW*sc,CLR_CH*sc);X.imageSmoothingEnabled=sm;X.restore()},

 // ---- Voile de nuit de la scène (remplace Lum.fog le temps de la cinématique) : clairière baignée de lune, passages qui s'enfoncent dans le noir,
 //      halo de Lucifer, petite lueur de la lanterne de Thym. Renvoie le rayon du halo (lueur chaude ajoutée par Jeu.render).
 fog(tf){const p=Joueur,[sx,sy]=P(p.x,p.y),r=CLR_HALO_R*(1+.03*Math.sin(T*9)+.02*Math.sin(T*23)),c=this.C,[cx,cy]=P(c[0],c[1]),t=this.th;
  F.setTransform(1,0,0,1,0,0);F.globalCompositeOperation='source-over';F.globalAlpha=1;F.fillStyle='rgba(0,0,0,.97)';F.fillRect(0,0,fc.width,fc.height);
  F.setTransform(...tf);F.globalCompositeOperation='destination-out';
  const hole=(x,y,rx,ry,a,st)=>{F.save();F.translate(x,y);F.scale(1,ry/rx);const g=F.createRadialGradient(0,0,0,0,0,rx);(st||[[0,1],[.6,.85],[1,0]]).forEach(([o,v])=>g.addColorStop(o,'rgba(0,0,0,'+v*a+')'));F.fillStyle=g;F.beginPath();F.arc(0,0,rx,0,7);F.fill();F.restore()};
  const amb=CLR_AMB*(.96+.04*Math.sin(T*.7));hole(cx,cy,CLR_R*58,CLR_R*29,amb);                         // clairière (cercle de la grille = ellipse 2:1 à l'écran)
  for(const v of Object.values(CLR_EXITS)){const k=Math.hypot(v[0],v[1]);for(let s=1;s<=3;s++){const d=CLR_R+s*1.5,[x,y]=P(c[0]+v[0]/k*d,c[1]+v[1]/k*d);hole(x,y,70,40,amb*(.75-s*.2))}} // passages
  hole(sx,sy-8,r,r*.8,1,[[0,1],[.4,.92],[.7,.5],[1,0]]);                                               // halo de Lucifer
  if(t.a>0){const [x,y]=P(t.x,t.y);hole(x,y-12,48,34,.55*t.a*t.lant)}                                  // lanterne de Thym
  return r},

 // ---- Effets dessinés après le voile : rayons de lumière, poussières dorées, lueur de lanterne, émoticônes
 post(){const zz=Z*Skills.zoom()*Boss.zm,cs=P(cam.x,cam.y),c=this.C;X.setTransform(DPR*zz,0,0,DPR*zz,DPR*(W/2-cs[0]*zz),DPR*(H/2-cs[1]*zz));X.globalCompositeOperation='lighter';
  // rayons obliques qui tombent entre les cimes sur la clairière
  for(const [dx,dy,w,ph] of [[-2.4,.6,26,0],[.4,-1.6,34,1.7],[1.8,1.2,22,3.1],[-.6,2.4,18,4.4]]){const [x,y]=P(c[0]+dx,c[1]+dy),a=.038+.02*Math.sin(T*.6+ph),ox=-150,oy=-330,
    g=X.createLinearGradient(x+ox,y+oy,x,y);g.addColorStop(0,'rgba(200,235,190,0)');g.addColorStop(.55,'rgba(210,240,200,'+a+')');g.addColorStop(1,'rgba(255,245,210,'+a*1.4+')');
   X.fillStyle=g;X.beginPath();X.moveTo(x+ox-w*.6,y+oy);X.lineTo(x+ox+w*.6,y+oy);X.lineTo(x+w,y);X.lineTo(x-w,y);X.closePath();X.fill();
   X.fillStyle='rgba(255,245,210,'+a*.9+')';X.beginPath();X.ellipse(x,y,w*1.3,w*.55,0,0,7);X.fill()}
  for(const m of this.motes){const [x,y]=P(m.x,m.y,m.z),al=m.a*(.5+.5*Math.sin(T*m.f+m.ph));X.fillStyle='rgba(255,236,170,'+al+')';X.fillRect(Math.round(x),Math.round(y),1.5,1.5)}
  for(const f of this.ff||[]){const [x,y]=P(f.x,f.y,f.z),al=Math.max(0,Math.sin(T*f.f*2+f.ph))**2,g=X.createRadialGradient(x,y,0,x,y,9);g.addColorStop(0,'rgba(220,255,140,'+.7*al+')');g.addColorStop(1,'rgba(160,230,90,0)');X.fillStyle=g;X.fillRect(x-9,y-9,18,18)}
  const t=this.th;if(t.a>0){const [x,y]=P(t.x,t.y),lx=x+(t.flip?-6:6),ly=y-8,g=X.createRadialGradient(lx,ly,0,lx,ly,22);g.addColorStop(0,'rgba(255,200,110,'+.35*t.a*t.lant+')');g.addColorStop(1,'rgba(255,150,60,0)');X.fillStyle=g;X.fillRect(lx-22,ly-22,44,44)}
  X.globalCompositeOperation='source-over';
  for(const l of this.lv){const [x,y]=P(l.x,l.y,l.z),k=Math.sin(l.ph);X.save();X.translate(x,y);X.rotate(l.ph*.7);X.globalAlpha=.85;X.fillStyle=l.c;X.fillRect(-2,-1,4,Math.max(.8,2*Math.abs(k)));X.restore()}
  const L=this.lu;if(L.emo&&L.on){const [x,y]=P(Joueur.x,Joueur.y);this.drawEmote(x,y-L.h-CLR_HEAD.luc*L.sy-12,L.emo,L.emoT)}},
 drawEmote(x,y,s,tl){const k=Math.min(1,(1.4-tl)*8),sc=.6+.4*easeIO(k)+(k<1?0:0),a=Math.min(1,tl*4);X.save();X.globalAlpha=a;X.translate(x,y);X.scale(sc,sc);
  X.font='bold 16px Georgia,serif';const w=Math.max(22,X.measureText(s).width+12),h=21;
  X.fillStyle='#f3e2b8';X.strokeStyle='#7a5230';X.lineWidth=2;const rr=6,x0=-w/2,y0=-h;X.beginPath();X.moveTo(x0+rr,y0);X.arcTo(x0+w,y0,x0+w,y0+h,rr);X.arcTo(x0+w,y0+h,x0,y0+h,rr);X.arcTo(x0,y0+h,x0,y0,rr);X.arcTo(x0,y0,x0+w,y0,rr);X.closePath();X.fill();X.stroke();
  X.beginPath();X.moveTo(-4,-1);X.lineTo(0,5);X.lineTo(4,-1);X.closePath();X.fill();X.stroke();X.fillStyle='#f3e2b8';X.fillRect(-3,-3,6,3);
  X.fillStyle=s=='!'?'#c8402a':'#3b2410';X.textAlign='center';X.textBaseline='middle';X.fillText(s,0,-h/2+1);X.restore()},
 // ---- Ambiance : rafales de vent (son + feuilles portées), hulotte au loin, pas de Lucifer et de Thym, lucioles
 tickAmb(dt){const c=this.C,J=Joueur,t=this.th;
  this.gT-=dt;if(this.gT<=0){this.gT=5+Math.random()*5;this.gust=1;Snd.nz(2.8,.11,380,0,.6);Snd.nz(2.4,.05,950,.35,.8);Snd.rustle()}
  this.gust=Math.max(0,this.gust-dt*.45);
  this.owlT-=dt;if(this.owlT<=0){this.owlT=9+Math.random()*6;Snd.tone(360,.32,'sine',.06,0,300,'a');Snd.tone(300,.5,'sine',.06,.45,240,'a')}
  // feuilles qui tombent des cimes, poussées par les rafales
  if(this.lv.length<16&&Math.random()<dt*(2.2+this.gust*6))this.lv.push({x:c[0]+(Math.random()-.5)*CLR_R*2.2,y:c[1]+(Math.random()-.5)*CLR_R*2.2,z:110+Math.random()*50,vz:-(14+Math.random()*12),ph:Math.random()*6.3,c:['#9ad08a','#6fae6a','#d8c27a','#c98a4a'][Math.random()*4|0]});
  for(const l of this.lv){l.z+=l.vz*dt;l.x+=(.35+this.gust*1.6)*dt;l.y+=(.12+this.gust*.5)*dt;l.ph+=dt*(3+this.gust*5)}this.lv=this.lv.filter(l=>l.z>0);
  // lucioles : petites lueurs qui dérivent dans la clairière
  if(!this.ff)this.ff=Array.from({length:12},()=>({x:c[0]+(Math.random()-.5)*CLR_R*1.7,y:c[1]+(Math.random()-.5)*CLR_R*1.7,z:6+Math.random()*26,a:Math.random()*6.3,ph:Math.random()*6.3,f:.6+Math.random()*1.2}));
  for(const f of this.ff){f.a+=(Math.random()-.5)*dt*3;f.x+=Math.cos(f.a)*dt*.22;f.y+=Math.sin(f.a)*dt*.22;f.z+=Math.sin(T*f.f+f.ph)*dt*5;if(Math.hypot(f.x-c[0],f.y-c[1])>CLR_R*.95)f.a=Math.atan2(c[1]-f.y,c[0]-f.x)}
  // pas (petits froissements d'herbe) quand quelqu'un marche ou court
  this.stT-=dt;const lj=this.lastJ,mvL=lj&&this.lu.on&&Math.hypot(J.x-lj[0],J.y-lj[1])>dt*.6,mvT=t.mv&&t.a>.2;this.lastJ=[J.x,J.y];
  if(this.stT<=0&&(mvL||mvT)){this.stT=mvT?.17:.3;Snd.nz(.07,mvT?.06:.045,mvT?2600:1900,0,1.2);Snd.tone(mvT?170:130,.05,'sine',.03,0,90,'s')}},
 tickMotes(dt){const c=this.C;while(this.motes.length<34)this.motes.push({x:c[0]+(Math.random()-.5)*CLR_R*1.8,y:c[1]+(Math.random()-.5)*CLR_R*1.8,z:4+Math.random()*60,v:.08+Math.random()*.15,a:.25+Math.random()*.45,f:1+Math.random()*3,ph:Math.random()*6.3,l:4+Math.random()*6});
  for(const m of this.motes){m.l-=dt;m.z+=Math.sin(T*.8+m.ph)*dt*3;m.x+=m.v*dt;m.y+=m.v*.4*dt}this.motes=this.motes.filter(m=>m.l>0)},
 leaves(x,y){const [sx,sy]=P(x,y);for(let k=0;k<FOX_LEAVES;k++)Trunk.fx.push({x:sx+(Math.random()-.5)*26,y:sy-Math.random()*40,vx:(Math.random()-.5)*30,vy:-20-Math.random()*45,a:0,l:.9+Math.random()*.6,s:3+(Math.random()*2|0),c:['#9ad08a','#5f9a5a','#d8c27a','#3e7a54'][k%4],sw:Math.random()*6});
  Snd.tone(520,.16,'triangle',.05,0,780,'s');Snd.tone(700,.22,'triangle',.04,.1,1040,'s')},
 sfx(k){if(k=='notice'){Snd.tone(880,.09,'square',.04,0,1320,'s');Snd.tone(1320,.12,'square',.035,.08,1760,'s')}
  else if(k=='surprise'){Snd.tone(990,.1,'square',.05,0,1480,'s');Snd.tone(190,.25,'triangle',.05,.05,110,'s')}
  else if(k=='dash'){Snd.tone(300,.18,'triangle',.05,0,600,'s');Snd.tone(450,.2,'triangle',.04,.1,900,'s')}},

 // ---- Carte de la clairière (appelée par Carte.gen pendant la scène) : même pipeline que les cartes du jeu
 gen(C){const g=C.g=Array.from({length:N},()=>Array(N).fill(0)),O=C.objs=[],c=this.C;C.locs=[];
  const add=(t,i,j,b=1,h=R())=>{O.push({t,i,j,h,d:i+j+1});if(b)g[i][j]=1},dist=(i,j)=>Math.hypot(i+.5-c[0],j+.5-c[1]),
   dirs=Object.values(CLR_EXITS).map(([a,b])=>{const k=Math.hypot(a,b);return[a/k,b/k]}),
   corr=(i,j)=>dirs.some(([ux,uy])=>{const px=i+.5-c[0],py=j+.5-c[1],t=px*ux+py*uy;return t>0&&Math.abs(px*uy-py*ux)<CLR_CORR_W+Math.max(0,t-CLR_R)*.05});
  // chemins de terre du centre vers chaque ouverture (pseudo-lieux : Terrain.trails vise [l.i+1, l.j+2.6])
  const tr=Terrain.trails(dirs.map(([ux,uy])=>({i:c[0]+ux*CLR_TRAIL_LEN-1,j:c[1]+uy*CLR_TRAIL_LEN-2.6})),seeded(CLR_SEED+7));C.trails=tr.list;
  const [fi,fj]=CLR_TRUNK,ai=fi-TRUNK_LEN,aj=fj,i0=ai-TRUNK_CLR[0],i1=fi+TRUNK_CLR[1],j0=fj-TRUNK_CLR[2],j1=fj+TRUNK_CLR[3],nearTrunk=(i,j)=>i>=i0&&i<=i1&&j>=j0&&j<=j1;
  for(let i=0;i<N;i++)for(let j=0;j<N;j++){if(nearTrunk(i,j)||corr(i,j))continue;const d=dist(i,j);
   if(d<CLR_R){if(d>CLR_R-1&&R()<.22)add('mush',i,j,0);continue}                              // clairière : quelques champignons au bord
   if(d<CLR_R+CLR_EDGE){const r=R();if(r<.42)add('pine',i,j,1,R()*.5);else if(r<.56)add('stump',i,j);else if(r<.7)add('rock',i,j);else if(r<.84)add('mush',i,j,0);else add('pine',i,j);continue} // lisière
   add(R()<.9?'pine':'dead',i,j,1,.35+R()*.65)}                                              // forêt dense
  for(let k=0;k<TRUNK_LEN;k++)g[ai+k][aj]=1;
  C.free=[];for(let i=0;i<N;i++)for(let j=0;j<N;j++)if(!g[i][j])C.free.push([i,j]);
  C.ground=Terrain.build(C,'full')}};
