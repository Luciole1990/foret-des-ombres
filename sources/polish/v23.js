/* ===== v23 — RENARD, SQUELETTES, EAU, ÉRUPTION, DÉCORS : pixel art redessiné d'après les références de Mél =====
   Tout est peint avec le moteur Art (1 pixel d'art = 1 pixel monde, palettes à 6 tons, tramage, contour sombre), puis mis en cache. */
const VR={fur:mkRamp('#d06a2c'),cream:mkRamp('#ecd6a8'),cloak:mkRamp('#2e7448'),trim:mkRamp('#b8423a'),pack:mkRamp('#8c4c28'),strap:mkRamp('#5c2c1a'),
 blue:mkRamp('#2c5aa0'),roll:mkRamp('#dcc096'),staff:mkRamp('#8c5428'),boot:mkRamp('#4c2c1c'),amber:mkRamp('#ffb848')};
const V_INK=[26,16,22],V_SHINE=[255,244,214];
// Disque éclairé du haut-gauche (dx,dy ∈ [-1,1] fournis par Art.disc) ; aplat tramé
const vLit=(r,b)=>(x,y,dx,dy)=>toneOf(r,b-dx*.9-dy*1.1,x,y);
const vFlat=(r,b)=>(x,y)=>toneOf(r,b,x,y);

/* --- LE RENARD VOYAGEUR (remplace le sage du niveau 1 : mêmes dialogues) --- */
const FOX_W=58,FOX_H=54,FOX_OX=30,FOX_OY=51;            // tampon du corps, ancré aux pieds
const FOX_TAIL_FR=8,FOX_TAIL_PERIOD=1.9,FOX_TAIL_AMP=.26; // images de queue, période (s), amplitude du balancement (rad)
const FOX_TAIL_BASE=[13,-7],FOX_TAIL_ANG=-.22;          // attache de la queue (px depuis les pieds), angle de repos (vers la droite et le haut)
const FOX_EYE=[-13,-32],FOX_GEM=[-18.5,-45];             // œil et pierre du bâton (px depuis les pieds)
const FOX_BLINK_GAP=3.6,FOX_BLINK_T=.14,FOX_SHADOW_RX=19,FOX_TURN_DX=6;
const Fox={
 // Corps tourné vers la gauche : sac et couchage roulé, cape verte à capuche bordée de rouge, bâton fourchu à pierre d'ambre
 art(){if(this._a)return this._a;const a=new Art(FOX_W,FOX_H,FOX_OX,FOX_OY),R=VR,ix=(x,y,c)=>a.put(x,y,c);
  a.poly([[34,15],[46,13],[49,39],[36,41]],(x,y)=>toneOf(R.pack,3.2-(x-34)*.09+(y<20?.7:0),x,y));
  for(let y=16;y<40;y++)ix(39,y,toneOf(R.strap,2,39,y));
  a.rect(37,24,9,1,R.strap[1]);
  a.disc(48,29,3.4,5,vLit(R.blue,3));
  a.disc(41,9,10,4.6,(x,y,dx,dy)=>toneOf(R.roll,(x+Math.round(y*.6))%5<1?1.2:3.4-dy,x,y));
  a.disc(50,9,3.8,4.4,(x,y,dx,dy)=>{const r=Math.hypot(dx,dy);return toneOf(R.roll,r>.5&&r<.78?1.4:3.6-dx,x,y)});
  // cape : plus sombre vers le dos, plis verticaux, ombre portée sous la capuche
  a.poly([[19,23],[36,21],[42,47],[15,47]],(x,y)=>{const fold=(x+Math.round((y-23)*.18))%6==0?-.9:0,sh=y<29&&x>21?-.7:0;return toneOf(R.cloak,3.4-(x-15)*.08+fold+sh+(vn(x*.5,y*.15,7)-.5)*.8,x,y)});
  for(let x=15;x<=42;x++){ix(x,45,toneOf(R.trim,3.2,x,45));ix(x,46,toneOf(R.trim,2,x,46))}
  a.line(18,24,15,45,R.trim[3]);a.line(19,24,16,45,R.trim[2]);
  a.rect(17,36,25,2,R.strap[2]);a.disc(24,37,2.3,2.3,vLit(R.amber,3.4));ix(24,37,R.strap[1]);
  a.rect(20,47,7,4,R.boot[2]);a.rect(18,49,2,2,R.boot[2]);a.rect(30,47,7,4,R.boot[1]);a.rect(28,49,2,2,R.boot[1]);
  for(let y=5;y<=50;y++){ix(11,y,R.staff[4]);ix(12,y,R.staff[2])}
  a.line(11,8,8,2,R.staff[3]);a.line(12,7,16,1,R.staff[3]);a.line(9,4,6,3,R.staff[2]);
  a.disc(11.5,6,2.3,2.5,vLit(R.amber,3.8));
  a.disc(25,18,10,9.5,vLit(R.cloak,3.3));a.poly([[29,10],[39,13],[33,21]],vFlat(R.cloak,2.5));
  a.poly([[19,12],[17,4],[23,10]],vFlat(R.fur,3.5));a.poly([[24,11],[26,4],[28.5,11]],vFlat(R.fur,2.8));
  ix(17,4,V_INK);ix(17,5,V_INK);ix(26,4,V_INK);ix(26,5,V_INK);ix(19,9,R.cream[3]);ix(26,8,R.cream[2]);
  a.disc(20,21,7.2,6.8,vFlat(R.trim,2.6));a.disc(20,21,5.6,5.4,vLit(R.fur,3.4));
  a.poly([[17,18],[7,20.5],[8,23.5],[17,25]],(x,y)=>toneOf(R.fur,3.8-(y-18)*.2,x,y));
  a.poly([[17,22.5],[8,23],[10,25.5],[19,27]],vFlat(R.cream,3.5));a.disc(20,24.5,2.6,2.2,vFlat(R.cream,3.7));
  a.rect(7,20,2,2,V_INK);a.line(11,24,15,24,R.cream[1]);a.line(16,18,20,17,R.fur[1]);
  ix(17,19,V_INK);ix(18,19,V_INK);ix(17,20,V_INK);ix(18,20,V_INK);ix(17,19,V_SHINE);
  a.poly([[19,26],[25,28],[17,33],[13,30]],vFlat(R.cloak,3.6));a.line(19,26,13,30,R.cloak[5]);a.line(25,28,17,33,R.cloak[1]);a.disc(14.5,31,1.8,2,vFlat(R.trim,3));a.disc(12,30.5,2.3,2.2,vLit(R.fur,3.5));
  a.outline();return this._a=a},
 // Queue touffue : image k du balancement, ancrée à sa base
 tail(k){const c=this._t||(this._t=[]);if(c[k])return c[k];const a=new Art(32,26,2,14),R=VR,A=FOX_TAIL_ANG+Math.sin(k/FOX_TAIL_FR*Math.PI*2)*FOX_TAIL_AMP,co=Math.cos(A),si=Math.sin(A);
  for(let py=0;py<a.h;py++)for(let px=0;px<a.w;px++){const qx=px+.5-a.ox,qy=py+.5-a.oy,u=qx*co+qy*si,v=-qx*si+qy*co,n=(hash2(px,py,31)-.5)*.35;
   const tip=((u-21)/6.6)**2+(v/5.4)**2<=1+n,body=((u-11)/11.5)**2+(v/6.2)**2<=1+n;
   if(tip)a.put(px,py,toneOf(R.cream,3.6-v*.22,px,py));else if(body)a.put(px,py,toneOf(R.fur,3.5-v*.2-(u<4?.6:0),px,py))}
  a.outline();return c[k]=a},
 // (x,y) : pieds à l'écran (px monde) ; k : échelle d'apparition ; flip : tourné vers la droite
 draw(x,y,k=1,flip=0){const by=Opt.noAnim?0:Math.round(Math.sin(T*2)*.8),fr=Opt.noAnim?0:Math.floor(((T/FOX_TAIL_PERIOD)%1)*FOX_TAIL_FR);
  X.save();X.translate(x,y);if(flip)X.scale(-1,1);if(k!=1)X.scale(k,k);
  blitArt(this.tail(fr),FOX_TAIL_BASE[0],FOX_TAIL_BASE[1]+by);blitArt(this.art(),0,by);
  if(!Opt.noAnim&&T%FOX_BLINK_GAP<FOX_BLINK_T){X.fillStyle='rgb('+VR.fur[3]+')';X.fillRect(FOX_EYE[0],FOX_EYE[1]+by,2,2);X.fillStyle='rgb('+V_INK+')';X.fillRect(FOX_EYE[0],FOX_EYE[1]+by+1,2,1)}
  const gl=Opt.noFlash?.55:.45+.25*Math.sin(T*3),gx=FOX_GEM[0],gy=FOX_GEM[1]+by,g=X.createRadialGradient(gx,gy,0,gx,gy,10);
  g.addColorStop(0,'rgba(255,200,90,'+gl+')');g.addColorStop(1,'rgba(255,170,60,0)');X.globalCompositeOperation='lighter';X.fillStyle=g;X.fillRect(gx-10,gy-10,20,20);
  X.restore()}};

/* --- LES SQUELETTES : ennemis des châteaux et des donjons (remplacent les ombres du château du niveau 7) ---
   Pièces peintes une fois (crâne + casque, mâchoire, cage thoracique + pagne, jambes en 4 temps, bras armé rastérisé à chaque angle)
   puis assemblées à chaque image : l'arme reste nette en tournant. Repère : pieds en (0,0), tourné vers la droite (fc = -1 : miroir). */
const SKR={bone:mkRamp('#e4dabe'),steel:mkRamp('#aab2be'),iron:mkRamp('#646a78'),horn:mkRamp('#d6bc86'),leather:mkRamp('#8c5a32'),rag:mkRamp('#3c3440'),
 robe:mkRamp('#2c3c70'),gold:mkRamp('#f2b640'),gem:mkRamp('#e0302a'),wood:mkRamp('#7a4a26')};
