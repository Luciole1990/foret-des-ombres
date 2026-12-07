/* ===== v28 — LE TEMPLE (niveau 9) : trois étages, salles et énigmes, d'après les cartes et les planches de Mél =====
   Coordonnées : cases (i, j) cartésiennes comme partout dans le jeu (écran : x = (i − j)·32, y = (i + j)·16). Chaque étage est une carte
   carrée de TP_N cases, dessinée par des rectangles (salles et couloirs) ; tout le reste est mur (hauteur TP_WALL, plan incliné du moteur).
   Étages = zones : 'in_t1' rez-de-chaussée (départ), 'in_t0' sous-sol, 'in_t2' premier étage. Échelle vestibule ↔ catacombes,
   grand escalier crypte ↔ palier.
   Déroulé : la pioche sur l'autel sacré → murs fissurés ; sous-sol : levier des geôles (lève la grille de la Relique), clé d'argent,
   calice ; étage : cristaux du sanctuaire dans l'ordre (clé dorée), calice posé au centre de la salle des statues et trois rayons
   renvoyés par les miroirs (clé ornée) ; trois clés = trois cadenas de la porte de la salle du boss, où se trouve la sortie du niveau.
   Images : sources/assets/temple (atlas fabriqué par extract.py). Les portails et les plaques EAU / VERDURE / OMBRES sont gardés pour le niveau 10. */
const TP_ATLAS_SRC=/*TP_ATLAS*/'',TP_META=/*TP_META*/{};
const TP_N=40,TP_WALL=96,TP_TILE=2;            // taille d'un étage (cases) ; hauteur des murs (px) ; une tuile de sol couvre 2×2 cases
const TP_FLOOR_DIM=.8,TP_AO=.42;               // sol un peu assombri ; ombre au pied des murs (largeur en cases)
const TP_BEAM_Z=30,TP_STEP_MAX=60;             // hauteur des rayons au-dessus du sol (px) ; longueur max d'un rayon (cases)
const TP_TRIG=.85,TP_EXIT_R=1;                 // rayon de déclenchement d'une échelle / d'un escalier (cases) ; de la sortie du niveau
const TP_COL={r:'255,70,60',b:'80,150,255',g:'90,240,110',o:'255,210,90'}; // couleurs des rayons (rouge, bleu, vert, or)
// échelle et point de sol de chaque image (dy : px au-dessus du bas de l'image où se trouve le pied) ; sinon 1 et ~ 1/7 de la largeur
const TP_SP={pillar:[1,10],pillar2:[1,10],torch:[.9,0],torch2:[.9,0],sconce:[.9,0],banner:[1,0],banner_red:[.9,0],banner_blue:[.9,0],banner_big:[.8,0],
 chain:[.9,0],web:[.9,0],ladder:[1.05,2],stairs:[1.2,14],books:[.78,16],books2:[.78,18],fireplace:[.7,10],door_0:[1,0],door_1:[1,0],door_2:[1,0],door_3:[1,0],
 bars:[1,0],wall_cracked:[1,0],rubble:[.8,6],straw:[.8,2],coins:[.8,2],gold:[.8,2],bones:[.9,2],bones2:[.9,2],shards:[.8,2],chains:[.9,0],
 chandelier:[.8,0],flare:[.8,0],key_silver:[.6,0],key_gold:[.6,0],key_gem:[.6,0],chalice:[.65,0],rug_blue:[1.1,0],table:[.75,14],stone_table:[.8,16],
 throne_stone:[.95,6],throne_god:[1,6],st_seated:[1,8],st_queen:[1,8],oct_0:[.8,14],oct_g:[.8,14],oct_p:[.8,14],oct_all:[.8,14],oct_gold:[.8,14],
 rc_0:[.75,12],rc_r:[.75,12],rc_b:[.75,12],rc_g:[.75,12],rc_rbg:[.75,12],rc_beam:[.75,12],chalice_altar:[.62,14],relic_altar:[.85,8],sarco:[.9,12],sarco_open:[.9,12],
 altar:[.7,12],altar2:[.7,12],alchemy:[.75,10],desk:[.75,8],rack:[.65,8],rack2:[.8,8],rack_axe:[.8,8],armor:[.85,6],armor_st:[.9,6],knight_st:[.9,6],
 tomb:[.8,8],tomb2:[.8,8],torture:[.8,10],barrels:[.75,10],barrels2:[.75,10],crates:[.7,12],wine:[.85,6],mirror_stand:[.85,8],stm_0:[1,10],stm_1:[1,10],
 stm_red:[1,10],stm_blue:[1,10],stm_green:[1,10],stm_gold:[1,10],statue:[1,10],cryst_red:[.95,6],cryst_blue:[.95,6],cryst_green:[.95,6],
 cg_off:[1,6],cg_on:[1,6],cp_off:[1,6],cp_on:[1,6],cb_off:[1,6],cb_on:[1,6],braz_on:[.95,4],braz_off:[.95,4],brazier:[.9,4],brazier_on:[.9,4],torch_stand:[.95,2]};
const TP_LV={t1:'Le temple — rez-de-chaussée',t0:'Le temple — sous-sol',t2:'Le temple — premier étage'};
// salles : [nom, i0, j0, i1, j1, tuiles du sol (la première domine)] ; couloirs : [i0, j0, i1, j1] ; tapis : [i0, j0, i1, j1, image, sens 'i' ou 'j']
const TP_FLOORS={
 t1:{rooms:[["Le vestibule des Ombres",2,16,8,26,['t_dark','t_dark','t_crack']],["La salle des Piliers",12,16,25,26,['t_dark2']],["La bibliothèque",13,3,24,10,['s_wood']],
   ["L'autel sacré",29,14,37,28,['t_sand','t_dark']],["La crypte des Gardiens",27,2,37,9,['t_crack','t_dark2','t_bones']],["La salle du trésor",27,32,37,37,['s_stone']]],
  cor:[[9,20,11,22],[17,11,19,15],[26,20,28,22],[31,10,33,13],[31,29,33,31]],rugs:[[12,20,25,22,'s_red','i'],[31,19,35,23,'s_blue','i']]},
 t0:{rooms:[["Les catacombes humides",2,2,17,12,['t_cobble','t_water','t_bones','t_cobble']],["Le passage effondré",22,3,27,11,['t_crack2','t_crack']],
   ["La chambre des rituels",30,3,37,11,['t_dark']],["La salle de la Relique",28,18,37,27,['s_stone']],["Les geôles oubliées",3,20,17,34,['s_moss','s_moss','s_moss','s_blood']]],
  cor:[[18,6,21,8],[28,6,29,8],[32,12,34,17],[23,12,25,27],[18,25,22,27]],rugs:[[31,19,34,27,'s_red','j']]},
 t2:{rooms:[["Le palier",16,27,23,37,['t_dark2']],["La salle du trône",13,2,26,13,['t_dark']],["La salle des Gardiens",2,24,11,37,['s_stone','t_dark2']],
   ["Le sanctuaire de Lumière",2,4,11,17,['s_stone']],["La salle des Statues et Lumières",28,3,38,17,['t_dark','t_dark2']],["La salle des Miroirs",29,24,37,37,['s_stone']]],
  cor:[[18,14,21,26],[12,30,15,32],[5,18,7,23],[24,30,28,32],[32,18,34,23]],rugs:[[18,2,21,26,'s_red','j'],[4,8,9,13,'s_blue','i']]}};
