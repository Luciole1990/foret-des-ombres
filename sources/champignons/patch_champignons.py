#!/usr/bin/env python3
"""v38 : champignons des grottes (niveaux 5 et 6). S'applique après la v37. Usage : patch_champignons.py index.html sw.js
Insère v38.js (atlas WebP et repères JSON injectés) avant le bloc OBJETS, ajoute les champignons à la création des grottes
et au Grimoire."""
import sys, os, base64
H, SW = sys.argv[1], sys.argv[2]
here = os.path.dirname(os.path.abspath(__file__))
s = open(H, encoding='utf-8').read()
if 'const FU_TYPES=' in s: sys.exit('déjà appliqué')
mod = open(os.path.join(here, 'v38.js'), encoding='utf-8').read()
mod = mod.replace("/*FU_SRC*/''", "'data:image/webp;base64," + base64.b64encode(open(os.path.join(here, 'atlas.webp'), 'rb').read()).decode() + "'")
mod = mod.replace('/*FU_META*/{}', open(os.path.join(here, 'atlas.json'), encoding='utf-8').read().strip())
def rep(a, b, n=1):
    global s
    if s.count(a) != n: sys.exit(f'motif trouvé {s.count(a)} fois (attendu {n}) : {a[:80]}')
    s = s.replace(a, b)
END = '\n/* ===== OBJETS ===== */'
rep(END, '\n' + mod.rstrip() + END)
# grotte du niveau 5 (monde du dessous) et grottes du niveau 6
rep("Grotte.items();Grotte.npcs();Ennemis.list=[];rng=r0;Lum.reset()},", "Grotte.items();Grotte.npcs();Ennemis.list=[];Fu.gen('bas');rng=r0;Lum.reset()},")
rep("  Objets.list=[];Panneaux.list=[];Panneaux.cur=null;Panneaux.near=null;Ennemis.list=[];rng=r0;Lum.reset()},",
    "  Objets.list=[];Panneaux.list=[];Panneaux.cur=null;Panneaux.near=null;Ennemis.list=[];Fu.gen(k);rng=r0;Lum.reset()},")
# Grimoire > Ennemis
rep("ENEMY_TYPES.concat(SKEL_TYPES,[BAT_TYPE],MR_TYPES)", "ENEMY_TYPES.concat(SKEL_TYPES,[BAT_TYPE],MR_TYPES,FU_TYPES)")
open(H, 'w', encoding='utf-8').write(s)
w = open(SW, encoding='utf-8').read()
if 'foret-v37' not in w: sys.exit('sw.js : cache v37 introuvable')
open(SW, 'w', encoding='utf-8').write(w.replace('foret-v37', 'foret-v38'))
print('patch v38 appliqué')