const SK_SOCKET=[22,12,20],SK_HOLLOW=[40,26,34];
const SK_HIP=-12,SK_NECK=-23,SK_SH=[4,-22],SK_BSH=[-4,-22],SK_ARM=8;      // hanches, cou, épaules (px depuis les pieds), longueur du bras
const SK_EYES=[[-3,-12],[5.5,-12]];                                       // orbites (px depuis le cou)
const SK_SW_T=.5,SK_ATK_R=1.5,SK_WALK=7,SK_DIE_T=.8,SK_PILE_T=4,SK_FADE_T=1; // coup (s), portée du geste (cases), pas par case, chute (s), tas d'os (s), fondu (s)
const SK_POSE={rest:[.45,.5],raise:[3.5,-2.2],strike:[1.35,1.9]};        // [bras depuis le bas, arme depuis le haut] (rad, vers l'avant > 0)
const SK_POSE_STAFF={rest:[.35,.12],raise:[2.9,-.2],strike:[1.5,1.1]};    // le mage lève son bâton puis le pointe
const SK_CAST_R=6,SK_KEEP=2.6,SK_CAST_T=.6,SK_CAST_CD=2.4,SK_ORB_V=3.4,SK_ORB_LIFE=3,SK_ORB_HIT=.45; // mage : portée, distance gardée, incantation, recharge, boule de feu
const SKEL_TYPES=[
 {id:'sk1',sk:1,lvl:7,hp:1,v:1.15,r:9,rad:.6,w:1,h:1,helm:'',wpn:'sabre',off:'',cloth:'rag',eye:'#ffd84a',gl:'255,216,74',eyes:[],ic:'💀',kill:'Squelette terrassé !',
  n:['Squelette','Skeleton','Esqueleto'],d:["Un vieux soldat du château, sabre ébréché à la main. Rapide mais fragile : un coup d'épée.","An old soldier of the castle, chipped sabre in hand. Quick but fragile: one sword hit.","Un viejo soldado del castillo, con un sable mellado. Rápido pero frágil: un golpe de espada."]},
 {id:'sk2',sk:1,lvl:7,hp:3,v:.8,r:9,rad:.65,w:1,h:1,helm:'horn',wpn:'sword',off:'shield',cloth:'rag',eye:'#c8ff5a',gl:'200,255,90',eyes:[],ic:'🛡️',kill:'Squelette terrassé !',
  n:['Squelette casqué','Helmed skeleton','Esqueleto con casco'],d:["Casque à cornes et bouclier de bois : il avance lentement mais encaisse. Trois coups d'épée.","Horned helmet and wooden shield: slow, but it takes a beating. Three sword hits.","Casco con cuernos y escudo de madera: avanza despacio pero aguanta. Tres golpes de espada."]},
 {id:'sk3',sk:1,lvl:7,hp:2,v:.95,r:9,rad:.65,w:1,h:1,helm:'cap',wpn:'axe',off:'',cloth:'leather',eye:'#7fd8ff',gl:'127,216,255',eyes:[],ic:'🪓',kill:'Squelette terrassé !',
  n:['Squelette à la hache','Axe skeleton','Esqueleto del hacha'],d:["Casque de cuir et grande hache : un bourreau qui n'a jamais quitté son poste. Deux coups d'épée.","Leather helmet and a big axe: an executioner who never left his post. Two sword hits.","Casco de cuero y gran hacha: un verdugo que nunca dejó su puesto. Dos golpes de espada."]},
 {id:'sk4',sk:1,lvl:7,hp:2,v:.85,r:10,rad:.6,w:1,h:1,helm:'hood',wpn:'staff',off:'',cloth:'robe',rng:1,eye:'#ff4a3a',gl:'255,74,58',eyes:[],ic:'🔮',kill:'Squelette terrassé !',
  n:['Squelette mage','Skeleton mage','Esqueleto mago'],d:["Il garde ses distances et lance des boules de feu avec son bâton. Esquive-les, puis fonce sur lui. Deux coups d'épée.","It keeps its distance and hurls fireballs from its staff. Dodge them, then rush it. Two sword hits.","Mantiene la distancia y lanza bolas de fuego con su bastón. Esquívalas y lánzate sobre él. Dos golpes de espada."]}];
Object.assign(D,{"Squelette terrassé !":["Skeleton destroyed!","¡Esqueleto derrotado!"]});
Object.assign(TX,{"Squelette terrassé !":["Скелет повержен!","Skeleto venkita!"],
 "Squelette":["Скелет","Skeleto"],"Squelette casqué":["Скелет в шлеме","Kaskita skeleto"],"Squelette à la hache":["Скелет с топором","Hakila skeleto"],"Squelette mage":["Скелет-маг","Magia skeleto"],
 [SKEL_TYPES[0].d[0]]:["Старый солдат замка с зазубренной саблей. Быстрый, но хрупкий: один удар мечом.","Maljuna soldato de la kastelo, kun ebriĉita sabro. Rapida sed fragila: unu glavobato."],
 [SKEL_TYPES[1].d[0]]:["Рогатый шлем и деревянный щит: идёт медленно, но держит удар. Три удара мечом.","Korna kasko kaj ligna ŝildo: malrapida, sed eltenas batojn. Tri glavobatoj."],
 [SKEL_TYPES[2].d[0]]:["Кожаный шлем и большой топор: палач, так и не покинувший пост. Два удара мечом.","Leda kasko kaj granda hakilo: ekzekutisto kiu neniam forlasis sian postenon. Du glavobatoj."],
 [SKEL_TYPES[3].d[0]]:["Держится на расстоянии и мечет огненные шары посохом. Увернись и бросайся на него. Два удара мечом.","Ĝi tenas distancon kaj ĵetas fajrobulojn per sia bastono. Evitu ilin, poste kuru al ĝi. Du glavobatoj."]});