// passages entre étages : [zone, x, y (déclencheur), zone d'arrivée, x, y (arrivée)]
const TP_LINKS=[['t1',3.5,17.4,'t0',4.5,4.2],['t0',3.6,3.3,'t1',4.2,18.6],['t1',35.5,4.6,'t2',19.5,35.4],['t2',19.5,36.6,'t1',35,6]];
const TP_START=[5,22],TP_EXIT=[19.5,5.5];
const TP_GATES={crack1:['t1','i',31,33,12],crack0:['t0','j',6,8,19],crack2:['t2','j',30,32,26],grille:['t0','i',32,34,14],boss:['t2','i',18,21,16]}; // [zone, sens du mur, de, à, position]
// énigme des miroirs (salle des statues) : sources, miroirs et centre ; '/' : (di,dj) → (−dj,−di), '\' : (di,dj) → (dj,di)
const TP_EMIT=[{c:'r',i:30,j:3,d:[0,1]},{c:'b',i:38,j:6,d:[-1,0]},{c:'g',i:37,j:17,d:[0,-1]}];
const TP_MIRRORS=[[30,10,'/'],[33,6,'\\'],[37,14,'/'],[33,14,'/']],TP_CENTER=[33,10];
const TP_CRYST_ORDER=['g','b','p'];                // ordre des cristaux du sanctuaire : verdure, eau, ombre
const TpArt={img:null,ok:0,data:null,
 load(){if(this.img)return;const i=new Image();i.onload=()=>{const c=document.createElement('canvas');c.width=i.width;c.height=i.height;const q=c.getContext('2d');q.drawImage(i,0,0);
   this.data=q.getImageData(0,0,i.width,i.height);this.ok=1;Temple.ready()};i.src=TP_ATLAS_SRC;this.img=i},
 sp(k){const s=TP_SP[k];return s||[1,Math.round((TP_META[k]?TP_META[k][2]:40)/7)]},
 // image posée au sol : (x, y) écran du pied
 blit(k,x,y,sc=1,fl=0,al=1){const m=TP_META[k];if(!this.ok||!m)return;const [sx,sy,w,h]=m,[s0,dy]=this.sp(k),s=s0*sc,dw=w*s,dh=h*s;
  const sm=X.imageSmoothingEnabled;X.imageSmoothingEnabled=false;if(al<1)X.globalAlpha=al;
  if(fl){X.save();X.translate(Math.round(x),0);X.scale(-1,1);X.drawImage(this.img,sx,sy,w,h,Math.round(-dw/2),Math.round(y-dh+dy*s),dw,dh);X.restore()}
  else X.drawImage(this.img,sx,sy,w,h,Math.round(x-dw/2),Math.round(y-dh+dy*s),dw,dh);
  X.globalAlpha=1;X.imageSmoothingEnabled=sm},
 // image de face plaquée dans le plan d'un mur, entre les points écran A et B (pied), hauteur hp px
 wall(k,A,B,hp){const m=TP_META[k];if(!this.ok||!m)return;const [sx,sy,w,h]=m;X.save();X.translate(A[0],A[1]);X.transform((B[0]-A[0])/w,(B[1]-A[1])/w,0,hp/h,0,0);
  const sm=X.imageSmoothingEnabled;X.imageSmoothingEnabled=false;X.drawImage(this.img,sx,sy,w,h,0,-h,w,h);X.imageSmoothingEnabled=sm;X.restore()},
 px(k,u,v){const m=TP_META[k],d=this.data;const x=m[0]+Math.min(m[2]-1,Math.max(0,u*m[2]|0)),y=m[1]+Math.min(m[3]-1,Math.max(0,v*m[3]|0)),o=(y*d.width+x)*4;return[d.data[o],d.data[o+1],d.data[o+2]]}};
