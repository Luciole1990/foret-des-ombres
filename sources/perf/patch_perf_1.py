#!/usr/bin/env python3
"""v36 : optimisations de performance, sans perte de qualité (image, son, jeu).
1. Relief : chaque tuile de pente ou de paroi est dessinée une fois à la résolution de l'écran dans une page de cache,
   puis recopiée (au lieu de ~5 000 opérations de dessin par image sur les cartes à relief).
2. Brouillard (voile noir + mémoire des zones explorées) calculé à demi-résolution puis agrandi : il n'est fait que de
   dégradés très doux, la différence n'est pas visible ; 4 fois moins de pixels à remplir et à composer.
3. HUD : le DOM n'est réécrit que si le texte change (avant : cœurs SVG reconstruits 7 fois par seconde).
4. Pixel art (squelettes, chauves-souris…) : l'image d'un sprite est gardée au lieu d'être recréée à chaque image.
5. Menus : le jeu derrière un menu figé n'est plus redessiné 60 fois par seconde (seulement s'il change).
Usage : python3 patch_perf_1.py  (modifie ../../index.html et ../../sw.js ; refuse de s'appliquer deux fois)"""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
p = os.path.join(ROOT, 'index.html')
s = open(p, encoding='utf8').read()
if 'const RCache=' in s:
    sys.exit('déjà appliqué')

def rep(old, new, n=1):
    global s
    assert s.count(old) == n, (s.count(old), old[:90])
    s = s.replace(old, new)

# ---------- 1. Cache des tuiles de relief ----------
rep(" drawTile(t){const g=Carte.ground;\n  // paroi devant le héros : rendue translucide pour qu'il reste visible (et ce qui est derrière)\n"
    "  const dj=t.i+t.j-(Joueur.x+Joueur.y),fade=t.hm>RELIEF_STEEP&&dj>0&&dj<7&&Math.abs((t.i-t.j)-(Joueur.x-Joueur.y))<4.5&&t.hm-hAt(Joueur.x,Joueur.y)>24;\n"
    "  if(fade)X.globalAlpha=.42;",
    " // paroi devant le héros : rendue translucide pour qu'il reste visible (et ce qui est derrière) ; sinon la tuile vient du cache (RCache)\n"
    " fades(t){const dj=t.i+t.j-(Joueur.x+Joueur.y);return t.hm>RELIEF_STEEP&&dj>0&&dj<7&&Math.abs((t.i-t.j)-(Joueur.x-Joueur.y))<4.5&&t.hm-hAt(Joueur.x,Joueur.y)>24},\n"
    " drawTile(t){const fade=this.fades(t);\n"
    "  if(!fade&&!t.wf&&RCache.ok&&X.canvas===cv){const e=t._rc;if(e&&e.gen===RCache.gen&&e.pg===e.p.gen){RCache.blit(e);return}}\n"
    "  this.paint(t,fade)},\n"
    " // emprise d'une tuile à l'écran (px du monde) : pente = triangles déformés ; paroi = quadrilatère + rebords (herbe, neige, stalactites, corniche)\n"
    " bb(t){if(t._bb)return t._bb;let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;const add=(x,y)=>{if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y};\n"
    "  if(!t.steep){for(const tr of t.tris){const m=tr.m;for(const [a,b] of tr.p)add(a,m[1]*a+m[3]*b+m[5])}return t._bb=[x0-RC_M,y0-RC_M,x1+RC_M,y1+RC_M]}\n"
    "  for(const [x,y,h] of t.V)add(x,y-h);return t._bb=[x0-RC_MX,y0-RC_MT,x1+RC_MX,y1+RC_MB]},\n"
    " paint(t,fade){const g=Carte.ground;\n"
    "  if(fade)X.globalAlpha=.42;")

