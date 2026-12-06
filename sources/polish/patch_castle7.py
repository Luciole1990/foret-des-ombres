#!/usr/bin/env python3
"""Niveau 7 : château des Oubliés en pixel art. Insère castle7.js et branche 5 points d'accroche (rendu seul).
Usage : patch_castle7.py index.html"""
import sys, os
p = sys.argv[1]
s = open(p, encoding='utf8').read()
here = os.path.dirname(os.path.abspath(__file__))
mod = open(os.path.join(here, 'castle7.js'), encoding='utf8').read()
MARK = '/* ===== NIVEAU 7 : LE CHÂTEAU DES OUBLIÉS — finition pixel art'
if MARK in s:  # ré-application : on remplace le module
    i = s.find(MARK); j = s.find('\n/* ===== OBJETS ===== */', i)
    s = s[:i] + mod.rstrip() + s[j:]
else:
    k = s.find('/* ===== OBJETS ===== */'); assert k > 0
    s = s[:k] + mod.rstrip() + '\n' + s[k:]
def rep(a, b):
    global s
    if b in s: return
    assert s.count(a) == 1, a[:80]
    s = s.replace(a, b)
# murs : pierres de taille, corniche de pierre au lieu de l'herbe
rep("if(style=='brique'){ // château", "if(style=='brique'&&artP()){Castle7.wallTex(q,S,rn);return this.pats[style]=X.createPattern(c,'repeat')}\n  if(style=='brique'){ // château")
rep("    else if(!t.wf){const H=t.hm,snow=", "    else if(st=='brique'&&artP())Castle7.rim(A,B,ya,yb,L);\n    else if(!t.wf){const H=t.hm,snow=")
# sol pièce par pièce
rep(" paintCastle(G){const c=G.getContext('2d')", " paintCastle(G){if(artP())return Castle7.floor(G);const c=G.getContext('2d')")
# mobilier et décor
rep("  rng=r0;Lum.reset()},\n // portes, herse, grille", "  Castle7.dress(O,room);rng=r0;Lum.reset()},\n // portes, herse, grille")
# rayons de lune et poussière
rep("if(Zone.cur=='in_chateau'){this.drawLand();return}", "if(Zone.cur=='in_chateau'){Castle7.fx();this.drawLand();return}")
# correctif : les niveaux à génération spéciale (4 à 7) sortaient de Carte.gen avant Plaine.plan → les herbes et la ferme du niveau 3 restaient affichées
rep("gen(){HM_ON=0;Zone.zm=1;Zone.cur='haut';Zone.busy=0;Etages.on=0;Bosquet.on=0;", "gen(){HM_ON=0;Zone.zm=1;Zone.cur='haut';Zone.busy=0;Etages.on=0;Bosquet.on=0;Plaine.reset();")
open(p, 'w', encoding='utf8').write(s)
print('castle7 ok', len(s))
