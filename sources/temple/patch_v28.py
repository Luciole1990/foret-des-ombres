#!/usr/bin/env python3
"""v28 : le temple (niveau 9) — trois étages, salles et énigmes, avec les planches de Mél.
À appliquer après patch_v27.py. Lance extract.py (atlas dans build/), insère v28.js avant le bloc JEU / INTERFACE
et branche les accroches. Ré-applicable.
Usage : patch_v28.py index.html"""
import sys, os, base64, json, subprocess
p = sys.argv[1]
s = open(p, encoding='utf8').read()
here = os.path.dirname(os.path.abspath(__file__))
subprocess.run([sys.executable, os.path.join(here, 'extract.py')], check=True)
mod = open(os.path.join(here, 'v28.js'), encoding='utf8').read()
atlas = 'data:image/webp;base64,' + base64.b64encode(open(os.path.join(here, 'build', 'temple_atlas.webp'), 'rb').read()).decode()
meta = open(os.path.join(here, 'build', 'temple_atlas.json'), encoding='utf8').read()
mod = mod.replace("/*TP_ATLAS*/''", json.dumps(atlas)).replace('/*TP_META*/{}', meta)
MARK = '/* ===== v28 — LE TEMPLE'
END = '\n/* ===== JEU / INTERFACE ===== */'
assert "/* ===== v27 — L'EAU DU MARAIS" in s, 'appliquer patch_v27.py avant'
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


# 1. Le niveau 9 devient le temple (drapeau tp) ; ses cartes sont dessinées par Temple.gen
rep('{biome:"Temple",icon:"🏛️",name:"Le temple",seed:204,n:52,', '{biome:"Temple",icon:"🏛️",name:"Le temple",seed:204,n:52,tp:1,')
rep('Etages.on=0;Bosquet.on=0;Plaine.reset();if(LEVELS[Jeu.lvl].mt)',
    'Etages.on=0;Bosquet.on=0;Temple.on=0;Plaine.reset();if(LEVELS[Jeu.lvl].tp){Temple.gen(this);return}if(LEVELS[Jeu.lvl].mt)')
# 2. Boucle de jeu ; pas de victoire à 100 % (on gagne par la sortie de la salle du trône) ; effets de la quête dessinés
rep('if(LEVELS[Jeu.lvl].bq)Bosquet.upd(dt);', 'if(LEVELS[Jeu.lvl].bq)Bosquet.upd(dt);if(LEVELS[Jeu.lvl].tp)Temple.upd(dt);')
rep('!LEVELS[Jeu.lvl].bq){if(Boss.holdsWin())', '!LEVELS[Jeu.lvl].bq&&!LEVELS[Jeu.lvl].tp){if(Boss.holdsWin())')
rep('if(LEVELS[Jeu.lvl].mt||LEVELS[Jeu.lvl].et||LEVELS[Jeu.lvl].bq)Quete.drawFx();',
    'if(LEVELS[Jeu.lvl].mt||LEVELS[Jeu.lvl].et||LEVELS[Jeu.lvl].bq||LEVELS[Jeu.lvl].tp)Quete.drawFx();')
# 3. Zones : titres, arrivées et génération des étages
rep('Jeu.msg(Bosquet.on?Bosquet.title(to):', 'Jeu.msg(Temple.on?Temple.title(to):Bosquet.on?Bosquet.title(to):')
rep('arrive(to,via){if(Bosquet.on)return Bosquet.arrive(to,via);', 'arrive(to,via){if(Temple.on)return Temple.arrive(to,via);if(Bosquet.on)return Bosquet.arrive(to,via);')
rep('make(to){if(Bosquet.on)return Bosquet.make(to);', 'make(to){if(Temple.on)return Temple.make(to);if(Bosquet.on)return Bosquet.make(to);')
# 4. Murs du temple : pierres sombres et corniche de bois
rep("S=style=='brique'&&artP()?256:128;", "S=style=='temple'||style=='brique'&&artP()?256:128;")
rep("if(style=='brique'&&artP()){Castle7.wallTex(q,S,rn);", "if(style=='temple'){Temple.wallTex(q,S,rn);return this.pats[style]=X.createPattern(c,'repeat')}if(style=='brique'&&artP()){Castle7.wallTex(q,S,rn);")
rep("else if(st=='brique'&&artP())Castle7.rim(A,B,ya,yb,L);", "else if(st=='temple')Temple.rim(A,B,ya,yb,L);else if(st=='brique'&&artP())Castle7.rim(A,B,ya,yb,L);")
open(p, 'w', encoding='utf8').write(s)