RCACHE = r"""
/* ===== CACHE DES TUILES DE RELIEF (v36, performance) =====
   Une tuile de relief (pente ou paroi) coûte ~10 opérations de dessin (découpe, texture, dégradé, herbe du rebord…) : sur les cartes
   à relief, ~5 000 opérations par image. Ici chaque tuile est dessinée UNE fois, à la résolution exacte de l'écran, dans une grande
   page (atlas), puis simplement recopiée. Même dessin ; position arrondie au pixel de l'écran (écart ≤ 1/2 pixel, invisible).
   Pas de cache pour : paroi rendue translucide devant le héros, cascade animée, zoom en cours (saut, scènes du boss).
   Tout est jeté et refait si l'échelle, le sol, le style des parois ou la qualité changent. */
const RC_PAGE=2048,RC_PAGES=3,RC_PAD=2; // côté d'une page (px), pages maxi (16 Mo chacune), marge entre tuiles (px)
// (préparer une tuile coûte autant que la dessiner directement : on prépare toutes celles qui manquent, sans étaler sur plusieurs images)
const RC_TOL=.92,RC_FAST=.01; // réduction maxi du cache (8 %) avant de le refaire ; variation d'échelle par image au-delà de laquelle on dessine directement (zoom rapide)
const RC_M=2,RC_MX=8,RC_MT=10,RC_MB=20; // marges autour d'une tuile (px du monde) : pente ; paroi (côtés, haut, bas : stalactites, ombre du pied)
const RCache={pages:[],gen:0,s:0,sPrev:-1,g:null,st:'',gv:0,fr:0,ok:0,r:1,
 // une fois par image, avant le dessin. Échelle du cache cs : celle de l'écran (rendu exact) ; si la caméra recule un peu avec l'altitude
 // (Cîmterremïne, colline), le cache sert tant que l'écart reste sous RC_TOL (réduction douce) ; zoom rapide (saut, scènes) : dessin direct.
 frame(tf){this.fr++;this.tf=tf;const s=tf[0],fast=Math.abs(s-this.sPrev)>s*RC_FAST;this.sPrev=s;
  if(!HM_ON){if(this.pages.length){this.pages=[];this.gen++}this.ok=0;return} // carte sans relief : on rend la mémoire
  this.ok=tf[1]===0&&tf[2]===0&&tf[3]===s&&!fast;if(!this.ok)return;
  const st=Relief.style||'haut',base=Math.abs(s-DPR*Z)<1e-9; // base : pas de recul de caméra, rendu exact au pixel
  if(this.g!==Carte.ground||this.st!==st||this.gv!==Relief.gv||(base?s!==this.s:(s>this.s||s<this.s*RC_TOL)))this.reset(base?s:s/((1+RC_TOL)/2),st);
  this.r=s/this.s},
 reset(s,st){this.gen++;this.s=s;this.g=Carte.ground;this.st=st;this.gv=Relief.gv;for(const p of this.pages)this.clear(p)},
 clear(p){p.g.setTransform(1,0,0,1,0,0);p.g.clearRect(0,0,RC_PAGE,RC_PAGE);p.sh=[];p.y=0;p.gen++},
 page(){const c=document.createElement('canvas');c.width=c.height=RC_PAGE;const p={c,g:c.getContext('2d'),sh:[],y:0,gen:0,used:0};this.pages.push(p);return p},
 // place un rectangle w×h : étagères (lignes de hauteur proche) ; page pleine → la page la moins récemment utilisée est vidée
 alloc(w,h){const W=w+RC_PAD*2,H=h+RC_PAD*2,fit=p=>{for(const r of p.sh)if(r.h>=H&&r.h<=H*1.3+6&&r.x+W<=RC_PAGE){const o={p,x:r.x+RC_PAD,y:r.y+RC_PAD};r.x+=W;return o}
   if(p.y+H<=RC_PAGE){const r={y:p.y,h:H,x:W};p.sh.push(r);p.y+=H;return{p,x:RC_PAD,y:r.y+RC_PAD}}return null};
  for(const p of this.pages){const o=fit(p);if(o)return o}
  if(this.pages.length<RC_PAGES)return fit(this.page());
  let old=null;for(const p of this.pages)if(p.used<this.fr&&(!old||p.used<old.used))old=p; // jamais une page déjà utilisée dans cette image
  if(!old)return null;this.clear(old);return fit(old)},
 // avant le dessin de l'image : marque les pages utiles, puis prépare d'un coup les tuiles visibles qui manquent.
 // (préparer puis recopier tuile par tuile forcerait le navigateur à figer la page entière à chaque tuile : très lent)
 prep(L){if(!this.ok)return;const ok=t=>!t.wf&&!Relief.fades(t),live=e=>e&&e.gen===this.gen&&e.pg===e.p.gen,miss=[];
  for(const o of L)if(o.rl&&ok(o)){if(live(o._rc))o._rc.p.used=this.fr;else miss.push(o)}
  for(const t of miss)this.build(t)},
 build(t){const s=this.s,b=Relief.bb(t),ix0=Math.floor(s*b[0]),iy0=Math.floor(s*b[1]),w=Math.ceil(s*b[2])-ix0,h=Math.ceil(s*b[3])-iy0;
  if(w<1||h<1||w>RC_PAGE-RC_PAD*2||h>RC_PAGE-RC_PAD*2)return null;const o=this.alloc(w,h);if(!o)return null;
  const A=o.p.g,sm=X.imageSmoothingEnabled;A.save();A.beginPath();A.rect(o.x,o.y,w,h);A.clip();A.setTransform(s,0,0,s,o.x-ix0,o.y-iy0);
  A.globalAlpha=1;A.globalCompositeOperation='source-over';A.imageSmoothingEnabled=sm;const pv=X;X=A;try{Relief.paint(t,0)}finally{X=pv;A.restore()}
  o.p.used=this.fr;return t._rc={gen:this.gen,p:o.p,pg:o.p.gen,x:o.x,y:o.y,w,h,ix0,iy0}},
 blit(e){const tf=this.tf,sm=X.imageSmoothingEnabled,r=this.r;e.p.used=this.fr;X.setTransform(1,0,0,1,0,0);
  if(r===1){X.imageSmoothingEnabled=false;X.drawImage(e.p.c,e.x,e.y,e.w,e.h,e.ix0+Math.round(tf[4]),e.iy0+Math.round(tf[5]),e.w,e.h)} // même échelle : copie pixel pour pixel
  else{X.imageSmoothingEnabled=true;X.drawImage(e.p.c,e.x,e.y,e.w,e.h,e.ix0*r+tf[4],e.iy0*r+tf[5],e.w*r,e.h*r)} // caméra un peu reculée : réduction douce
  X.imageSmoothingEnabled=sm;X.setTransform(tf[0],tf[1],tf[2],tf[3],tf[4],tf[5])}};
"""
rep("  X.globalAlpha=1}};/* ===== NIVEAU 5", "  X.globalAlpha=1}};" + RCACHE + "/* ===== NIVEAU 5")
rep("const Relief={tiles:[],byKey:null,", "const Relief={tiles:[],byKey:null,gv:0, // gv : version du sol (repeint après coup) pour le cache des tuiles")
rep("if(this.mode=='multi')Multi.push(L,vis);L.sort((a,b)=>a.d-b.d);","if(this.mode=='multi')Multi.push(L,vis);L.sort((a,b)=>a.d-b.d);if(HM_ON)RCache.prep(L);")
rep("X.setTransform(1,0,0,1,0,0);X.globalCompositeOperation='source-over';X.globalAlpha=1;X.fillStyle='#000';X.fillRect(0,0,cv.width,cv.height);",
    "RCache.frame(tf);X.setTransform(1,0,0,1,0,0);X.globalCompositeOperation='source-over';X.globalAlpha=1;X.fillStyle='#000';X.fillRect(0,0,cv.width,cv.height);")
