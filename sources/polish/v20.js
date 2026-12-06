/* ===== RENCONTRES, GRIMOIRE ILLUSTRÉ, BOSS DU GRIFFON, MANETTE, FLUIDITÉ (v20) ===== */
// Texte en 5 langues : français, anglais, espagnol, russe, espéranto
const G5=(f,e,s,r,o)=>[f,e,s,r,o][LANG]||e||f;
// Ce que le joueur a déjà rencontré (ennemis, boss, PNJ) : gardé d'une partie à l'autre
const Seen={k:'foretVus',d:null,
 load(){if(!this.d){try{this.d=JSON.parse(localStorage.getItem(this.k)||'{}')||{}}catch(e){this.d={}}}return this.d},
 has(id){return!!this.load()[id]},
 mark(id){const d=this.load();if(d[id])return;d[id]=1;try{localStorage.setItem(this.k,JSON.stringify(d))}catch(e){}},
 // boss : on note la rencontre dès que le combat est en cours
 watch(){if(typeof Boss!='undefined'&&Boss.on&&Boss.ph!='off')this.mark('b:sylv');const q=typeof Quete!='undefined'&&Quete.s;
  if(q&&(q.ph=='eaglets'||q.ph=='steal'||q.ph=='silence'))this.mark('b:eag');if(q&&q.ph=='griffon')this.mark('b:grif')}};
const doneLvl=L=>{let n=1;try{n=Math.max(1,+localStorage.getItem(Unlock.KEY)||1)}catch(e){}return n>L||Unlock.all()}; // niveau L (1 = premier) terminé

