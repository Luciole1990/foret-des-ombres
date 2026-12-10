"""Applique la cinématique de la clairière (v31) à index.html.
Usage : python3 patch_v31.py ../../index.html
- insère v31.js (planche de Thym embarquée en base64) juste avant « const Jeu={ » ;
- Carte.gen : branche « clairière » pendant la scène ;
- démarrage : Clairiere.hook() (enveloppe Title.play, Jeu.render et Lum.fog, ajoute le DOM de la scène)."""
import base64, os, sys
here = os.path.dirname(os.path.abspath(__file__))
path = sys.argv[1]
s = open(path, encoding='utf-8').read()
assert 'const Clairiere=' not in s, 'v31 déjà appliqué'

def rep(old, new, count=1):
    global s
    assert s.count(old) == count, (old[:80], s.count(old))
    s = s.replace(old, new)

png = open(os.path.join(here, '..', 'assets', 'thym', 'thym_planche.png'), 'rb').read()
js = open(os.path.join(here, 'v31.js'), encoding='utf-8').read()
js = js.replace('__THYM_SHEET__', 'data:image/png;base64,' + base64.b64encode(png).decode())
rep("Ruines.on=0;Plaine.reset();if(LEVELS[Jeu.lvl].rn)", "Ruines.on=0;Plaine.reset();if(Clairiere.on){Clairiere.gen(this);return}if(LEVELS[Jeu.lvl].rn)")
rep("Unlock.load();Opt.load();Jeu.new();UI_READY=1;", "Clairiere.hook();Unlock.load();Opt.load();Jeu.new();UI_READY=1;")
rep("const Jeu={", js + "\nconst Jeu={")
open(path, 'w', encoding='utf-8').write(s)
print('v31 appliqué :', path)
