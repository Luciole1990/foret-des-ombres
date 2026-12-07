#!/usr/bin/env python3
"""v27 : l'eau du marais (niveau 8) se traverse sur la rive et noie au milieu, comme au niveau 5.
Règle valable pour tout le jeu : l'eau profonde fait perdre une vie (module Water).
À appliquer après patch_v26.py. Insère v27.js juste après le bloc v26 et branche Water. Ré-applicable.
Usage : patch_v27.py index.html"""
import sys, os
p = sys.argv[1]
s = open(p, encoding='utf8').read()
here = os.path.dirname(os.path.abspath(__file__))
mod = open(os.path.join(here, 'v27.js'), encoding='utf8').read()
MARK = '/* ===== v27 — L\'EAU DU MARAIS'
END = '\n/* ===== JEU / INTERFACE ===== */'
assert '/* ===== v26 — LE MARAIS' in s, 'appliquer patch_v26.py avant'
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

# 1. Water : le marais compte comme un niveau d'eau, et la profondeur vient de Marais.depth
rep("monde(){return LEVELS[Jeu.lvl].mt&&Zone.cur=='haut'&&Monde.riv},",
    "monde(){return LEVELS[Jeu.lvl].mt&&Zone.cur=='haut'&&Monde.riv||Marais.on()},")
rep("depth(x,y){if(Bosquet.on&&", "depth(x,y){if(Marais.on())return Marais.depth(x,y);if(Bosquet.on&&")
# 2. L'accroche de Carte.path (chemins au toucher qui évitent l'eau profonde) devient une méthode partagée
if 'pathHook(){' not in s:
    a = s.index(' if(!Carte._wpath){')
    b = s.index('return r}}},', a) + len('return r}}},')
    hook = s[a:b - 2].strip()  # le bloc if(!Carte._wpath){...} sans le « }, » qui ferme open()
    s = s[:a] + ' this.pathHook()},\n pathHook(){' + hook + '},' + s[b:]
# 3. Couleur de l'eau : la rive est claire sur toute sa largeur, le milieu sombre
rep("const dp=Math.min(1,(f-.47)/.38),",
    "const dp=Math.min(1,(f-.47)/.38)*.3+smooth(.15,.85,this.fdeep(x,y))*.7,")
open(p, 'w', encoding='utf8').write(s)