TpArt.load();
const Temple={on:0,pend:0,s:null,planes:[],beams:[],lit:{},leaving:0,flr:{},
 // ---------- début du niveau ----------
 gen(C){this.on=1;this.pend=1;this.leaving=0;this.beams=[];this.lit={};
  this.s={pick:0,keys:{silver:0,gold:0,gem:0},seals:0,lever:0,chalice:0,placed:0,crys:[],crysOk:0,mirrors:TP_MIRRORS.map(m=>m[2]),key3:0,broken:{},chests:{}};
  Object.assign(Zone,{cur:'in_t1',saved:{},cool:ZONE_COOL,zm:1,busy:0});Interieur.rooms={};Interieur.cur='t1';Grotte.gobs=null;Quete.reset();this.install();
  this.build('t1',C)},
 // après Jeu.new (objets, panneaux et ombres générés) : on remplace les ombres par la garde du temple
 start(){this.pend=0;const j=Joueur;Object.assign(j,{x:TP_START[0],y:TP_START[1],path:[],k:-1,act:0,c:0});cam.x=j.x;cam.y=j.y;
  this.addPanels();this.guards('t1');Lum.reset();Zone.cool=ZONE_COOL;this.music();Jeu.msg(tr(TP_LV.t1))},
 ready(){if(this.on&&Carte.ground&&this.flr[Zone.cur.slice(3)])this.paint(Carte.ground,Zone.cur.slice(3))},
 music(){try{if(Opt.mv>0)LevelMusic.play(Jeu.lvl)}catch(e){}},
 title(to){return tr(TP_LV[to.slice(3)]||LEVELS[Jeu.lvl].name)},
 arrive(to,via){const k=to.slice(3),l=TP_LINKS.find(l=>l[0]==via.slice(3)&&l[3]==k);Interieur.cur=k;return l?[l[4],l[5]]:TP_START},
 make(to){const r0=rng;rng=seeded(LEVELS[Jeu.lvl].seed+to.length*97+to.charCodeAt(4));this.build(to.slice(3),Carte);
  Objets.list=[];for(let k=0;k<4;k++){const f=Carte.free[R()*Carte.free.length|0];if(f)Objets.list.push({t:Pot.roll(R).id,x:f[0]+.5,y:f[1]+.5,ph:R()*6,d:0})}
  Panneaux.list=[];Panneaux.cur=null;Panneaux.near=null;this.addPanels();this.guards(to.slice(3));rng=r0;Lum.reset()},
 addPanels(){for(const o of Carte.objs)if(o.talk&&!Panneaux.list.includes(o)){o.txt=-1;o.read=0;Panneaux.list.push(o)}},
 // ---------- construction d'un étage ----------
 build(k,C){const F=TP_FLOORS[k],n=TP_N,W=n+1;setSize(n);HM=null;HM_ON=0;Relief.style='temple';
  const fl=Array.from({length:n},()=>new Int8Array(n).fill(-1));
  F.cor.forEach(([a,b,c,d])=>{for(let i=a;i<=c;i++)for(let j=b;j<=d;j++)fl[i][j]=F.rooms.length});
  F.rooms.forEach(([,a,b,c,d],r)=>{for(let i=a;i<=c;i++)for(let j=b;j<=d;j++)fl[i][j]=r});
  HM=new Float32Array(W*W);for(let i=0;i<=n;i++)for(let j=0;j<=n;j++){let lo=0;for(let a=-1;a<=0;a++)for(let b=-1;b<=0;b++){const x=i+a,y=j+b;if(x>=0&&y>=0&&x<n&&y<n&&fl[x][y]>=0)lo=1}HM[i*W+j]=lo?0:TP_WALL}
  HM_ON=1;Relief.init();Relief.puffs=[];
  const g=C.g=Array.from({length:n},()=>Array(n).fill(0)),O=C.objs=[];C.locs=[];C.trails=[];
  for(let i=0;i<n;i++)for(let j=0;j<n;j++)if(fl[i][j]<0||Relief.cliff[i*n+j])g[i][j]=1;
  F.rooms.forEach(([name,a,b,c,d])=>C.locs.push({t:'loc',k:'room',name,i:(a+c)/2-1,j:(b+d)/2-1,found:0}));
  const link=TP_LINKS.find(l=>l[0]==k),room={k,sp:{floor:'stone',name:TP_LV[k]},exit:link?[link[1],link[2]]:TP_START,arrive:TP_START,lights:[],rocks:[],npcs:[]};
  Interieur.rooms[k]=room;Interieur.cur=k;this.flr[k]={fl,F,O,planes:[]};
  const T={k,C,g,O,room,add:(t,x,y,b,draw,extra)=>{const o=Object.assign({t,i:x-.5,j:y-.5,h:0,d:x+y,bd:draw},extra||{});O.push(o);
    if(b)for(const [a,c] of (Array.isArray(b)?b:[[0,0]]))g[Math.floor(x)+a][Math.floor(y)+c]=1;return o}};
  T.spr=(key,x,y,b=1,extra)=>T.add(key,x,y,b,(px,py)=>TpArt.blit(extra&&extra.key||key,px,py,1,extra&&extra.fl),extra);
  T.light=(x,y,r,c,h)=>room.lights.push({x,y,r,c,h:h||30});
  // torche accrochée au mur nord (j = j0) ou ouest (i = i0) : dessinée sur le plan incliné du mur
  T.torch=(x,y,side)=>{const z=46,px=side=='n'?[x,y-z/TP_WALL]:[x-z/TP_WALL,y];T.add('wtorch',x,y,0,()=>{const [a,b]=P(px[0],px[1],z);TpArt.blit('torch',a,b+14)},{d:x+y-1.2});T.light(x+(side=='w'?.6:0),y+(side=='n'?.6:0),120,'255,160,70',40)};
  T.banner=(x,y,key,side)=>{const z=88,px=side=='n'?[x,y-z/TP_WALL]:[x-z/TP_WALL,y];T.add('wban',x,y,0,()=>{const [a,b]=P(px[0],px[1],z);TpArt.blit(key,a,b+50)},{d:x+y-1.2})};
  T.sign=(x,y,txt,key)=>{const o=T.spr(key||'lectern',x,y,1,{kind:1,talk:()=>['h',txt],btn:'📖 Lire'});return o};
  this['build_'+k](T);
  // passages vers les autres étages
  for(const l of TP_LINKS.filter(l=>l[0]==k))O.push({t:'link',i:l[1]-.5,j:l[2]-.5,h:0,d:l[1]+l[2]+.2,bd:(x,y)=>Interieur.drawExit(x,y)});
  C.free=[];for(let i=0;i<n;i++)for(let j=0;j<n;j++)if(!g[i][j])C.free.push([i,j]);
  HM_ON=0;C.ground=Terrain.build(C);this.paint(C.ground,k);HM_ON=1},
 // ---------- portes, grille, murs fissurés : plans dans l'axe d'un couloir ----------
 gate(T,key){const [z,ax,a,b,p]=TP_GATES[key],o=T.add('gate',ax=='i'?(a+b+1)/2:p+.5,ax=='i'?p+.5:(a+b+1)/2,0,null,{key,plane:ax=='i'?'y':'x',py:p+.5,px:p+.5});
  o.cells=[];for(let c=a;c<=b;c++)o.cells.push(ax=='i'?[c,p]:[p,c]);o.span=ax=='i'?[[a,p+.5],[b+1,p+.5]]:[[p+.5,a],[p+.5,b+1]];
  o.bd=()=>this.drawGate(o);this.flr[T.k].planes.push(o);this.block(o,this.closed(key));return o},
 closed(key){const s=this.s;return key=='grille'?!s.lever:key=='boss'?s.seals<3:!s.broken[key]},
 block(o,on){for(const [i,j] of o.cells)Carte.g[i][j]=on?1:0},
 drawGate(o){const s=this.s,A=P(...o.span[0]),B=P(...o.span[1]),key=o.key;
  if(key=='boss'){TpArt.wall('door_'+Math.min(3,s.seals),A,B,118);return}
  if(key=='grille'){if(!s.lever)TpArt.wall('bars',A,B,84);else{X.globalAlpha=.6;TpArt.wall('bars',[A[0],A[1]-74],[B[0],B[1]-74],20);X.globalAlpha=1}return}
  if(!s.broken[key])TpArt.wall('wall_cracked',A,B,80);else{const n=o.cells.length;for(let q=0;q<n;q++){const [x,y]=P(o.cells[q][0]+.5,o.cells[q][1]+.5);TpArt.blit(q%2?'rubble':'shards',x,y,.7)}}},
 sortPlanes(){const j=Joueur,d=j.x+j.y,f=this.flr[Zone.cur.slice(3)];if(!f)return;for(const o of f.planes){const front=o.plane=='y'?j.y<o.py:j.x<o.px;o.d=front?d+.3:d-.3}},
 crackTalk(o){const s=this.s;if(s.broken[o.key])return['n',"Le mur s'est effondré."];if(!s.pick)return['n',"Le mur est fissuré de haut en bas. Avec un outil solide, il céderait."];
  s.broken[o.key]=1;this.block(o,0);Snd.sfx('kill');Weather.quake=.5;const [x,y]=[(o.span[0][0]+o.span[1][0])/2,(o.span[0][1]+o.span[1][1])/2];Quete.burst(x,y,'#8a8478',26,1);
  return['n',"Trois coups de pioche, et le mur s'écroule dans un nuage de poussière."]},
 // ---------- coffres ----------
 chest(T,x,y,id,give,iron){const s=this.s,o=T.add('chest',x,y,1,null,{btn:'🧰 Ouvrir'});
  o.bd=(px,py)=>TpArt.blit(s.chests[id]?(iron?'ichest_empty':'chest_empty'):(iron?'ichest':'chest'),px,py);
  o.talk=()=>{if(s.chests[id])return['n',"Le coffre est vide."];s.chests[id]=1;Snd.sfx('pick');return give()};return o},
 potions(x,y,n){for(let k=0;k<n;k++)Objets.list.push({t:Pot.roll(Math.random).id,x:x+(k-n/2+.5)*.6,y:y+.9,ph:Math.random()*6,d:0})},
 // ---------- rez-de-chaussée ----------
 build_t1(T){const s=this.s;
  // vestibule : départ, échelle vers les catacombes, statues encapuchonnées, toiles d'araignée
  T.spr('ladder',3.5,16.35,[[0,0]]);T.torch(5.5,16,'n');T.torch(2,21,'w');T.torch(2,25,'w');
  T.spr('st_kneel',7.5,16.6);T.spr('st_hood',2.6,19.6,1,{fl:1});T.spr('web',2.2,16.2,0);T.spr('bones',6.8,25.6,0);T.spr('jar_broken',2.6,25.4);
  T.sign(7.5,24.6,"Ici s'arrête la lumière des hommes. Le temple garde la Lanterne-Mère, et ses gardiens ne dorment jamais.");
  // salle des piliers : deux rangées de piliers, braseros, bannières
  for(const i of [14,17,20,23])for(const j of [17.6,24.6])T.spr('pillar',i+.5,j);
  T.spr('braz_on',12.6,16.6);T.light(12.6,16.6,150,'255,150,60',34);T.spr('braz_on',24.6,25.5);T.light(24.6,25.5,150,'255,150,60',34);
  T.banner(15.5,16,'banner_red','n');T.banner(21.5,16,'banner_blue','n');T.torch(18.5,16,'n');T.spr('bones2',22,25.4,0);T.spr('jar',13,25.3);
  // bibliothèque : rayonnages, pupitre, table d'écriture, rouleaux
  for(const i of [14.6,18.2,21.8])T.spr('books',i,3.7,[[0,0],[1,0]]);T.spr('books2',13.6,7.5,[[0,0],[0,1]]);T.spr('writing',20.5,7.5);T.spr('scrolls',23.4,9.3,0);
  T.spr('tomes',16,9.3,0);T.torch(13,6,'w');T.light(18.5,6.5,170,'255,190,110',60);
  T.sign(19,9.2,"Le moine qui veillait la Lanterne-Mère enferma trois clés dans le temple : l'argent sous la terre, l'or dans la lumière, la clé ornée dans les miroirs.");
  T.sign(23.5,5,"Dans la salle des statues, chaque miroir tourne sur son socle. Le rayon qui le frappe repart à angle droit.",'lectern');
  // autel sacré : l'autel et la pioche, braseros, statues
  const alt=T.add('altar',33.5,21.5,[[0,0]],null,{btn:'⛏ Prendre'});alt.bd=(px,py)=>{TpArt.blit('altar',px,py);if(!s.pick)this.drawPick(px,py-30)};
  alt.talk=()=>{if(s.pick)return['n',"L'autel est vide."];s.pick=1;Snd.sfx('win');Jeu.msg(tr('⛏ Pioche obtenue'));Weather.quake=.4;
   return['n',"Une vieille pioche de mineur, posée sur l'autel comme une offrande. Les murs fissurés ne résisteront plus."]};
  T.spr('st_seated',35.6,14.6);T.light(33.5,21.5,190,'255,200,120',50);for(const [x,y] of [[29.6,14.6],[37.4,14.6],[29.6,27.4],[37.4,27.4]]){T.spr('braz_on',x,y);T.light(x,y,140,'255,150,60',34)}
  T.spr('pillar2',30.5,18.5);T.spr('pillar2',36.5,18.5);T.spr('pillar2',30.5,24.5);T.spr('pillar2',36.5,24.5);
  // crypte des gardiens (derrière le mur fissuré) : sarcophages, armures, grand escalier vers l'étage
  const c1=this.gate(T,'crack1');c1.talk=o=>this.crackTalk(o);c1.btn='⛏ Mur fissuré';
  T.spr('stairs',35.6,3.2,[[0,0],[1,0],[0,-1],[1,-1]]);T.torch(33,2,'n');T.torch(27,5,'w');
  for(const i of [28.6,31.4])T.spr('sarco',i,5.2);T.spr('sarco_open',28.6,8.2);T.spr('coffin',31.4,8.4);T.spr('armor_st',27.6,2.6);T.spr('knight_st',37.4,8.4);T.spr('chain',30,2.3,0);T.spr('web',37.3,2.2,0,{fl:1});
  // salle du trésor : coffres, or, tonneaux, jarres
  this.chest(T,29,33,'t1a',()=>{this.potions(29,33,2);return['n',"Deux fioles, encore bouchées."]},1);
  this.chest(T,35.5,33,'t1b',()=>{Jeu.lives=Math.min(MAX_LIVES,Jeu.lives+1);Jeu.hud();return['n',"Un cœur de cristal, chaud comme une braise : un cœur de plus."]});
  T.spr('gold',32.5,36.4,0);T.spr('coins',30,36.5,0);T.spr('barrels',36.4,36.2,[[0,0],[0,-1]]);T.spr('jar',27.6,36.5);T.spr('jar2',28.4,35.6);T.spr('crates',27.8,32.6);
  T.torch(32,32,'n');T.light(32,34.5,130,'255,180,90',40)},
 // ---------- sous-sol ----------
 build_t0(T){const s=this.s;
  // catacombes humides : flaques, cercueils, os, échelle vers le rez-de-chaussée
  T.spr('ladder',3.6,2.3,[[0,0]]);T.torch(7,2,'n');T.torch(13,2,'n');T.torch(2,8,'w');
  for(const [x,y] of [[6.5,6],[10.5,6],[14.5,6]])T.spr('sarco',x,y);for(const [x,y] of [[6.5,10],[10.5,10]])T.spr('coffin',x,y);
  T.spr('bones',4,11.4,0);T.spr('bones2',16,3,0);T.spr('web',2.2,2.2,0);T.spr('jar_broken',16.5,11.4);T.spr('st_hood',16.6,7.5,1,{fl:1});
  // passage effondré : gravats et blocs
  const c0=this.gate(T,'crack0');c0.talk=o=>this.crackTalk(o);c0.btn='⛏ Mur fissuré';
  T.spr('rubble',23,4.2);T.spr('cube_cracked',26.4,4.4);T.spr('rubble',26.5,10.5);T.spr('cube',22.6,10.4);T.spr('shards',24.5,7.4,0);T.torch(25,3,'n');
  // chambre des rituels : table de pierre, cierges, alchimie
  T.spr('stone_table',33.6,7.2,[[0,0],[1,0]]);for(const [x,y] of [[31,4],[36.6,4],[31,10.6],[36.6,10.6]]){T.spr('torch_stand',x,y);T.light(x,y,90,'255,170,80',40)}
  T.spr('alchemy',36.4,8);T.spr('tomes',30.8,7.5,0);T.spr('st_hood',33.5,3.6);
  T.sign(31,8.6,"Le calice de la Relique reçoit la lumière. Posé au centre de la salle des statues, il attend trois rayons : rouge, bleu et vert.");
  // grille de la Relique (levier des geôles) ; salle de la Relique : le calice
  const gr=this.gate(T,'grille');gr.btn='🔎 Grille';gr.talk=()=>['n',s.lever?"La grille est levée.":"Une grille de fer, baissée. Quelque part, un levier doit la commander."];
  const rel=T.add('relic',33,23,[[0,0]],null,{btn:'🏆 Prendre'});rel.bd=(px,py)=>{TpArt.blit(s.chalice?'altar2':'relic_altar',px,py)};
  rel.talk=()=>{if(s.chalice)return['n',"Le socle est vide."];s.chalice=1;Snd.sfx('win');Jeu.msg(tr('🏆 Calice de la Relique obtenu'));Weather.quake=.4;return['n',"Le calice d'or est léger et tiède. Il semble attendre la lumière."]};
  T.light(33,23,170,'255,210,120',50);for(const [x,y] of [[28.6,18.6],[37.4,18.6]])T.spr('st_sword',x,y);T.spr('chest_wood2',28.6,26.6);T.spr('barrel',37.3,26.5);T.torch(31,18,'n');T.torch(35,18,'n');
  // geôles oubliées : cellules, paillasses, chaînes, levier et clé d'argent
  for(const i of [6,10,14]){const o=T.add('cellwall',i+.5,21.5,[[0,-1],[0,0],[0,1]],()=>TpArt.wall('bars',P(i+.5,20),P(i+.5,23),74),{plane:'x',px:i+.5});this.flr.t0.planes.push(o)}
  for(const [x,y] of [[4.5,21.5],[8.5,22],[12.5,21.5],[16.4,22]])T.spr('straw_bed',x,y);T.spr('chains',5,20.2,0);T.spr('chains',13,20.2,0);T.spr('torture',10,31);T.spr('stool',12.5,31.5);
  T.spr('bones',8,33.5,0);T.spr('bones2',15.5,29,0);T.torch(3,26,'w');T.torch(3,31,'w');T.torch(9,20,'n');
  const lv=T.add('lever',16.4,33.4,[[0,0]],null,{btn:'✋ Actionner'});lv.bd=(px,py)=>TpArt.blit(s.lever?'lever_on':'lever_off',px,py);
  lv.talk=()=>{if(s.lever)return['n',"Le levier est abaissé. Au loin, la grille est levée."];s.lever=1;Snd.sfx('pick');Weather.quake=.3;Jeu.msg(tr('Une grille se lève quelque part…'));
   for(const o of this.flr.t0.planes)if(o.key=='grille')this.block(o,0);return['n',"Le levier grince et descend. Un grondement de chaînes résonne sous les voûtes : une grille se lève, près de la chambre des rituels."]};
  this.chest(T,4.5,33.4,'t0key',()=>{s.keys.silver=1;Jeu.msg(tr('🗝 Clé d\'argent obtenue'));return['n',"Au fond du coffre, une clé d'argent noircie. Elle ouvrira un des cadenas de la grande porte."]},1)},
 // ---------- premier étage ----------
 build_t2(T){const s=this.s;
  // palier : arrivée par le grand escalier
  T.spr('stairs',19.6,37.6,[[0,0],[1,0]],{fl:1});T.torch(16,30,'w');T.spr('armor',16.7,27.6);T.spr('armor',22.6,27.6,1,{fl:1});T.spr('braz_on',22.6,35.6);T.light(22.6,35.6,140,'255,150,60',34);
  // porte de la salle du trône : trois cadenas
  const gd=this.gate(T,'boss');gd.btn='🔒 Grande porte';gd.talk=()=>this.bossDoor();
  // salle du trône : trône vide, statues, braseros ; la sortie du niveau
  T.spr('throne_stone',19.6,2.7,[[0,0],[1,0]]);for(const x of [14.5,25])T.spr('st_king',x,3);for(const y of [5,10])for(const x of [13.5,26])T.spr('pillar',x,y);
  for(const [x,y] of [[16.5,4],[23,4]]){T.spr('braz_on',x,y);T.light(x,y,160,'255,150,60',34)}T.banner(17,2,'banner_big','n');T.banner(22.5,2,'banner_big','n');
  T.add('exit',TP_EXIT[0],TP_EXIT[1],0,(x,y)=>this.drawExit(x,y),{d:TP_EXIT[0]+TP_EXIT[1]+.1});
  // salle des gardiens : râteliers, armures
  T.spr('rack',5,24.7,[[0,0],[1,0]]);T.spr('rack_axe',9.5,24.8);T.spr('rack2',2.7,29);T.spr('armor_st',2.7,33);T.spr('knight_st',10.5,36.5);T.spr('table',6.5,31,[[0,0],[1,0]]);T.spr('bench2',6.5,33.6,0);
  T.torch(4,24,'n');T.torch(8,24,'n');T.torch(2,35,'w');
  // sanctuaire de Lumière : trois cristaux à allumer dans l'ordre, réceptacle au centre
  const oc=T.add('oct',7,11,[[0,0],[-1,0],[0,-1],[-1,-1]],null,{btn:'✨ Réceptacle'});oc.bd=(px,py)=>{const n=s.crys.length,k=s.crysOk?'oct_gold':n==0?'oct_0':n==1?'oct_g':n==2?'oct_p':'oct_all';TpArt.blit(k,px,py)};
  oc.talk=()=>{if(!s.crysOk)return['n',"Un réceptacle de pierre, creusé de trois logements. Il attend la lumière des cristaux."];if(s.keys.gold)return['n',"Le réceptacle brille doucement."];
   s.keys.gold=1;Snd.sfx('win');Jeu.msg(tr('🗝 Clé dorée obtenue'));return['n',"Au cœur du réceptacle, une clé dorée est apparue. Tu la prends."]};
  [['g',3.5,6],['b',10.5,6],['p',7,16]].forEach(([c,x,y])=>{const o=T.add('crys',x,y,[[0,0]],null,{btn:'💎 Toucher'});o.bd=(px,py)=>TpArt.blit('c'+c+(s.crys.includes(c)||s.crysOk?'_on':'_off'),px,py);o.talk=()=>this.crystal(c)});
  T.sign(3,15.6,"De la verdure naît l'eau, et l'eau se perd dans l'ombre. Éveille les cristaux dans cet ordre.");T.torch(2,9,'w');T.torch(2,13,'w');T.torch(7,4,'n');
  // salle des miroirs : miroirs le long des murs, coffre
  for(const [x,y,f] of [[30,24.6,0],[33.5,24.6,0],[36.8,24.6,1],[29.6,30,0],[29.6,34,0]])T.spr('mirror_stand',x,y,1,{fl:f});
  this.chest(T,36,36,'t2m',()=>{this.potions(36,36,2);return['n',"Deux fioles, et une poussière dorée qui brille comme un rayon."]},1);T.torch(35,24,'n');T.light(33,31,140,'200,210,255',40);
  const c2=this.gate(T,'crack2');c2.talk=o=>this.crackTalk(o);c2.btn='⛏ Mur fissuré';
  // salle des statues et lumières : trois cristaux émetteurs, quatre statues-miroirs, le centre qui reçoit le calice
  TP_EMIT.forEach(e=>{const k=e.c=='r'?'cryst_red':e.c=='b'?'cryst_blue':'cryst_green';T.spr(k,e.i+.5,e.j+.5);T.light(e.i+.5,e.j+.5,90,TP_COL[e.c],40)});
  TP_MIRRORS.forEach(([i,j],m)=>{const o=T.add('mirror',i+.5,j+.5,[[0,0]],null,{btn:'🔄 Tourner'});
   o.bd=(px,py)=>{const c=this.lit['m'+m],k=c?'stm_'+(c=='r'?'red':c=='b'?'blue':c=='g'?'green':'gold'):'stm_'+(s.mirrors[m]=='/'?0:1);TpArt.blit(k,px,py,1,s.mirrors[m]=='\\')};
   o.talk=()=>{s.mirrors[m]=s.mirrors[m]=='/'?'\\':'/';Snd.sfx('pick');this.trace();this.checkLight();return['n',this.lightMsg()]};o.act=null});
  const ct=T.add('center',TP_CENTER[0]+.5,TP_CENTER[1]+.5,[[0,0]],null,{btn:'🏆 Socle'});
  ct.bd=(px,py)=>{const h=this.hits(),k=s.key3?'rc_beam':!s.placed?'rc_0':h.r&&h.b&&h.g?'rc_beam':h.r&&h.b?'rc_rbg':h.r?'rc_r':h.b?'rc_b':h.g?'rc_g':'rc_0';TpArt.blit(k,px,py);if(s.placed)TpArt.blit('chalice',px,py-26)};
  ct.talk=()=>{if(!s.placed){if(!s.chalice)return['n',"Un socle creux, au centre des statues. Il manque quelque chose… un objet sacré, peut-être."];s.placed=1;Snd.sfx('pick');this.trace();const r=this.checkLight();return['n',"Tu poses le calice de la Relique sur le socle. "+(r||"Il attend les trois rayons.")]}
   if(s.key3&&!s.keys.gem){s.keys.gem=1;Snd.sfx('win');Jeu.msg(tr('🗝 Clé ornée obtenue'));return['n',"Dans le calice, une clé ornée d'une pierre verte. Tu la prends."]}
   return['n',s.keys.gem?"Le calice rayonne d'une lumière dorée.":"Le calice attend les trois rayons : rouge, bleu et vert."]};
  for(const [x,y] of [[28.6,16.4],[38.4,3.6]])T.spr('st_seated',x,y);T.torch(34,3,'n');T.torch(28,8,'w');T.torch(28,13,'w');
  this.trace()},
 drawPick(x,y){X.save();X.translate(x,y);X.rotate(-.5);X.fillStyle='#6a4426';X.fillRect(-2,-16,4,30);X.fillStyle='#8a5a32';X.fillRect(-2,-16,2,30);
  X.fillStyle='#9aa0ac';X.beginPath();X.moveTo(-14,-14);X.quadraticCurveTo(0,-24,14,-14);X.lineTo(12,-11);X.quadraticCurveTo(0,-18,-12,-11);X.closePath();X.fill();X.fillStyle='#5a5e68';X.fillRect(-3,-19,6,6);X.restore();
  const f=.6+.4*Math.sin(T*3);X.save();X.globalCompositeOperation='lighter';const g=X.createRadialGradient(x,y,0,x,y,26);g.addColorStop(0,'rgba(255,220,140,'+.35*f+')');g.addColorStop(1,'rgba(255,200,120,0)');X.fillStyle=g;X.fillRect(x-26,y-26,52,52);X.restore()},
 drawExit(x,y){const f=.7+.3*Math.sin(T*2.2);X.save();X.globalCompositeOperation='lighter';const g=X.createRadialGradient(x,y-8,2,x,y-8,64);g.addColorStop(0,'rgba(255,220,150,'+.5*f+')');g.addColorStop(1,'rgba(255,170,60,0)');X.fillStyle=g;X.fillRect(x-64,y-72,128,128);X.restore();
  for(let k=0;k<6;k++){const t=(T*.5+k/6)%1;X.fillStyle='rgba(255,230,170,'+(1-t)*.8+')';X.fillRect(x-15+k*6+Math.sin(T*2+k)*3,y-6-t*50,2,2)}},
 // ---------- énigmes ----------
 crystal(c){const s=this.s;if(s.crysOk)return['n',"Le cristal brille, apaisé."];if(s.crys.includes(c))return['n',"Ce cristal brille déjà."];
  s.crys.push(c);const ok=s.crys.every((v,q)=>v==TP_CRYST_ORDER[q]);Snd.sfx('pick');
  if(!ok){s.crys=[];Weather.quake=.25;Snd.sfx('hurt');return['n',"Le cristal s'éteint aussitôt, et les autres avec lui. Ce n'était pas le bon ordre."]}
  if(s.crys.length==3){s.crysOk=1;Snd.sfx('win');Weather.quake=.4;Jeu.msg(tr('Le réceptacle s\'illumine !'));return['n',"Les trois cristaux chantent ensemble. Au centre, le réceptacle s'illumine."]}
  return['n',"Le cristal s'éveille et brille."]},
 // rayons : chaque source avance case par case, se renvoie sur les miroirs, s'arrête sur un obstacle ou au centre
 trace(){const s=this.s,M={};TP_MIRRORS.forEach(([i,j],m)=>M[i*TP_N+j]=m);this.beams=[];this.lit={};
  const fl=this.flr.t2&&this.flr.t2.fl;if(!fl)return;
  for(const e of TP_EMIT){let i=e.i,j=e.j,[di,dj]=e.d;const pts=[[i+.5,j+.5]];let hit=0;
   for(let n=0;n<TP_STEP_MAX;n++){i+=di;j+=dj;if(i<0||j<0||i>=TP_N||j>=TP_N||fl[i][j]<0){pts.push([i+.5-di*.5,j+.5-dj*.5]);break}
    if(i==TP_CENTER[0]&&j==TP_CENTER[1]){pts.push([i+.5,j+.5]);hit=1;break}
    const m=M[i*TP_N+j];if(m!==undefined){pts.push([i+.5,j+.5]);this.lit['m'+m]=this.lit['m'+m]?'o':e.c;[di,dj]=s.mirrors[m]=='/'?[-dj,-di]:[dj,di];continue}
    if(this.blocked(i,j)){pts.push([i+.5-di*.5,j+.5-dj*.5]);break}}
   this.beams.push({c:e.c,pts,hit})}},
 blocked(i,j){return this.flr.t2.O.some(o=>o.t!='wtorch'&&o.t!='wban'&&o.t!='link'&&o.t!='loc'&&o.t!='exit'&&Math.floor(o.i+.5)==i&&Math.floor(o.j+.5)==j&&o.t!='mirror'&&o.t!='center')},
 hits(){const h={};for(const b of this.beams)if(b.hit)h[b.c]=1;return h},
 checkLight(){const s=this.s,h=this.hits();if(s.key3||!s.placed)return'';if(h.r&&h.b&&h.g){s.key3=1;Snd.sfx('win');Weather.quake=.6;Jeu.msg(tr('Le calice s\'embrase de lumière !'));
   return"Les trois rayons se rejoignent dans le calice, qui s'embrase d'une lumière dorée. Quelque chose brille au fond."}return''},
 lightMsg(){const s=this.s,h=this.hits(),n=(h.r?1:0)+(h.b?1:0)+(h.g?1:0);if(s.key3)return"La statue pivote. Les rayons convergent toujours vers le calice.";
  return"La statue pivote sur son socle dans un raclement de pierre. "+(n?n+(n>1?" rayons atteignent":" rayon atteint")+" le centre.":"Aucun rayon n'atteint le centre.")},
 bossDoor(){const s=this.s,k=s.keys;if(s.seals>=3)return['n',"La grande porte est ouverte."];let used=0;
  for(const c of ['silver','gold','gem'])if(k[c]==1){k[c]=2;s.seals++;used++}
  if(used){Snd.sfx('win');Weather.quake=.4;if(s.seals>=3){for(const o of this.flr.t2.planes)if(o.key=='boss')this.block(o,0);Jeu.msg(tr('La grande porte s\'ouvre !'));
    return['n',"Le dernier cadenas tombe. La grande porte s'ouvre lentement sur la salle du trône."]}
   return['n',(used>1?"Tes clés ouvrent ":"Ta clé ouvre ")+(used>1?used+" cadenas. ":"un cadenas. ")+"Il en reste "+(3-s.seals)+"."]}
  return['n',"Une grande porte fermée par trois cadenas : argent, or et pierre verte. Il te manque "+(3-s.seals)+(3-s.seals>1?" clés.":" clé.")]},
 // ---------- boucle ----------
 upd(dt){if(!this.on)return;const Z=Zone;if(this.pend){this.start();return}Quete.tickFx(dt);if(Z.cool>0)Z.cool-=dt;this.sortPlanes();
  for(const e of Ennemis.list)if(e.dead&&e.bq)e.rt=1e9;
  const j=Joueur;if(Z.busy||Z.cool>0||Quete.locked()||Jeu.won||this.leaving)return;const k=Z.cur.slice(3);
  for(const l of TP_LINKS)if(l[0]==k&&Math.hypot(j.x-l[1],j.y-l[2])<TP_TRIG){Z.go('in_'+l[3],'in_'+k);return}
  if(k=='t2'&&this.s.seals>=3&&Math.hypot(j.x-TP_EXIT[0],j.y-TP_EXIT[1])<TP_EXIT_R)this.leave()},
 leave(){this.leaving=1;Joueur.path=[];Jeu.msg(tr("La salle du trône est vide… Le maître du temple t'attend ailleurs."));const el=Zone.fade();el.style.transition='opacity 1.4s';el.style.opacity=1;
  setTimeout(()=>{Jeu.win();el.style.transition='opacity .8s';el.style.opacity=0;setTimeout(()=>{el.style.transition='opacity '+ZONE_FADE+'s'},850)},1500)},
 // garde du temple : squelettes et chauves-souris, qui ne reviennent pas une fois terrassés
 guards(k){const P0={t1:[[16,18,0],[22,23,1],[18,6,0],[31,17,2],[35,26,1],[30,6,2],[34,8,0],[33,35,3]],t0:[[24,6,0],[34,5,3],[33,9,1],[8,27,2],[13,30,0],[30,22,1],[36,25,2]],
   t2:[[4,28,1],[8,30,2],[5,34,0],[9,33,1],[4,13,3],[31,6,0],[36,9,1],[33,30,2]]}[k],NB={t1:3,t0:4,t2:2}[k];Ennemis.list=[];
  for(const [x,y,t] of P0){const e={d:0,ph:R()*6,ty:SKEL_TYPES[t%SKEL_TYPES.length],bq:1};Ennemis.spawn(e);e.x=x+.5;e.y=y+.5;Ennemis.list.push(e)}
  for(let q=0;q<NB;q++){const e={d:0,ph:R()*6,ty:BAT_TYPE,bq:1};Ennemis.spawn(e);Ennemis.list.push(e)}},
 // ---------- dessin ----------
 // sol : tuiles carrées des planches projetées en losanges (une tuile = TP_TILE×TP_TILE cases), tapis, ombre au pied des murs ; le reste est noir
 paint(G,k){const D=this.flr[k];if(!D||!TpArt.ok)return;const {fl,F}=D,n=TP_N,c=G.getContext('2d'),w=G.width,h=G.height,im=c.getImageData(0,0,w,h),d=im.data;
  const isF=(i,j)=>i>=0&&j>=0&&i<n&&j<n&&fl[i][j]>=0,tiles=r=>r<F.rooms.length?F.rooms[r][5]:['t_dark2'];
  for(let py=0;py<h;py++)for(let px=0;px<w;px++){const u=(px+.5-OX)/32,v=(py+.5)/16,x=(v+u)/2,y=(v-u)/2,i=Math.floor(x),j=Math.floor(y),o=(py*w+px)*4;
   if(i<0||j<0||i>=n||j>=n)continue;const r=fl[i][j];if(r<0){d[o]=7;d[o+1]=6;d[o+2]=10;continue}
   let col=null;for(const [a,b,cc,dd,key,ax] of F.rugs){if(x>=a+.15&&x<=cc+.85&&y>=b+.15&&y<=dd+.85){const W2=ax=='i'?dd-b+.7:cc-a+.7,uu=ax=='i'?(y-b-.15)/W2:(x-a-.15)/W2,vv=ax=='i'?((x-a-.15)/W2)%1:((y-b-.15)/W2)%1;col=TpArt.px(key,uu,vv);break}}
   if(!col){const T2=tiles(r),bi=Math.floor(x/TP_TILE),bj=Math.floor(y/TP_TILE),hh=hash2(bi,bj,k.charCodeAt(1)),key=T2[Math.floor(hh*T2.length)%T2.length];col=TpArt.px(key,(x/TP_TILE)%1,(y/TP_TILE)%1)}
   let m=TP_FLOOR_DIM;const fx=x-i,fy=y-j,ao=Math.min(isF(i-1,j)?9:fx,isF(i,j-1)?9:fy,isF(i+1,j)?9:1-fx,isF(i,j+1)?9:1-fy);if(ao<TP_AO)m*=.5+.5*smooth(0,TP_AO,ao);
   d[o]=col[0]*m;d[o+1]=col[1]*m;d[o+2]=col[2]*m}
  c.putImageData(im,0,0)},
 // murs : pierres de taille sombres (d'après la brique noire des planches), joints noirs, un peu de mousse
 wallTex(q,S,rn){const im=q.createImageData(S,S),dd=im.data,BH=12,rows=[];
  for(let r=0;r<S/BH;r++){const st=[];let sum=0;while(sum<S){let w=16+rn()*18|0;if(S-sum-w<12)w=S-sum;st.push({x:sum,w,v:rn(),m:rn(),c:rn()});sum+=w}rows.push({off:rn()*S|0,st})}
  for(let y=0;y<S;y++){const row=rows[Math.floor(y/BH)],ly=y%BH;for(let x=0;x<S;x++){const t=(x-row.off+S)%S;let s=row.st[0];for(const q2 of row.st)if(t>=q2.x)s=q2;const lx=t-s.x,o=(y*S+x)*4;
    let c;if(ly==0||lx==0)c=[16,13,15];else{let v=.75+(s.v-.5)*.35+(hash2(x>>1,y>>1,5)-.5)*.12;if(ly==1||lx==1)v+=.18;if(ly==BH-1||lx==s.w-1)v-=.22;if(s.c>.92&&Math.abs(lx-ly*1.3-s.w*.25)<.8)v-=.35;
     c=[64*v,52*v,50*v];if(s.m<.06)c=[c[0]*.7+18,c[1]*.75+30,c[2]*.7+14]}
    dd[o]=c[0];dd[o+1]=c[1];dd[o+2]=c[2];dd[o+3]=255}}q.putImageData(im,0,0)},
 // haut du mur : corniche de bois brun, comme les sections de mur des planches
 rim(A,B,ya,yb,L){const P4=(o0,o1)=>{X.beginPath();X.moveTo(A[0],ya+o0);X.lineTo(B[0],yb+o0);X.lineTo(B[0],yb+o1);X.lineTo(A[0],ya+o1);X.closePath();X.fill()};
  X.fillStyle='rgba(0,0,6,.5)';P4(4,9);X.fillStyle='#3e2616';P4(-3,5);X.fillStyle='#6e4426';P4(-3,1);X.fillStyle='#8e5c34';P4(-3,-2);
  X.fillStyle='#24160c';for(let s=12;s<L-2;s+=14){const kk=s/L,x=A[0]+(B[0]-A[0])*kk,y=ya+(yb-ya)*kk;X.fillRect(Math.round(x),Math.round(y-2),1,6)}},
 // lueurs (après l'obscurité) : rayons de lumière, cristaux allumés, halo du calice
 glow(vis,LG){if(Zone.cur!='in_t2')return;X.save();X.globalCompositeOperation='lighter';
  for(const b of this.beams){const c=TP_COL[b.c],pts=b.pts.map(([x,y])=>P(x,y,TP_BEAM_Z)),f=.85+.15*Math.sin(T*9+b.c.charCodeAt(0));
   for(const [lw,a] of [[14,.12],[7,.28],[3,.75],[1.4,1]]){X.strokeStyle=lw<2?'rgba(255,255,255,'+.9*f*LG+')':'rgba('+c+','+a*f*LG+')';X.lineWidth=lw;X.lineCap='round';X.beginPath();pts.forEach((p,q)=>q?X.lineTo(...p):X.moveTo(...p));X.stroke()}
   const e=pts[pts.length-1],g=X.createRadialGradient(e[0],e[1],0,e[0],e[1],18);g.addColorStop(0,'rgba('+c+','+.6*LG+')');g.addColorStop(1,'rgba('+c+',0)');X.fillStyle=g;X.fillRect(e[0]-18,e[1]-18,36,36)}
  if(this.s.key3){const [x,y]=P(TP_CENTER[0]+.5,TP_CENTER[1]+.5),f=.8+.2*Math.sin(T*4);const g=X.createLinearGradient(x,y-260,x,y);g.addColorStop(0,'rgba('+TP_COL.o+',0)');g.addColorStop(1,'rgba('+TP_COL.o+','+.45*f*LG+')');
   X.fillStyle=g;X.fillRect(x-12,y-260,24,260);TpArt.blit('flare',x,y-30,.8+.1*Math.sin(T*6))}
  X.restore()},
 // accroches dans le moteur (une seule fois)
 install(){if(this.inst)return;this.inst=1;
  const gg=Grotte.glow.bind(Grotte);Grotte.glow=(v,L)=>{gg(v,L);if(Temple.on)Temple.glow(v,L)};
  const bh=Boss.hole.bind(Boss);Boss.hole=F=>{bh(F);if(Temple.on&&!(LEVELS[Jeu.lvl].mt||LEVELS[Jeu.lvl].et||LEVELS[Jeu.lvl].bq))Interieur.hole(F)};
  const zm=Zone.music.bind(Zone);Zone.music=k=>Temple.on?Temple.music():zm(k)}};