# sol repeint après coup (images chargées en retard) : le cache des tuiles est refait
rep("ready(){if(this.on()&&this.W&&this.C&&!this.stamped&&this.C.ground){this.stamp(this.C.ground);this.stamped=1}},",
    "ready(){if(this.on()&&this.W&&this.C&&!this.stamped&&this.C.ground){this.stamp(this.C.ground);this.stamped=1;Relief.gv++}},")
rep("ready(){if(this.on&&Carte.ground&&this.flr[Zone.cur.slice(3)])this.paint(Carte.ground,Zone.cur.slice(3))},",
    "ready(){if(this.on&&Carte.ground&&this.flr[Zone.cur.slice(3)]){this.paint(Carte.ground,Zone.cur.slice(3));Relief.gv++}},")

# ---------- 2. Brouillard à demi-résolution ----------
rep("function rs(){W=innerWidth;H=innerHeight;for(const c of [cv,fc]){c.width=W*DPR;c.height=H*DPR}",
    "function rs(){W=innerWidth;H=innerHeight;cv.width=W*DPR;cv.height=H*DPR;fc.width=Math.ceil(cv.width*FOG_K);fc.height=Math.ceil(cv.height*FOG_K);RSkip.dirty=1;")
rep("const EXP_SCALE=4;",
    "const FOG_K=.5; // brouillard (dégradés seulement) calculé à demi-résolution puis agrandi en douceur : même rendu, 4 fois moins de pixels\nconst EXP_SCALE=4;")