const ekey=t=>t.id||t.lvl; // identifiant d'une sorte d'ennemi (vignette, rencontre) : les squelettes partagent le niveau 7 avec le Ronceux
const Skel={orbs:[],fx:[],c:{},
 spr(k,mk){return this.c[k]||(this.c[k]=mk())},
 // Crâne de face (trois quarts vers la droite) + casque ; ancré au cou
 head(t){return this.spr('h'+t.helm,()=>{const a=new Art(40,32,20,29),R=SKR,cx=20,ix=(x,y,c)=>a.put(x,y,c),h=t.helm;
  if(h=='hood'){a.disc(cx-1,14,12.5,12,vLit(R.robe,3));a.poly([[cx-8,4],[cx-18,10],[cx-16,22],[cx-9,17]],vFlat(R.robe,2.2))}
  if(h=='hood')a.disc(cx+1.5,17,8,7.5,vLit(R.bone,3.4));else a.disc(cx,14,10,9.5,vLit(R.bone,3.4));
  a.poly([[cx-7,18],[cx+8,18],[cx+6,26],[cx-5,26]],(x,y)=>toneOf(R.bone,3.2-(y-18)*.12,x,y));
  for(let x=cx-5;x<=cx+6;x++){ix(x,25,x%2?R.bone[4]:SK_HOLLOW);ix(x,26,R.bone[2])}
  a.disc(cx-3,16,3,3.3,SK_SOCKET);a.disc(cx+5.5,16,2.7,3.3,SK_SOCKET);a.line(cx-6,12,cx-1,12,R.bone[2]);a.line(cx+3,12,cx+8,12,R.bone[2]);
  ix(cx+2,20,SK_SOCKET);ix(cx+3,20,SK_SOCKET);ix(cx+2,21,SK_SOCKET);
  if(!h){a.line(cx-6,6,cx-4,9,R.bone[1]);a.line(cx-4,9,cx-5,11,R.bone[1]);ix(cx+5,5,R.bone[1]);ix(cx+6,6,R.bone[1])}
  if(h=='horn'){a.poly([[cx-9,12],[cx-15,9],[cx-18,2],[cx-15,4],[cx-9,8]],(x,y)=>toneOf(R.horn,y<5?1.4:3.4,x,y));
   a.poly([[cx+9,12],[cx+15,9],[cx+18,2],[cx+15,4],[cx+9,8]],(x,y)=>toneOf(R.horn,y<5?1.4:2.8,x,y));
   a.disc(cx,12,11,9.5,(x,y,dx,dy)=>y<=13?toneOf(R.iron,3.6-dx*.9-dy*1.2,x,y):null);
   for(let x=cx-11;x<=cx+11;x++){ix(x,12,R.iron[1]);ix(x,13,R.iron[2]);if((x-cx)%4==0)ix(x,12,R.gold[4])}a.rect(cx+1,14,2,6,R.iron[3])}
  if(h=='cap'){a.disc(cx,12,10.6,8.8,(x,y,dx,dy)=>y<=12?toneOf(R.leather,3.4-dx*.8-dy,x,y):null);
   for(let x=cx-10;x<=cx+10;x++){ix(x,11,R.leather[1]);ix(x,12,R.leather[2]);if(x%3==0)ix(x,11,R.bone[3])}a.line(cx,3,cx,10,R.leather[1]);
   a.rect(cx-11,12,3,6,R.leather[2]);a.rect(cx+9,12,3,5,R.leather[1])}
  if(h=='hood'){a.disc(cx+1.5,17,9,8.4,(x,y,dx,dy)=>{const r=dx*dx+dy*dy;return r>.78&&r<=1&&y<23?R.robe[1]:null});ix(cx+1,27,R.gold[3]);ix(cx+2,27,R.gold[4])}
  a.outline();return a})},
 jaw(){return this.spr('jaw',()=>{const a=new Art(16,6,8,0),R=SKR;a.poly([[1,0],[14,0],[12,4.5],[3,4.5]],(x,y)=>toneOf(R.bone,3-y*.3,x,y));
  for(let x=2;x<14;x++)a.put(x,0,x%2?R.bone[4]:SK_HOLLOW);a.outline();return a})},
 // Cage thoracique, bassin et vêtement ; ancrée aux hanches
 torso(t){return this.spr('t'+t.cloth,()=>{const a=new Art(24,24,12,13),R=SKR,c=t.cloth,ix=(x,y,col)=>a.put(x,y,col);
  a.rect(7,2,10,8,SK_HOLLOW);a.rect(11,0,2,13,R.bone[2]);a.line(6,1,18,1,R.bone[4]);
  for(const y of [3,5,7]){a.line(7,y,17,y,R.bone[3]);ix(6,y+1,R.bone[2]);ix(18,y+1,R.bone[2])}
  a.poly([[8,10],[16,10],[15,13],[9,13]],vFlat(R.bone,3));
  if(c=='rag'){a.rect(7,10,10,3,R.rag[2]);for(const [x,l] of [[7,4],[9,6],[12,5],[14,7],[16,4]])for(let y=13;y<13+l;y++)ix(x,y,toneOf(R.rag,2.4-(y-13)*.2,x,y));a.line(7,10,17,10,R.leather[2]);ix(12,10,R.steel[3])}
  if(c=='leather'){a.poly([[13,2],[18,1],[18,10],[13,10]],(x,y)=>toneOf(R.leather,3.2-(x-13)*.2,x,y));a.line(7,10,17,10,R.leather[1]);
   for(const x of [7,9,11,13,15,17])for(let y=11;y<16;y++)ix(x,y,toneOf(R.leather,2.6-(y-11)*.2,x,y))}
  if(c=='robe'){a.poly([[5,0],[19,0],[21,22],[3,22]],(x,y)=>toneOf(R.robe,3.2-(x-3)*.06+((x+(y>>2))%5==0?-.8:0),x,y));
   a.poly([[7,0],[17,0],[14,5],[10,5]],vFlat(R.gold,3.2));a.disc(12,6,2,2,vLit(R.gem,3.6));for(let x=3;x<=21;x++)ix(x,21,R.gold[2])}
  a.outline();return a})},
 // Jambes : temps de marche k (0 = debout) ; ancrées aux hanches
 legs(k){return this.spr('l'+k,()=>{const a=new Art(18,16,9,1),R=SKR,F=[[[6,0],[12,0]],[[4,0],[13,2]],[[7,1],[10,0]],[[10,2],[5,0]]][k];
  F.forEach(([fx,lift],i)=>{const hx=i?11:7,ky=6,kx=(hx+fx)/2+1,fy=13-lift;for(const d of [0,1]){a.line(hx+d,1,kx+d,ky,R.bone[3-i]);a.line(kx+d,ky,fx+d,fy,R.bone[3-i])}a.rect(fx,fy,3,2,R.bone[2-i]);a.put(kx,ky,R.bone[4])});
  a.outline();return a})},
 // Bras armé à la pose (ba = bras depuis le bas, wa = arme depuis le haut) ; ancré à l'épaule
 arm(t,ba,wa){const k=t.wpn+'|'+ba.toFixed(2)+'|'+wa.toFixed(2);return this.spr(k,()=>{const a=new Art(60,60,30,30),R=SKR,hx=30+Math.sin(ba)*SK_ARM,hy=30+Math.cos(ba)*SK_ARM,
   ux=Math.sin(wa),uy=-Math.cos(wa),vx=Math.cos(wa),vy=Math.sin(wa),pt=(al,ac)=>[hx+ux*al+vx*ac,hy+uy*al+vy*ac],acr=(x,y)=>(x+.5-hx)*vx+(y+.5-hy)*vy,wp=t.wpn;
  for(const d of [0,1])a.line(30+d,30,hx+d,hy,R.bone[3]);
  if(wp=='sabre'||wp=='sword'){const L=wp=='sabre'?17:16,cv=s=>wp=='sabre'?.035*(s-3)**2:0,top=[],bot=[];
   for(let s2=3;s2<=L;s2++){const hw=s2<L-2?1.3:1.3*(L-s2)/2;top.push(pt(s2,cv(s2)+hw));bot.unshift(pt(s2,cv(s2)-hw))}
   a.poly(top.concat(bot),(x,y)=>toneOf(R.steel,acr(x,y)>.2?4.4:2.6,x,y));
   a.poly([pt(-2,-.9),pt(3,-.9),pt(3,.9),pt(-2,.9)],vFlat(R.wood,2.4));a.poly([pt(2,-3),pt(3.2,-3),pt(3.2,3),pt(2,3)],vFlat(wp=='sword'?R.gold:R.iron,3.2))}
  if(wp=='axe'){a.poly([pt(-4,-.9),pt(16,-.9),pt(16,.9),pt(-4,.9)],vFlat(R.wood,2.8));
   a.poly([pt(10,.6),pt(8.5,6.5),pt(12.5,8.2),pt(16.5,7),pt(15.5,.6)],(x,y)=>toneOf(R.steel,acr(x,y)>5.6?4.6:2.4,x,y));a.poly([pt(11,-.6),pt(13,-3.4),pt(14.5,-.6)],vFlat(R.iron,2.6))}
  if(wp=='staff'){a.poly([pt(-9,-.9),pt(16,-.9),pt(16,.9),pt(-9,.9)],vFlat(R.wood,2.2));for(const sd of [-1,1])a.line(...pt(16,0),...pt(20,sd*2.8),R.gold[3]);
   const g=pt(19.5,0);a.disc(g[0],g[1],2.5,2.5,vLit(R.gem,3.8));a.gem=[g[0]-a.ox,g[1]-a.oy]}
  a.disc(hx,hy,1.8,1.8,vLit(R.bone,3.6));a.outline();return a})},
 back(t){return this.spr('b'+t.off,()=>{const a=new Art(14,16,7,2),R=SKR;for(const d of [0,1])a.line(6+d,2,5+d,10,R.bone[2]);a.disc(5.5,11,1.7,1.7,vFlat(R.bone,2.6));a.outline();return a})},
 shield(){return this.spr('shield',()=>{const a=new Art(18,18,9,9),R=SKR;
  a.disc(9,9,7.5,7.5,(x,y,dx,dy)=>{const r=Math.hypot(dx,dy);return r>.82?toneOf(R.iron,3.4-dx-dy,x,y):toneOf(R.wood,(x%4==0?1.8:3.2)-dx*.6-dy*.6,x,y)});
  a.disc(9,9,1.9,1.9,vLit(R.iron,4));a.outline();return a})},
 // Pose du bras armé selon le temps du coup (élan → coup → retour), quantifiée pour le cache
 pose(e){const q=v=>Math.round(v*6)/6,S=e.ty.wpn=='staff'?SK_POSE_STAFF:SK_POSE;let A=S.rest,B=S.rest,u=0;
  if(e.cs>0){A=S.rest;B=S.raise;u=Math.min(1,(1-e.cs/SK_CAST_T)*1.6)}
  else if(e.sw>0){const sw=1-e.sw/SK_SW_T;if(sw<.5){A=S.rest;B=S.raise;u=sw/.5}else if(sw<.74){A=S.raise;B=S.strike;u=(sw-.5)/.24}else{A=S.strike;B=S.rest;u=(sw-.74)/.26}}
  return[q(A[0]+(B[0]-A[0])*u),q(A[1]+(B[1]-A[1])*u)]},
 bob(e){return e.mv?(((e.wp||0)*SK_WALK|0)%2?-1:0):(Math.sin(T*3+(e.ph||0))>.7?-1:0)},
 draw(e,x,y){const t=e.ty;if(e.dead){this.corpseDraw(e,x,y);return}
  const fc=e.fc||1,hurt=e.stun>0&&e.hp<(e.max||t.hp),wk=e.mv?((e.wp||0)*SK_WALK|0)%4:0,by=this.bob(e),[ba,wa]=this.pose(e),atk=e.sw>0&&e.sw<SK_SW_T*.6;
  shadowAt(x,y,10,4,.4);X.save();X.translate(x+(hurt&&(T*40|0)%2?1:0),y);if(fc<0)X.scale(-1,1);if(hurt)X.globalAlpha=(T*16|0)%2?.55:1;
  blitArt(this.back(t),SK_BSH[0],SK_BSH[1]+by);blitArt(this.legs(wk),0,SK_HIP);blitArt(this.torso(t),0,SK_HIP+by);
  if(t.off=='shield')blitArt(this.shield(),-3,SK_HIP-6+by);
  blitArt(this.jaw(),1,SK_NECK-1+by+(atk||e.cs>0?2:0));blitArt(this.head(t),0,SK_NECK+by+(hurt?-1:0));
  for(const [ex,ey] of SK_EYES){X.fillStyle=t.eye;X.fillRect(ex-1,SK_NECK+ey+by-1,2,2)}
  const am=this.arm(t,ba,wa);blitArt(am,SK_SH[0],SK_SH[1]+by);X.restore();
  if(t.hp>1){const n=t.hp,py=y-58;for(let i=0;i<n;i++){const bx=x-n*PIP_STEP/2+i*PIP_STEP;X.fillStyle='rgba(0,0,0,.65)';X.fillRect(bx-1,py-1,PIP_W+2,PIP_H+2);X.fillStyle=i<e.hp?'#ff4a4a':'#3a1a1a';X.fillRect(bx,py,PIP_W,PIP_H)}}},
 // Mort : le crâne tombe et roule, la cage bascule, l'arme tombe à plat ; reste un tas d'os
 corpse(e){return e.dieT>=0&&(e.bq||e.dieT<SK_PILE_T+SK_FADE_T)},
 corpseDraw(e,x,y){const t=e.ty,fc=e.fc||1,u=Math.min(1,(e.dieT||0)/SK_DIE_T),ez=1-(1-u)*(1-u),bounce=Math.abs(Math.sin(u*Math.PI*2.5))*(1-u)*6;
  X.save();X.globalAlpha=e.bq?1:Math.max(0,1-Math.max(0,e.dieT-SK_PILE_T)/SK_FADE_T);X.translate(x,y);if(fc<0)X.scale(-1,1);
  const part=(a,px,py,rot)=>{X.save();X.translate(px,py);X.rotate(rot);blitArt(a,0,0);X.restore()};
  part(this.arm(t,SK_POSE.rest[0],SK_POSE.rest[1]),SK_SH[0]+ez*8,SK_SH[1]+ez*19,ez*1.4);
  part(this.legs(0),0,SK_HIP+ez*9,ez*1.45);part(this.torso(t),-ez*3,SK_HIP+ez*8,-ez*1.5);
  part(this.head(t),-ez*9,SK_NECK+ez*16-bounce,-ez*.9);X.restore()},
 // Déplacement : regard, pas, coup ; le mage garde ses distances et lance des boules de feu
 steer(e,dt,d,dx,dy,vx,vy,sp){const t=e.ty,J=Jeu.fx,hunt=d<t.r&&J.crown<=0&&J.lose<=0&&J.freeze<=0;
  if(e.sw>0)e.sw-=dt;if(e.cool>0)e.cool-=dt;
  if(t.rng&&hunt&&d<SK_CAST_R){if(d<SK_KEEP){vx=-dx/d;vy=-dy/d;sp*=.8}else sp=0;
   if(e.cs>0){e.cs-=dt;if(e.cs<=0)this.fire(e,dx/d,dy/d)}else if(!(e.cool>0)&&e.stun<=0&&this.los(e.x,e.y,Joueur.x,Joueur.y)){e.cs=SK_CAST_T;Snd.tone(320,.5,'sawtooth',.05,0,900,'s')}}
  else{e.cs=0;if(!t.rng&&hunt&&d<SK_ATK_R&&!(e.sw>0)&&e.stun<=0){e.sw=SK_SW_T;Snd.nz(.08,.05,2400,0,3)}}
  const sx=hunt?dx-dy:vx-vy;if(Math.abs(sx)>.05)e.fc=sx>0?1:-1;
  e.mv=sp>.05&&e.stun<=0;if(e.mv)e.wp=(e.wp||0)+sp*dt;return[vx,vy,sp]},
 los(x0,y0,x1,y1){const n=Math.ceil(Math.hypot(x1-x0,y1-y0)*3);for(let k=1;k<n;k++){const x=x0+(x1-x0)*k/n,y=y0+(y1-y0)*k/n;if(this.wall(x,y))return 0}return 1},
 wall(x,y){const r=Carte.g[Math.floor(x)];return !r||r[Math.floor(y)]===undefined||!!r[Math.floor(y)]},
 fire(e,ux,uy){this.orbs.push({x:e.x+ux*.5,y:e.y+uy*.5,vx:ux*SK_ORB_V,vy:uy*SK_ORB_V,t:0});e.cool=SK_CAST_CD;e.sw=SK_SW_T*.5;Snd.tone(700,.25,'square',.05,0,180,'s');Snd.nz(.3,.08,900,0,1)},
 dying(e,dt){if(!(e.dieT>=0)){e.dieT=0;e.sw=0;e.cs=0;Snd.crack()}else e.dieT+=dt},
 tick(dt){if(!Ennemis.list.some(e=>e.ty.sk&&!e.dead))this.orbs.length=0;
  for(let i=this.fx.length-1;i>=0;i--)if((this.fx[i].t+=dt)>.45)this.fx.splice(i,1);
  if(Jeu.fx.freeze>0)return;const p=Joueur;
  for(let i=this.orbs.length-1;i>=0;i--){const o=this.orbs[i];o.t+=dt;o.x+=o.vx*dt;o.y+=o.vy*dt;const ddx=p.x-o.x,ddy=p.y-o.y,hit=Math.hypot(ddx,ddy)<SK_ORB_HIT&&!Skills.air();
   if(hit||o.t>SK_ORB_LIFE||this.wall(o.x,o.y)){if(hit)Jeu.hurt(o,o.vx/SK_ORB_V,o.vy/SK_ORB_V);this.fx.push({x:o.x,y:o.y,t:0});this.orbs.splice(i,1)}}},
 // Après le brouillard : yeux qui luisent dans le noir, pierre du mage, boules de feu
 eyes(e,s){const t=e.ty,fc=e.fc||1,by=this.bob(e),g=(x,y,r,c,a)=>{const q=X.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,'rgba('+c+','+a+')');q.addColorStop(1,'rgba('+c+',0)');X.fillStyle=q;X.fillRect(x-r,y-r,r*2,r*2)};
  for(const [ex,ey] of SK_EYES){const x=s[0]+fc*ex,y=s[1]+SK_NECK+ey+by;g(x,y,6,t.gl,.6);X.fillStyle=t.eye;X.fillRect(x-1,y-1,2,2)}
  if(t.wpn=='staff'){const [ba,wa]=this.pose(e),gm=this.arm(t,ba,wa).gem;if(gm)g(s[0]+fc*(SK_SH[0]+gm[0]),s[1]+SK_SH[1]+gm[1]+by,e.cs>0?16:9,'255,90,50',e.cs>0?.8:.45)}},
 glow(vis){for(const o of this.orbs){const [x,y]=P(o.x,o.y),yy=y-16;if(!vis(x,yy))continue;
   for(let k=1;k<=3;k++){const [tx,ty]=P(o.x-o.vx*.035*k,o.y-o.vy*.035*k),q=X.createRadialGradient(tx,ty-16,0,tx,ty-16,7-k);q.addColorStop(0,'rgba(255,120,40,'+(.45-k*.1)+')');q.addColorStop(1,'rgba(255,80,20,0)');X.fillStyle=q;X.fillRect(tx-8,ty-24,16,16)}
   const q=X.createRadialGradient(x,yy,0,x,yy,12);q.addColorStop(0,'rgba(255,250,210,1)');q.addColorStop(.3,'rgba(255,170,60,.9)');q.addColorStop(1,'rgba(255,60,20,0)');X.fillStyle=q;X.fillRect(x-12,yy-12,24,24)}
  for(const f of this.fx){const [x,y]=P(f.x,f.y),u=f.t/.45,r=6+u*16;if(!vis(x,y))continue;const q=X.createRadialGradient(x,y-16,0,x,y-16,r);q.addColorStop(0,'rgba(255,200,90,'+(1-u)*.8+')');q.addColorStop(1,'rgba(255,80,20,0)');X.fillStyle=q;X.fillRect(x-r,y-16-r,r*2,r*2)}}};