D["Le temple — rez-de-chaussée"]=["The temple — ground floor","El templo — planta baja"];D["Le temple — sous-sol"]=["The temple — basement","El templo — sótano"];D["Le temple — premier étage"]=["The temple — first floor","El templo — primer piso"];
Object.assign(D,{"⛏ Pioche obtenue":["⛏ Pickaxe obtained","⛏ Pico obtenido"],"🏆 Calice de la Relique obtenu":["🏆 Chalice of the Relic obtained","🏆 Cáliz de la Reliquia obtenido"],
 "🗝 Clé d'argent obtenue":["🗝 Silver key obtained","🗝 Llave de plata obtenida"],"🗝 Clé dorée obtenue":["🗝 Golden key obtained","🗝 Llave dorada obtenida"],"🗝 Clé ornée obtenue":["🗝 Ornate key obtained","🗝 Llave adornada obtenida"],
 "Une grille se lève quelque part…":["Somewhere, a gate rises…","En algún lugar, una reja se levanta…"],"Le réceptacle s'illumine !":["The receptacle lights up!","¡El receptáculo se ilumina!"],
 "Le calice s'embrase de lumière !":["The chalice blazes with light!","¡El cáliz arde de luz!"],"La grande porte s'ouvre !":["The great door opens!","¡La gran puerta se abre!"],
 "La salle du trône est vide… Le maître du temple t'attend ailleurs.":["The throne room is empty… The master of the temple awaits you elsewhere.","La sala del trono está vacía… El amo del templo te espera en otra parte."]});
