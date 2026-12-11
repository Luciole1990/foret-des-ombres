/* ===== v39 — LA FRESQUE DU ROYAUME CHAMPIGNON (temple, niveau 9) =====
   Salle de départ du temple (« Le vestibule des Ombres », zone 'in_t1') :
   - Lucifer tombe du plafond (chute, impact, poussière) ; la grille du couloir est baissée et l'échelle des catacombes ne mène nulle part.
   - Sur le mur du haut à gauche (mur ouest), entre deux torches, la fresque de Mél (image fournie, telle quelle).
   - « Examiner la fresque » : Lucifer se place devant, travelling vers le mur, la fresque se dévoile panneau par panneau avec le texte,
     fondu au noir, un flambeau rouge puis un vert s'allument, la caméra revient, Lucifer se retourne : « Rouge... ou Vert... ».
   - Choisir un des deux flambeaux lève la grille et rend l'échelle. Le choix est gardé (Temple.s.flame, localStorage 'foretFlambeau').
   Coordonnées : cases (i, j) cartésiennes du temple. Le mur ouest est le plan incliné du moteur entre i = 1 (haut, TP_WALL px) et
   i = 2 (pied) : le point du mur à la hauteur z (px) au-dessus de la case j est P(2 − z/TP_WALL, j).
   Vue rapprochée de la fresque : repère de l'image source (1344 × 756 px), dessinée sur un calque plein écran.
   Essai rapide : ?fresque=1 dans l'adresse lance la scène au début du niveau 9. */
const FR_SRC=/*FR_SRC*/'';
const FR_LVL=8;                                     // niveau 9 : le temple
const FR_SLAB=[48,117,1250,523];                    // dalle de la fresque dans l'image (x, y, largeur, hauteur)
const FR_J=[18.7,24.3],FR_Z=[6,90];                 // fresque sur le mur ouest : de j à j (cases), de z à z (px)
const FR_TORCH_J=[18,25];                           // torches murales qui l'encadrent
const FR_READ=[3.5,21.5];                           // place de Lucifer pour lire (centre de case)
const FR_FLAME={r:{x:4.5,y:18.5,lab:'rouge',col:'255,60,45',pal:['#4a0408','#9a0c16','#e0201e','#ff5a3c','#ffb49a','#fff0e6']},
                g:{x:4.5,y:24.5,lab:'vert',col:'70,240,90',pal:['#06300c','#137a20','#2ec43c','#6cf064','#c4ffb0','#f2fff0']}};
const FR_GATE=['t1','j',20,22,9];                   // grille du couloir est (même format que TP_GATES)
const FR_LADDER=['t1',3.5,17.4,'t0',4.5,4.2];       // échelle vers les catacombes (fermée tant que le flambeau n'est pas choisi)
// panneaux de la fresque [x, y, l, h] (repère de l'image) et frise de pictogrammes sous chacun [x0, x1]
const FR_PANELS=[[85,150,275,202],[385,150,275,202],[685,150,270,202],[85,365,275,186],[385,365,275,186],[685,365,270,186],[985,142,307,410]];
const FR_GLYPH=[[150,340],[340,470],[470,578],[578,662],[662,852],[852,966],[966,1192]],FR_GLYPH_Y=[556,636],FR_GLYPH_END=[[55,150],[1192,1296]];
// lueurs qui vivent doucement une fois le panneau dévoilé : [x, y, rayon, couleur, panneau]
const FR_GLOWS=[[762,248,70,'255,120,40',2],[492,452,60,'255,130,40',4],[1054,335,80,'255,170,60',6],[1190,330,80,'190,90,255',6]];
// texte (texte exact de Mél) ; [panneau, paragraphe] dans l'ordre de lecture
const FR_TXT=["« Dans le Royaume Champignon, il y a bien longtemps, vivait un héros dont le cœur appartenait à une princesse.",
 "Mais un jour, un terrible dragon surgit et captura la princesse.",
 "Déterminé à la sauver, le héros partit affronter la terrible créature.",
 "Après un combat acharné, il triompha du dragon et libéra sa bien-aimée.",
 "Ainsi naquit la légende du héros du Royaume Champignon. »"];
const FR_BEATS=[[0,0],[1,0],[2,1],[3,2],[4,3],[5,3],[6,4]];
const FR_LINE="Rouge... ou Vert...";
// rythme (s)
const FR_T={travel:3.6,dive:.9,glide:2.7,reveal:2.2,hold:3.8,first:1.8,full:4,silence:3,black:1.6,unblack:1.8,ignite:1.1,back:2,turn:.55,end:1.6};
const FR_FALL={h:340,t:.95,squash:.5,after:.9};      // chute : hauteur de départ (px), durée, rebond, pause avant de rendre la main (s)
const FR_LB=.075,FR_TXH=[.25,.22];                    // bandes noires (part de l'écran), hauteur réservée au texte (portrait, paysage)
const FR_GATE_T=2.4;                                  // la grille met ce temps à se lever (s)
Object.assign(D,{[FR_TXT[0]]:["“In the Mushroom Kingdom, long, long ago, there lived a hero whose heart belonged to a princess.","«En el Reino Champiñón, hace mucho tiempo, vivía un héroe cuyo corazón pertenecía a una princesa."],
 [FR_TXT[1]]:["But one day, a terrible dragon appeared and captured the princess.","Pero un día, un terrible dragón surgió y capturó a la princesa."],
 [FR_TXT[2]]:["Determined to save her, the hero set out to face the terrible creature.","Decidido a salvarla, el héroe partió a enfrentarse a la terrible criatura."],
 [FR_TXT[3]]:["After a fierce battle, he triumphed over the dragon and freed his beloved.","Tras un combate encarnizado, triunfó sobre el dragón y liberó a su amada."],
 [FR_TXT[4]]:["And so was born the legend of the hero of the Mushroom Kingdom.”","Así nació la leyenda del héroe del Reino Champiñón.»"],
 [FR_LINE]:["Red... or Green...","Rojo... o Verde..."],"🔎 Examiner la fresque":["🔎 Examine the fresco","🔎 Examinar el fresco"],
 "🔥 Flambeau rouge":["🔥 Red torch","🔥 Antorcha roja"],"🔥 Flambeau vert":["🔥 Green torch","🔥 Antorcha verde"],"🔎 Grille":["🔎 Gate","🔎 Reja"],
 "Choisir le flambeau rouge ?":["Choose the red torch?","¿Elegir la antorcha roja?"],"Choisir le flambeau vert ?":["Choose the green torch?","¿Elegir la antorcha verde?"],
 "La grille se lève…":["The gate rises…","La reja se levanta…"],"Passer ▸":["Skip ▸","Saltar ▸"],
 "Un flambeau éteint. Sous lui, un petit champignon rouge est peint sur la dalle.":["An unlit torch. Beneath it, a little red mushroom is painted on the flagstone.","Una antorcha apagada. Debajo, hay un pequeño champiñón rojo pintado en la losa."],
 "Un flambeau éteint. Sous lui, un petit champignon vert est peint sur la dalle.":["An unlit torch. Beneath it, a little green mushroom is painted on the flagstone.","Una antorcha apagada. Debajo, hay un pequeño champiñón verde pintado en la losa."],
 "Le flambeau rouge brûle haut et clair. La grille est levée.":["The red torch burns high and bright. The gate is up.","La antorcha roja arde alta y clara. La reja está levantada."],
 "Le flambeau vert brûle haut et clair. La grille est levée.":["The green torch burns high and bright. The gate is up.","La antorcha verde arde alta y clara. La reja está levantada."],
 "Ce flambeau-là s'est assoupi. Ton choix est fait.":["This torch has dimmed. Your choice is made.","Esta antorcha se ha adormecido. Tu elección está hecha."],
 "Une lourde grille de fer, baissée. Aucun levier en vue… La grande peinture du mur garde peut-être la réponse.":["A heavy iron gate, lowered. No lever in sight… The great painting on the wall may hold the answer.","Una pesada reja de hierro, bajada. Ninguna palanca a la vista… La gran pintura del muro quizá guarde la respuesta."],
 "La grille attend ton choix : le flambeau rouge ou le flambeau vert.":["The gate awaits your choice: the red torch or the green torch.","La reja espera tu elección: la antorcha roja o la antorcha verde."],
 "La grille est levée.":["The gate is up.","La reja está levantada."]});