/* --- L'EAU : on patauge au bord, on se noie au milieu ; éclaboussures et noyade animée ---
   Niveau 5 (rivières et lac du monde du dessus) : l'eau n'est plus un mur, le milieu noie. Niveau 7 : même noyade animée.
   depth(x,y) : 0 terre ferme, .5 on patauge, 1 eau profonde (cases du monde). */
const WATER_WADE=.46,WATER_DEEP=.72,WATER_SLOW=.7;          // niveau 5 : seuils du champ lissé des rivières (comme le dessin de l'eau), vitesse en pataugeant
const WATER_SINK_T=.95,WATER_BACK_T=1.3,WATER_SINK_PX=40;    // noyade : durée de l'enfoncement (s), retour au sol (s), profondeur (px)
const WATER_DROP_N=12,WATER_DROP_G=420,WATER_FX_T=.7;        // éclaboussure : gouttes, gravité (px/s²), durée (s)
const Water={sk:-1,dt0:0,safe:null,air:0,wet:0,fx:[],bub:[],
 monde(){return LEVELS[Jeu.lvl].mt&&Zone.cur=='haut'&&Monde.riv},
 // champ lissé des rivières (même formule que Monde.paintWater) ; ponts et passages = terre ferme
 fRiv(x,y){const M=Monde,i0=Math.floor(x),j0=Math.floor(y);if(i0<0||j0<0||i0>=N||j0>=N||M.bridge.has(i0*N+j0)||M.pass.has(i0*N+j0))return 0;
  const i=x-.5,j=y-.5,a=Math.floor(i),b=Math.floor(j),fa=i-a,fb=j-b,v=(p,q)=>p>=0&&q>=0&&p<N&&q<N&&M.riv[p][q]?1:0;
  return(v(a,b)*(1-fa)+v(a+1,b)*fa)*(1-fb)+(v(a,b+1)*(1-fa)+v(a+1,b+1)*fa)*fb},
 depth(x,y){if(Bosquet.on&&Zone.cur=='haut'&&Bosquet.wdp)return Bosquet.field(Bosquet.wdp,x,y)>BQ_DEEP?1:Bosquet.field(Bosquet.wsh,x,y)>.5?.5:0;
  if(this.monde()){const r=this.fRiv(x,y);return r>WATER_DEEP?1:r>WATER_WADE?.5:0}return 0},
 slow(){return this.monde()&&this.depth(Joueur.x,Joueur.y)>0?WATER_SLOW:1},
 // niveau 5 : les rivières redeviennent franchissables (sauf cascades, parois et cases occupées) ; les chemins tracés au toucher les contournent
 open(C){const M=Monde,g=C.g,occ=new Set(C.objs.map(o=>o.i*N+o.j));this.deepCells=[];
  for(let i=0;i<N;i++)for(let j=0;j<N;j++)if(M.riv[i][j]&&g[i][j]&&!occ.has(i*N+j)&&!Relief.cliff[i*N+j]&&!M.steep(i,j)){g[i][j]=0;this.deepCells.push([i,j])}
  if(!Carte._wpath){const f=Carte.path.bind(Carte);Carte._wpath=1;
   Carte.path=(a,b,c,d)=>{if(!Water.monde())return f(a,b,c,d);const g=Carte.g,ch=[];for(const [i,j] of Water.deepCells||[])if(!g[i][j]){g[i][j]=1;ch.push([i,j])}const r=f(a,b,c,d);for(const [i,j] of ch)g[i][j]=0;return r}}},
 splash(x,y,k=1){this.fx.push({x,y,t:0,k,d:Array.from({length:Math.round(WATER_DROP_N*k)},(_,n)=>{const a=n/WATER_DROP_N*6.28+Math.random()*.5,v=40+Math.random()*60;return[Math.cos(a)*v*.9,-(70+Math.random()*90)*k,Math.sin(a)*v*.35]})});
  Snd.nz(.22*k,.12*k,1500,0,1.2);Snd.nz(.12,.06,3800,.05,2)},
 // noyade : Lucifer s'enfonce en se débattant, des bulles remontent, une vie est perdue, retour au dernier endroit sûr
 drown(safe){const J=Jeu,j=Joueur,s=Quete.s;if(J.won||J.over||s.ph=='drown')return;s.ph='drown';this.dt0=0;this.sk=0;this.safe=safe||this.safe||[j.x,j.y];j.path=[];
  Snd.sfx('hurt');this.splash(j.x,j.y,1.5);Jeu.msg(tr("L'eau profonde t'a englouti !"));if(!Cheat.life)J.lives--;Jeu.hud();if(J.lives<=0){J.over=1;Snd.sfx('over');$('over').style.display='flex'}},
 cine(dt){const s=Quete.s,j=Joueur;this.dt0+=dt;j.path=[];
  if(this.sk>=0){this.sk=Math.min(1,this.dt0/WATER_SINK_T);if(Math.random()<dt*22)this.bub.push({x:j.x+(Math.random()-.5)*.5,y:j.y+(Math.random()-.5)*.3,t:0,r:1+Math.random()*2.2})}
  if(this.dt0>WATER_SINK_T&&this.sk>=0){this.sk=-1;[j.x,j.y]=this.safe;cam.x=j.x;cam.y=j.y;Jeu.inv=1.5}
  if(this.dt0>WATER_BACK_T)s.ph='off'},
 tick(dt){for(let i=this.fx.length-1;i>=0;i--)if((this.fx[i].t+=dt)>WATER_FX_T)this.fx.splice(i,1);
  for(let i=this.bub.length-1;i>=0;i--)if((this.bub[i].t+=dt)>.8)this.bub.splice(i,1);
  if(Quete.s.ph=='drown')return;this.sk=-1;const j=Joueur,air=Skills.air(),d=this.depth(j.x,j.y);
  if(this.air&&!air&&d>0)this.splash(j.x,j.y,d>=1?1.3:1);else if(!air&&d>0&&!this.wet)this.splash(j.x,j.y,.55);
  this.air=air;this.wet=d>0&&!air;
  if(!this.monde()||Zone.busy||Zone.cool>0||Quete.locked()||Jeu.won||Jeu.over)return;
  if(d>=1&&!air)this.drown();else if(d==0&&!air)this.safe=[j.x,j.y]},
 // Héros qui s'enfonce : tout ce qui passe sous la ligne d'eau est caché, il se débat de moins en moins
 player(f){if(this.sk<0)return f();const j=Joueur,[x,y]=P(j.x,j.y),k=this.sk,e=k*k*(3-2*k);
  X.save();X.beginPath();X.rect(x-80,y-260,160,262);X.clip();X.translate(x,y+e*WATER_SINK_PX);X.rotate(Math.sin(T*24)*.14*(1-k));X.translate(-x,-y);f();X.restore();
  X.save();X.strokeStyle='rgba(220,240,255,'+(.7*(1-k)+.2)+')';X.lineWidth=1.5;for(let q=0;q<2;q++){const t=(T*1.6+q*.5)%1;X.beginPath();X.ellipse(x,y+1,9+t*16,3.5+t*6,0,0,7);X.stroke()}X.restore()},
 drawFx(){if(!this.fx.length&&!this.bub.length&&!(this.monde()&&this.wet))return;X.save();
  if(this.monde()&&this.wet&&this.sk<0){const [x,y]=P(Joueur.x,Joueur.y);X.lineWidth=1;for(let q=0;q<2;q++){const t=(T*1.2+q*.5)%1;X.strokeStyle='rgba(220,240,255,'+.55*(1-t)+')';X.beginPath();X.ellipse(x,y+2,8+t*14,3+t*6,0,0,7);X.stroke()}}
  for(const f of this.fx){const [x,y]=P(f.x,f.y),u=f.t/WATER_FX_T,t=f.t;X.strokeStyle='rgba(225,242,255,'+.8*(1-u)+')';X.lineWidth=2*(1-u)+.5;X.beginPath();X.ellipse(x,y+1,(6+u*26)*f.k,(2.5+u*9)*f.k,0,0,7);X.stroke();
   X.fillStyle='rgba(200,230,255,'+(1-u)+')';for(const [vx,vy,vz] of f.d){const px=x+vx*t,py=y+vy*t+WATER_DROP_G*t*t/2+vz*t;if(py<=y+3)X.fillRect(px-1,py-1,2,2+(vy+WATER_DROP_G*t<0?1:0))}}
  for(const b of this.bub){const [x,y]=P(b.x,b.y),u=b.t/.8;X.strokeStyle='rgba(210,235,255,'+(1-u)+')';X.lineWidth=1;X.beginPath();X.arc(x+Math.sin(b.t*9)*2,y-u*10,b.r,0,7);X.stroke()}
  X.restore()}};