Object.assign(TX,{"Le temple — rez-de-chaussée":["Храм — первый этаж","La templo — teretaĝo"],"Le temple — sous-sol":["Храм — подземелье","La templo — kelo"],"Le temple — premier étage":["Храм — второй этаж","La templo — unua etaĝo"],
 "⛏ Pioche obtenue":["⛏ Кирка получена","⛏ Pioĉo akirita"],"🏆 Calice de la Relique obtenu":["🏆 Чаша Реликвии получена","🏆 Kaliko de la Relikvo akirita"],"🗝 Clé d'argent obtenue":["🗝 Серебряный ключ получен","🗝 Arĝenta ŝlosilo akirita"],
 "🗝 Clé dorée obtenue":["🗝 Золотой ключ получен","🗝 Ora ŝlosilo akirita"],"🗝 Clé ornée obtenue":["🗝 Узорный ключ получен","🗝 Ornama ŝlosilo akirita"],"Une grille se lève quelque part…":["Где-то поднимается решётка…","Ie, krado leviĝas…"],
 "Le réceptacle s'illumine !":["Чаша-приёмник засияла!","La ricevujo lumiĝas!"],"Le calice s'embrase de lumière !":["Чаша вспыхивает светом!","La kaliko ekflamas de lumo!"],"La grande porte s'ouvre !":["Большая дверь открывается!","La granda pordo malfermiĝas!"],
 "La salle du trône est vide… Le maître du temple t'attend ailleurs.":["Тронный зал пуст… Хозяин храма ждёт тебя в другом месте.","La tronsalono estas malplena… La mastro de la templo atendas vin aliloke."]});
