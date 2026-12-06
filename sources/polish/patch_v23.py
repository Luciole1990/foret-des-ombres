#!/usr/bin/env python3
"""v23 : renard (niveau 1), squelettes (château du niveau 7), eau, éruption, décors.
Insère v23.js avant le bloc OBJETS et branche les points d'accroche. Ré-applicable.
Usage : patch_v23.py index.html"""
import sys, os, re
p = sys.argv[1]
s = open(p, encoding='utf8').read()
here = os.path.dirname(os.path.abspath(__file__))
mod = open(os.path.join(here, 'v23.js'), encoding='utf8').read()
MARK = '/* ===== v23 — RENARD, SQUELETTES'
END = '\n/* ===== OBJETS ===== */'
if MARK in s:  # ré-application : on remplace le module
    i = s.find(MARK); j = s.find(END, i)
    s = s[:i] + mod.rstrip() + s[j:]
else:
    k = s.find(END); assert k > 0
    s = s[:k] + '\n' + mod.rstrip() + s[k:]

def rep(a, b, n=1):
    global s
    if b in s: return  # déjà appliqué
    assert s.count(a) == n, (s.count(a), a[:90])
    s = s.replace(a, b)

# ---------- 1. Le renard remplace le sage ----------
rep("fast:0,sg:1,s:[0,0],d:0,img:new Image(), // états", "fast:0,sg:1,s:[0,0],d:0, // états")
s = re.sub(r'\nSage\.img\.src="data:image/png;base64,[^"]*";?', '', s)
rep("""draw(x,y){if(this.state=='talk')Seen.mark('n:sage');const a=Math.min(1,this.t/APPEAR_T),h=SAGE_DRAW_H*(.85+.15*easeIO(a)),im=this.img,w=h*(im.naturalWidth||1)/(im.naturalHeight||1),bob=1+Math.sin(T*2)*.015;""",
    """draw(x,y){if(this.state=='talk')Seen.mark('n:sage');const a=Math.min(1,this.t/APPEAR_T),k=.85+.15*easeIO(a),h=SAGE_DRAW_H*k;""")
rep("""X.globalCompositeOperation='source-over';shadowAt(x,y,w*.42,5,.45);
 if(im.complete&&im.naturalWidth)X.drawImage(im,x-w/2,y+2-h*bob,w,h*bob);if(Opt.ring""",
    """X.globalCompositeOperation='source-over';shadowAt(x,y,FOX_SHADOW_RX*k,5,.45);
 Fox.draw(x,y,k,P(Joueur.x,Joueur.y)[0]>x+FOX_TURN_DX);if(Opt.ring""")
rep("""(x,y)=>{const im=Sage.img;if(!im.complete||!im.naturalWidth)throw 0;const h=SAGE_DRAW_H,w=h*im.naturalWidth/im.naturalHeight;X.drawImage(im,x-w/2,y-h,w,h)},1.6,['n:sage']]""",
    """(x,y)=>Fox.draw(x,y),1.6,['n:sage']]""")