rep("const r=Lum.fog(tf);X.setTransform(1,0,0,1,0,0);X.drawImage(fc,0,0);",
    "const r=Lum.fog(tf.map(v=>v*FOG_K));X.setTransform(1,0,0,1,0,0);{const sm=X.imageSmoothingEnabled;X.imageSmoothingEnabled=true;X.drawImage(fc,0,0,fc.width/FOG_K,fc.height/FOG_K);X.imageSmoothingEnabled=sm}")

# ---------- 3. HUD : réécrire le DOM seulement si le contenu change ----------
rep("const $=id=>document.getElementById(id);",
    "const $=id=>document.getElementById(id);\n"
    "// Jeu en pause derrière un menu (accueil, pause, options, sac) : l'image ne change pas, on ne la redessine que si besoin\n"
    "const RSkip={T:-1,t:0,dirty:1,MAX:500,menu(){const v=e=>e&&e.style.display&&e.style.display!='none';return v($('pz'))||v($('bag'))},\n"
    " need(t){if(!Jeu.paused||Title.on||Clairiere.on||T!==this.T||this.dirty||t-this.t>this.MAX||!this.menu())return 1;return 0}};\nconst hudSet=(el,k,v)=>{if(el&&el['_'+k]!==v){el['_'+k]=v;el[k]=v}}; // HUD : n'écrit dans le DOM que si le contenu change (sinon recalcul de style et repeinte à chaque fois)")
rep("$('hearts').innerHTML=h;", "hudSet($('hearts'),'innerHTML',h);")
rep("$('lieux').textContent=", "hudSet($('lieux'),'textContent',")
rep("+Carte.locs.length;if(this.mode=='multi')Multi.hud();", "+Carte.locs.length);if(this.mode=='multi')Multi.hud();")
rep("$('mana').firstChild.style.width=mp+'%';$('mana').lastChild.textContent=tr('Mana')+' '+mp+' %';",
    "{const st=$('mana').firstChild.style;if(st.width!==mp+'%')st.width=mp+'%'}hudSet($('mana').lastChild,'textContent',tr('Mana')+' '+mp+' %');")
rep("const pc=Lum.pct();$('pct').textContent=tr('{0} % exploré',pc);", "const pc=Lum.pct();hudSet($('pct'),'textContent',tr('{0} % exploré',pc));")
rep("$('fx').innerHTML=gs;$('tcf').style.display=gs?'':'none'}",
    "hudSet($('fx'),'innerHTML',gs);{const st=$('tcf').style,v=gs?'':'none';if(st.display!==v)st.display=v}}")
rep("hud(){if(!this.on||!this.el)return;this.el.innerHTML=", "hud(){if(!this.on||!this.el)return;hudSet(this.el,'innerHTML',")
rep("+this.pct(p.k)+' %</span>').join('')},\n finish(){", "+this.pct(p.k)+' %</span>').join(''))},\n finish(){")

# ---------- 4. Pixel art : l'image d'un sprite Art est gardée (elle n'est refaite que si ses pixels changent) ----------
rep("constructor(w,h,ox,oy){this.w=w;this.h=h;this.ox=ox;this.oy=oy;this.d=new Uint8ClampedArray(w*h*4)}",
    "constructor(w,h,ox,oy){this.w=w;this.h=h;this.ox=ox;this.oy=oy;this.d=new Uint8ClampedArray(w*h*4);this._c=null}")
