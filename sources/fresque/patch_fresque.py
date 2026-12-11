#!/usr/bin/env python3
"""v39 : fresque du Royaume Champignon, chute d'arrivée, grille et flambeaux rouge/vert (temple, niveau 9).
S'applique après la v38. Usage : patch_fresque.py index.html sw.js
Insère v39.js (image de la fresque injectée en WebP) juste avant le démarrage du jeu (tous les modules sont alors définis)."""
import sys, os, base64
H, SW = sys.argv[1], sys.argv[2]
here = os.path.dirname(os.path.abspath(__file__))
s = open(H, encoding='utf-8').read()
if 'const FR_SLAB=' in s: sys.exit('déjà appliqué')
mod = open(os.path.join(here, 'v39.js'), encoding='utf-8').read()
mod = mod.replace("/*FR_SRC*/''", "'data:image/webp;base64," + base64.b64encode(open(os.path.join(here, 'fresque.webp'), 'rb').read()).decode() + "'")
MARK = '// Remise à zéro unique (v1)'
if s.count(MARK) != 1: sys.exit('repère de démarrage introuvable')
s = s.replace(MARK, mod.rstrip() + '\n' + MARK)
open(H, 'w', encoding='utf-8').write(s)
w = open(SW, encoding='utf-8').read()
if 'foret-v38' not in w: sys.exit('sw.js : cache v38 introuvable')
open(SW, 'w', encoding='utf-8').write(w.replace('foret-v38', 'foret-v39'))
print('patch v39 appliqué')