# textes : « sage » → « renard » (clé française + traductions, partout où la chaîne apparaît)
TXT = [
 ("Un sage est apparu en haut de la carte...", "Un renard est apparu en haut de la carte..."),
 ("A sage has appeared at the top of the map...", "A fox has appeared at the top of the map..."),
 ("Un sabio ha aparecido en lo alto del mapa...", "Un zorro ha aparecido en lo alto del mapa..."),
 ("Наверху карты появился мудрец...", "Наверху карты появился лис..."),
 ("Saĝulo aperis supre de la mapo...", "Vulpo aperis supre de la mapo..."),
 ("Voix du sage", "Voix du renard"), ("Sage's voice", "Fox's voice"), ("Voz del sabio", "Voz del zorro"),
 ("Голос мудреца", "Голос лиса"), ("Voĉo de la saĝulo", "Voĉo de la vulpo"),
 ("au-dessus du sage quand on peut lui parler.", "au-dessus du renard quand on peut lui parler."),
 ("above the sage when you can talk to him.", "above the fox when you can talk to him."),
 ("sobre el sabio cuando se le puede hablar.", "sobre el zorro cuando se le puede hablar."),
 ("над мудрецом, когда с ним можно поговорить.", "над лисом, когда с ним можно поговорить."),
 ("super la saĝulo kiam oni povas paroli kun li.", "super la vulpo kiam oni povas paroli kun li."),
 ("explore la carte à 100 % : un sage apparaît en haut à droite.", "explore la carte à 100 % : un renard apparaît en haut à droite."),
 ("explore 100% of the map: a sage appears at the top right.", "explore 100% of the map: a fox appears at the top right."),
 ("del mapa: un sabio aparece arriba a la derecha.", "del mapa: un zorro aparece arriba a la derecha."),
 ("вверху справа появится мудрец.", "вверху справа появится лис."),
 ("saĝulo aperas supre dekstre.", "vulpo aperas supre dekstre."),
 ('"Le sage":["Мудрец","La saĝulo"]', '"Le renard":["Лис","La vulpo"]'),
 ("G('Le sage','The sage','El sabio')", "G('Le renard','The fox','El zorro')"),
 ('["Le sage","The sage","El sabio","Мудрец","La saĝulo"]', '["Le renard","The fox","El zorro","Лис","La vulpo"]'),
 ("Un vieil ermite qui veille sur le cimetière de la chapelle. Il n'apparaît qu'à ceux qui ont tout exploré et confie le premier éclat de la Lanterne.",
  "Un vieux renard voyageur, bâton à la main et maison sur le dos, qui veille sur le cimetière de la chapelle. Il n'apparaît qu'à ceux qui ont tout exploré et confie le premier éclat de la Lanterne."),
 ("An old hermit who watches over the chapel graveyard. He only appears to those who have explored everything, and hands over the Lantern's first fragment.",
  "An old travelling fox, staff in paw and home on his back, who watches over the chapel graveyard. He only appears to those who have explored everything, and hands over the Lantern's first fragment."),
 ("Un viejo ermitaño que vela por el cementerio de la capilla. Solo se aparece a quien lo ha explorado todo y entrega el primer fragmento de la Linterna.",
  "Un viejo zorro viajero, bastón en la pata y casa a la espalda, que vela por el cementerio de la capilla. Solo se aparece a quien lo ha explorado todo y entrega el primer fragmento de la Linterna."),
 ("Старый отшельник, охраняющий кладбище у часовни. Он является лишь тем, кто всё исследовал, и отдаёт первый осколок Фонаря.",
  "Старый лис-путник с посохом в лапе и домом на спине, охраняющий кладбище у часовни. Он является лишь тем, кто всё исследовал, и отдаёт первый осколок Фонаря."),
 ("Maljuna ermito kiu gardas la tombejon de la kapelo. Li aperas nur al tiuj kiuj esploris ĉion, kaj transdonas la unuan spliton de la Lanterno.",
  "Maljuna vojaĝanta vulpo, kun bastono en la piedo kaj hejmo sur la dorso, kiu gardas la tombejon de la kapelo. Li aperas nur al tiuj kiuj esploris ĉion, kaj transdonas la unuan spliton de la Lanterno."),
]
for a, b in TXT:
    if a in s: s = s.replace(a, b)
    else: assert b in s, a

# ---------- 2. Squelettes ----------
# coup reçu par le joueur, séparé du coup d'épée (boules de feu du mage)
rep(" if(this.inv>0||this.fx.crown>0||this.fx.shard>0||Cheat.inv)return;",
    " this.hurt(e,nx,ny)},\n hurt(e,nx,ny){if(this.inv>0||this.fx.crown>0||this.fx.shard>0||Cheat.inv)return;")
rep("tr('Ombre terrassée !')", "tr(e.ty.kill||'Ombre terrassée !')", 2)
rep("Object.assign(e,{x:q[0]+.5,y:q[1]+.5,dead:0,", "Object.assign(e,{x:q[0]+.5,y:q[1]+.5,dead:0,dieT:-1,sw:0,cs:0,")
rep("if(e.dead){e.rt-=dt;if(e.rt<=0)this.spawn(e);continue}", "if(e.dead){if(e.ty.sk)Skel.dying(e,dt);e.rt-=dt;if(e.rt<=0)this.spawn(e);continue}")
rep("upd(dt){const p=Joueur;for(const e of this.list){", "upd(dt){const p=Joueur;Skel.tick(dt);for(const e of this.list){")
rep("Seen.mark('e'+e.ty.lvl)", "Seen.mark('e'+ekey(e.ty))")
rep("Carte.tryMove(e,vx*sp*dt,vy*sp*dt);", "if(e.ty.sk)[vx,vy,sp]=Skel.steer(e,dt,d,dx,dy,vx,vy,sp);Carte.tryMove(e,vx*sp*dt,vy*sp*dt);")
rep("draw(e,x,y){const t=e.ty;X.save();X.translate(x,y);X.scale(t.w,t.h);", "draw(e,x,y){const t=e.ty;if(t.sk){Skel.draw(e,x,y);return}X.save();X.translate(x,y);X.scale(t.w,t.h);")
# rendu : tas d'os encore visibles, yeux et boules de feu après le brouillard
rep("for(const e of Ennemis.list)if(!e.dead){const s=P(e.x,e.y);if(vis(s[0],s[1])){e.s=s",
    "for(const e of Ennemis.list)if(!e.dead||(e.ty.sk&&Skel.corpse(e))){const s=P(e.x,e.y);if(vis(s[0],s[1])){e.s=s")
