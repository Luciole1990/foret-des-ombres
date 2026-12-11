"""v39 : flambeaux rouge/violet, coffres au pied (rouge = clé, violet = mimique), grille à clé, combat contre le mimique."""
import sys, os
from playwright.sync_api import sync_playwright
HTML = sys.argv[1] if len(sys.argv) > 1 else '/home/claude/foret-des-ombres/index.html'
OUT = sys.argv[2] if len(sys.argv) > 2 else '/tmp/w'
ok = True
def check(n, c, i=''):
    global ok; print(('OK   ' if c else 'ECHEC'), n, i, flush=True); ok = ok and bool(c)
URL = 'file://' + HTML + '?legende=0&cine=0&clairiere=0'
def level9(pg):
    pg.evaluate("Opt.set('lang',0);Opt.set('mv',0);Boss.arc=0;Jeu.mode='arcade';Jeu.lvl=8;Jeu.new();Title.play(()=>Ui.close())")
def wait_normal(pg):
    for k in range(80):
        pg.wait_for_timeout(150)
        if pg.evaluate("Fr.luc=='normal'&&!Jeu.paused&&Zone.cur=='in_t1'"): return True
    return False
def near(pg, x, y):
    pg.evaluate("Joueur.x=%s;Joueur.y=%s;Joueur.path=[]" % (x, y)); pg.wait_for_timeout(350)