rep("put(x,y,c){x=Math.floor(x);y=Math.floor(y);if(x<0||y<0||x>=this.w||y>=this.h)return;",
    "put(x,y,c){x=Math.floor(x);y=Math.floor(y);if(x<0||y<0||x>=this.w||y>=this.h)return;this._c=null;")
rep("const blitArt=(a,x,y,k=PIX_UP,c=null)=>{c=c||a.canvas(k);",
    "const blitArt=(a,x,y,k=PIX_UP,c=null)=>{c=c||(a._c&&a._c.k===k?a._c.c:(a._c={k,c:a.canvas(k)}).c);")

# ---------- 5. Menu ouvert sur un jeu figé : pas de redessin inutile ----------

rep("Pad.poll();PadNav.tick(dt);PerfWatch.tick();Input.step();Touch.sync();Skill.sync();Skills.ui();if(!Jeu.paused){T+=dt;if(!Jeu.over)Jeu.update(dt)}else if(Title.on)T+=dt;Jeu.render()}",
    "Pad.poll();PadNav.tick(dt);PerfWatch.tick();Input.step();Touch.sync();Skill.sync();Skills.ui();if(!Jeu.paused){T+=dt;if(!Jeu.over)Jeu.update(dt)}else if(Title.on)T+=dt;\n"
    " if(RSkip.need(t)){RSkip.T=T;RSkip.t=t;RSkip.dirty=0;Jeu.render()}}")
rep("set(k,v){this[k]=v;", "set(k,v){this[k]=v;RSkip.dirty=1;")

# ---------- 6. Canvas principal opaque + sol : seule la partie visible est recopiée ----------
# Le jeu peint tout l'écran à chaque image (fond noir d'abord) : un canvas opaque évite au navigateur de le mélanger avec la page.
rep("let X=cv.getContext('2d');", "let X=cv.getContext('2d',{alpha:false}); /* opaque : chaque image commence par un fond noir plein, rien ne se voit à travers */")
rep("X.setTransform(...tf);X.imageSmoothingEnabled=false;X.drawImage(Carte.ground,0,-Carte.gy);X.imageSmoothingEnabled=true;",
    "X.setTransform(...tf);X.imageSmoothingEnabled=false;{const G=Carte.ground,gs=tf[0],gy=Carte.gy,x0=Math.max(0,Math.floor(-tf[4]/gs)-2),y0=Math.max(0,Math.floor(-tf[5]/gs+gy)-2),x1=Math.min(G.width,Math.ceil((cv.width-tf[4])/gs)+2),y1=Math.min(G.height,Math.ceil((cv.height-tf[5])/gs+gy)+2);\n"
    " if(x1>x0&&y1>y0)X.drawImage(G,x0,y0,x1-x0,y1-y0,x0,y0-gy,x1-x0,y1-y0)} // sol : seule la partie à l'écran est recopiée (même placement, pixel pour pixel)\n X.imageSmoothingEnabled=true;")