rep("const t=e.ty,y=s[1]-28*t.h,rr=10*t.w;", "const t=e.ty;if(t.sk){Skel.eyes(e,s);continue}const y=s[1]-28*t.h,rr=10*t.w;")
rep(" Life.glow(X,vis,LG);Seen.watch();", " Skel.glow(vis);Life.glow(X,vis,LG);Seen.watch();")
# grimoire : clé propre à chaque sorte (les squelettes partagent le niveau 7 avec le Ronceux)
rep("ENEMY_THUMB[t.lvl]", "ENEMY_THUMB[ekey(t)]", 3)
rep("thumbOf('e_'+t.lvl", "thumbOf('e_'+ekey(t)")
rep("Seen.has('e'+t.lvl)", "Seen.has('e'+ekey(t))")
rep("const all=ENEMY_TYPES,", "const all=ENEMY_TYPES.concat(SKEL_TYPES).sort((a,b)=>a.lvl-b.lvl),")
# château du niveau 7 : gardes squelettes (ils ne reviennent pas une fois terrassés)
rep("  // gardes d'ombre : ils ne reviennent pas une fois terrassés\n  const tys=ENEMY_TYPES.filter(t=>t.lvl<=7).slice(-2);",
    "  // gardes squelettes : ils ne reviennent pas une fois terrassés\n  const tys=SKEL_TYPES;")

# ---------- 3. Eau : noyade animée (niveaux 5 et 7), rivières franchissables au niveau 5, éclaboussures ----------
i = s.find(" drown(){const J=Jeu,j=Joueur,s=Quete.s;if(J.won||J.over)return;s.ph='drown';s.hide=1;")
if i >= 0:
    j = s.find("if(this.dt0>1.2)s.ph='off'},", i); assert j > i
    s = s[:i] + " drown(){Water.drown(this.safe)},\n drownCine(dt){Water.cine(dt)}," + s[j+len("if(this.dt0>1.2)s.ph='off'},"):]
rep("if((s.ph=='fall'||s.ph=='drown')&&Bosquet.on){Bosquet.cine(dt);return}", "if(s.ph=='drown'&&!Bosquet.on){Water.cine(dt);return}if((s.ph=='fall'||s.ph=='drown')&&Bosquet.on){Bosquet.cine(dt);return}")
rep("this.paintWater(C.ground);HM_ON=1},", "this.paintWater(C.ground);HM_ON=1;Water.open(C)},")
rep("*Bosquet.slow()}", "*Bosquet.slow()*Water.slow()}")
rep("Ennemis.upd(dt);Objets.upd(dt);", "Ennemis.upd(dt);Water.tick(dt);Objets.upd(dt);")
rep("p.draw(this.fx.crown>0?.35:1);if(hp)X.restore()", "Water.player(()=>p.draw(this.fx.crown>0?.35:1));if(hp)X.restore()")
rep("if(LEVELS[Jeu.lvl].bq)Bosquet.drawFx();", "if(LEVELS[Jeu.lvl].bq)Bosquet.drawFx();Water.drawFx();")

# ---------- 4. Éruption en vue panoramique : l'ancienne cinématique (en hauteur) est remplacée par celle de v23.js ----------
i = s.find('/* ===== CINÉMATIQUE DU VOLCAN : fondu au noir')
if i >= 0:
    j = s.find("\n  q.restore()}};", i); assert j > i
    s = s[:i] + s[j+len("\n  q.restore()}};"):]
rep("make(w,h,seed){\n  const rn=seeded(seed),S=h/190,", "make(w,h,seed,o={}){\n  const rn=seeded(seed),S=h/190,")
rep("crY=top+1,crX=cw*.95,crYr=cw*.3;", "crY=top+1,crX=cw*.95,crYr=cw*.3;// cw : demi-largeur du cratère (o.cw = fraction de w)")
rep("base=h-1,cw=w*.06,", "base=h-1,cw=w*(o.cw||.06),")

# ---------- 5. Décors : maison en bois sur pilotis au marais ----------
rep("cabane(a,v){if(v==1)return BLD.chaumiere(a);", "cabane(a,v){if(v==1)return BLD.chaumiere(a);if(v==2)return BLD.pilotis(a);")
rep("bldVar(l){const h=hash2(l.i,l.j,77),c=this.cfg();if(l.k=='cabane')return h<c.cot?1:0;", "bldVar(l){const h=hash2(l.i,l.j,77),c=this.cfg();if(l.k=='cabane')return c.stilt&&hash2(l.i,l.j,78)<c.stilt?2:h<c.cot?1:0;")
rep("if(k=='cabane'){const [lx,ly]=P(i+1.4,j+2.06,16);", "if(k=='cabane'){const v2=artP()&&Polish.bldVar(l)==2,[lx,ly]=P(i+1.4,j+2.06,v2?PIL_H0+20:16);")
rep("const w=P(i+2.06,j+1.1,17);", "const w=P(i+2.06,j+1.1,v2?PIL_H0+12:17);")

