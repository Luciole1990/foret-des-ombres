/* ===== v38 — CHAMPIGNONS DES GROTTES =====
   Trois champignons à pattes (brun, rouge, violet) : planches de craftpix.net fournies par Mél, découpées par extract.py en un atlas WebP
   (4 directions × repos, marche, coup reçu, attaque, mort). Ils n'existent que dans les grottes : le monde du dessous du niveau 5
   (galeries, hors du village) et les 4 grottes du niveau 6. Ils ne reviennent pas une fois terrassés.
   Comportement : errent, poursuivent quand on approche, puis lèvent leurs pinces (attaque annoncée, esquivable) et frappent d'un
   grand coup circulaire. Au contact, l'épée les touche comme les ombres. */
const FU_SRC=/*FU_SRC*/'';
const FU_META=/*FU_META*/{};
const FU_AN={idle:.18,walk:.1,run:.075,hurt:.09,die:.09};          // durée d'une image (s)
const FU_ATK=[.14,.14,.14,.07,.07,.1,.1,.1];                       // durée de chaque image de l'attaque : élan (3), coup (2), retour (3)
const FU_ATK_T=FU_ATK.reduce((a,b)=>a+b),FU_HIT_AT=FU_ATK[0]+FU_ATK[1]+FU_ATK[2]; // durée totale ; instant du coup
const FU_SC=.62;                                                   // agrandissement des images (≈ 50 px de haut à l'écran)
const FU_DIE_HOLD=1.6,FU_DIE_FADE=1.2;                             // le corps reste puis s'efface (s)
const FU_LEASH=5;                                                  // sans proie en vue, il reste à moins de 5 cases de sa place (galerie gardée, village et entrées tranquilles)
const FU_TYPES=[
 {id:'fu_brun',fu:1,sk:1,fv:'brun',lvl:5,hp:1,v:.95,r:7,rad:.6,w:1,h:.85,sc:1,reach:1.5,atkR:1.7,cd:2,eye:'#ff7050',gl:'255,110,80',eyes:[],ic:'🍄',kill:'Champignon terrassé !',
  n:['Champignon des cavernes','Cave mushroom','Hongo de las cavernas'],
  d:["Il rôde dans les galeries, la tête basse. Quand il te voit, il lève ses pinces puis frappe d'un grand coup : écarte-toi pendant qu'il les lève. Un coup d'épée.","It prowls the tunnels with its head low. When it spots you it raises its claws, then strikes in a wide sweep: step aside while they are up. One sword hit.","Ronda por las galerías con la cabeza gacha. Cuando te ve, levanta las pinzas y golpea con un gran barrido: apártate mientras las levanta. Un golpe de espada."]},
 {id:'fu_rouge',fu:1,sk:1,fv:'rouge',lvl:6,hp:2,v:1.15,r:8,rad:.6,w:1,h:.85,sc:1,reach:1.55,atkR:1.8,cd:1.6,eye:'#ff5aa0',gl:'255,90,160',eyes:[],ic:'🍄',kill:'Amanite terrassée !',
  n:['Amanite sanglante','Blood agaric','Amanita sangrienta'],
  d:["Plus vive que ses cousins, elle fonce dès qu'elle t'aperçoit et enchaîne les coups. Deux coups d'épée.","Quicker than its cousins, it rushes as soon as it sees you and strikes again and again. Two sword hits.","Más viva que sus primos, se lanza en cuanto te ve y encadena los golpes. Dos golpes de espada."]},
 {id:'fu_violet',fu:1,sk:1,fv:'violet',lvl:6,hp:3,v:.85,r:8,rad:.65,w:1.05,h:.95,sc:1.15,reach:1.9,atkR:2.1,cd:1.8,eye:'#6ad0ff',gl:'106,208,255',eyes:[],ic:'🍄',kill:'Champignon des abîmes terrassé !',
  n:['Champignon des abîmes','Abyss mushroom','Hongo del abismo'],
  d:["Grand, lent et lourd, il garde les grottes les plus profondes. Son coup balaie plus large que celui des autres. Trois coups d'épée.","Big, slow and heavy, it guards the deepest caves. Its sweep reaches farther than the others'. Three sword hits.","Grande, lento y pesado, guarda las cuevas más profundas. Su barrido llega más lejos que el de los otros. Tres golpes de espada."]}];
