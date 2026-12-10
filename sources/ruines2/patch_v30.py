"""v30 : chapitre 2 refait d'après le dessin de Mél (relief, cercle de pierres, grand arbre creux). Usage : python3 patch_v30.py ../../index.html"""
import sys, os
p = sys.argv[1]; s = open(p, encoding='utf-8').read()
js = open(os.path.join(os.path.dirname(__file__), 'v30.js'), encoding='utf-8').read()
MARK = '/* ===== CHAPITRE 2 « LES RUINES OUBLIÉES » REFAIT'
if MARK in s:  # ré-applicable : on remplace l'ancien bloc
    a = s.index(MARK); b = s.index('\n// fin v30\n', a) + len('\n// fin v30\n'); s = s[:a] + s[b:]
def rep(old, new, count=1):
    global s
    if new in s: return
    assert s.count(old) == count, (old, s.count(old)); s = s.replace(old, new)
rep('name:"Les ruines oubliées",seed:113,n:50,', 'name:"Les ruines oubliées",seed:113,n:50,rn:1,')
rep("Etages.on=0;Bosquet.on=0;Temple.on=0;Plaine.reset();if(LEVELS[Jeu.lvl].tp)", "Etages.on=0;Bosquet.on=0;Temple.on=0;Ruines.on=0;Plaine.reset();if(LEVELS[Jeu.lvl].rn){Ruines.gen(this);return}if(LEVELS[Jeu.lvl].tp)")
rep("if(L.et)Etages.afterNew();", "if(L.et)Etages.afterNew();if(L.rn)Ruines.afterNew();")
k = s.index('\nconst Jeu={')
s = s[:k] + '\n' + js + '\n// fin v30\n' + s[k:]
open(p, 'w', encoding='utf-8').write(s); print('v30 appliqué')