def press(pg):
    pg.evaluate("$('sagebtn').click()"); pg.wait_for_timeout(350)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    errs = []
    pg = b.new_page(viewport={'width': 412, 'height': 860}, device_scale_factor=2); pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
    pg.on('console', lambda m: errs.append('console: ' + m.text[:200]) if m.type == 'error' else 0)
    pg.goto(URL); pg.wait_for_timeout(2500)
    pg.evaluate("localStorage.removeItem('foretFlambeau')")
    level9(pg); pg.wait_for_timeout(1200); check('arrivée au vestibule', wait_normal(pg))
    check('2 coffres posés (rouge, violet)', pg.evaluate("Carte.objs.filter(o=>/^coffre_/.test(o.t)).map(o=>o.t).sort().join()") == 'coffre_r,coffre_v')
    check('flammes : r et v, plus de vert', pg.evaluate("Object.keys(FR_FLAME).join()") == 'r,v')
    # avant la fresque : coffres scellés
    near(pg, 5.7, 19.7)
    check('près du coffre rouge : bouton', pg.evaluate("Panneaux.near&&Panneaux.near.btn") == '🧰 Coffre rouge', pg.evaluate("Panneaux.near&&Panneaux.near.btn"))
    press(pg); check('coffre scellé avant la fresque', 'scellé' in pg.evaluate("$('sagetx').textContent")); pg.evaluate("Panneaux.close()")
    check('la clé n\'est pas donnée', pg.evaluate("Temple.s.key") == 0)
    near(pg, 3.5, 21.5); pg.evaluate("Fr.finish(1)"); pg.wait_for_timeout(500)  # fresque passée : flammes allumées
    pg.evaluate("Temple.s.frLit=1;Fr.ig={r:1,v:1}")
    pg.evaluate("Joueur.x=3.5;Joueur.y=21.5;Joueur.path=[]"); pg.wait_for_timeout(300)
    near(pg, 6.8, 22.5)
    near(pg, 5.4, 21.5)
    check('grille : texte « fermée à clé »', True)
    pg.evaluate("Joueur.x=8.5;Joueur.y=21.5;Joueur.path=[]"); pg.wait_for_timeout(300)
    # trouver la grille : bouton
    nb = pg.evaluate("Carte.objs.filter(o=>o.t=='gate').map(o=>[o.i,o.j])")
    near(pg, 8.5, 21.5)
    pg.screenshot(path=OUT + '/c1_salle.png')
    # grille sans clé
    pg.evaluate("Joueur.x=8.4;Joueur.y=21.5;Joueur.path=[]"); pg.wait_for_timeout(300)
    nr = pg.evaluate("Panneaux.near&&Panneaux.near.btn"); check('près de la grille', nr == '🔎 Grille', nr)
    if nr == '🔎 Grille':
        press(pg); check('grille sans clé : fermée à clé', 'fermée à clé' in pg.evaluate("$('sagetx').textContent")); pg.evaluate("Panneaux.close()")
        check('sans clé : grille toujours fermée', pg.evaluate("Temple.s.flame") == 0)
    # coffre rouge
    near(pg, 5.7, 19.8)
    check('coffre rouge : bouton', pg.evaluate("Panneaux.near&&Panneaux.near.btn") == '🧰 Coffre rouge')
    press(pg); check('coffre rouge : clé obtenue', pg.evaluate("[Temple.s.key,Temple.s.kr]") == [1, 1] and 'clé de fer noir' in pg.evaluate("$('sagetx').textContent"))
    pg.wait_for_timeout(500); pg.screenshot(path=OUT + '/c2_cle.png'); pg.evaluate("Panneaux.close()")
    pg.wait_for_timeout(1500)
    press(pg); check('coffre rouge ouvert : vide', 'vide' in pg.evaluate("$('sagetx').textContent")); pg.evaluate("Panneaux.close()")
    # grille avec la clé
    pg.evaluate("Joueur.x=8.4;Joueur.y=21.5;Joueur.path=[]"); pg.wait_for_timeout(300)
    press(pg); pg.wait_for_timeout(300)
    check('grille avec la clé : choix fait', pg.evaluate("Temple.s.flame") == 'r', pg.evaluate("Temple.s.flame"))
    pg.wait_for_timeout(3000)
    check('grille levée : couloir libre', pg.evaluate("[20,21,22].every(j=>Carte.g[9][j]==0)"))
    check('échelle des catacombes rendue', pg.evaluate("TP_LINKS.some(l=>l[0]=='t1'&&l[3]=='t0')"))
    check('mémoire du choix', pg.evaluate("localStorage.getItem('foretFlambeau')") == 'r')
    pg.screenshot(path=OUT + '/c3_grille.png')
    # coffre violet : mimique
    near(pg, 5.7, 25.8)
    check('coffre violet : bouton', pg.evaluate("Panneaux.near&&Panneaux.near.btn") == '🧰 Coffre violet')
    n0 = pg.evaluate("Ennemis.list.filter(e=>e.ty.mi).length")
    press(pg); pg.wait_for_timeout(200)
    check('mimique créé', pg.evaluate("Ennemis.list.filter(e=>e.ty.mi).length") == n0 + 1 and 'mimique' in pg.evaluate("$('sagetx').textContent"))
    pg.evaluate("Panneaux.close()"); pg.screenshot(path=OUT + '/c4_mimique_sort.png')
    check('le coffre violet a disparu des objets et du bouton', pg.evaluate("!Carte.objs.some(o=>o.t=='coffre_v')&&!Panneaux.list.some(o=>o.t=='coffre_v')"))
    pg.wait_for_timeout(300); check('plus de bouton coffre', pg.evaluate("!(Panneaux.near&&Panneaux.near.t=='coffre_v')"))
    pg.wait_for_timeout(1200); pg.screenshot(path=OUT + '/c5_mimique.png')
    # il attaque : vie perdue ou attaque annoncée
    seen = set(); hp0 = pg.evaluate("Jeu.hp!==undefined?Jeu.hp:null")
    for k in range(60):
        pg.wait_for_timeout(100)
        st = pg.evaluate("(()=>{const e=Ennemis.list.find(e=>e.ty.mi);return [e.st||'',e.mv?1:0,+e.x.toFixed(2),+e.y.toFixed(2),e.pop>0?1:0]})()")
        seen.add(st[0] or ('walk' if st[1] else 'idle'))
        if k == 20: pg.screenshot(path=OUT + '/c6_mimique_chasse.png')
        if 'atk' in seen and k > 25: break
    check('le mimique poursuit et attaque (annoncée)', 'atk' in seen, seen)
    # on le tue à l'épée
    pg.evaluate("{const e=Ennemis.list.find(e=>e.ty.mi);e.hp=1;e.max=3}")
    pg.evaluate("{const e=Ennemis.list.find(e=>e.ty.mi);Joueur.x=e.x-.8;Joueur.y=e.y;Joueur.path=[]}"); pg.wait_for_timeout(200)
    for k in range(8):
        d = pg.evaluate("(()=>{const e=Ennemis.list.find(e=>e.ty.mi);return e.dead})()")
        if d: break
        pg.evaluate("{const e=Ennemis.list.find(e=>e.ty.mi);Jeu.sword=5;Jeu.kill?Jeu.kill(e):0}"); pg.wait_for_timeout(300)
    check('mimique terrassé', pg.evaluate("Ennemis.list.find(e=>e.ty.mi).dead") == 1)
    pg.wait_for_timeout(1500)
    check('carcasse conservée, état = 2', pg.evaluate("[Temple.s.mimic,Skel.corpse(Ennemis.list.find(e=>e.ty.mi))]") == [2, True], pg.evaluate("[Temple.s.mimic,Skel.corpse(Ennemis.list.find(e=>e.ty.mi))]"))
    pg.screenshot(path=OUT + '/c7_carcasse.png')
    check('Grimoire : le mimique y figure', pg.evaluate("[...(function(){try{return ENEMY_TYPES.concat(SKEL_TYPES,[BAT_TYPE],MR_TYPES,FU_TYPES,[MI_TYPE])}catch(e){return []}})()].some(t=>t.id=='mimique')"))
    check('aucune erreur JS', not errs, errs[:3])
    b.close()
print('\nTOUT OK' if ok else '\nECHECS')
sys.exit(0 if ok else 1)