const FU_BY={};for(const t of FU_TYPES)FU_BY[t.fv]=t;
// qui où : [type, nombre] par grotte. Niveau 5 : le monde du dessous (hors village) ; niveau 6 : les 4 grottes
const FU_PLAN={bas:[['brun',5],['rouge',1]],c1:[['brun',3],['rouge',1]],c2:[['brun',2],['rouge',3]],c3:[['rouge',3],['violet',1]],c4:[['rouge',2],['violet',3]]};
Object.assign(D,{"Champignon terrassé !":["Mushroom down!","¡Hongo derrotado!"],"Amanite terrassée !":["Agaric down!","¡Amanita derrotada!"],"Champignon des abîmes terrassé !":["Abyss mushroom down!","¡Hongo del abismo derrotado!"]});
Object.assign(TX,{"Champignon terrassé !":["Гриб повержен!","Fungo venkita!"],"Amanite terrassée !":["Мухомор повержен!","Amanito venkita!"],"Champignon des abîmes terrassé !":["Гриб бездны повержен!","Fungo de la abismo venkita!"],
 "Champignon des cavernes":["Пещерный гриб","Kaverna fungo"],"Amanite sanglante":["Кровавый мухомор","Sanga amanito"],"Champignon des abîmes":["Гриб бездны","Fungo de la abismo"],
 [FU_TYPES[0].d[0]]:["Бродит по штольням, опустив голову. Заметив тебя, поднимает клешни и бьёт широким взмахом: отойди, пока они подняты. Один удар мечом.","Ĝi vagas tra la galerioj kun kapo malalta. Kiam ĝi vidas vin, ĝi levas la pinĉilojn kaj batas per larĝa svingo: flankeniru dum ili estas levitaj. Unu glavobato."],
 [FU_TYPES[1].d[0]]:["Проворнее своих сородичей: бросается, едва заметив тебя, и бьёт снова и снова. Два удара мечом.","Pli vigla ol siaj kuzoj, ĝi atakas tuj kiam ĝi vidas vin kaj batas denove kaj denove. Du glavobatoj."],
 [FU_TYPES[2].d[0]]:["Большой, медленный и тяжёлый, он охраняет самые глубокие пещеры. Его взмах достаёт дальше, чем у других. Три удара мечом.","Granda, malrapida kaj peza, ĝi gardas la plej profundajn kavernojn. Ĝia svingo atingas pli for ol tiu de la aliaj. Tri glavobatoj."]});
