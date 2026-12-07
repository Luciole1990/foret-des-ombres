#!/usr/bin/env python3
"""v26 : le marais (niveau 8) avec les planches de Mél : eau croupie, passerelles, îlot de la cabane, décors,
crapauds, plantes carnivores, hommes-lézards, crocodiles et feux follets.
À appliquer après patch_v25.py. Lance d'abord extract.py (atlas dans build/), insère v26.js avant le bloc JEU / INTERFACE
et branche les accroches. Ré-applicable.
Usage : patch_v26.py index.html"""
import sys, os, base64, json, subprocess
p = sys.argv[1]
s = open(p, encoding='utf8').read()
here = os.path.dirname(os.path.abspath(__file__))
subprocess.run([sys.executable, os.path.join(here, 'extract.py')], check=True)
mod = open(os.path.join(here, 'v26.js'), encoding='utf8').read()
atlas = 'data:image/webp;base64,' + base64.b64encode(open(os.path.join(here, 'build', 'marais_atlas.webp'), 'rb').read()).decode()
meta = open(os.path.join(here, 'build', 'marais_atlas.json'), encoding='utf8').read()
mod = mod.replace("/*MR_ATLAS*/''", json.dumps(atlas)).replace('/*MR_META*/{}', meta)
MARK = '/* ===== v26 — LE MARAIS'
END = '\n/* ===== JEU / INTERFACE ===== */'
assert '/* ===== v25 — TRONC CREUX' in s, 'appliquer patch_v25.py avant'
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

# 1. Le marais : drapeau mr, 10 ombres (les créatures des planches s'y ajoutent)
rep('seed:191,n:50,lieux:15,ombres:20,', 'seed:191,n:50,mr:1,lieux:15,ombres:10,')
# 2. Carte : mares et passerelles après le tracé des chemins ; eau peinte et décors après le sol
rep('pm=tr.mask;this.trails=tr.list;', 'pm=tr.mask;this.trails=tr.list;Marais.plan(this,g,rs,pm);')
rep("Plaine.afterFree();this.ground=Terrain.build(this,'full');Plaine.paint(this.ground)}",
    "Plaine.afterFree();this.ground=Terrain.build(this,'full');Plaine.paint(this.ground);Marais.dress(this)}")
# 3. Grimoire : les créatures du marais dans l'onglet Ennemis
rep('ENEMY_TYPES.concat(SKEL_TYPES,[BAT_TYPE])', 'ENEMY_TYPES.concat(SKEL_TYPES,[BAT_TYPE],MR_TYPES)')
open(p, 'w', encoding='utf8').write(s)
print('v26 ok', len(s))
