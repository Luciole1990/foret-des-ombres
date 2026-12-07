#!/usr/bin/env python3
"""v25 : tronc creux = sortie du niveau 1 (derrière le renard, qui s'efface après la récompense)
et entrée du niveau 2 (Lucifer sort du tronc au départ).
À appliquer après patch_v24.py. Insère v25.js avant le bloc JEU / INTERFACE et branche les accroches. Ré-applicable.
Usage : patch_v25.py index.html"""
import sys, os
p = sys.argv[1]
s = open(p, encoding='utf8').read()
here = os.path.dirname(os.path.abspath(__file__))
mod = open(os.path.join(here, 'v25.js'), encoding='utf8').read()
MARK = '/* ===== v25 — TRONC CREUX'
END = '\n/* ===== JEU / INTERFACE ===== */'
assert '/* ===== v24 — CHAUVE-SOURIS' in s, 'appliquer patch_v24.py avant'
if MARK in s:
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

# ---------- 1. Portail du tronc : intensité réglable (0 = trou noir) ----------
rep("draw(x,y){blitArt(this.art(),x,y);const [hx,hy]=this.art().q(TRUNK_X[1]+.01",
    "draw(x,y,gw=1){blitArt(this.art(),x,y);if(gw<=0)return;X.save();X.globalAlpha=gw;const [hx,hy]=this.art().q(TRUNK_X[1]+.01")
rep("X.fillRect(cx-r*3,cy-r*3,r*6,r*6);X.restore()}};",
    "X.fillRect(cx-r*3,cy-r*3,r*6,r*6);X.restore();X.restore()}};")
# ---------- 2. Pose du tronc et départ dans le tronc (niveau 2) ----------
rep("rng=seeded(L.seed);Carte.gen();Weather.reset(L.wx);", "rng=seeded(L.seed);Carte.gen();Trunk.setup();Weather.reset(L.wx);")
rep("Life.reset();Sage.reset();Objets.gen();", "Life.reset();Sage.reset();Trunk.spawn();Objets.gen();")
# ---------- 3. Boucle de jeu : sortie/entrée bloquantes, départ du renard ----------
rep("\n if(Boss.locked()){Boss.upd(dt);Weather.upd(dt);return}",
    "\n if(Trunk.busy()){Trunk.upd(dt);Weather.upd(dt);return}\n if(Boss.locked()){Boss.upd(dt);Weather.upd(dt);return}")
rep(" Sage.tick(dt);Panneaux.tick();", " Sage.tick(dt);Trunk.tick(dt);Panneaux.tick();")
# ---------- 4. Rendu : renard parti, joueur caché/rétréci dans le tronc, particules ----------
rep("if(Sage.state!='off'){Sage.s=P(Sage.x,Sage.y);", "if(Sage.state!='off'&&!Sage.gone){Sage.s=P(Sage.x,Sage.y);")
rep("if(o.pl){if(Plaine.hides())continue;if(this.won)Victory.drawCharacter();",
    "if(o.pl){if(Plaine.hides()||Trunk.hideP())continue;if(Trunk.drawsP()){Trunk.drawPlayer();continue}if(this.won)Victory.drawCharacter();")
rep("if(this.won)Victory.drawOverlay();", "Trunk.drawFx();if(this.won)Victory.drawOverlay();")
# ---------- 5. Renard : sur le seuil du tronc, s'efface après la récompense ; le niveau 1 se termine en entrant dans le tronc ----------
rep("holdsWin(){return Jeu.lvl===SAGE_LEVEL&&this.state!='done'},",
    "holdsWin(){return Jeu.lvl===SAGE_LEVEL&&(this.state!='done'||Trunk.exit&&!Trunk.inside)}, // niveau 1 : après la récompense, il faut entrer dans le tronc")
rep("reset(){this.state='off';this.t=0;$('sage').style.display='none'", "reset(){this.state='off';this.t=0;this.gone=0;$('sage').style.display='none'")
rep(" if(!best){this.state='done';Jeu.win();return}", " if(Trunk.exit)best=Trunk.front(); // devant l'ouverture du tronc\n if(!best){this.state='done';Jeu.win();return}")
rep("draw(x,y){if(this.state=='talk')Seen.mark('n:sage');const a=Math.min(1,this.t/APPEAR_T)",
    "draw(x,y){if(this.state=='talk')Seen.mark('n:sage');const a=Math.min(1,this.t/APPEAR_T)*Trunk.foxA()")
open(p, 'w', encoding='utf8').write(s)
print('ok')