# ---------- 7. Décors préparés pendant l'écran noir du titre (au lieu de saccades en explorant) ----------
# Arbres, rochers, tombes, souches, champignons (jusqu'à 10 variantes chacun) et bâtiments sont dessinés en pixel art la première fois
# qu'ils apparaissent : 20 à 70 ms chacun (bien plus sur téléphone), d'où des à-coups en avançant. Ils sont maintenant préparés pendant
# les 1,9 s d'écran noir de la carte-titre, les plus proches du héros d'abord. Même dessin (même graine par variante).
rep("let last=0,fpsT=0,fpsN=0;",
    "let last=0,fpsT=0,fpsN=0;\n"
    "const WARM_MS=40; // temps de préparation des décors par image pendant l'écran noir du titre (ms)\n"
    "const Warm={q:[],t0:-1,\n"
    " plan(){this.q=[];const seen=new Set(),J=Joueur,os=[...(Carte.objs||[])].sort((a,b)=>Math.hypot(a.i-J.x,a.j-J.y)-Math.hypot(b.i-J.x,b.j-J.y));\n"
    "  for(const o of os){let k;if(o.t=='loc')k='L'+o.k+(artP()?Polish.bldVar(o):0);else if(SPR_CACHED.includes(o.t)){const nv=(o.t=='pine'||o.t=='dead')&&artP()?PINE_VARIANTS:CACHE_VARIANTS;k=o.t+Math.min(nv-1,o.h*nv|0)}else continue;\n"
    "   if(!seen.has(k)){seen.add(k);this.q.push(o)}}},\n"
    " tick(){if(Title.t0!==this.t0){this.t0=Title.t0;try{this.plan()}catch(e){this.q=[]}}\n"
    "  if(!this.q.length||performance.now()-Title.t0>(TITLE_FRAME_IN+TITLE_HOLD)*1000-150)return; // seulement tant que l'écran est noir\n"
    "  const t0=performance.now();while(this.q.length&&performance.now()-t0<WARM_MS){const o=this.q.shift();try{if(o.t=='loc')bldSprite(o.k,artP()?Polish.bldVar(o):0);else SpriteCache.get(o.t,o.h)}catch(e){}}}};")
rep("else if(Title.on)T+=dt;", "else if(Title.on){T+=dt;Warm.tick()}")
rep("for(const t of ['pine','dead','rock','tomb','stump','mush']){Spr['_'+t]=Spr[t];",
    "const SPR_CACHED=['pine','dead','rock','tomb','stump','mush']; // décors passant par SpriteCache\nfor(const t of SPR_CACHED){Spr['_'+t]=Spr[t];")

# ---------- 8. Bancs de brume (marais…) : dessinés dans un calque basse résolution puis agrandis ----------
# Chaque banc est un dégradé de 128 px agrandi jusqu'à ~1 500 px : ~10 millions de pixels mélangés par image (7 écrans entiers).
# Dans un calque au quart de la résolution (le dégradé n'y est jamais réduit sous sa taille d'origine) puis agrandi en douceur : même rendu.
rep("for(const b of this.fog){const R=WX.FOG_R*b.r,span=W+R*2,x=(((b.x*span+this.t*WX.FOG_SPD*b.v*(1+(c.wind||0)*2)-cx)%span)+span)%span-R,y=b.y*H+Math.sin(this.t*.2+b.ph)*14;X.globalAlpha=Math.min(1,c.fog*b.a);X.drawImage(fs,x-R,y-R,R*2,R*2)}X.globalAlpha=1}",
    "const k=WX_FOG_K,L=this._fogL||(this._fogL=document.createElement('canvas')),lw=Math.ceil(W*k),lh=Math.ceil(H*k);if(L.width!==lw||L.height!==lh){L.width=lw;L.height=lh}\n"
    "   const g=L.getContext('2d');g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.clearRect(0,0,lw,lh);g.setTransform(k,0,0,k,0,0);\n"
    "   for(const b of this.fog){const R=WX.FOG_R*b.r,span=W+R*2,x=(((b.x*span+this.t*WX.FOG_SPD*b.v*(1+(c.wind||0)*2)-cx)%span)+span)%span-R,y=b.y*H+Math.sin(this.t*.2+b.ph)*14;g.globalAlpha=Math.min(1,c.fog*b.a);g.drawImage(fs,x-R,y-R,R*2,R*2)}\n"
    "   X.imageSmoothingEnabled=true;X.drawImage(L,0,0,lw/k,lh/k)}")
rep("const WX={RAIN_N:130,", "const WX_FOG_K=.25; // calque des bancs de brume : quart de la résolution (CSS) puis agrandi\nconst WX={RAIN_N:130,")

open(p, 'w', encoding='utf8').write(s)
sw = os.path.join(ROOT, 'sw.js')
t = open(sw, encoding='utf8').read()
assert 'foret-v35' in t
open(sw, 'w', encoding='utf8').write(t.replace('foret-v35', 'foret-v36'))
print('v36 appliqué')