D["L'eau profonde t'a englouti !"]=D["L'eau profonde t'a englouti !"]||["The deep water swallowed you!","¡El agua profunda te ha tragado!"];

/* --- ÉRUPTION EN VUE PANORAMIQUE (remplace l'ancienne cinématique en hauteur) ---
   Cadre de cinéma (bandes noires) : ciel étoilé bleu nuit → violet → horizon orange, montagnes en silhouette, cône large aux coulées dorées,
   plaine sombre où la lave avance ; à VOL_BOOM : éclair, colonne de feu, bombes de lave, puis le champignon de cendres rouge sombre aux bords rougeoyants.
   Fondu au noir, puis retour à la vue normale du jeu. Le calque est en pixels d'art (VOLP_LH lignes), agrandi sans lissage. */
const VOL_FADE=.7,VOL_T=12.5,VOL_BOOM=5.4;                      // durée des fondus, de la scène, instant de l'explosion (s)
const VOLP_LH=220,VOLP_AR=[1.6,2.3],VOLP_HOR=.7;               // lignes d'art ; rapport largeur/hauteur du cadre (portrait, paysage) ; horizon (fraction)
const VOLP_SKY=[[0,[10,14,44]],[.42,[34,26,82]],[.6,[84,40,104]],[.78,[176,72,78]],[1,[255,150,70]]]; // ciel du haut jusqu'à l'horizon
const VOLP_CAP=.15,VOLP_STREAMS=4;                              // hauteur du chapeau du champignon (fraction) ; coulées dans la plaine
const Volcan={cv:null,
 play(done){const box=this.box=document.createElement('div');box.style.cssText='position:fixed;inset:0;z-index:45;background:#000;opacity:0;transition:opacity '+VOL_FADE+'s;pointer-events:none';
  const c=this.cv=document.createElement('canvas'),A=innerWidth>innerHeight?VOLP_AR[1]:VOLP_AR[0];let dw=innerWidth,dh=dw/A;if(dh>innerHeight*.92){dh=innerHeight*.92;dw=dh*A}
  this.LH=VOLP_LH;this.LW=Math.round(VOLP_LH*A);this.K=this.LH/200;c.width=this.LW;c.height=this.LH;
  c.style.cssText='position:absolute;left:'+((innerWidth-dw)/2)+'px;top:'+((innerHeight-dh)/2)+'px;width:'+dw+'px;height:'+dh+'px;image-rendering:pixelated;opacity:0;transition:opacity '+VOL_FADE+'s';
  box.appendChild(c);document.body.appendChild(box);this.q=c.getContext('2d');this.q.imageSmoothingEnabled=false;
  this.init();this.t=-VOL_FADE;this.last=performance.now();this.boom=0;this.done=done;this.rumble(VOL_BOOM+.5,.55);
  requestAnimationFrame(()=>{box.style.opacity=1});setTimeout(()=>{c.style.opacity=1;this.t=0;this.loop()},VOL_FADE*1000)},
 loop(){const now=performance.now(),dt=Math.min(.05,(now-this.last)/1000);this.last=now;this.t+=dt;this.step(dt);this.draw();
  if(this.t<VOL_T)requestAnimationFrame(()=>this.loop());
  else{this.cv.style.opacity=0;setTimeout(()=>{this.box.style.opacity=0;setTimeout(()=>{this.box.remove();this.box=this.cv=null},VOL_FADE*1000);this.done()},VOL_FADE*1000)}},
 // grondement grave (bruit brun filtré), avec montée et descente
 rumble(d,v){try{const c=Snd.ctx(),vv=Snd.vol('s')*v;if(!c||vv<.001)return;const n=c.sampleRate*d|0,b=c.createBuffer(1,n,c.sampleRate),a=b.getChannelData(0);let l=0;
   for(let i=0;i<n;i++){l=(l+.03*(Math.random()*2-1))/1.03;a[i]=l*4*Math.min(1,i/(n*.15))*Math.min(1,(n-i)/(n*.35))}
   const s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();s.buffer=b;f.type='lowpass';f.frequency.value=170;g.gain.value=vv*2.2;s.connect(f);f.connect(g);g.connect(c.destination);s.start()}catch(e){}},
 // décor fixe, préparé une fois
 init(){const W=this.LW,H=this.LH,K=this.K,rn=seeded(5150),yH=this.yH=Math.round(H*VOLP_HOR),dith=(x,y)=>BAYER4[(y&3)*4+(x&3)]/16-.5;
  // ciel tramé et étoiles
  const sky=this.sky=volCv(W,H),qs=sky.getContext('2d'),si=qs.createImageData(W,H),sd=si.data;
  for(let y=0;y<H;y++){const u=Math.min(1,y/yH);let i=0;while(i<VOLP_SKY.length-2&&u>VOLP_SKY[i+1][0])i++;const [u0,c0]=VOLP_SKY[i],[u1,c1]=VOLP_SKY[i+1],f=Math.max(0,Math.min(1,(u-u0)/(u1-u0)));
   for(let x=0;x<W;x++){const o=(y*W+x)*4;for(let k=0;k<3;k++)sd[o+k]=Math.max(0,Math.min(255,Math.round((c0[k]+(c1[k]-c0[k])*f)/9+dith(x,y)*.9)*9));sd[o+3]=255}}
  qs.putImageData(si,0,0);this.stars=Array.from({length:Math.round(W*H/150)},()=>[rn()*W|0,rn()*yH*.72|0,rn()]);
  for(const [x,y,b] of this.stars){qs.fillStyle='rgba(255,248,236,'+(.25+.6*b)*(1-y/(yH*.8))+')';qs.fillRect(x,y,1,1)}
  // montagnes en silhouette : lointaines (brume violette rougie), puis plus proches et plus sombres ; le milieu reste au volcan
  const ridge=(col,top,amp,seed,gap)=>{const c=volCv(W,H),q=c.getContext('2d'),r=seeded(seed);q.fillStyle=col;let h=0,v=0;
   for(let x=0;x<W;x++){v+=(r()-.5)*1.3;v*=.96;h=Math.max(0,top+v*6+Math.sin(x*.035+seed)*amp*.4+(hash2(x>>3,seed,2)-.5)*amp*.5);const mid=Math.abs(x-W*.5)/(W*.5),cut=mid<gap?(gap-mid)/gap*amp*1.6:0;
    const yy=Math.round(yH-Math.max(2,h+amp*mid*.8-cut));q.fillRect(x,yy,1,yH-yy+1)}return c};
  this.far=ridge('rgb(92,40,82)',H*.07,H*.11,31,.3);this.near=ridge('rgb(34,20,48)',H*.03,H*.16,47,.42);
  // le cône : large, cratère étroit, coulées dorées
  this.art=VolcanArt.make(Math.round(W*.86),Math.round(H*.44),77,{cw:.034});this.vx=Math.round(W*.5);this.y0=yH-this.art.h+Math.round(H*.035);
  this.cx=this.vx;this.cy=this.y0+this.art.crY;
  // plaine sombre au premier plan, rochers et arbres morts en silhouette
  const fg=this.fg=volCv(W,H),qf=fg.getContext('2d'),fi=qf.createImageData(W,H),fd=fi.data;
  for(let y=yH;y<H;y++){const v=(y-yH)/(H-yH);for(let x=0;x<W;x++){const n=vnoise(x*.08,y*.25,9)-.5,b=.34-v*.26+n*.12+dith(x,y)*.06,o=(y*W+x)*4;fd[o]=Math.round(40*b+6);fd[o+1]=Math.round(26*b+4);fd[o+2]=Math.round(66*b+10);fd[o+3]=255}}
  qf.putImageData(fi,0,0);
  const rock=(x0,x1,top,seed,side)=>{const r=seeded(seed);let h=0;for(let x=x0;x<x1;x++){const u=(x-x0)/(x1-x0),k=side<0?1-u:u;h=top+(1-Math.pow(k,1.6))*H*.12+(r()-.5)*3+Math.sin(x*.3+seed)*1.5;const yy=Math.round(H-h);
    qf.fillStyle='#08060e';qf.fillRect(x,yy,1,H-yy);qf.fillStyle='#2e2242';qf.fillRect(x,yy,1,1);if(x%5==0&&r()<.5){qf.fillStyle='#1a1428';qf.fillRect(x,yy+3+(r()*6|0),2,1)}}};
  rock(0,Math.round(W*.3),H*.08,3,-1);rock(Math.round(W*.72),W,H*.1,8,1);
  const tree=(x,y,h,seed)=>{const r=seeded(seed);qf.fillStyle='#08060e';qf.fillRect(x,y-h,2,h);for(let k=0;k<4;k++){const by=y-h*(.45+k*.14),dir=k%2?1:-1,L=h*(.35-k*.06);for(let s=0;s<L;s++)qf.fillRect(Math.round(x+dir*s),Math.round(by-s*.55-(r()<.2?1:0)),1,1)}};
  tree(Math.round(W*.86),Math.round(H-H*.17),Math.round(H*.17),5);tree(Math.round(W*.93),Math.round(H-H*.15),Math.round(H*.12),6);tree(Math.round(W*.07),Math.round(H-H*.15),Math.round(H*.11),7);
  // coulées de lave dans la plaine : du pied du cône vers nous, de plus en plus larges
  this.streams=[];const bw=A0=>A0.w*.62;for(let n=0;n<VOLP_STREAMS;n++){const r=seeded(90+n*7),f=n/(VOLP_STREAMS-1)-.5;let x=this.cx+f*bw(this.art)+(r()-.5)*W*.03,y=yH-2,dir=f*1.1+(r()-.5)*.4;const pts=[];
   while(y<H+4){pts.push([x,y,.8+(y-yH)/(H-yH)*3.4]);y+=1.4;x+=dir+(r()-.5)*1.4+Math.sin(y*.11+n*2.3)*.9;dir=dir*.97+(r()-.5)*.08}this.streams.push(pts)}
  this.sparks=[];this.puffs=[];this.rocks=[];this.lava=[];this.embers=[];this.flash=0;this.shake=0;this.k=0;this.warn=0;this.pid=0;
  this.pl=volCv(W,H);this.pq=this.pl.getContext('2d');this.pq.imageSmoothingEnabled=false},
 warmPuff(q,p,a){if(a<=.02||p.r<3)return;const B=[24,36,52,76,108,150,210],t=p.r*2.3;let sz=B[0];for(const b of B)if(Math.abs(b-t)<Math.abs(sz-t))sz=b;
  const sp=VolcanArt.sprite(sz,(p.id%4+4)%4),w=Math.round(t);q.globalAlpha=Math.min(1,a);q.drawImage(sp.warm,Math.round(p.x-w/2),Math.round(p.y-w/2),w,w);q.globalAlpha=1},
 step(dt){const t=this.t,r=Math.random,W=this.LW,H=this.LH,K=this.K,cx=this.cx,cy=this.cy,cap=H*VOLP_CAP;
  const pre=Math.max(0,Math.min(1,t/VOL_BOOM));this.warn=pre;this.k=t<VOL_BOOM?.3+.5*pre*pre:Math.min(1,.8+(t-VOL_BOOM)*.4);
  this.shake=t<0?0:t<VOL_BOOM?pre*pre*1.6:Math.max(0,3.4-(t-VOL_BOOM)*1.1)+.4;
  if(t>VOL_BOOM*.25&&r()<dt*(2+pre*12))this.sparks.push({x:cx+(r()-.5)*5*K,y:cy,vx:(r()-.5)*24*K,vy:(-40-r()*55)*K,l:.8+r()*.6,t:0});
  if(t<VOL_BOOM&&r()<dt*(1.2+pre*3))this.puffs.push({id:this.pid++,x:cx+(r()-.5)*5*K,y:cy-2*K,vx:(3+r()*5)*K,vy:(-8-r()*6)*K,r:2*K,g:(5+r()*3)*K,t:0,l:4+r()*2,hot:.5,sm:1});
  if(t>=VOL_BOOM&&!this.boom){this.boom=1;this.flash=1;try{Snd.sfx('over')}catch(e){}this.rumble(5,1);
   for(let k=0;k<26;k++)this.rocks.push({x:cx+(r()-.5)*6*K,y:cy,vx:(r()-.5)*170*K,vy:(-80-r()*150)*K,s:1+(r()*2|0),t:0});
   for(let k=0;k<30;k++)this.puffs.push({id:this.pid++,x:cx+(r()-.5)*8*K,y:cy-r()*6*K,vx:(r()-.5)*24*K,vy:(-50-r()*70)*K,r:3*K,g:(9+r()*9)*K,t:-r()*.6,l:8+r()*3,hot:1,sm:0})}
  if(t>VOL_BOOM){const e=t-VOL_BOOM;
   if(e<5)for(let n=0;n<(e<1.2?8:4);n++)if(r()<dt*40)this.lava.push({x:cx+(r()-.5)*6*K,y:cy,vx:(r()-.5)*(e<1.2?110:60)*K,vy:(-80-r()*(e<1.2?190:120))*K,t:0,l:1.4+r()*.8});
   if(e<6.5&&r()<dt*(e<2?18:11))this.puffs.push({id:this.pid++,x:cx+(r()-.5)*8*K,y:cy-3*K,vx:(r()-.5)*10*K,vy:(-32-r()*40)*K,r:3*K,g:(9+r()*10)*K,t:0,l:9+r()*3,hot:1,sm:0});
   if(r()<dt*14)this.embers.push({x:r()*W,y:H*(.15+r()*.6),vx:(-5-r()*8)*K,vy:(-3-r()*8)*K,t:0,l:2+r()*2})}
  for(const p of this.sparks){p.t+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=90*K*dt}this.sparks=this.sparks.filter(p=>p.t<p.l);
  for(const p of this.lava){p.t+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=150*K*dt}this.lava=this.lava.filter(p=>p.t<p.l);
  for(const p of this.rocks){p.t+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=170*K*dt}this.rocks=this.rocks.filter(p=>p.y<H+10&&p.t<6);
  // la colonne monte puis s'étale en champignon sous le chapeau
  for(const p of this.puffs){p.t+=dt;if(p.t<0)continue;if(!p.sm&&p.y<cap+p.r*.3){p.vy*=.9;p.vx+=(p.x<cx?-1:1)*(22+p.id%5*4)*K*dt}
   p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=.995;p.vy*=p.sm?.998:.992;p.r=Math.min(p.g,p.r+dt*(p.sm?2:7)*K)}this.puffs=this.puffs.filter(p=>p.t<p.l);
  for(const p of this.embers){p.t+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt}this.embers=this.embers.filter(p=>p.t<p.l);
  if(this.flash>0)this.flash=Math.max(0,this.flash-dt*1.6);
  this.cv.style.transform='scale('+(1+.06*Math.max(0,t)/VOL_T).toFixed(4)+')'},
 draw(){const q=this.q,W=this.LW,H=this.LH,K=this.K,t=this.t,A=this.art,k=this.k,e=Math.max(0,t-VOL_BOOM),red=this.boom?Math.min(1,e/1.6):this.warn*.15,yH=this.yH,
   sx=this.shake?Math.round((Math.random()-.5)*this.shake):0,sy=this.shake?Math.round((Math.random()-.5)*this.shake):0,cx=this.cx,cy=this.cy,px=1;
  q.save();q.translate(sx,sy);q.imageSmoothingEnabled=false;q.drawImage(this.sky,-4,-4,W+8,H+8);
  for(const [x,y,b] of this.stars)if(b>.8){q.fillStyle='rgba(255,248,236,'+(.35+.5*Math.sin(t*2.4+b*50))*(1-red*.7)+')';q.fillRect(x,y,1,1)}
  if(red>0){const g=q.createLinearGradient(0,0,0,yH);g.addColorStop(0,'rgba(60,10,20,'+.35*red+')');g.addColorStop(.7,'rgba(200,60,30,'+.45*red+')');g.addColorStop(1,'rgba(255,130,50,'+.55*red+')');q.fillStyle=g;q.fillRect(-4,-4,W+8,yH+4)}
  // halo de l'horizon derrière le volcan
  const hg=q.createRadialGradient(cx,yH,0,cx,yH,W*(.35+.25*red));hg.addColorStop(0,'rgba(255,150,60,'+(.35+.25*this.warn+.3*red)+')');hg.addColorStop(1,'rgba(255,90,30,0)');q.fillStyle=hg;q.fillRect(0,0,W,H);
  q.drawImage(this.far,0,0);q.drawImage(this.near,0,0);
  // le cône : roche, lueur de la lave, rivières
  const ox=Math.round(this.vx-A.cx),oy=this.y0,fl=.82+.18*Math.sin(t*(3+this.warn*9));
  q.drawImage(A.rock,ox,oy);q.globalCompositeOperation='lighter';q.globalAlpha=Math.min(1,k*fl);q.drawImage(A.glow,ox,oy);q.globalAlpha=Math.min(1,k*fl*.5);q.drawImage(A.glow,ox,oy);
  q.globalCompositeOperation='source-over';q.globalAlpha=Math.min(1,.55+k*fl*.45);q.drawImage(A.lava,ox,oy);q.globalAlpha=1;
  // colonne de feu au-dessus du cratère
  if(this.boom){const hc=Math.min(H*.42,e*170*K),wc=(3+Math.sin(t*23)*.8+Math.max(0,1.5-e)*3)*K,g=q.createLinearGradient(0,cy,0,cy-hc);g.addColorStop(0,'rgba(255,250,210,.95)');g.addColorStop(.25,'rgba(255,190,70,.85)');g.addColorStop(.7,'rgba(255,90,30,.45)');g.addColorStop(1,'rgba(200,40,10,0)');
   q.globalCompositeOperation='lighter';q.fillStyle=g;q.beginPath();q.moveTo(cx-wc,cy);q.lineTo(cx-wc*2.2,cy-hc);q.lineTo(cx+wc*2.2,cy-hc);q.lineTo(cx+wc,cy);q.fill();q.globalCompositeOperation='source-over'}
  // fumée et champignon de cendres : calque teinté rouge sombre, bords éclairés par la lave
  const pq=this.pq,alpha=p=>{const u=p.t/p.l;return Math.min(1,p.t*3)*Math.min(1,(1-u)*2.4)};pq.clearRect(0,0,W,H);
  for(const p of this.puffs)if(p.t>=0)VolcanArt.puff(pq,p.x,p.y,p.r,alpha(p),0,p.id);
  pq.globalCompositeOperation='source-atop';pq.fillStyle='rgba(48,12,14,'+(.55+.15*red)+')';pq.fillRect(0,0,W,H);pq.globalCompositeOperation='source-over';
  for(const p of this.puffs)if(p.t>=0&&p.hot>0)this.warmPuff(pq,p,alpha(p)*p.hot*Math.max(.3,1-p.t*.18)*(.55+.45*Math.max(0,1-(cy-p.y)/(cy-H*VOLP_CAP+1))));
  q.drawImage(this.pl,0,0);
  // plaine, coulées qui avancent vers nous, rochers et arbres
  q.drawImage(this.fg,0,0);
  {const lw=this.art.w*.62*(this.boom?1:.6),a=.3+.5*k;q.save();q.translate(cx,yH);q.scale(1,.16);const gb=q.createRadialGradient(0,0,0,0,0,lw*.55);gb.addColorStop(0,'rgba(255,130,40,'+a+')');gb.addColorStop(.6,'rgba(255,70,20,'+a*.45+')');gb.addColorStop(1,'rgba(255,50,10,0)');
   q.globalCompositeOperation='lighter';q.fillStyle=gb;q.fillRect(-lw*.6,-lw*.6,lw*1.2,lw*1.2);q.restore();q.globalCompositeOperation='source-over';
   for(let x=Math.round(cx-lw/2);x<cx+lw/2;x+=2)if(hash2(x,3,8)>.6){const ry=Math.round((1-((x-cx)/(lw/2))**2)*3*hash2(x,4,8));q.fillStyle=Math.sin(t*4+x*.7)>.3?'#ffcf5a':'#e85a1c';q.fillRect(x,yH-1+ry,2,1)}}
  const adv=this.boom?Math.min(1,.25+e/5):.18*this.warn;
  for(const pts of this.streams){const n=Math.round(pts.length*adv);for(let i=0;i<n;i++){const [x,y,w]=pts[i],fl2=.6+.4*Math.sin(i*.35-t*5),tip=i>n-6;
    if(i%3==0){q.globalCompositeOperation='lighter';q.fillStyle='rgba(255,90,30,.07)';q.fillRect(Math.round(x-w*4),Math.round(y),Math.round(w*8),3);q.globalCompositeOperation='source-over'}
    for(const [c,gw] of [['#6a140c',1.8],['#e0461a',.9],[fl2>.8&&!tip?'#ffe070':'#ff9a26',-.1]]){const ww=Math.max(1,Math.round(w+gw*(1+w*.2)));q.fillStyle=c;q.fillRect(Math.round(x-ww/2),Math.round(y),ww,2)}}
   if(n>1){const [x,y]=pts[n-1],g=q.createRadialGradient(x,y,0,x,y,10*K);g.addColorStop(0,'rgba(255,150,50,.5)');g.addColorStop(1,'rgba(255,80,20,0)');q.globalCompositeOperation='lighter';q.fillStyle=g;q.fillRect(x-10*K,y-10*K,20*K,20*K);q.globalCompositeOperation='source-over'}}
  for(const p of this.lava){const u=p.t/p.l;q.fillStyle=u<.35?'#fff0a0':u<.7?'#ffb83a':'#ff6a1c';const s=u<.5?2:1;q.fillRect(Math.round(p.x),Math.round(p.y),s,s);q.fillStyle='rgba(255,100,30,.45)';q.fillRect(Math.round(p.x-p.vx*.03),Math.round(p.y-p.vy*.03),1,1)}
  for(const p of this.sparks){q.fillStyle=p.t<p.l*.5?'#ffd24a':'#ff7a1c';q.fillRect(Math.round(p.x),Math.round(p.y),px,px)}
  for(const p of this.rocks){const s=p.s+1,x=Math.round(p.x),y=Math.round(p.y);q.fillStyle='#2c2440';q.fillRect(x,y,s,s);q.fillStyle='#ff8a2a';q.fillRect(x,y,s,1);q.fillRect(x,y,1,s);q.fillStyle='rgba(255,120,40,.4)';q.fillRect(Math.round(x-p.vx*.04),Math.round(y-p.vy*.04),1,1)}
  for(const p of this.embers){q.fillStyle='rgba(255,'+(130+p.t*30|0)+',50,'+Math.max(0,1-p.t/p.l)+')';q.fillRect(Math.round(p.x),Math.round(p.y),1,1)}
  if(this.flash>0){q.fillStyle='rgba(255,236,200,'+Math.min(1,this.flash)+')';q.fillRect(-4,-4,W+8,H+8)}
  const vg=q.createRadialGradient(W/2,H*.55,H*.5,W/2,H*.55,W*.75);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(4,2,10,.5)');q.fillStyle=vg;q.fillRect(-4,-4,W+8,H+8);
  q.restore()}};