/* --- Vignettes : le même dessin que dans le jeu, recopié dans une petite image --- */
const THUMB={};
const thumbOf=(key,draw,zoom=1.6,lock=0)=>{const id=key+(lock?'_l':'');if(THUMB[id])return THUMB[id];
 const c=document.createElement('canvas');c.width=THUMB_W;c.height=THUMB_H;const old=X,ox=THUMB_W/2,oy=THUMB_GROUND;let ok=1;
 try{X=c.getContext('2d');X.imageSmoothingEnabled=false;X.setTransform(zoom,0,0,zoom,ox*(1-zoom),oy*(1-zoom));draw(ox,oy)}catch(e){ok=0}finally{X=old}
 if(lock){const g=c.getContext('2d');g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-in';g.fillStyle='rgba(18,10,6,.92)';g.fillRect(0,0,c.width,c.height)}
 const u=c.toDataURL();if(ok&&c.getContext('2d').getImageData(0,0,c.width,c.height).data.some((v,i)=>i%4==3&&v>0))THUMB[id]=u;return u};
const gobPic=(k,sc)=>(x,y)=>{const g=GOB[k];if(!g||!g.im.complete)throw 0;const w=g.w*sc,h=g.h*sc;X.drawImage(g.im,x-w/2,y+2-h,w,h)};
const farmPic=id=>(x,y)=>{if(!PL_SHEET.complete)throw 0;X.drawImage(PL_SHEET,0,PL_SPR_ROW[id]*PL_SPR_H,PL_SPR_W,PL_SPR_H,x-PL_SPR_W/2,y-PL_SPR_FEET,PL_SPR_W,PL_SPR_H)};

/* --- Les PNJ : [clé, niveau, nom ×5, description ×5, dessin, zoom, identifiants de rencontre] --- */
const NPCS=[
 ['sage',1,["Le sage","The sage","El sabio","Мудрец","La saĝulo"],
  ["Un vieil ermite qui veille sur le cimetière de la chapelle. Il n'apparaît qu'à ceux qui ont tout exploré et confie le premier éclat de la Lanterne.","An old hermit who watches over the chapel graveyard. He only appears to those who have explored everything, and hands over the Lantern's first fragment.","Un viejo ermitaño que vela por el cementerio de la capilla. Solo se aparece a quien lo ha explorado todo y entrega el primer fragmento de la Linterna.","Старый отшельник, охраняющий кладбище у часовни. Он является лишь тем, кто всё исследовал, и отдаёт первый осколок Фонаря.","Maljuna ermito kiu gardas la tombejon de la kapelo. Li aperas nur al tiuj kiuj esploris ĉion, kaj transdonas la unuan spliton de la Lanterno."],
  (x,y)=>{const im=Sage.img;if(!im.complete||!im.naturalWidth)throw 0;const h=SAGE_DRAW_H,w=h*im.naturalWidth/im.naturalHeight;X.drawImage(im,x-w/2,y-h,w,h)},1.6,['n:sage']],
 ['farmer',3,["Le fermier","The farmer","El granjero","Фермер","La farmisto"],
  ["Il garde la ferme des plaines silencieuses et tend des pièges à loups dans les hautes herbes. Il prête sa pelle à qui veut chercher le cœur enterré.","He keeps the farm of the silent plains and sets wolf traps in the tall grass. He lends his shovel to anyone willing to look for the buried heart.","Cuida la granja de las llanuras silenciosas y pone cepos en la hierba alta. Presta su pala a quien quiera buscar el corazón enterrado.","Он держит ферму на безмолвных равнинах и ставит волчьи капканы в высокой траве. Одалживает лопату тому, кто ищет зарытое сердце.","Li gardas la bienon de la silentaj ebenaĵoj kaj metas lupokaptilojn en la altaj herboj. Li pruntedonas sian ŝovelilon al kiu volas serĉi la enterigitan koron."],farmPic('farmer'),1.15,['n:farmer']],
 ['wife',3,["La fermière","The farmer's wife","La granjera","Жена фермера","La farmistino"],
  ["Elle n'ose plus sortir depuis que la nuit ne finit plus. Elle entend des pas dans les blés et des craquements dans les murs.","She hasn't dared go out since the night stopped ending. She hears footsteps in the wheat and creaking in the walls.","No se atreve a salir desde que la noche no termina. Oye pasos en el trigo y crujidos en las paredes.","Она боится выходить с тех пор, как ночь перестала кончаться. Слышит шаги в пшенице и треск в стенах.","Ŝi ne plu kuraĝas eliri de kiam la nokto ne plu finiĝas. Ŝi aŭdas paŝojn en la tritiko kaj kraketojn en la muroj."],farmPic('wife'),1.15,['n:wife']],
 ['son',3,["Le fils","The son","El hijo","Сын","La filo"],
  ["Il sent les présences autour de la ferme, même les yeux fermés. Pour lui, les ombres ont surtout peur du noir.","He senses presences around the farm, even with his eyes closed. To him, the shadows are mostly afraid of the dark.","Siente las presencias alrededor de la granja, incluso con los ojos cerrados. Para él, las sombras sobre todo temen la oscuridad.","Он чувствует присутствие вокруг фермы даже с закрытыми глазами. Ему кажется, что тени сами боятся темноты.","Li sentas la ĉeestojn ĉirkaŭ la bieno, eĉ kun fermitaj okuloj. Laŭ li, la ombroj ĉefe timas la mallumon."],farmPic('son'),1.25,['n:son']],
 ['dog',3,["Le chien","The dog","El perro","Пёс","La hundo"],
  ["Il court dans la cour et aboie après tout ce qui bouge. Il garde la ferme mieux que les pièges.","He runs around the yard and barks at anything that moves. He guards the farm better than the traps.","Corre por el patio y ladra a todo lo que se mueve. Guarda la granja mejor que los cepos.","Он носится по двору и лает на всё, что движется. Охраняет ферму лучше капканов.","Li kuras en la korto kaj bojas al ĉio kio moviĝas. Li gardas la bienon pli bone ol la kaptiloj."],farmPic('dog'),1.4,['n:dog']],
 ['kogo',5,["Kogo, le petit gobelin","Kogo, the little goblin","Kogo, el pequeño duende","Кого, маленький гоблин","Kogo, la eta gobleno"],
  ["Malade, il garde le lit dans les Mines vertes. Il prête sa pioche, puis son bâton magique à qui lui rapporte la boule de son grand-père. On le revoit plus tard sur son nuage.","Sick, he stays in bed in the Green Mines. He lends his pickaxe, then his magic staff, to whoever brings back his grandfather's ball. He comes back later on his cloud.","Enfermo, guarda cama en las Minas verdes. Presta su pico y luego su bastón mágico a quien le traiga la bola de su abuelo. Vuelve más tarde en su nube.","Больной, он лежит в постели в Зелёных шахтах. Одалживает кирку, а затем волшебный посох тому, кто вернёт шар его деда. Позже он прилетает на облаке.","Malsana, li kuŝas en la lito en la Verdaj Minejoj. Li pruntedonas sian pioĉon, poste sian magian bastonon, al kiu reportas la globon de lia avo. Li revenas poste sur sia nubo."],
  (x,y)=>Quete.drawKogo(x,y,1,'stand'),1.3,['n:kogo']],
 ['roi',5,["Le roi gobelin","The goblin king","El rey duende","Король гоблинов","La goblena reĝo"],
  ["Il règne sur Kräkfosskreux depuis sa salle du trône. Lui seul peut lever la porte de pierre qui mène à la Cime de l'aigle.","He rules Kräkfosskreux from his throne room. Only he can raise the stone door leading to the Eagle's Peak.","Reina sobre Kräkfosskreux desde su sala del trono. Solo él puede alzar la puerta de piedra que lleva a la Cima del águila.","Он правит Кракфосскрёйцем из тронного зала. Только он может поднять каменную дверь к Орлиной вершине.","Li reĝas super Kräkfosskreux el sia tronĉambro. Nur li povas levi la ŝtonan pordon kiu kondukas al la Pinto de la aglo."],gobPic('c',.5),1.3,['n:Le roi gobelin']],
 ['marchand',5,["Le marchand","The merchant","El mercader","Торговец","La komercisto"],
  ["Son étal déborde de couleurs pour la guimauve, de cœurs et de lanternes. Il ne se remet pas d'avoir perdu une chèvre à cause du griffon.","His stall overflows with colours for the marshmallow, hearts and lanterns. He hasn't got over losing a goat to the griffin.","Su puesto rebosa de colores para el malvavisco, corazones y linternas. No se repone de haber perdido una cabra por culpa del grifo.","Его прилавок полон красок для зефирки, сердец и фонарей. Он никак не оправится от того, что грифон утащил его козу.","Lia budo superfluas de koloroj por la marŝmalo, koroj kaj lanternoj. Li ne resaniĝas de la perdo de kapro pro la grifo."],gobPic('m',.5),1.3,['n:Le marchand']],
 ['forge',5,["La forgeronne","The blacksmith","La herrera","Кузнечиха","La forĝistino"],
  ["Contre des pièces, elle forge une lame qui ne se brise pas au premier coup. Elle connaît le point faible du griffon.","For coins she forges a blade that doesn't break at the first blow. She knows the griffin's weak spot.","A cambio de monedas forja una hoja que no se rompe al primer golpe. Conoce el punto débil del grifo.","За монеты она куёт клинок, который не ломается с первого удара. Она знает слабое место грифона.","Kontraŭ moneroj ŝi forĝas klingon kiu ne rompiĝas je la unua bato. Ŝi konas la malfortan punkton de la grifo."],gobPic('f',.52),1.3,['n:La forgeronne']],
 ['granny',5,["La grand-mère","The grandmother","La abuela","Бабушка","La avino"],
  ["Elle veille sur le petit malade et se souvient du temps où la porte de pierre restait ouverte.","She watches over the sick little one and remembers the days when the stone door stayed open.","Cuida del pequeño enfermo y recuerda los tiempos en que la puerta de piedra seguía abierta.","Она ухаживает за больным малышом и помнит времена, когда каменная дверь была открыта.","Ŝi zorgas pri la malsana etulo kaj memoras la tempon kiam la ŝtona pordo restis malfermita."],gobPic('f',.52),1.3,['n:La grand-mère']],
 ['miners',5,["Les mineurs","The miners","Los mineros","Шахтёры","La ministoj"],
  ["Ils piochent sans relâche dans les Mines vertes. Selon eux, les rochers repoussent chaque nuit.","They dig tirelessly in the Green Mines. According to them, the rocks grow back every night.","Pican sin descanso en las Minas verdes. Según ellos, las rocas vuelven a crecer cada noche.","Они без устали долбят Зелёные шахты. По их словам, камни отрастают каждую ночь.","Ili senlace pioĉas en la Verdaj Minejoj. Laŭ ili, la rokoj rekreskas ĉiunokte."],gobPic('m',.5),1.3,['n:Un mineur','n:Une mineuse','n:Le vieux mineur']],
 ['guards',5,["Les gardes royaux","The royal guards","Los guardias reales","Королевская стража","La reĝaj gardistoj"],
  ["Ils montent la garde devant le roi et ne laissent passer personne vers la Cime de l'aigle sans sa permission.","They stand guard before the king and let no one through to the Eagle's Peak without his permission.","Montan guardia ante el rey y no dejan pasar a nadie hacia la Cima del águila sin su permiso.","Они охраняют короля и никого не пропускают к Орлиной вершине без его разрешения.","Ili gardostaras antaŭ la reĝo kaj lasas neniun pasi al la Pinto de la aglo sen lia permeso."],gobPic('m',.5),1.3,['n:Un garde royal']],
 ['bucheron',7,["Le bûcheron","The woodcutter","El leñador","Дровосек","La arbohakisto"],
  ["Il plante lui-même les files d'arbres du bosquet pour qu'on s'y perde. Quand une file se referme, il conseille de chercher l'ouverture.","He plants the grove's rows of trees himself so that people get lost. When a row closes, he advises looking for the gap.","Él mismo planta las hileras de árboles de la arboleda para que la gente se pierda. Cuando una hilera se cierra, aconseja buscar la abertura.","Он сам сажает ряды деревьев в роще, чтобы в них плутали. Когда ряд смыкается, он советует искать проход.","Li mem plantas la vicojn de arboj de la bosko por ke oni perdiĝu en ili. Kiam vico fermiĝas, li konsilas serĉi la aperturon."],gobPic('m',.5),1.3,['n:Le bûcheron']],
 ['bocaux',7,["La vieille aux bocaux","The old jar woman","La anciana de los tarros","Старушка с банками","La maljunulino kun vazoj"],
  ["Ses bocaux de lucioles éclairent sa maison toute la nuit. Elle se souvient qu'autrefois, quelqu'un vivait dans le château.","Her jars of fireflies light her house all night. She remembers that someone once lived in the castle.","Sus tarros de luciérnagas iluminan su casa toda la noche. Recuerda que antaño alguien vivía en el castillo.","Её банки со светлячками освещают дом всю ночь. Она помнит, что когда-то в замке кто-то жил.","Ŝiaj vazoj de lampiroj lumigas ŝian domon la tutan nokton. Ŝi memoras ke iam iu loĝis en la kastelo."],gobPic('f',.52),1.3,['n:La vieille aux bocaux']],
 ['pecheur',7,["Le pêcheur","The fisherman","El pescador","Рыбак","La fiŝkaptisto"],
  ["Il connaît les étangs par cœur : l'eau claire se traverse, l'eau noire t'avale.","He knows the ponds by heart: clear water can be crossed, black water swallows you.","Conoce los estanques de memoria: el agua clara se cruza, el agua negra te traga.","Он знает пруды наизусть: прозрачную воду можно перейти, чёрная вода тебя проглотит.","Li konas la lagetojn parkere: la klara akvo estas trairebla, la nigra akvo englutas vin."],gobPic('m',.5),1.3,['n:Le pêcheur']],
 ['passeur',7,["Le passeur","The ferryman","El barquero","Перевозчик","La pramisto"],
  ["Il connaît le seul chemin qui sort du bosquet : le chemin violet, au sud-est. Il prévient : sans lumière, on ne va pas loin.","He knows the only path out of the grove: the violet path to the south-east. He warns: without light, you won't get far.","Conoce el único camino que sale de la arboleda: el camino violeta, al sureste. Avisa: sin luz no se llega lejos.","Он знает единственный путь из рощи — фиолетовую тропу на юго-востоке. И предупреждает: без света далеко не уйдёшь.","Li konas la solan vojon kiu eliras el la bosko: la violan vojon sudoriente. Li avertas: sen lumo oni ne iras malproksimen."],gobPic('m',.5),1.3,['n:Le passeur']]];
const npcMet=n=>n[6].some(id=>Seen.has(id))||doneLvl(n[1]);

/* --- Les boss du Grimoire --- */
// les sprites du griffon se chargent à la demande : on les précharge pour les vignettes du grimoire
const grifReady=()=>{if(!Quete.gim){Quete.gim=new Image();Quete.gim.onload=()=>{if($('bag').style.display=='flex'&&Bag.tab=='enn')Bag.show('enn')};Quete.gim.src=GRIF_DATA.img}if(!Quete.gim.complete)throw 0;return 1};
const BOSSES=[
 ['sylv',3,["Sylvestris","Sylvestris","Sylvestris","Сильвестрис","Sylvestris"],
  ["L'arbre gardien de la clairière des plaines. Il dort sous l'écorce jusqu'à ce qu'un intrus franchisse la barrière, puis frappe de ses racines, en trois actes.","The guardian tree of the plains clearing. It sleeps under its bark until an intruder crosses the barrier, then strikes with its roots, in three acts.","El árbol guardián del claro de las llanuras. Duerme bajo la corteza hasta que un intruso cruza la barrera, y luego golpea con sus raíces, en tres actos.","Дерево-страж поляны на равнинах. Оно спит под корой, пока чужак не пересечёт ограду, а затем бьёт корнями — в три акта.","La gardanta arbo de la maldensejo de la ebenaĵoj. Ĝi dormas sub la ŝelo ĝis entrudulo transpasas la barilon, poste frapas per siaj radikoj, en tri aktoj."],
  (x,y)=>Boss.drawOak(x,y,1,0,0),.62,'b:sylv'],
 ['eag',5,["Les petits griffons","The griffin chicks","Los grifos pequeños","Грифонята","La grifidoj"],
  ["Deux petits griffons qui sautent hors du nid pour défendre leur mère. Maladroits, mais vifs.","Two griffin chicks that leap out of the nest to defend their mother. Clumsy, but quick.","Dos grifos pequeños que saltan del nido para defender a su madre. Torpes, pero rápidos.","Два грифонёнка выпрыгивают из гнезда, защищая мать. Неуклюжие, но быстрые.","Du grifidoj kiuj saltas el la nesto por defendi sian patrinon. Mallertaj, sed viglaj."],
  (x,y)=>grifReady()&&Quete.drawEaglet({alt:0,st:'perch',hurt:0,tt:0,x:0,y:0,vx:1,vy:0,fl:0,n:0},x,y),1.2,'b:eag'],
 ['grif',5,["Le griffon","The griffin","El grifo","Грифон","La grifo"],
  ["Moitié lion, moitié aigle, il garde le cristal de la Lanterne au sommet de la Cime de l'aigle. Il bondit sur sa proie : esquive-le, puis frappe tant qu'il est étourdi.","Half lion, half eagle, it guards the Lantern's crystal atop the Eagle's Peak. It pounces on its prey: dodge it, then strike while it is stunned.","Mitad león, mitad águila, guarda el cristal de la Linterna en lo alto de la Cima del águila. Se abalanza sobre su presa: esquívalo y golpea mientras esté aturdido.","Наполовину лев, наполовину орёл, он стережёт кристалл Фонаря на Орлиной вершине. Бросается на добычу: увернись и бей, пока он оглушён.","Duone leono, duone aglo, ĝi gardas la kristalon de la Lanterno sur la Pinto de la aglo. Ĝi saltas sur sian predon: evitu ĝin, poste frapu dum ĝi estas svenigita."],
  (x,y)=>grifReady()&&Quete.drawGriffon({alt:0,st:'perch',hurt:0,tt:0,x:0,y:0,vx:1,vy:0,fl:0,n:0},x,y),.62,'b:grif']];
const bossMet=b=>Seen.has(b[6])||doneLvl(b[1]);

/* --- Cartes du Grimoire : vignette à gauche, nom en jaune, niveau, deux ou trois lignes --- */
const lvTag=l=>G5('Niv.','Lv.','Niv.','Ур.','Niv.')+' '+l;
const pcard=(img,name,lvl,desc,lock)=>'<div class="ec'+(lock?' lk':'')+'"><span class="ei"><img alt="" src="'+img+'"></span><span class="et"><span class="eh"><b style="color:#ffd84a">'+(lock?'???':name)+'</b><i>'+lvTag(lvl)+'</i></span>'+(lock?G5('Pas encore rencontré.','Not met yet.','Aún sin conocer.','Ещё не встречен.','Ankoraŭ ne renkontita.'):desc)+'</span></div>';
const metCount=(a,f)=>'<p class="gp" style="text-align:center;margin:2px 0 6px">'+G5('Rencontrés','Met','Conocidos','Встречено','Renkontitaj')+' : '+a.filter(f).length+' / '+a.length+'</p>';
Bag.pg.pnj=function(){return'<h3>'+tr('PNJ')+'</h3>'+metCount(NPCS,npcMet)
 +NPCS.map(n=>{const m=npcMet(n);return pcard(thumbOf('n_'+n[0],n[4],n[5],!m),G5(...n[2]),n[1],G5(...n[3]),!m)}).join('')};
// Ennemis : chaque sorte apparaît dans le Grimoire dès qu'on l'a croisée (ou que son niveau est terminé), puis les boss
const ennMet=t=>Seen.has('e'+t.lvl)||doneLvl(t.lvl);
Bag.pg.enn=function(){const all=ENEMY_TYPES,desc=t=>t.lvl==1?tr("Silhouettes à capuche aux yeux rouges : les peurs oubliées du village. Plus nombreuses et plus rapides à chaque niveau. Ton halo les fait reculer, l'épée les terrasse, la couronne te cache à leurs yeux."):G5(t.d[0],t.d[1],t.d[2],(TX[t.d[0]]||[])[0],(TX[t.d[0]]||[])[1]);
 return'<h3>'+tr('Ennemis')+'</h3>'+metCount(all.concat(BOSSES),x=>x.lvl?ennMet(x):bossMet(x))
  +all.map(t=>{const m=ennMet(t);return pcard(m?enemyThumb(t):thumbOf('e_'+t.lvl,(x,y)=>Ennemis.draw({ty:t,ph:0,hp:t.hp},x,y),Math.min(THUMB_ZOOM,(THUMB_GROUND-4)/(58*t.h)),1),G5(t.n[0],t.n[1],t.n[2],(TX[t.n[0]]||[])[0],(TX[t.n[0]]||[])[1]),t.lvl,desc(t),!m)}).join('')
  +'<h3 style="margin-top:10px">'+G5('Boss','Bosses','Jefes','Боссы','Ĉefmalamikoj')+'</h3>'
  +BOSSES.map(b=>{const m=bossMet(b);return pcard(thumbOf('b_'+b[0],b[4],b[5],!m),G5(...b[2]),b[1],G5(...b[3]),!m)}).join('')
  +LEVELS.slice(0,MAIN_LEVELS).map((L,k)=>doneLvl(k)||k==0?this.row((k+1)+'. '+L.icon+' '+tr(L.name),L.ombres+' · ×'+L.vit):'').join('')};

/* ===== BOSS DU NIVEAU 5 EN ARCADE : on arrive directement au sommet de la Cime de l'aigle ===== */
const GRIF_LVL=4; // index du niveau 5
const GrifBoss={
 // prépare la carte du niveau 5 comme si la quête était faite (bâton, porte levée), puis lance le nid
 start(){const s=Quete.s,c=Monde.climb;if(!c)return;Object.assign(s,{pick:1,ball:1,stick:1,gate:1,gateT:1,dug:1,top:1,alt:0,stickDown:1,climbT:0});
  const u=[c.i-c.a+.5,c.j-c.b+.5];Joueur.x=u[0];Joueur.y=u[1];Joueur.path=[];Joueur.act=0;cam.x=u[0];cam.y=u[1];Jeu.metal=1;Quete.startNest()}};

/* ===== MANETTE : connexion détectée automatiquement, et navigation dans les menus ===== */
const PAD_REPEAT=[.38,.14]; // délai avant répétition, puis entre deux répétitions (s), pour se déplacer dans un menu
addEventListener('gamepadconnected',e=>{if(Opt.cm!=2){Opt.set('cm',2);try{Touch.apply()}catch(x){}}
 try{Jeu.msg(G5('🎮 Manette connectée','🎮 Controller connected','🎮 Mando conectado','🎮 Геймпад подключён','🎮 Ludregilo konektita'))}catch(x){}});
const PadNav={pb:[],hold:0,dir:0,
 menu(){const pz=$('pz'),bag=$('bag');return(bag&&bag.style.display=='flex')?bag:(pz&&pz.style.display=='flex')?pz:null},
 tick(dt){if(!navigator.getGamepads)return;const g=[...navigator.getGamepads()].find(x=>x&&x.connected);if(!g){this.pb=[];return}
  const now=g.buttons.map(b=>b&&b.pressed?1:0),prev=this.pb,hit=i=>now[i]&&!prev[i];this.pb=now;const root=this.menu();if(!root||Title.on)return;
  const btns=[...root.querySelectorAll('button:not([disabled]),[data-a]')].filter(b=>b.offsetParent&&!b.classList.contains('hs')&&b.getBoundingClientRect().height>4);if(!btns.length)return;
  let i=btns.indexOf(document.activeElement);const ay=(g.axes[1]||0)+(now[13]?1:0)-(now[12]?1:0),ax=(g.axes[0]||0)+(now[15]?1:0)-(now[14]?1:0),d=Math.abs(ay)>.5?Math.sign(ay):Math.abs(ax)>.5?Math.sign(ax):0;
  if(d){if(d!=this.dir){this.dir=d;this.hold=PAD_REPEAT[0];this.go(btns,i,d)}else if((this.hold-=dt)<=0){this.hold=PAD_REPEAT[1];this.go(btns,i,d)}}else this.dir=0;
  if(hit(0)){if(i<0)this.go(btns,-1,1);else btns[i].click()}
  if(hit(1)){const back=btns.find(b=>/^(back|x|res)$/.test(b.dataset.a||''));if(back)back.click();else if(root.id=='pz'&&Ui.v=='pause')Ui.close()}},
 go(btns,i,d){const n=btns[i<0?0:(i+d+btns.length)%btns.length];n.focus({preventScroll:false});n.scrollIntoView({block:'nearest'})}};

/* ===== FLUIDITÉ : si le jeu saccade, on propose d'alléger les graphismes ===== */
const PERF_WIN=6,PERF_RATIO=.6,PERF_AGAIN=90; // fenêtre de mesure (s), seuil (part de la cadence visée), délai avant de reproposer (s)
const PerfWatch={t:0,n:0,wait:12,shown:0,
 tick(){const now=performance.now(),raw=this.lt?(now-this.lt)/1000:0;this.lt=now;if(raw>.5||Jeu.paused||Jeu.over||Jeu.won||Title.on)return;if((this.wait-=raw)>0)return;this.t+=raw;this.n++;
  if(this.t<PERF_WIN)return;const fps=this.n/this.t,goal=Math.min(60,Opt.cap()||60);this.t=0;this.n=0;
  let off=0;try{off=+localStorage.getItem('foretPerfNon')||0}catch(e){}
  if(fps<goal*PERF_RATIO&&!off&&Opt.gpFind()!=0){this.show(Math.round(fps));this.wait=PERF_AGAIN}},
 show(fps){let d=$('perfq');if(!d){d=document.createElement('div');d.id='perfq';d.style.cssText='position:fixed;left:50%;bottom:calc(14px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);z-index:60;width:min(92vw,420px);padding:10px 12px;background:rgba(40,24,12,.95);border:2px solid #c9a35a;border-radius:10px;color:#f6e6c0;font:14px/1.4 Georgia,serif;box-shadow:0 6px 18px #000a;display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:center;text-align:center';document.body.appendChild(d)}
  const b=(a,t)=>'<button data-p="'+a+'" style="font:inherit;padding:6px 10px;border-radius:7px;border:1.5px solid #c9a35a;background:#5e3419;color:#fff1cc">'+t+'</button>';
  d.innerHTML='<span style="flex:1 1 100%">'+G5('Le jeu saccade ({0} images/s). Alléger les graphismes ?','The game is stuttering ({0} fps). Lighten the graphics?','El juego va a tirones ({0} fps). ¿Aligerar los gráficos?','Игра подтормаживает ({0} к/с). Облегчить графику?','La ludo saltetas ({0} b/s). Ĉu malpezigi la grafikaĵojn?').replace('{0}',fps)+'</span>'
   +b('ok',G5('Alléger','Lighten','Aligerar','Облегчить','Malpezigi'))+b('no',G5('Plus tard','Later','Más tarde','Позже','Poste'))+b('never',G5('Ne plus demander',"Don't ask again",'No volver a preguntar','Больше не спрашивать','Ne plu demandi'));
  d.style.display='flex';clearTimeout(this.to);this.to=setTimeout(()=>d.style.display='none',14000);
  d.onclick=e=>{const a=e.target.dataset&&e.target.dataset.p;if(!a)return;d.style.display='none';
   if(a=='ok'){Opt.set('gp',0);if(!Opt.eco)Opt.set('eco',1);try{Jeu.msg(G5('Graphismes allégés (Options › Performance).','Graphics lightened (Options › Performance).','Gráficos aligerados (Opciones › Rendimiento).','Графика облегчена (Настройки › Производительность).','Grafikaĵoj malpezigitaj (Agordoj › Rendimento).'))}catch(x){}}
   if(a=='never')try{localStorage.setItem('foretPerfNon','1')}catch(x){}}}};