Object.assign(TX,{[FR_TXT[0]]:["«В Грибном королевстве, давным-давно, жил герой, чьё сердце принадлежало принцессе.","«En la Fungo-Regno, antaŭ longe, vivis heroo, kies koro apartenis al princino."],
 [FR_TXT[1]]:["Но однажды появился страшный дракон и похитил принцессу.","Sed iun tagon aperis terura drako kaj kaptis la princinon."],
 [FR_TXT[2]]:["Решив спасти её, герой отправился сразиться с ужасным чудовищем.","Decidinte savi ŝin, la heroo foriris por alfronti la teruran estaĵon."],
 [FR_TXT[3]]:["После жестокой битвы он одолел дракона и освободил возлюбленную.","Post akra batalo, li venkis la drakon kaj liberigis sian amatinon."],
 [FR_TXT[4]]:["Так родилась легенда о герое Грибного королевства.»","Tiel naskiĝis la legendo pri la heroo de la Fungo-Regno.»"],
 [FR_LINE]:["Красный... или зелёный...","Ruĝa... aŭ verda..."],"🔎 Examiner la fresque":["🔎 Осмотреть фреску","🔎 Ekzameni la freskon"],
 "🔥 Flambeau rouge":["🔥 Красный факел","🔥 Ruĝa torĉo"],"🔥 Flambeau vert":["🔥 Зелёный факел","🔥 Verda torĉo"],"🔎 Grille":["🔎 Решётка","🔎 Krado"],
 "Choisir le flambeau rouge ?":["Выбрать красный факел?","Ĉu elekti la ruĝan torĉon?"],"Choisir le flambeau vert ?":["Выбрать зелёный факел?","Ĉu elekti la verdan torĉon?"],
 "La grille se lève…":["Решётка поднимается…","La krado leviĝas…"],"Passer ▸":["Пропустить ▸","Preterpasi ▸"],
 "Un flambeau éteint. Sous lui, un petit champignon rouge est peint sur la dalle.":["Погасший факел. Под ним на плите нарисован маленький красный гриб.","Estingita torĉo. Sub ĝi, eta ruĝa fungo estas pentrita sur la ŝtonplato."],
 "Un flambeau éteint. Sous lui, un petit champignon vert est peint sur la dalle.":["Погасший факел. Под ним на плите нарисован маленький зелёный гриб.","Estingita torĉo. Sub ĝi, eta verda fungo estas pentrita sur la ŝtonplato."],
 "Le flambeau rouge brûle haut et clair. La grille est levée.":["Красный факел горит ярко. Решётка поднята.","La ruĝa torĉo brulas alte kaj hele. La krado estas levita."],
 "Le flambeau vert brûle haut et clair. La grille est levée.":["Зелёный факел горит ярко. Решётка поднята.","La verda torĉo brulas alte kaj hele. La krado estas levita."],
 "Ce flambeau-là s'est assoupi. Ton choix est fait.":["Этот факел притих. Выбор сделан.","Tiu torĉo ekdormetis. Via elekto estas farita."],
 "Une lourde grille de fer, baissée. Aucun levier en vue… La grande peinture du mur garde peut-être la réponse.":["Тяжёлая железная решётка опущена. Рычага не видно… Быть может, ответ хранит большая роспись на стене.","Peza fera krado, mallevita. Neniu levilo videbla… La granda pentraĵo sur la muro eble gardas la respondon."],
 "La grille attend ton choix : le flambeau rouge ou le flambeau vert.":["Решётка ждёт твоего выбора: красный факел или зелёный.","La krado atendas vian elekton: la ruĝa torĉo aŭ la verda torĉo."],
 "La grille est levée.":["Решётка поднята.","La krado estas levita."]});
// petit champignon peint sous chaque flambeau (comme ceux de la fresque) : c = chapeau, h = reflet, d = ombre du chapeau, s = pied, o = contour
const FR_SHROOM=["...ooooo...",
                 ".oohhcccoo.",
                 "ohhccccccdo",
                 "occcchcccdo",
                 "oddcccccddo",
                 ".ooosssooo.",
                 "...osssso..",
                 "...osssso..",
                 "....oooo..."];
// musique de la scène : ré phrygien, lent, chœur, harpe, ocarina (moteur LevelMusic)
const FR_TRACK_DEF={name:'La fresque oubliée',key:62,mode:'phryg',bpm:52,spb:16,swing:0,trim:0.07,verb:{len:5.2,wet:1},delay:{beats:.75,fb:.48,wet:.38},
 lay:{lead:'ocarina',arp:'harp',pad:'choir',bass:'borgan',spark:'chime'},padV:.6,sparkP:.4,sparkEvery:4,arpLen:3,gain:.9,
 bass:'1...............',arp:'',drums:{m:'x...............',t:'................'},
 secs:[
  {chords:[[0,'m'],[1,'M'],[0,'m'],[10,'m'],[0,'m'],[1,'M'],[8,'M'],[7,'dim']],
   lead:["r:8 5:8","4:6 2:2 1:8","r:4 3:4 2:4 1:4","b7,:12 r:4","r:8 5:4 6:4","5:8 2:8","3:6 2:2 1:4 b7,:4","1:12 r:4"]},
  {chords:[[0,'m'],[10,'m'],[8,'M'],[1,'M'],[0,'m'],[10,'m'],[1,'M'],[0,'m']],lead_i:'celesta',arp:'0...1...2...1...',
   lead:["5:4 1':8 r:4","7:4 6:4 5:8","4:4 6:4 1':8","2':12 r:4","1':4 7:4 5:8","6:6 5:2 4:8","2:4 3:4 2:8","1:16"]}],
 order:[0,1,0,1]};