const Fu={img:null,
 sheet(){if(!this.img){const i=new Image();i.src=FU_SRC;this.img=i}return this.img},
 growl(){Snd.tone(150,.16,'sawtooth',.045,0,90,'s')},whoosh(){Snd.nz(.18,.06,900,0,1.4)},
 face(e,sx,sy){if(Math.abs(sx)<.02&&Math.abs(sy)<.02)return;e.dr=Math.abs(sx)>=Math.abs(sy)?(sx<0?'l':'r'):(sy<0?'u':'d')}, // sx, sy : vecteur à l'écran
 // animation, image, opacité
 pose(e){if(e.x===undefined)return['idle',0,1];const t=e.ty,u=e.at||0,ph=e.ph||0;
  if(e.dead){const dt=e.dieT||0,n=FU_META[t.fv][e.dr||'d'].die.length,k=Math.min(n-1,dt/FU_AN.die|0),end=n*FU_AN.die;return['die',k,dt>end+FU_DIE_HOLD?Math.max(0,1-(dt-end-FU_DIE_HOLD)/FU_DIE_FADE):1]}
  if(e.st=='atk'){let s=e.as,k=0;while(k<FU_ATK.length-1&&s>=FU_ATK[k]){s-=FU_ATK[k];k++}return['atk',k,1]}
  if(e.stun>0&&e.hp<e.max)return['hurt',(T*12|0)%3,1];
  if(e.mv)return['walk',((T+ph)/(e.hunt?FU_AN.run:FU_AN.walk)|0)%6,1];
  return['idle',((T+ph)/FU_AN.idle|0)%4,1]},
 draw(e,x,y){const t=e.ty,[an,k,al]=this.pose(e);if(al<=0)return;const im=this.sheet();if(!im.complete||!im.naturalWidth)return;
  const c=(FU_META[t.fv][e.dr||'d'][an]||[])[k];if(!c)return;const sc=FU_SC*t.sc;
  if(!(e.dead&&(e.dieT||0)>.5))shadowAt(x,y,16*t.sc,5.5,.4*(e.dead?al:1));
  const sm=X.imageSmoothingEnabled;X.imageSmoothingEnabled=false;if(al<1){X.save();X.globalAlpha*=al}
  X.drawImage(im,c[0],c[1],c[2],c[3],Math.round(x+c[4]*sc),Math.round(y+c[5]*sc),Math.round(c[2]*sc),Math.round(c[3]*sc));
  if(al<1)X.restore();X.imageSmoothingEnabled=sm;
  if(!e.dead&&e.x!==undefined&&t.hp>1){const n=t.hp,py=y+(FU_META[t.fv].d.idle[0][5])*sc-8;for(let i=0;i<n;i++){const bx=x-n*PIP_STEP/2+i*PIP_STEP;X.fillStyle='rgba(0,0,0,.65)';X.fillRect(bx-1,py-1,PIP_W+2,PIP_H+2);X.fillStyle=i<e.hp?'#ff4a4a':'#3a1a1a';X.fillRect(bx,py,PIP_W,PIP_H)}}},
 corpse(e){return e.dieT>=0&&e.dieT<FU_META[e.ty.fv][e.dr||'d'].die.length*FU_AN.die+FU_DIE_HOLD+FU_DIE_FADE},
 dying(e,dt){if(!(e.dieT>=0)){e.dieT=0;e.st=null;e.mv=0;e.rt=1e9;Snd.tone(220,.3,'square',.04,0,60,'s')}else e.dieT+=dt}, // ils ne reviennent pas
 // les yeux brillent dans le noir (après le brouillard), sauf de dos
 eyes(e,s){if(e.dr=='u')return;const t=e.ty,x=s[0]+(e.dr=='l'?-5:e.dr=='r'?5:0),y=s[1]-26*t.sc,g=X.createRadialGradient(x,y,0,x,y,8);
  g.addColorStop(0,'rgba('+t.gl+',.55)');g.addColorStop(1,'rgba('+t.gl+',0)');X.fillStyle=g;X.fillRect(x-8,y-8,16,16)},
 // cerveau : errance (moteur), poursuite (moteur), attaque annoncée (ici)
 steer(e,dt,d,dx,dy,vx,vy,sp){const J=Jeu.fx,t=e.ty;if(!e.dr)e.dr='d';
  if(J.freeze>0){e.mv=0;return[0,0,0]}
  e.at=(e.at||0)+dt;if(e.cool>0)e.cool-=dt;
  const hunt=d<t.r&&J.crown<=0&&J.lose<=0;e.hunt=hunt;
  if(e.st=='atk'){
   if(e.stun>0){e.st=null;e.cool=.7;return[vx,vy,0]}                  // touché pendant l'élan : l'attaque est annulée
   e.as+=dt;this.face(e,dx-dy,(dx+dy)*.5);
   if(!e.hit&&e.as>=FU_HIT_AT){e.hit=1;this.whoosh();if(d<t.reach&&!Skills.air())Jeu.hurt(e,dx/d,dy/d)}
   if(e.as>=FU_ATK_T){e.st=null;e.cool=t.cd*(.8+Math.random()*.5)}
   e.mv=0;return[0,0,0]}
  if(hunt&&d<t.atkR&&(e.cool||0)<=0&&e.stun<=0){e.st='atk';e.as=0;e.hit=0;this.growl();this.face(e,dx-dy,(dx+dy)*.5);e.mv=0;return[0,0,0]}
  if(!hunt&&e.hx!==undefined){const hx=e.hx-e.x,hy=e.hy-e.y,hd=Math.hypot(hx,hy);if(hd>FU_LEASH){vx=hx/hd;vy=hy/hd;return this.go(e,vx,vy,sp)}}
  return this.go(e,vx,vy,sp)},
 go(e,vx,vy,sp){e.mv=sp>0&&e.stun<=0?1:0;if(e.mv)this.face(e,vx-vy,(vx+vy)*.5);
  return[vx,vy,sp]},
 // placement dans une grotte : loin des entrées (et de la place du village)
 avoid(z){if(z=='bas')return[[...Grotte.VIL,GR_PLAZA_R+2,1],[...Grotte.arriveA,8],[...Grotte.arriveB,8]]; // 4e valeur : distance jamais assouplie
  const cv=Etages.caves[z];return cv?Object.values(cv.open).map(o=>[o.arr[0],o.arr[1],11]):[]},
 // cases où poser un champignon : atteignables à pied depuis l'entrée, avec au moins 3 voisines libres (pas collé à la roche)
 cells(z){const g=Carte.g,n=N,st=z=='bas'?Grotte.arriveA:(Object.values((Etages.caves[z]||{}).open||{})[0]||{}).arr;if(!st)return[];
  const seen=new Uint8Array(n*n),s0=[Math.floor(st[0]),Math.floor(st[1])],q=[s0],out=[],ok=(x,y)=>x>0&&y>0&&x<n-1&&y<n-1&&!g[x][y];seen[s0[0]*n+s0[1]]=1;
  while(q.length){const [i,j]=q.pop();if((ok(i+1,j)+ok(i-1,j)+ok(i,j+1)+ok(i,j-1))>=3&&(z!='bas'||i>GR_CRACK_X+2))out.push([i,j]);
   for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const x=i+a,y=j+b;if(!ok(x,y)||seen[x*n+y])continue;seen[x*n+y]=1;q.push([x,y])}}
  return out},
 gen(z){const pl=FU_PLAN[z];if(!pl)return;const av=this.avoid(z),all=this.cells(z),put=[],far=([i,j],k)=>av.every(([ax,ay,r,h])=>Math.hypot(i+.5-ax,j+.5-ay)>r*(h?1:k));
  if(!all.length)return;
  // essais de plus en plus souples : loin des entrées puis un peu moins loin ; écartés les uns des autres puis un peu moins
  const tries=[[1,4],[1,2.5],[.75,2.5],[.75,1.5],[.55,1.5],[.4,1]];
  for(const [v,n] of pl)for(let k=0;k<n;k++){const t=FU_BY[v],sp=tries.map(([ka,m])=>all.filter(c=>far(c,ka)&&put.every(([px,py])=>Math.hypot(c[0]-px,c[1]-py)>m))).find(f=>f.length)||all,q=sp[R()*sp.length|0];put.push(q);
   // mêmes champs que Ennemis.spawn (qui piocherait n'importe où dans la carte)
   Ennemis.list.push({d:0,ph:R()*6,ty:t,x:q[0]+.5,y:q[1]+.5,hx:q[0]+.5,hy:q[1]+.5,dead:0,dieT:-1,sw:0,cs:0,rt:0,stun:0,kx:0,ky:0,a:R()*6.28,wt:1,hp:t.hp,max:t.hp,cd:0,cool:1+R()*2})}}};
Fu.sheet(); // préchargement de l'atlas
for(const m of ['draw','steer','corpse','dying','eyes']){const f=Skel[m].bind(Skel);Skel[m]=(e,...a)=>e.ty.fu?Fu[m](e,...a):f(e,...a)}