/* --- MAISON SUR PILOTIS (variante de la cabane au marais) : planches, terrasse et marches, toit de bardeaux moussus à deux pans, tuyau de poêle --- */
const PIL_H0=9,PIL_H=34,PIL_HR=58;                              // plancher, haut des murs, faîte (px)
BIOME_ART[7].stilt=.75;                                         // part des cabanes du marais bâties sur pilotis
BLD.pilotis=a=>{const H0=PIL_H0,H=PIL_H,HR=PIL_HR,wood=mkRamp('#7a4c2c'),dk=mkRamp('#4a2c1a'),roof=mkRamp('#5c3a24'),
  plank=(u,v,px,py,b)=>{if(u<2.5||u>61.5)return toneOf(dk,b+.3,px,py);const rh=4,row=Math.floor(v/rh),lv=v-row*rh;
   return toneOf(wood,b+(hash2(row,Math.floor((u+row*13)/22),5)-.5)*.7+(lv<1?-1.2:lv<2?.5:0)+(vn(u/8,row*2.3,7)-.5)*.6,px,py)},
  post=(u,v,px,py,b)=>toneOf(dk,b+(u<1.5?.6:0)-(v<3?.8:0),px,py),
  deck=(u,v,px,py)=>{const pl=Math.floor(u/6);return toneOf(wood,3.3+(u-pl*6<1?-1.1:0)+(hash2(pl,1,9)-.5)*.6,px,py)},
  door=(u,v,px,py)=>{const pl=Math.floor(u/4),lu=u-pl*4;if(inBox(v,4,5.4)||inBox(v,13,14.4))return toneOf(RP.iron,2.4,px,py);if(u>15&&u<17&&inBox(v,8,10))return toneOf(RP.gold,3.2,px,py);
   return toneOf(dk,2.6+(hash2(pl,2,4)-.5)*.6+(lu<.9?-.9:0),px,py)};
 // pilotis, plancher, terrasse devant la porte et ses marches
 for(const [x,y] of [[-.05,-.05],[1.86,-.05],[-.05,1.86],[1.86,1.86],[.9,1.86],[1.86,.9],[.12,2.36],[1.7,2.36]])a.box(x,y,.18,.18,0,H0+1,post,post,post);
 a.box(-.12,-.12,2.24,2.24,H0,H0+2,deck,deck,deck);a.box(.05,2.12,1.9,.42,H0,H0+2,deck,deck,deck);
 for(const [y,z] of [[2.54,6],[2.7,3]])a.box(.72,y,.56,.16,z-2,z,deck,deck,deck);
 // garde-corps
 for(const x of [.08,1.72])a.box(x,2.38,.14,.14,H0+2,H0+10,post,post,post);a.box(.08,2.4,.5,.1,H0+8,H0+10,post,post,post);a.box(1.36,2.4,.5,.1,H0+8,H0+10,post,post,post);
 // murs de planches et poutres d'angle
 a.box(0,0,2,2,H0+2,H,plank,plank,(u,v,px,py)=>toneOf(wood,3,px,py));
 a.faceR(2,0,2,H,HR,plank,u=>(HR-H)*Math.max(0,1-Math.abs(u/32-1)/1.3));
 // porte, petite fenêtre et fenêtre éclairée
 a.faceL(2.04,.42,1.18,H0+2,H0+22,(u,v,px,py)=>toneOf(dk,1.8,px,py));a.faceL(2.06,.5,1.1,H0+2,H0+20,door);
 a.faceL(2.04,1.34,1.78,H0+11,H0+20,(u,v,px,py)=>toneOf(dk,2.2,px,py));a.faceL(2.06,1.38,1.74,H0+12,H0+19,litWindow({w:11,h:7}));
 a.faceR(2.04,.74,1.46,H0+6,H0+18,(u,v,px,py)=>toneOf(dk,2.6,px,py));a.faceR(2.06,.8,1.4,H0+7,H0+17,litWindow({w:19,h:10}));
 a.faceR(2.06,1.5,1.9,H+6,H+14,(u,v,px,py)=>toneOf(dk,1.4,px,py)); // lucarne du pignon
 // caisse et corde enroulée sur la terrasse, lanterne près de la porte
 a.box(1.5,2.16,.24,.24,H0+2,H0+7,(u,v,px,py,b)=>toneOf(wood,b+(u%7<1?-1:0),px,py));
 {const [cx,cy]=a.q(.3,2.32,H0+3);a.disc(cx,cy,3.4,1.8,(px,py,dx,dy)=>{const r=Math.hypot(dx,dy);return r<.35?null:toneOf(mkRamp('#b89a62'),(r*6|0)%2?3.4:2.2,px,py)})}
 {const [lx,ly]=a.q(1.4,2.06,H0+20);a.line(lx,ly-4,lx,ly-1,[40,30,24]);a.rect(lx-1,ly,3,4,WARM[1]);a.put(lx,ly+1,WARM[0]);a.rect(lx-2,ly-1,5,1,[50,40,34]);a.rect(lx-2,ly+4,5,1,[50,40,34])}
 // tuyau de poêle (derrière le toit)
 a.box(1.46,.3,.14,.14,HR-18,72,(u,v,px,py,b)=>toneOf(RP.iron,b+.4,px,py),(u,v,px,py,b)=>toneOf(RP.iron,b,px,py),(u,v,px,py)=>[20,18,22]);a.box(1.42,.26,.22,.22,70,73,(u,v,px,py,b)=>toneOf(RP.iron,b+.8,px,py));
 // toit à deux pans : bardeaux de bois, plaques de mousse, rives sombres
 const zf=(x,y)=>H+(HR-H)*(1-Math.abs(y-1)/1.3);
 a.solid({x0:-.25,x1:2.25,y0:-.32,y1:2.32,z0:H-2,z1:HR+1},(x,y,z)=>Math.max((z-zf(x,y))/TZ,Math.abs(x-1)-1.25,Math.abs(y-1)-1.32),(x,y,z,n,px,py)=>{
  const d=HR-z,t=shingle(roof,x*32,d,litTone(n)-.3,11,{rh:4,cw:6});if(vn(px/4,py/4,17)>.72&&n[2]>.2)return toneOf(RP.moss,t+.3,px,py);
  if(Math.abs(x-1)>1.18||Math.abs(y-1)>1.25)return toneOf(dk,t-.3,px,py);if(Math.abs(y-1)<.05)return toneOf(roof,t+1,px,py);return toneOf(roof,t,px,py)});
 for(let k=0;k<3;k++)vine(a,...a.q(-.2+k*.9,2.3,H+1).map(Math.floor),6+k*3,40+k);
 a.outline()};