const Fr={on:0,it:null,wait:null,canTap:0,dt:0,last:0,luc:'normal',lucT:0,turnT:-1,fall:null,plate:0,view:null,vw:null,rv:[],gv:[],ge:0,txt:-1,
 motes:[],dust:[],sparks:[],lbOn:0,cw:null,img:null,dark:null,wallC:null,ig:{r:0,g:0},glowK:0,saved:null,gate:null,_h:0,track:-1,confT:0,
 lvl(){return Temple.on&&Jeu.lvl===FR_LVL&&Jeu.mode!='multi'},
 // ---------- accroches (une fois) ----------
 hook(){if(this._h)return;this._h=1;const self=this;
  this.img=new Image();this.img.onload=()=>this.prep();this.img.src=FR_SRC;
  TP_GATES.vest=FR_GATE;try{LevelMusic.TRACKS.push(FR_TRACK_DEF);this.track=LevelMusic.TRACKS.length-1}catch(e){}
  // début du niveau : Lucifer caché pendant le titre, puis chute
  const tp=Title.play.bind(Title);Title.play=done=>{if(self.lvl()&&Temple.pend){self.clearSigns();Temple.start();self.luc='hide';tp(()=>{done&&done();self.fallStart()})}else{if(!self.lvl())self.reset();tp(done)}};
  // l'échelle des catacombes est retirée avant la construction du rez-de-chaussée (elle revient avec le choix du flambeau)
  const gn=Temple.gen.bind(Temple);Temple.gen=C=>{self.reset();if(Jeu.lvl===FR_LVL){const k=TP_LINKS.findIndex(l=>l[0]==FR_LADDER[0]&&l[3]==FR_LADDER[3]);if(k>=0)TP_LINKS.splice(k,1)}else self.relink();gn(C)};
  const b1=Temple.build_t1.bind(Temple);Temple.build_t1=T=>{b1(T);if(Jeu.lvl===FR_LVL)self.build(T)};
  const cl=Temple.closed.bind(Temple);Temple.closed=key=>key=='vest'?!(this.s().flame&&this.s().vestT>=1):cl(key);
  const dg=Temple.drawGate.bind(Temple);Temple.drawGate=o=>o.key=='vest'?self.drawGate(o):dg(o);
  const jd=Joueur.draw.bind(Joueur);Joueur.draw=(a,n)=>self.luc!='normal'&&self.lvl()?self.drawLuc(a,n):jd(a,n);
  const rd=Jeu.render;Jeu.render=function(){const now=performance.now(),dt=Math.min(.05,(now-self.last)/1000||0);self.last=now;if(self.lvl())self.frame(dt);rd.call(this);if(self.lvl())self.post()};
  const ih=Interieur.hole.bind(Interieur);Interieur.hole=F=>{ih(F);if(self.lvl()&&Zone.cur=='in_t1')self.hole(F)};
  const uo=Ui.open.bind(Ui);Ui.open=v=>{if(v=='frq-no'){Ui.close();return}uo(v)};
  // calque de la scène : bandes noires, vue de la fresque, texte, fondu, bouton « Passer »
  const st=document.createElement('style');st.textContent=
   'body.fr-on>*:not(#c):not(#frq):not(#sage){visibility:hidden!important}body.fr-on #sage{visibility:visible!important;z-index:8;pointer-events:none}'+
   '#frq{position:fixed;inset:0;z-index:6;display:none;touch-action:none;user-select:none;-webkit-user-select:none}'+
   '#frqc{position:absolute;inset:0;width:100%;height:100%;opacity:0;transition:opacity .9s ease}'+
   '#frq .lb{position:absolute;left:0;right:0;height:0;background:#000;transition:height 1.1s ease;z-index:2}#frq .t{top:0}#frq .b{bottom:0}#frq.lbon .lb{height:'+(FR_LB*100)+'vh}'+
   '#frqbg{position:absolute;left:0;right:0;bottom:0;height:42%;background:linear-gradient(to top,rgba(4,2,6,.92) 0%,rgba(4,2,6,.78) 45%,rgba(4,2,6,0) 100%);opacity:0;transition:opacity 1.2s ease;z-index:1}'+
   '#frqtx{position:absolute;left:0;right:0;bottom:calc('+(FR_LB*100)+'vh + 14px);margin:0 auto;max-width:min(88vw,760px);text-align:center;z-index:3;'+
    'font:italic clamp(16px,calc(1.7vh + .9vw),24px)/1.5 "Palatino Linotype","Book Antiqua",Palatino,Georgia,serif;color:#f3e4c0;letter-spacing:.015em;'+
    'text-shadow:0 0 8px rgba(0,0,0,.95),0 2px 3px #000;transition:opacity .9s ease}'+
   '#frqtx .orn{display:block;font-style:normal;font-size:.75em;color:#c9a35a;letter-spacing:.6em;margin-bottom:.35em;opacity:.85}'+
   '#frqtx .w{opacity:0;transition:opacity 1.2s ease}#frqtx .w.on{opacity:1}#frqtx .w.dc{font-size:1.35em;color:#e9c77a}'+
   '#frqf{position:absolute;inset:0;background:#000;opacity:0;pointer-events:none;z-index:4}'+
   '#frqskip{position:absolute;right:12px;bottom:calc(env(safe-area-inset-bottom,0px) + 10px);z-index:5;padding:6px 14px;font:bold 14px Georgia,serif;color:#f3e2b8;background:rgba(138,90,52,.85);border:2px solid #4a2f15;border-radius:10px;cursor:pointer}';
  document.head.appendChild(st);
  const d=document.createElement('div');d.id='frq';d.innerHTML='<canvas id="frqc"></canvas><div id="frqbg"></div><div class="lb t"></div><div class="lb b"></div><div id="frqtx"></div><div id="frqf"></div><button id="frqskip"></button>';document.body.appendChild(d);
  d.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();if(e.target.id=='frqskip')self.skip();else self.tap()});
  addEventListener('keydown',e=>{if(!self.on)return;if(e.key=='Escape')self.skip();else if(e.key==' '||e.key=='Enter'||e.key=='ArrowRight')self.tap();else return;e.preventDefault();e.stopPropagation()},true)},
 s(){return Temple.s||{}},
 reset(){this.on=0;this.it=null;this.fall=null;this.luc='normal';this.plate=0;this.dust=[];this.sparks=[];this.ig={r:0,g:0};this.gate=null;this.txt=-1;this.confT=0;this.turnT=-1},
 // panneaux posés au hasard par le moteur : aucun dans le vestibule (ils masqueraient la fresque et les flambeaux)
 clearSigns(){const g=Carte.g,inV=o=>o.i>=2&&o.i<=8&&o.j>=16&&o.j<=26;for(const o of Carte.objs)if(o.t=='sign'&&inV(o)){g[o.i][o.j]=0;
   const f=Carte.free.find(([i,j])=>i>=13&&!g[i][j]&&!Carte.objs.some(q=>q.t=='sign'&&q.i==i&&q.j==j));if(f){o.i=f[0];o.j=f[1];o.d=f[0]+f[1]+1;g[f[0]][f[1]]=1}}},
 relink(){if(!TP_LINKS.some(l=>l[0]==FR_LADDER[0]&&l[3]==FR_LADDER[3]))TP_LINKS.push(FR_LADDER.slice())},
 // ---------- images : version sombre (panneaux pas encore dévoilés) et version réduite pour le mur ----------
 prep(){const im=this.img,w=im.naturalWidth,h=im.naturalHeight,c=document.createElement('canvas');c.width=w;c.height=h;const q=c.getContext('2d');q.drawImage(im,0,0);
  const d=q.getImageData(0,0,w,h),a=d.data;for(let k=0;k<a.length;k+=4){const l=.3*a[k]+.59*a[k+1]+.11*a[k+2];a[k]=(l*.5+a[k]*.5)*.4;a[k+1]=(l*.5+a[k+1]*.5)*.38;a[k+2]=(l*.5+a[k+2]*.5)*.43}
  q.putImageData(d,0,0);this.dark=c;
  // mur : la dalle seule, réduite par étapes (reste nette une fois plaquée sur le plan du mur)
  let src=document.createElement('canvas'),[sx,sy,sw,sh]=FR_SLAB;src.width=sw;src.height=sh;src.getContext('2d').drawImage(im,sx,sy,sw,sh,0,0,sw,sh);
  while(src.width>720){const n=document.createElement('canvas');n.width=Math.round(src.width/2);n.height=Math.round(src.height/2);const g=n.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(src,0,0,n.width,n.height);src=n}
  this.wallC=src},
 // ---------- décor du vestibule ----------
 build(B){const s=this.s(),O=B.O,room=B.room,self=this;Object.assign(s,{fresco:0,frLit:0,flame:0,vestT:0});
  // les anciennes torches du mur ouest et la statue qui masquait le mur laissent la place à la fresque
  const drop=(t,i,j)=>{const k=O.findIndex(o=>o.t==t&&Math.abs(o.i-i)<.01&&Math.abs(o.j-j)<.01);if(k>=0){if(o_block(O[k]))B.g[Math.floor(i+.5)][Math.floor(j+.5)]=0;O.splice(k,1)}},o_block=o=>o.t!='wtorch';
  drop('wtorch',1.5,20.5);drop('wtorch',1.5,24.5);drop('st_hood',2.1,19.1);
  room.lights=room.lights.filter(l=>!(Math.abs(l.x-2.6)<.01&&(Math.abs(l.y-21)<.01||Math.abs(l.y-25)<.01)));
  B.spr('st_hood',7.6,19.4,1,{fl:1});
  for(const j of FR_TORCH_J){B.torch(2,j,'w');O[O.length-1].d=j+1.1} // devant les bandes de la fresque
  // fresque : une bande par colonne de mur, triée juste devant la tuile de mur de sa colonne
  for(let j=Math.floor(FR_J[0]);j<FR_J[1];j++){const a=Math.max(j,FR_J[0]),b=Math.min(j+1,FR_J[1]);B.add('fresco',1.5,(a+b)/2,0,()=>self.drawWall(a,b),{d:j+1.02})}
  B.add('frx',FR_READ[0]-.6,FR_READ[1],0,()=>{},{btn:'🔎 Examiner la fresque',talk:()=>['n',''],act:()=>self.start()});
  // flambeaux : socle (brasero de fer), champignon peint au sol, flamme et lumière quand ils sont allumés
  for(const c of ['r','g']){const f=FR_FLAME[c];
   const o=B.add('flambeau',f.x,f.y,1,(px,py)=>self.drawFlambeau(c,px,py),{btn:c=='r'?'🔥 Flambeau rouge':'🔥 Flambeau vert'});
   o.talk=()=>['n',!s.frLit?'Un flambeau éteint. Sous lui, un petit champignon '+f.lab+' est peint sur la dalle.':s.flame==c?'Le flambeau '+f.lab+' brûle haut et clair. La grille est levée.':"Ce flambeau-là s'est assoupi. Ton choix est fait."];
   o.act=ob=>{if(!s.frLit||s.flame){ob.act=null;Panneaux.open(ob);ob.act=a0;return}Ui.ask(tr(c=='r'?'Choisir le flambeau rouge ?':'Choisir le flambeau vert ?'),()=>{Ui.close();self.choose(c)},'frq-no')};const a0=o.act;
   room.lights.push({x:f.x,y:f.y,c:f.col,h:44,get r(){const k=self.ig[c];return .01+k*(s.flame&&s.flame!=c?70:140+8*Math.sin(T*11+f.y))}})}
  room.lights.push({x:2.7,y:(FR_J[0]+FR_J[1])/2,r:95,c:'255,170,90',h:70}); // reflet des deux torches sur la fresque
  this.gate=Temple.gate(B,'vest');this.gate.btn='🔎 Grille';
  this.gate.talk=()=>['n',s.flame?'La grille est levée.':s.frLit?'La grille attend ton choix : le flambeau rouge ou le flambeau vert.':'Une lourde grille de fer, baissée. Aucun levier en vue… La grande peinture du mur garde peut-être la réponse.']},
 // bande de fresque entre j = a et j = b, plaquée sur le plan incliné du mur ouest
 wallPt(j,z){return P(2-z/TP_WALL,j)},
 drawWall(a,b){const c=this.wallC;if(!c)return;const [z0,z1]=FR_Z,O=this.wallPt(FR_J[1],z0),U=this.wallPt(FR_J[0],z0),V=this.wallPt(FR_J[1],z1),w=c.width,h=c.height;
  const ux=U[0]-O[0],uy=U[1]-O[1],vx=V[0]-O[0],vy=V[1]-O[1],q=[this.wallPt(a,z0),this.wallPt(b,z0),this.wallPt(b,z1),this.wallPt(a,z1)];
  X.save();X.beginPath();X.moveTo(q[0][0],q[0][1]);for(let k=1;k<4;k++)X.lineTo(q[k][0],q[k][1]);X.closePath();X.clip();
  // ombre portée de la dalle sur la pierre, puis la dalle
  X.save();X.transform(ux/w,uy/w,-vx/h,-vy/h,O[0]+vx,O[1]+vy);X.imageSmoothingEnabled=true;X.imageSmoothingQuality='high';X.drawImage(c,0,0);X.restore();
  // lumière vacillante des torches sur la peinture
  const f=.5+.5*Math.sin(T*7.3)*Math.sin(T*3.1+1),m=this.wallPt((FR_J[0]+FR_J[1])/2,(z0+z1)/2),g=X.createRadialGradient(m[0],m[1],0,m[0],m[1],140);
  g.addColorStop(0,'rgba(255,170,90,'+(.05+.04*f)+')');g.addColorStop(1,'rgba(255,140,60,0)');X.globalCompositeOperation='lighter';X.fillStyle=g;X.fillRect(m[0]-140,m[1]-140,280,280);X.restore()},
 hole(F){const m=this.wallPt((FR_J[0]+FR_J[1])/2,(FR_Z[0]+FR_Z[1])/2),R=(this.on?190:150)*(1+.04*Math.sin(T*8.1)),g=F.createRadialGradient(m[0],m[1],0,m[0],m[1],R);
  F.save();F.globalCompositeOperation='destination-out';g.addColorStop(0,'rgba(0,0,0,.8)');g.addColorStop(.6,'rgba(0,0,0,.45)');g.addColorStop(1,'rgba(0,0,0,0)');F.fillStyle=g;F.beginPath();F.ellipse(m[0],m[1],R,R*.75,0,0,7);F.fill();F.restore()},
 // ---------- grille du couloir : elle monte dans le plafond ----------
 drawGate(o){const s=this.s(),A=P(...o.span[0]),B=P(...o.span[1]),e=s.flame?Math.min(1,s.vestT):0,k=e*e*(3-2*e),off=74*k;
  if(k>0)X.globalAlpha=1-.4*k;TpArt.wall('bars',[A[0],A[1]-off],[B[0],B[1]-off],84-64*k);X.globalAlpha=1},
 // ---------- flambeaux ----------
 drawFlambeau(c,px,py){const f=FR_FLAME[c],k=this.ig[c];
  this.drawShroom(c,px,py+12,k);TpArt.blit('braz_off',px,py);
  if(k>0){const dim=this.s().flame&&this.s().flame!=c,sz=(dim?.55:1)*Math.min(1,k*1.4);this.flame(X,px,py-26,2.6,sz*1.15,f.pal,c=='r'?1.3:4.7)}},
 // champignon peint à plat sur la dalle, devant le flambeau ; il prend la couleur du feu quand le flambeau brûle
 drawShroom(c,x,y,k){const col={r:['#ff5a48','#c81e24','#7a0c14'],g:['#7cf070','#26a836','#0f5a1a']}[c],stem='#e8dcc0',o='#2a1a12',ps=2.6;
  X.save();X.translate(Math.round(x),Math.round(y));X.scale(1,.62);X.globalAlpha=.78+.22*k;
  FR_SHROOM.forEach((row,ry)=>{for(let rx=0;rx<row.length;rx++){const ch=row[rx];if(ch=='.')continue;X.fillStyle=ch=='o'?o:ch=='h'?col[0]:ch=='c'?col[1]:ch=='d'?col[2]:stem;X.fillRect((rx-5.5)*ps,(ry-9)*ps,ps+.05,ps+.05)}});
  X.restore();
  if(k>0){const g=X.createRadialGradient(x,y-4,0,x,y-4,22);g.addColorStop(0,'rgba('+FR_FLAME[c].col+','+.35*k+')');g.addColorStop(1,'rgba('+FR_FLAME[c].col+',0)');X.save();X.globalCompositeOperation='lighter';X.fillStyle=g;X.fillRect(x-22,y-26,44,44);X.restore()}},
 // flamme en pixels : colonnes qui ondulent, du cœur pâle au bord sombre ; ctx, pied (x, y), taille d'un pixel, échelle, palette, graine
 flame(ctx,x,y,ps,sz,pal,seed){const H=Math.max(3,Math.round(13*sz)),Wd=Math.max(2,Math.round(5*sz)),t=T;ctx.save();
  for(let r=0;r<H;r++){const u=r/H,half=Wd*Math.pow(Math.sin(Math.PI*Math.min(1,(1-u)*.95+.05)),.8)*(1-u*.35),dx=Math.sin(t*8+r*.55+seed)*u*1.6+Math.sin(t*13.7+seed*2)*u*u*.9;
   const n=Math.round(half);for(let q=-n;q<=n;q++){const e=Math.abs(q)/(half+.001),hot=(1-e)*(1-u*.9)+(Math.sin(t*20+r+q*3+seed)*.08);
    if(u>.78&&Math.sin(t*17+q*2.3+r+seed)>.35)continue; // la pointe crépite
    const ci=hot>.78?5:hot>.6?4:hot>.42?3:hot>.24?2:hot>.1?1:0;ctx.fillStyle=pal[ci];ctx.fillRect(Math.round(x+(q+dx)*ps-ps/2),Math.round(y-r*ps),ps,ps)}}
  ctx.restore()},
 choose(c){const s=this.s();if(s.flame)return;s.flame=c;s.vestT=0;try{localStorage.setItem('foretFlambeau',c)}catch(e){}
  Snd.nz(.6,.14,1500,0,1.2);Snd.tone(220,.5,'sawtooth',.05,0,110,'s');Snd.sfx('win');Weather.quake=.35;Jeu.msg(tr('La grille se lève…'));
  for(let k=0;k<26;k++)this.sparks.push({x:FR_FLAME[c].x,y:FR_FLAME[c].y,z:30,vx:(Math.random()-.5)*.8,vy:(Math.random()-.5)*.8,vz:40+Math.random()*60,t:0,c})},
 // ---------- Lucifer : caché, en chute, de dos (il lit), en train de se retourner, perplexe ----------
 drawLuc(alpha,noShadow){const J=Joueur,m=this.luc;if(m=='hide')return;const [x,y]=P(J.x,J.y);let h=0,sx=1-.02*Math.sin(T*3),sy=1+.03*Math.sin(T*3),face=m=='back'?0:1;
  if(m=='fall'){h=this.fall.h;sx=this.fall.sx;sy=this.fall.sy}
  if(this.turnT>=0){const u=Math.min(1,this.turnT/FR_T.turn),s=Math.sin(Math.PI*u);h=s*12;sy=1-.12*s+(u>.85?-.08*Math.sin((u-.85)/.15*Math.PI):0);sx=1+.08*s;face=u>=.5?1:0}
  X.save();X.globalAlpha=alpha;const sh=Math.max(.15,1-h/200);if(!noShadow)shadowAt(x,y,13*sh,5*sh,.45*Math.min(1,.4+sh));
  const w=15*sx,hh=30*sy,ry=hh/1.6,cb=y-h,cy=cb-ry*.6;
  if(!face)this.stick(x,cy,w,ry,-1);
  X.beginPath();for(let k=0;k<=28;k++){const a=k/28*Math.PI*2,s=Math.sin(a),rx=w*(1+.05*Math.sin(a*3+T*4)),rr=ry*(1+.05*Math.sin(a*4+T*5));const px=x+Math.cos(a)*rx,py=cy+(s>0?s*rr*.6:s*rr);k?X.lineTo(px,py):X.moveTo(px,py)}X.closePath();
  const g=X.createLinearGradient(0,cy-ry,0,cb),sk=Shop.colors();g.addColorStop(0,sk[0]);g.addColorStop(1,sk[1]);X.fillStyle=g;X.fill();X.strokeStyle='rgba(255,248,225,.95)';X.lineWidth=1.5;X.stroke();
  X.fillStyle='rgba(255,255,255,.65)';X.beginPath();X.ellipse(x+(face?-1:1)*w*.45,cy-ry*.55,3,5,face?-.5:.5,0,7);X.fill();
  if(face){this.stick(x,cy,w,ry,1);const fy=cy-ry*.05;
   if(m=='fall'&&this.fall&&this.fall.t<FR_FALL.t){ // yeux ronds, bouche en O
    X.fillStyle='#3a2010';[-1,1].forEach(s=>{X.beginPath();X.ellipse(x+s*w*.32,fy-1,2.6,2.8,0,0,7);X.fill()});X.beginPath();X.ellipse(x,fy+5,2.2,2.8,0,0,7);X.fill()}
   else if(m=='confused'||this.turnT>=0){ // perplexe : un œil plissé, sourcils de travers, bouche ondulée, goutte de sueur
    X.fillStyle='#3a2010';X.beginPath();X.ellipse(x-w*.32,fy,1.9,3.6,0,0,7);X.fill();X.fillStyle='rgba(255,255,255,.9)';X.beginPath();X.ellipse(x-w*.32-.5,fy-1.5,.7,1.2,0,0,7);X.fill();
    X.strokeStyle='#3a2010';X.lineWidth=1.6;X.lineCap='round';X.beginPath();X.moveTo(x+w*.32-2.4,fy+.3);X.lineTo(x+w*.32+2.4,fy-.4);X.stroke();
    X.lineWidth=1.3;X.beginPath();X.moveTo(x-w*.32-3,fy-6.5);X.lineTo(x-w*.32+2.5,fy-8);X.moveTo(x+w*.32-2.5,fy-5.2);X.lineTo(x+w*.32+3,fy-4.4);X.stroke();
    X.beginPath();X.moveTo(x-3.5,fy+5);X.quadraticCurveTo(x-1.8,fy+3.4,x,fy+5);X.quadraticCurveTo(x+1.8,fy+6.6,x+3.5,fy+5);X.stroke();
    X.fillStyle='rgba(150,210,255,.9)';const dy=(T*3)%1*2;X.beginPath();X.moveTo(x+w*.95,cy-ry*.75+dy);X.quadraticCurveTo(x+w*.95+2.6,cy-ry*.45+dy,x+w*.95,cy-ry*.38+dy);X.quadraticCurveTo(x+w*.95-2.6,cy-ry*.45+dy,x+w*.95,cy-ry*.75+dy);X.fill();
    X.fillStyle='rgba(255,110,150,.55)';[-1,1].forEach(s=>{X.beginPath();X.arc(x+s*w*.62,fy+4,2.6,0,7);X.fill()})}
   else{const bl=(T%3.4)<.12;X.fillStyle='#3a2010';[-1,1].forEach(s=>{X.beginPath();X.ellipse(x+s*w*.32,fy,1.8,bl?.6:3.6,0,0,7);X.fill()});if(!bl){X.fillStyle='rgba(255,255,255,.9)';[-1,1].forEach(s=>{X.beginPath();X.ellipse(x+s*w*.32-.5,fy-1.5,.7,1.2,0,0,7);X.fill()})}
    X.strokeStyle='#3a2010';X.lineWidth=1.3;X.beginPath();X.arc(x,fy+3.5,3,.15*Math.PI,.85*Math.PI);X.stroke();X.fillStyle='rgba(255,110,150,.55)';[-1,1].forEach(s=>{X.beginPath();X.arc(x+s*w*.62,fy+4,2.6,0,7);X.fill()})}
   if(Jeu.sword>0||Jeu.metal||Cheat.sun){X.strokeStyle=Cheat.sun?'#ffd870':'#dfe6ee';X.lineWidth=3;X.beginPath();X.moveTo(x-w-2,cy+ry*.4);X.lineTo(x-w-9,cy-ry*.7);X.stroke()}}
  X.restore();this.headY=cy-ry-h*0},
 // le bâton noir de Lucifer (même tracé que Joueur.draw), côté droit de face, côté gauche de dos (caché derrière lui)
 stick(x,cy,w,ry,s){X.strokeStyle='#111';X.lineWidth=2.2;X.lineCap='round';X.beginPath();X.moveTo(x+s*w*.25,cy+ry*.15);X.lineTo(x+s*w*1.3,cy-ry*1.1);X.stroke();X.fillStyle='#111';
  poly([[x+s*(w*1.3-3),cy-ry*1.1+1],[x+s*(w*1.3+3),cy-ry*1.1-3],[x+s*w*1.6,cy-ry*1.45],[x+s*w*1.0,cy-ry*1.6]])},
 // ---------- chute d'arrivée ----------
 fallStart(){if(!this.lvl())return;this.luc='fall';this.fall={t:0,h:FR_FALL.h,sx:.88,sy:1.18,hit:0};Jeu.paused=1;drag=0;Joueur.path=[];
  try{Snd.tone(980,.9,'sine',.03,0,260,'s')}catch(e){}if(/[?&]fresque=1/.test(location.search))this.autoFresque=1},
 fallTick(dt){const f=this.fall;f.t+=dt;const F=FR_FALL;
  if(f.t<F.t){const u=f.t/F.t;f.h=F.h*(1-u*u);f.sx=.88;f.sy=1.18}
  else{if(!f.hit){f.hit=1;f.h=0;Weather.quake=.45;Snd.tone(70,.35,'sine',.25,0,40,'s');Snd.nz(.35,.18,500,0,1);Vib.p(60);
    const J=Joueur;for(let k=0;k<30;k++){const a=Math.random()*6.283,v=1.2+Math.random()*1.6;this.dust.push({x:J.x,y:J.y,z:2,vx:Math.cos(a)*v,vy:Math.sin(a)*v,vz:10+Math.random()*25,t:0,life:.8+Math.random()*.7,s:1.5+Math.random()*2.5})}}
   const u=(f.t-F.t)/F.squash;if(u<1){const e=Math.exp(-4*u)*Math.cos(u*9.5);f.sy=1-.38*e;f.sx=1+.3*e;f.h=0}else{f.sy=1;f.sx=1}
   if(f.t>F.t+F.squash+F.after){this.fall=null;this.luc='normal';Jeu.paused=0;Jeu.msg(tr(TP_LV.t1));if(this.autoFresque){this.autoFresque=0;this.start()}}}},
 // ---------- boucle : appelée à chaque image par Jeu.render ----------
 frame(dt){const s=this.s();this.dt=dt;
  if(this.fall||this.on){T+=dt;Weather.upd(dt)}
  if(this.fall)this.fallTick(dt);
  if(this.on)this.tick(dt);
  // feux qui s'allument, grille qui monte, retour au visage normal
  for(const c of ['r','g'])if(this.ign&&this.ign[c]!==undefined){this.ig[c]=Math.min(1,this.ig[c]+dt/FR_T.ignite)}else if(s.frLit&&!this.on)this.ig[c]=1;
  if(s.flame&&s.vestT<1){const was=s.vestT;s.vestT=Math.min(1,s.vestT+dt/FR_GATE_T);if(Math.random()<dt*14)Snd.nz(.08,.03,300+Math.random()*300,0,1);
   if(s.vestT>=1&&was<1){if(this.gate)Temple.block(this.gate,0);this.relink();const rm=Interieur.rooms.t1;if(rm)rm.exit=[FR_LADDER[1],FR_LADDER[2]];
    if(Zone.cur=='in_t1'&&!Carte.objs.some(o=>o.t=='link'))Carte.objs.push({t:'link',i:FR_LADDER[1]-.5,j:FR_LADDER[2]-.5,h:0,d:FR_LADDER[1]+FR_LADDER[2]+.2,bd:(x,y)=>Interieur.drawExit(x,y)});Snd.sfx('kill');Weather.quake=.3}}
  if(this.luc=='confused'&&!this.on){this.confT-=dt;if(this.confT<=0||Joueur.act)this.luc='normal'}
  for(const p of this.dust){p.t+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=Math.pow(.15,dt);p.vy*=Math.pow(.15,dt);p.z+=p.vz*dt;p.vz-=40*dt;if(p.z<1){p.z=1;p.vz=0}}this.dust=this.dust.filter(p=>p.t<p.life);
  for(const p of this.sparks){p.t+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;p.vz-=30*dt}this.sparks=this.sparks.filter(p=>p.t<1.2)},
 // après le rendu du monde (et le brouillard) : poussière de la chute, rayon de lumière, cœur des flammes, étincelles
 post(){if(Zone.cur!='in_t1'||!Temple.s)return;
  const zz=Z*Skills.zoom()*Boss.zm,cs=P(cam.x,cam.y);X.save();X.setTransform(DPR*zz,0,0,DPR*zz,DPR*(W/2-cs[0]*zz),DPR*(H/2-cs[1]*zz));
  if(this.fall){const J=Joueur,[x,y]=P(J.x,J.y),a=this.fall.t<FR_FALL.t?.22:Math.max(0,.22-(this.fall.t-FR_FALL.t)*.25),g=X.createLinearGradient(x,y-420,x,y);
   g.addColorStop(0,'rgba(255,235,190,0)');g.addColorStop(1,'rgba(255,225,170,'+a+')');X.globalCompositeOperation='lighter';X.fillStyle=g;X.beginPath();X.moveTo(x-10,y-420);X.lineTo(x+10,y-420);X.lineTo(x+26,y);X.lineTo(x-26,y);X.fill();X.globalCompositeOperation='source-over'}
  for(const p of this.dust){const [x,y]=P(p.x,p.y),a=Math.max(0,1-p.t/p.life)*.55;X.fillStyle='rgba(190,175,150,'+a+')';X.fillRect(Math.round(x-p.s/2),Math.round(y-p.z-p.s/2),Math.round(p.s),Math.round(p.s))}
  for(const j of FR_TORCH_J){const [a,b]=P(2-46/TP_WALL,j,46),fl=['#5a1404','#a8320a','#e8641a','#ff9a3a','#ffd27a','#fff6d8'];
   const g=X.createRadialGradient(a,b-22,0,a,b-22,34);g.addColorStop(0,'rgba(255,170,80,.35)');g.addColorStop(1,'rgba(255,140,60,0)');X.globalCompositeOperation='lighter';X.fillStyle=g;X.fillRect(a-34,b-56,68,68);
   X.globalCompositeOperation='source-over';this.flame(X,a,b-17,1.8,.85,fl,j)}
  X.globalCompositeOperation='lighter';
  for(const c of ['r','g']){const k=this.ig[c];if(k<=0)continue;const f=FR_FLAME[c],[x,y]=P(f.x,f.y),dim=this.s().flame&&this.s().flame!=c?.45:1,r=26*dim*(1+.08*Math.sin(T*13+f.y)),g=X.createRadialGradient(x,y-36,0,x,y-36,r);
   g.addColorStop(0,'rgba('+f.col+','+.55*k*dim+')');g.addColorStop(1,'rgba('+f.col+',0)');X.fillStyle=g;X.fillRect(x-r,y-36-r,r*2,r*2);
   if(this.flash&&this.flash[c]>0){const q=this.flash[c],R=120*q;const h=X.createRadialGradient(x,y-30,0,x,y-30,R);h.addColorStop(0,'rgba('+f.col+','+.6*q+')');h.addColorStop(1,'rgba('+f.col+',0)');X.fillStyle=h;X.fillRect(x-R,y-30-R,R*2,R*2)}}
  for(const p of this.sparks){const [x,y]=P(p.x,p.y),a=Math.max(0,1-p.t/1.2);X.fillStyle='rgba('+FR_FLAME[p.c].col+','+a+')';X.fillRect(Math.round(x),Math.round(y-p.z),2,2)}
  X.restore()},
 // ---------- la scène de la fresque ----------
 start(){if(this.on||this.fall||!this.lvl())return;const s=this.s();this.on=1;this.ending=0;Jeu.paused=1;drag=0;Panneaux.close();$('sagebtn').style.display='none';
  const J=Joueur;J.path=[];J.k=-1;this.flash={r:0,g:0};this.ign=null;this.txt=-1;this.rv=FR_PANELS.map(()=>0);this.gv=FR_GLYPH.map(()=>0);this.ge=0;this.view=null;
  this.motes=Array.from({length:70},()=>({x:Math.random(),y:Math.random(),v:.004+Math.random()*.01,ph:Math.random()*6.3,s:Math.random()<.25?2:1,a:.15+Math.random()*.4}));
  this.cw={x:cam.x,y:cam.y,z:Boss.zm||1,tw:null};
  document.body.classList.add('fr-on');const r=$('frq');r.style.display='block';$('frqskip').textContent=tr('Passer ▸');$('frqtx').innerHTML='';$('frqf').style.transition='none';$('frqf').style.opacity=0;$('frqc').style.opacity=0;$('frqbg').style.opacity=0;
  void r.offsetWidth;r.classList.add('lbon');this.resize();
  try{Snd.start&&Snd.start();if(Opt.mv>0&&this.track>=0)LevelMusic.play(this.track)}catch(e){}
  this.it=this.script();this.wait=null},
 resize(){const c=$('frqc'),w=Math.round(W*DPR),h=Math.round(H*DPR);if(c.width!==w||c.height!==h){c.width=w;c.height=h}},
 lbH(){return H*FR_LB},txH(){return H*(W<H?FR_TXH[0]:FR_TXH[1])},
 fade(o,d){const f=$('frqf');f.style.transition='opacity '+d+'s ease';f.style.opacity=o},
 tap(){if(this.ending)return;const d=this.dlg;if(d){if(d.shown<d.full.length)d.fast=1;else d.done=1;return}if(this.canTap&&typeof this.wait=='number')this.wait=Math.min(this.wait,.05)},
 skip(){if(!this.on||this.ending)return;this.ending=1;this.fade(1,.4);setTimeout(()=>{this.finish(1)},450)},
 finish(skipped){const s=this.s();s.fresco=1;s.frLit=1;this.ign=null;this.ig={r:1,g:1};this.plateOff();this.it=null;this.dlg=null;this.canTap=0;
  Boss.zm=1;cam.x=Joueur.x;cam.y=Joueur.y;this.turnT=-1;
  const J=Joueur;if(Math.hypot(J.x-FR_READ[0],J.y-FR_READ[1])>.2&&skipped){J.x=FR_READ[0];J.y=FR_READ[1];cam.x=J.x;cam.y=J.y}
  this.luc='confused';this.confT=2.5;$('sage').style.display='none';$('sagenx').style.display='none';
  const r=$('frq');r.classList.remove('lbon');this.fade(0,skipped?.6:.01);
  this.on=0;this.ending=0;document.body.classList.remove('fr-on');setTimeout(()=>{if(!this.on)r.style.display='none'},skipped?650:300);
  Jeu.paused=0;J.path=[];J.act=0;J.c=0;try{Temple.music()}catch(e){}},
 // déplacement de la caméra du monde : vers (x, y) avec le recul z, en d secondes (adouci au départ et à l'arrivée)
 camTo(x,y,z,d){const c=this.cw;c.tw={x0:c.x,y0:c.y,z0:c.z,x,y,z,t:0,d}},
 tickCam(dt){const c=this.cw,t=c.tw;if(t){t.t+=dt;const u=Math.min(1,t.t/t.d),e=u*u*(3-2*u);c.x=t.x0+(t.x-t.x0)*e;c.y=t.y0+(t.y-t.y0)*e;c.z=Math.exp(Math.log(t.z0)+(Math.log(t.z)-Math.log(t.z0))*e);if(u>=1)c.tw=null}
  cam.x=c.x;cam.y=c.y;Boss.zm=c.z},
 // cadrage : la caméra englobe des points écran (repère du monde) ; renvoie [case x, case y, recul]
 frame2(pts,mx){const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]),x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys),cx=(x0+x1)/2,cy=(y0+y1)/2,zb=Z*Skills.zoom();
  const z=Math.max(1,Math.min(mx||3,Math.min(W*.86/(x1-x0),H*(1-2*FR_LB)*.86/(y1-y0))/zb));
  // case dont la projection tombe sur (cx, cy) : on inverse P (le relief compris) par petites corrections
  const g=[FR_READ[0],FR_READ[1]],e=.05; // Newton avec jacobienne numérique (sur la pente du mur, y varie bien plus vite)
  for(let k=0;k<12;k++){const q=P(g[0],g[1]),fx=cx-q[0],fy=cy-q[1];if(Math.abs(fx)+Math.abs(fy)<.5)break;const a=P(g[0]+e,g[1]),b=P(g[0],g[1]+e),
   j11=(a[0]-q[0])/e,j21=(a[1]-q[1])/e,j12=(b[0]-q[0])/e,j22=(b[1]-q[1])/e,dt=j11*j22-j12*j21;if(Math.abs(dt)<1e-6)break;
   let di=(fx*j22-fy*j12)/dt,dj=(j11*fy-j21*fx)/dt;const m=Math.max(Math.abs(di),Math.abs(dj));if(m>1.5){di*=1.5/m;dj*=1.5/m}g[0]+=di;g[1]+=dj}
  return[g[0],g[1],z]},
 fresPts(){const [z0,z1]=FR_Z;return[this.wallPt(FR_J[0],z0),this.wallPt(FR_J[1],z0),this.wallPt(FR_J[0],z1),this.wallPt(FR_J[1],z1)]},
 lucPts(){const p=P(FR_READ[0],FR_READ[1]);return[[p[0]-16,p[1]+4],[p[0]+16,p[1]-46]]},
 flamePts(){return['r','g'].map(c=>{const p=P(FR_FLAME[c].x,FR_FLAME[c].y);return[p[0],p[1]-64]})},
 tick(dt){if(this.ending&&!this.it)return;
  for(let guard=0;guard<20&&this.it;guard++){const w=this.wait;if(typeof w=='number'){if((this.wait-=dt)>0)break}else if(typeof w=='function'&&!w())break;
   const r=this.it.next();if(r.done){this.it=null;break}this.wait=r.value;if(typeof r.value=='number')break}
  if(this.walk)Joueur.upd(dt);this.tickCam(dt);this.tickPlate(dt);this.tickDlg(dt);
  if(this.turnT>=0){this.turnT+=dt;if(this.turnT>=FR_T.turn){this.turnT=-1;this.luc='confused'}}
  for(const c of ['r','g'])if(this.flash[c]>0)this.flash[c]=Math.max(0,this.flash[c]-dt*1.6)},
 ignite(c){this.ign=this.ign||{};this.ign[c]=1;this.ig[c]=0;this.flash[c]=1;const f=FR_FLAME[c];
  Snd.nz(.7,.16,900,0,.8);Snd.tone(c=='r'?150:200,.6,'triangle',.06,0,c=='r'?300:400,'s');Snd.tone(c=='r'?440:587,1.6,'sine',.03,.15,0,'s');
  for(let k=0;k<22;k++)this.sparks.push({x:f.x,y:f.y,z:32,vx:(Math.random()-.5)*.7,vy:(Math.random()-.5)*.7,vz:30+Math.random()*50,t:0,c})},
 chime(k){try{const n=[0,3,5,7,10,12,15][k%7],f=293.66*Math.pow(2,n/12);Snd.tone(f*2,2.2,'sine',.035,0,0,'s');Snd.tone(f*3,1.8,'sine',.015,.08,0,'s');Snd.nz(.9,.04,160,0,.6)}catch(e){}},
 *script(){const J=Joueur,s=this.s();this.canTap=0;
  // 1. Lucifer va se placer devant la fresque ; la caméra l'accompagne
  this.walk=1;J.path=Carte.path(Math.floor(J.x),Math.floor(J.y),Math.floor(FR_READ[0]),Math.floor(FR_READ[1]));J.act=J.path.length?1:0;J.k=-1;
  this.camTo((J.x+FR_READ[0])/2,(J.y+FR_READ[1])/2,1.12,1.4);
  let w=0;yield()=>{w+=this.dt;return(!J.path.length&&!J.act)||w>5};this.walk=0;J.act=0;J.c=0;J.x=FR_READ[0];J.y=FR_READ[1];
  this.luc='back';yield .5;
  // 2. travelling lent vers la fresque, éclairée par ses deux torches
  {const [x,y,z]=this.frame2(this.fresPts().concat(this.lucPts()),3);this.camTo(x,y,z,FR_T.travel)}yield FR_T.travel+.8;
  // 3. on plonge dans la fresque : vue rapprochée, tout est encore dans l'ombre
  this.plateOn();yield FR_T.dive+.4;
  this.glideTo(FR_SLAB,0);this.canTap=1;yield FR_T.first;this.canTap=0;
  let par=-1;
  for(let b=0;b<FR_BEATS.length;b++){const [k,p]=FR_BEATS[b];
   if(p!==par&&par>=0)this.text(-1);
   this.glideTo(FR_PANELS[k],FR_T.glide);yield FR_T.glide*.55;
   this.reveal(k);this.chime(b);yield .45;
   if(p!==par){par=p;this.text(p)}
   this.canTap=1;yield FR_T.reveal+FR_T.hold-.45;this.canTap=0}
  // 4. on recule : la fresque entière, la frise s'illumine ; un instant de silence
  this.glideTo(FR_SLAB,FR_T.full);this.ge=.001;yield FR_T.full;this.canTap=1;yield FR_T.silence;this.canTap=0;
  this.text(-1);yield 1.2;
  // 5. fondu au noir ; on revient dans la salle, plongée dans le noir
  this.fade(1,FR_T.black);yield FR_T.black+.3;this.plateOff();
  {const [x,y,z]=this.frame2(this.fresPts().concat(this.lucPts(),this.flamePts()),1.6);this.cw.tw=null;this.cw.x=x;this.cw.y=y;this.cw.z=z}
  if(!s.frLit){this.ig={r:0,g:0}}
  this.fade(0,FR_T.unblack);yield FR_T.unblack+.4;
  // 6. un flambeau rouge, puis un vert, s'allument
  if(!s.frLit){this.ignite('r');yield 1.4;this.ignite('g');yield 1.6;s.frLit=1}else yield .8;
  // 7. la caméra revient ; Lucifer se retourne, perplexe
  this.camTo(J.x,J.y,1,FR_T.back);yield FR_T.back+.2;
  this.turnT=0;Snd.tone(520,.12,'sine',.05,0,760,'s');yield FR_T.turn+.25;
  if(!s.flame)yield*this.say(FR_LINE);else yield 1; // déjà choisi : rien à se demander
  $('frq').classList.remove('lbon');yield .9;
  this.finish(0)},
 // ---------- vue rapprochée de la fresque ----------
 plateOn(){this.plate=1;this.resize();this.view=this.fit(FR_SLAB);this.view.s*=.92;this.vw=null;$('frqc').style.opacity=1;$('frqbg').style.opacity=1},
 plateOff(){this.plate=0;$('frqc').style.opacity=0;$('frqbg').style.opacity=0;this.text(-1)},
 fit(r){const lb=this.lbH(),top=lb+10,bot=H-lb-this.txH(),aw=W*.94,ah=Math.max(60,bot-top),s=Math.min(aw/r[2],ah/r[3]);return{cx:r[0]+r[2]/2,cy:r[1]+r[3]/2,s,oy:(top+bot)/2}},
 glideTo(r,d){const v=this.view,t=this.fit(r);if(!d||!v){this.view=t;this.vw=null;return}this.vw={a:{...v},b:t,t:0,d}},
 reveal(k){this.rk=k;this.rvT=this.rvT||[];this.rvT[k]=0},
 tickPlate(dt){if(!this.plate||!this.view)return;const v=this.vw;
  if(v){v.t+=dt;const u=Math.min(1,v.t/v.d),e=u<.5?4*u*u*u:1-Math.pow(-2*u+2,3)/2;const a=v.a,b=v.b;this.view={cx:a.cx+(b.cx-a.cx)*e,cy:a.cy+(b.cy-a.cy)*e,s:Math.exp(Math.log(a.s)+(Math.log(b.s)-Math.log(a.s))*e),oy:a.oy+(b.oy-a.oy)*e};if(u>=1)this.vw=null}
  else this.view.s*=1+dt*.007; // poussée très lente pendant la lecture
  if(this.rvT)for(let k=0;k<this.rvT.length;k++)if(this.rvT[k]!==undefined){this.rvT[k]+=dt;this.rv[k]=Math.min(1,this.rvT[k]/FR_T.reveal);this.gv[k]=Math.max(0,Math.min(1,(this.rvT[k]-.6)/1.4))}
  if(this.ge>0)this.ge=Math.min(1,this.ge+dt/2.5);
  for(const m of this.motes){m.y+=m.v*dt*.6;m.x+=Math.sin(T*.4+m.ph)*.0015;if(m.y>1.02){m.y=-.02;m.x=Math.random()}}
  this.drawPlate()},
 clampV(v){const I=this.img,iw=I.naturalWidth||1344,ih=I.naturalHeight||756,hw=W/2/v.s,top=(v.oy)/v.s,bot=(H-v.oy)/v.s,o=Object.assign({},v);
  o.cx=iw>2*hw?Math.min(iw-hw,Math.max(hw,v.cx)):iw/2;if(ih>top+bot)o.cy=Math.min(ih-bot,Math.max(top,v.cy));return o},
 drawPlate(){const c=$('frqc'),q=c.getContext('2d'),v=this.clampV(this.view),im=this.img;if(!im.complete||!this.dark)return;const k=DPR;
  q.setTransform(k,0,0,k,0,0);q.globalCompositeOperation='source-over';q.globalAlpha=1;q.fillStyle='#060508';q.fillRect(0,0,W,H);
  const ox=W/2-v.cx*v.s,oy=v.oy-v.cy*v.s;q.setTransform(k*v.s,0,0,k*v.s,k*ox,k*oy);q.imageSmoothingEnabled=true;q.imageSmoothingQuality='high';
  // la pierre du mur continue au-dessus et au-dessous de l'image (rangées de pierres de l'image répétées)
  {const iw=this.dark.width,ih=this.dark.height,top=-oy/v.s,bot=(H-oy)/v.s;for(let y=-110;y+110>top;y-=110)q.drawImage(this.dark,0,0,iw,110,0,y,iw,110);for(let y=ih;y<bot;y+=110)q.drawImage(this.dark,0,ih-116,iw,110,0,y,iw,110)}
  q.drawImage(this.dark,0,0);
  // lumière des torches sur la pierre (vacille)
  const f1=.8+.2*Math.sin(T*7.1)*Math.sin(T*2.3+.4),f2=.8+.2*Math.sin(T*6.3+2)*Math.sin(T*2.9);q.globalCompositeOperation='lighter';
  for(const [x,y,f] of [[18,330,f1],[1326,330,f2]]){const g=q.createRadialGradient(x,y,0,x,y,760);g.addColorStop(0,'rgba(255,150,70,'+.3*f+')');g.addColorStop(.5,'rgba(200,100,40,'+.1*f+')');g.addColorStop(1,'rgba(0,0,0,0)');q.fillStyle=g;q.fillRect(x-760,y-760,1520,1520)}
  q.globalCompositeOperation='source-over';
  // panneaux dévoilés : la lumière passe de gauche à droite
  const draw=(x,y,w,h,r)=>{if(r<=0)return;const e=1-(1-r)*(1-r),rw=w*e*1.25;q.save();q.beginPath();q.rect(x,y,Math.min(w,rw),h);q.clip();q.globalAlpha=Math.min(1,r*1.6);q.drawImage(im,0,0);q.restore();
   if(rw<w+50){q.save();q.beginPath();q.rect(x,y,w,h);q.clip();q.globalAlpha=.35;q.beginPath();q.rect(x+rw,y,40,h);q.clip();q.drawImage(im,0,0);q.restore();
    q.save();q.beginPath();q.rect(x,y,w,h);q.clip();const ex=x+rw,g=q.createLinearGradient(ex-50,0,ex+30,0);g.addColorStop(0,'rgba(255,200,120,0)');g.addColorStop(.65,'rgba(255,215,150,'+.4*(1-r)+')');g.addColorStop(1,'rgba(255,200,120,0)');q.globalCompositeOperation='lighter';q.fillStyle=g;q.fillRect(ex-50,y,80,h);q.restore()}};
  FR_PANELS.forEach((p,k)=>draw(p[0],p[1],p[2],p[3],this.rv[k]));
  FR_GLYPH.forEach((g,k)=>draw(g[0],FR_GLYPH_Y[0],g[1]-g[0],FR_GLYPH_Y[1]-FR_GLYPH_Y[0],Math.max(this.gv[k],this.ge)));
  if(this.ge>0){for(const [a,b] of FR_GLYPH_END)draw(a,FR_GLYPH_Y[0],b-a,FR_GLYPH_Y[1]-FR_GLYPH_Y[0],this.ge);
   // la frise s'éclaire d'un reflet doré qui la parcourt
   const sx=55+1240*Math.min(1,this.ge*1.1),g=q.createLinearGradient(sx-120,0,sx+40,0);g.addColorStop(0,'rgba(255,210,120,0)');g.addColorStop(.75,'rgba(255,220,150,'+.35*(1-this.ge*.6)+')');g.addColorStop(1,'rgba(255,210,120,0)');
   q.globalCompositeOperation='lighter';q.fillStyle=g;q.fillRect(sx-120,FR_GLYPH_Y[0],160,FR_GLYPH_Y[1]-FR_GLYPH_Y[0]);q.globalCompositeOperation='source-over'}
  // lueurs vivantes (feu du dragon, champignons de l'arche)
  q.globalCompositeOperation='lighter';for(const [x,y,r,col,p] of FR_GLOWS){const a=this.rv[p];if(a<=0)continue;const fl=.6+.4*Math.sin(T*(p==6?2.2:9)+x)*Math.sin(T*(p==6?1.3:5.3)+y),R=r*(1+.1*fl);
   const g=q.createRadialGradient(x,y,0,x,y,R);g.addColorStop(0,'rgba('+col+','+.32*a*fl+')');g.addColorStop(1,'rgba('+col+',0)');q.fillStyle=g;q.fillRect(x-R,y-R,R*2,R*2)}
  // chaleur des torches sur les peintures (teinte chaude qui respire)
  q.globalCompositeOperation='multiply';q.fillStyle='rgb(255,'+Math.round(232+12*f1)+','+Math.round(200+16*f2)+')';q.fillRect(FR_SLAB[0],FR_SLAB[1],FR_SLAB[2],FR_SLAB[3]);
  q.globalCompositeOperation='source-over';
  // torches de part et d'autre de la dalle
  for(const [x,sd] of [[24,1.3],[1320,4.1]]){q.fillStyle='#1a1416';q.fillRect(x-6,322,12,28);q.fillStyle='#2c2226';q.fillRect(x-10,318,20,6);this.flame(q,x,316,4.2,1.25,['#5a1404','#a8320a','#e8641a','#ff9a3a','#ffd27a','#fff6d8'],sd)}
  // écran : poussière qui flotte dans la lumière, rayon oblique, vignette
  q.setTransform(k,0,0,k,0,0);q.globalCompositeOperation='lighter';
  {const L=Math.hypot(W,H),bw=Math.max(W,H)*.22;q.save();q.translate(W*.1+Math.sin(T*.15)*W*.03,-10);q.rotate(-Math.atan2(W*.45,H));
   const g=q.createLinearGradient(-bw/2,0,bw/2,0);g.addColorStop(0,'rgba(255,220,170,0)');g.addColorStop(.5,'rgba(255,220,170,.055)');g.addColorStop(1,'rgba(255,220,170,0)');
   const h=q.createLinearGradient(0,0,0,L);q.fillStyle=g;q.fillRect(-bw/2,0,bw,L*.9);q.restore()}
  for(const m of this.motes){const a=m.a*(.55+.45*Math.sin(T*1.7+m.ph));q.fillStyle='rgba(255,226,180,'+a+')';q.fillRect(Math.round(m.x*W),Math.round(m.y*H),m.s,m.s)}
  q.globalCompositeOperation='source-over';const R=Math.max(W,H),vg=q.createRadialGradient(W/2,v.oy,R*.28,W/2,v.oy,R*.78);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(0,0,0,.72)');q.fillStyle=vg;q.fillRect(0,0,W,H)},
 // texte : les mots apparaissent un à un, doucement
 text(p){const el=$('frqtx');if(p<0){el.style.opacity=0;this.txt=-1;return}this.txt=p;el.style.transition='none';el.style.opacity=1;
  const words=tr(FR_TXT[p]).split(' ');el.innerHTML='<span class="orn">✦ ❦ ✦</span>'+words.map((w,i)=>'<span class="w'+(i==0&&p==0?' dc':'')+'">'+w.replace(/&/g,'&amp;').replace(/</g,'&lt;')+'</span>').join(' ');
  void el.offsetWidth;el.style.transition='opacity .9s ease';el.querySelectorAll('.w').forEach((s,i)=>setTimeout(()=>{if(this.txt===p)s.classList.add('on')},120+i*110))},
 // réplique de Lucifer dans la bulle du jeu (machine à écrire, pauses sur les points de suspension)
 *say(line){const full=tr(line);this.dlg={full,shown:0,fast:0,done:0,bn:-1};$('sagech').innerHTML='';$('sagenx').style.display='none';$('sage').style.display='block';this.paintDlg();
  let t=0;yield()=>{t+=this.dt;return this.dlg.done||(this.dlg.shown>=full.length&&t>full.length/9+2.6)};this.dlg=null;$('sage').style.display='none';$('sagenx').style.display='none'},
 paintDlg(){const d=this.dlg,n=Math.floor(d.shown);$('sagetx').innerHTML='<b>Lucifer</b><br>'+d.full.slice(0,n)+'<span style="visibility:hidden">'+d.full.slice(n)+'</span>'},
 tickDlg(dt){const d=this.dlg;if(!d)return;if(d.shown<d.full.length){const ch=d.full[Math.floor(d.shown)]||'',sp=d.fast?TYPE_FAST_CPS:ch=='.'?5:11;d.shown=Math.min(d.full.length,d.shown+dt*sp);this.paintDlg();
   const n=Math.floor(d.shown);if(n!==d.bn){d.bn=n;if(/[^\s.]/.test(d.full[n-1]||''))Snd.blip()}if(d.shown>=d.full.length)$('sagenx').style.display='block'}
  const el=$('sage'),zz=Z*Skills.zoom()*Boss.zm,cs=P(cam.x,cam.y),sp=P(Joueur.x,Joueur.y),sx=W/2+(sp[0]-cs[0])*zz,sy=H/2+(sp[1]-cs[1]-44)*zz,bw=el.offsetWidth,bh=el.offsetHeight,top0=Math.max(BUB_TOP_MIN,this.lbH()+8);
  const left=Math.min(Math.max(sx-bw/2,BUB_MARGIN),W-bw-BUB_MARGIN),top=Math.max(sy-bh-BUB_TAIL,top0);el.style.left=left+'px';el.style.top=top+'px';el.style.setProperty('--tx',Math.min(Math.max(sx-left,20),bw-20)+'px')}};
Fr.hook();
addEventListener('resize',()=>{if(Fr.on&&Fr.plate){Fr.resize();if(Fr.view){const r=Fr.vw?Fr.vw.b:null;Fr.view=Object.assign(Fr.view,{oy:Fr.fit(FR_SLAB).oy})}}});