rep("if(sp=='willow'){this.willow(x,y,h);return}Spr.roundTree", "if(sp=='willow'){this.willow(x,y,h);return}if(V23T[sp]){V23T[sp](x,y,h);return}Spr.roundTree")

# ---------- 6. Coffres : coins dorés ; le coffre de la grotte (niveau 5) passe au pixel art ----------
rep("""    for(const [x,y] of [[-.1,0],[.12,.05]]){const [cx,cy]=a.q(x,y,14);a.put(cx,cy,C7R.gold[4])}}""",
"""    for(const [x,y] of [[-.1,0],[.12,.05]]){const [cx,cy]=a.q(x,y,14);a.put(cx,cy,C7R.gold[4])}}
   for(const [x,y] of [[-.38,.16],[.32,.16],[.32,-.22]])a.box(x,y,.06,.06,0,14,c7sh(C7R.gold,.2),c7sh(C7R.gold,-.3));""")
rep(""" drawChest(x,y,c){if(c.gone)return;X.fillStyle='rgba(0,0,0,.35)';X.beginPath();X.ellipse(x,y+1,14,5,0,0,7);X.fill();
  X.fillStyle='#6a3e1e';X.fillRect(x-12,y-14,24,14);X.fillStyle='#7e4c26';X.beginPath();X.moveTo(x-12,y-14);X.quadraticCurveTo(x,y-24,x+12,y-14);X.fill();
  X.fillStyle='#d9a93a';X.fillRect(x-12,y-14,24,2);X.fillRect(x-2,y-12,4,5);X.fillRect(x-13,y-14,2,14);X.fillRect(x+11,y-14,2,14)},""",
""" drawChest(x,y,c){if(c.gone)return;shadowAt(x,y,15,5,.4);Castle7.blit(Castle7.chest(c.open?1:0),x,y)},""")

# ---------- 7. Épée (objet à ramasser) : gouttière, gemme sur la garde, poignée tressée ----------
rep("""  a.line(5,18,3,20,toneOf(lw,2.4,0,0));a.line(6,18,4,20,toneOf(lw,3.4,0,0));a.disc(3,21,1.6,1.6,toneOf(go,3.4,0,0));a.put(20,2,[255,255,255]);""",
"""  for(let i=3;i<12;i++)a.put(7+i,17-i,toneOf(st,2.8,7+i,17-i));
  for(let i=0;i<3;i++){a.put(5-i,18+i,toneOf(lw,i%2?3.6:2,0,0));a.put(6-i,18+i,toneOf(lw,i%2?2.4:3.8,0,0))}a.disc(2.6,21.4,1.7,1.7,toneOf(go,3.6,0,0));a.put(2,21,[255,240,190]);
  a.put(9,15,[70,150,255]);a.put(10,15,[40,100,210]);a.put(9,14,[200,230,255]);a.put(20,2,[255,255,255]);a.put(19,3,[255,255,255]);""")

rep("crypte(a){const S=stoneSh(mkRamp('#5b6279')", "crypte(a,v){if(v==1)return BLD.hypogee(a);const S=stoneSh(mkRamp('#5b6279')")
rep("if(l.k=='tour'||l.k=='ruine')return h<.5?1:0;return 0},", "if(l.k=='tour'||l.k=='ruine')return h<.5?1:0;if(l.k=='crypte')return c.tomb&&hash2(l.i,l.j,79)<c.tomb?1:0;return 0},")

rep("  const gy=oy-28*t.h,rr=22*t.w,g=X.createRadialGradient(ox,gy,0,ox,gy,rr);", "  if(!t.sk){const gy=oy-28*t.h,rr=22*t.w,g=X.createRadialGradient(ox,gy,0,ox,gy,rr);")
rep("X.fillStyle=t.eye;for(const [ex,ey,rx,ry] of t.eyes){X.beginPath();X.ellipse(ox+ex*t.w,oy+ey*t.h,rx*t.w,ry*t.h,0,0,7);X.fill()}\n }finally{X=old}",
    "X.fillStyle=t.eye;for(const [ex,ey,rx,ry] of t.eyes){X.beginPath();X.ellipse(ox+ex*t.w,oy+ey*t.h,rx*t.w,ry*t.h,0,0,7);X.fill()}}\n }finally{X=old}")

open(p, 'w', encoding='utf8').write(s)
print('v23 ok', len(s))