/* --- ESSENCES D'ARBRES EN PLUS : peuplier élancé, feuillu d'automne, arbre tordu au feuillage bleu (marais) ---
   Même principe que Polish.birch / willow : un tampon Art par hauteur h, mis en cache par SpriteCache. */
const AUTUMN_CS=[['#6a2c12','#c05a1c','#f09a34'],['#7a4a12','#c88a24','#f4c448']];
const TWIST_CS=['#16244a','#2c4a8a','#6a9ad8'];
const V23T={
 poplar(x,y,h){const r=Spr.r2,a=newTree(),ox=TREE_OX,oy=TREE_OY,seed=(h*53|0)+5,tk=mkRamp(TH.trunk),cs=Polish.leafCs(h),tr=14+h*6,R=12+h*5,top=oy-tr;
  for(let yy=0;yy<=tr+8;yy++){const hw=2.6+(yy<5?(5-yy)*.6:0)-yy/(tr+8)*.8;for(let xx=Math.floor(ox-hw);xx<=Math.ceil(ox+hw);xx++){const u=(xx+.5-ox)/hw;if(Math.abs(u)<=1)a.put(xx,oy-yy,toneOf(tk,2.4-u*1.2+(hash2(xx,yy,seed)-.5)*.5,xx,oy-yy))}}
  const L=[];for(let k=0;k<12;k++){const f=k/11,p=f<.3?.72+f:1-(f-.3)*1.15;L.push([ox+(r()-.5)*2.4+Math.sin(k*1.7)*1.2,top-R*.2-k*R*.42,Math.max(3,R*.72*p*(.95+r()*.1))])}
  Polish.canopy(a,L,cs,seed);a.outline();blitArt(a,x,y)},
 autumn(x,y,h){Spr.roundTree(x,y,h,AUTUMN_CS[Math.floor(h*7)%AUTUMN_CS.length])},
 twisted(x,y,h){const r=Spr.r2,a=newTree(),ox=TREE_OX,oy=TREE_OY,seed=(h*43|0)+17,bark=mkRamp('#2a2438'),tr=34+h*16,rp=mkRamp(TWIST_CS[1]),rpL=mkRamp(TWIST_CS[2]),rpD=mkRamp(TWIST_CS[0]);
  const cxAt=yy=>ox+Math.sin(yy*.11+seed)*5*(yy/tr);
  for(let yy=0;yy<=tr;yy++){const hw=3.6+(yy<6?(6-yy)*.9:0)-yy/tr*1.6,cx=cxAt(yy);for(let xx=Math.floor(cx-hw);xx<=Math.ceil(cx+hw);xx++){const u=(xx+.5-cx)/hw;if(Math.abs(u)>1)continue;
    const groove=Math.sin(u*3+yy*.35)>.75;a.put(xx,oy-yy,toneOf(bark,2.6-u*1.2-(groove?1:0)+(hash2(xx,yy,seed)-.5)*.4,xx,oy-yy))}}
  // branches enroulées
  for(const [t,sd] of [[.6,-1],[.78,1],[.9,-1]]){let bx=cxAt(t*tr),by=oy-t*tr,ang=sd>0?-.4:Math.PI+.4;for(let n=0;n<16;n++){a.put(bx,by,toneOf(bark,2,bx|0,by|0));a.put(bx,by+1,toneOf(bark,1.2,bx|0,by|0));bx+=Math.cos(ang)*1.1;by+=Math.sin(ang)*1.1;ang+=sd*.17}}
  // feuillage en spirales
  const cy=oy-tr-6,lobes=[[0,-4,13],[-14,4,10],[14,2,10],[-6,-16,9],[8,-14,8]].map(([dx,dy,rr])=>[cxAt(tr)+dx*(1+h*.3),cy+dy*(1+h*.2),rr*(1+h*.35)]).sort((p,q)=>p[1]-q[1]);
  for(const [lx,ly,rad] of lobes)a.disc(lx,ly,rad*1.05,rad*.9,(px,py,dx,dy)=>{const d=Math.hypot(dx,dy),sw=Math.sin(Math.atan2(dy,dx)*2+d*8.5+lx),Lg=-(dx*.5+dy*.8);
   const v=2.4+1.3*Lg+sw*.7-(d>.86?.9:0)+(hash2(px,py,seed)-.5)*.3;return toneOf(v<1.3?rpD:v>3.4?rpL:rp,v<1.3?v+1:v>3.4?v-1.6:v,px,py)});
  a.outline();blitArt(a,x,y)}};
// nouvelles essences dans les forêts : peupliers et feuillus d'automne (ruines, plaines, bosquet), arbres tordus (marais)
BIOME_ART[1].trees[7]='poplar';BIOME_ART[1].trees[9]='autumn';
BIOME_ART[2].trees[6]='poplar';BIOME_ART[2].trees[9]='autumn';
BIOME_ART[6].trees[3]='autumn';BIOME_ART[6].trees[8]='poplar';
BIOME_ART[7].trees[3]='twisted';BIOME_ART[7].trees[7]='twisted';

/* --- ENTRÉE DE TOMBE (variante de la crypte : ruines, temple) : tertre moussu, portail à colonnes, linteau au crâne, escalier qui descend dans le noir --- */
BIOME_ART[1].tomb=.5;BIOME_ART[8].tomb=.6;                     // part des cryptes remplacées par une entrée de tombe
BLD.hypogee=a=>{const rp=mkRamp('#6a6e80'),S=stoneSh(rp,{ch:6,cw:11,seed:47,H:28,moss:1.2}),light=(u,v,px,py,b)=>toneOf(rp,b+.9+(hash2(Math.floor(u/6),0,3)-.5)*.4,px,py),tp=(u,v,px,py)=>toneOf(rp,3.6,px,py),
  dark=[14,12,20],gr=mkRamp('#3e5a32');
 // tertre : terre et mousse, quelques pierres
 a.solid({x0:-.2,x1:2.2,y0:-.2,y1:2.1,z0:0,z1:32},(x,y,z)=>Math.hypot((x-1)/1.18,(y-.95)/1.12,z/31)-1,(x,y,z,n,px,py)=>{const st=vn(px/3,py/3,21)>.74;
  return st?toneOf(rp,litTone(n)-.2,px,py):toneOf(gr,litTone(n)-.5+(hash2(px,py,4)-.5)*.6,px,py)});
 // obélisque au sommet
 a.box(.88,.5,.24,.24,26,50,light,S,tp);a.solid({x0:.86,x1:1.14,y0:.48,y1:.76,z0:50,z1:58},(x,y,z)=>Math.max(Math.abs(x-1),Math.abs(y-.62))-.14*(1-(z-50)/8),(x,y,z,n,px,py)=>toneOf(rp,litTone(n)+.4,px,py));
 // portail : bloc de pierre, ouverture en ogive, marches qui descendent dans l'ombre
 a.box(.24,1.7,1.52,.42,0,26,S,S,tp);
 a.faceL(2.13,.6,1.4,0,22,(u,v,px,py)=>{if(v<13){const k=v/13,step=Math.floor(v/3.2);return(v-step*3.2)<1.1?toneOf(rp,2.4-k*1.6,px,py):[18+step*3,16+step*2,26+step*3]}return dark},gothic(25.6,17));
 a.faceL(2.14,.56,.64,0,20,light);a.faceL(2.14,1.36,1.44,0,20,light);
 // colonnes et urnes, linteau au crâne
 for(const x of [.2,1.62]){a.box(x,2.0,.18,.18,0,26,light,light,tp);a.box(x-.03,1.97,.24,.24,26,29,light,light,tp);const [ux,uy]=a.q(x+.09,2.09,33);a.disc(ux,uy,2.6,3,(px,py,dx,dy)=>toneOf(rp,3.2-dx-dy*.6,px,py));a.rect(ux-1,uy-5,3,2,toneOf(rp,2.4,0,0))}
 a.box(.16,1.98,1.68,.18,26,31,light,light,tp);
 {const [sx,sy]=a.q(1,2.17,29);const B=[226,218,196],H=[40,30,36];a.rect(sx-2,sy-3,5,4,B);a.rect(sx-1,sy+1,3,1,B);a.put(sx-1,sy-2,H);a.put(sx+1,sy-2,H);a.put(sx,sy,H)}
 // bougies au pied du portail
 for(const x of [.42,1.5]){const [cx,cy]=a.q(x,2.3,0);a.rect(cx,cy-5,2,5,[226,214,190]);a.put(cx,cy-6,WARM[0]);a.put(cx,cy-7,WARM[1])}
 for(let k=0;k<3;k++)vine(a,...a.q(.3+k*.6,2.16,30).map(Math.floor),5+k*3,60+k);
 a.outline()};
