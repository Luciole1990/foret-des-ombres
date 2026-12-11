"""v38 : champignons des grottes (niveau 5 monde du dessous, niveau 6 grottes c1-c4) : présence, placement, attaque, épée, mort, Grimoire."""
import sys, os
from playwright.sync_api import sync_playwright
HTML = sys.argv[1] if len(sys.argv) > 1 else '/home/claude/foret-des-ombres/index.html'
OUT = sys.argv[2] if len(sys.argv) > 2 else '/tmp/fu'
os.makedirs(OUT, exist_ok=True)
ok = True
def check(n, c, i=''):
    global ok; print(('OK   ' if c else 'ECHEC'), n, i, flush=True); ok = ok and bool(c)
FU = "Ennemis.list.filter(e=>e.ty.fu)"
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    errs = []
    ctx = b.new_context(viewport={'width': 412, 'height': 860}, device_scale_factor=2); pg = ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
    pg.goto('file://' + HTML + '?legende=0&cine=0&clairiere=0'); pg.wait_for_timeout(2500)
    pg.evaluate("Opt.set('lang',0)")
    check('atlas chargé', pg.evaluate("Fu.sheet().complete&&Fu.sheet().naturalWidth")==1024)
    # ---------- niveau 5 : monde du dessus sans champignons, monde du dessous avec ----------
    pg.evaluate("Boss.arc=0;Jeu.mode='arcade';Jeu.lvl=4;Jeu.new();Title.play(()=>Ui.close())"); pg.wait_for_timeout(5200)
    check('niveau 5, dessus : aucun champignon', pg.evaluate(FU + ".length") == 0)
    pg.evaluate("Zone.go('bas','A')"); pg.wait_for_timeout(2600)
    r = pg.evaluate("[Zone.cur," + FU + ".length," + FU + ".map(e=>e.ty.fv).join(',')]")
    check('niveau 5, dessous : 6 champignons (5 bruns, 1 rouge)', r[0] == 'bas' and r[1] == 6 and r[2].count('brun') == 5, r)
    d = pg.evaluate("Math.min(..." + FU + ".map(e=>Math.hypot(e.x-Grotte.VIL[0],e.y-Grotte.VIL[1])))")
    hd = pg.evaluate("Math.min(..." + FU + ".map(e=>Math.hypot(e.hx-Grotte.VIL[0],e.hy-Grotte.VIL[1])))")
    check('places de départ hors du village', hd > 11.5, round(hd, 1))
    check('aucun dans le village (place à 11,5 cases, laisse de 5)', d > 6, round(d, 1))
    d = pg.evaluate("Math.min(..." + FU + ".map(e=>Math.hypot(e.x-Joueur.x,e.y-Joueur.y)))")
    check("aucun près de l'entrée", d > 7, round(d, 1))
    w = pg.evaluate(FU + ".every(e=>!Carte.g[Math.floor(e.x)][Math.floor(e.y)])")
    check('tous sur des cases libres', w)
    # attaque annoncée : Lucifer immobile à 1,2 case d'un champignon brun
    pg.evaluate("""(()=>{const e=Ennemis.list.find(e=>e.ty.fv=='brun');window.__e=e;Jeu.lives=10;Jeu.inv=0;e.cool=0;
      Joueur.x=e.x+1.2;Joueur.y=e.y;Joueur.path=[];cam.x=Joueur.x;cam.y=Joueur.y})()""")
    st = []
    for k in range(12):
        pg.evaluate("Joueur.x=__e.x+1.2;Joueur.y=__e.y;Joueur.path=[]"); pg.wait_for_timeout(100)
        st.append(pg.evaluate("__e.st||'-'"))
        if k == 3: pg.screenshot(path=OUT + '/1_attaque.png')
    check("le champignon lève ses pinces (attaque)", 'atk' in st, st)
    pg.wait_for_timeout(400)
    check('le coup fait perdre une vie', pg.evaluate("Jeu.lives") < 10, pg.evaluate("Jeu.lives"))
    # épée (niveau 5 : épée de métal) : au contact, le brun (1 coup) meurt
    pg.evaluate("Jeu.inv=5;Joueur.x=__e.x+.3;Joueur.y=__e.y;Joueur.path=[]"); pg.wait_for_timeout(500)
    check('épée au contact : champignon brun terrassé', pg.evaluate("__e.dead") == 1)
    pg.wait_for_timeout(800); pg.screenshot(path=OUT + '/2_mort.png')
    pg.wait_for_timeout(4000)
    check('corps effacé, ne revient pas', pg.evaluate("__e.dead==1&&!Skel.corpse(__e)&&__e.rt>1e6"))
    # aller-retour : les champignons restent (état gardé avec la zone)
    pg.evaluate("Joueur.x=Grotte.exitA[0];Joueur.y=Grotte.exitA[1];Zone.cool=0"); pg.wait_for_timeout(3000)
    check('sortie : retour au monde du dessus', pg.evaluate("Zone.cur") == 'haut', pg.evaluate("Zone.cur"))
    pg.evaluate("Zone.go('bas','A')"); pg.wait_for_timeout(2600)
    r = pg.evaluate("[" + FU + ".length,__e.dead,Ennemis.list.includes(__e)]")
    check('retour en grotte : les mêmes, le mort reste mort', r == [6, 1, True], r)
    # vue rapprochée à côté de Lucifer (échelle)
    pg.evaluate("""(()=>{const e=Ennemis.list.find(e=>e.ty.fv=='rouge');window.__r=e;e.dead=0;e.dieT=-1;e.hp=e.max;e.stun=0;e.cool=99;Jeu.inv=99;Joueur.x=e.x-1.6;Joueur.y=e.y+.4;Joueur.path=[];cam.x=Joueur.x;cam.y=Joueur.y})()""")
    pg.wait_for_timeout(700); pg.screenshot(path=OUT + '/3_rouge_lucifer.png')
    # coup d'épée sur le rouge (2 coups) : survit, pastilles
    pg.evaluate("Jeu.hit(__r,1,0)"); check('rouge : survit au 1er coup', pg.evaluate("[__r.dead,__r.hp]") == [0, 1], pg.evaluate("[__r.dead,__r.hp]"))
    # ---------- niveau 6 : 4 grottes ----------
    pg.evaluate("Boss.arc=0;Jeu.mode='arcade';Jeu.lvl=5;Jeu.new();Title.play(()=>Ui.close())"); pg.wait_for_timeout(5200)
    check('niveau 6, dessus : aucun champignon', pg.evaluate(FU + ".length") == 0)
    want = {'c1': ('A', 4), 'c2': ('C', 5), 'c3': ('B', 4), 'c4': ('D', 5)}
    for cv, (via, n) in want.items():
        pg.evaluate(f"Zone.go('{cv}','{via}')"); pg.wait_for_timeout(2600)
        r = pg.evaluate("[Zone.cur," + FU + ".length," + FU + ".map(e=>e.ty.fv).join(','),Math.min(..." + FU + ".map(e=>Math.hypot(e.hx-Joueur.x,e.hy-Joueur.y))).toFixed(1)," + FU + ".every(e=>!Carte.g[Math.floor(e.x)][Math.floor(e.y)])]")
        check(f'grotte {cv} : {n} champignons, place de départ à plus de 5 cases de l\'entrée, sur cases libres', r[0] == cv and r[1] == n and float(r[3]) > 5 and r[4], r)
        if cv == 'c4':
            pg.evaluate("""(()=>{const e=Ennemis.list.find(e=>e.ty.fv=='violet');e.cool=99;Jeu.inv=99;Joueur.x=e.x+1.5;Joueur.y=e.y+.5;Joueur.path=[];cam.x=Joueur.x;cam.y=Joueur.y})()""")
            pg.wait_for_timeout(700); pg.screenshot(path=OUT + '/4_violet.png')
        pg.evaluate("Zone.go('haut','" + via + "')"); pg.wait_for_timeout(2600)
    # ---------- Grimoire ----------
    th = pg.evaluate("FU_TYPES.map(t=>enemyThumb(t).length)")
    check('Grimoire : vignettes des 3 champignons', all(x > 1500 for x in th), th)
    h = pg.evaluate("Bag.pg.enn.call(Bag)")
    check('Grimoire : fiches présentes', all(n in h for n in ('Champignon des cavernes', 'Amanite sanglante', 'Champignon des abîmes')))
    pg.evaluate("Ui.open('pause');Bag.open(1,'grim');Bag.show&&Bag.show('enn')"); pg.wait_for_timeout(500)
    pg.screenshot(path=OUT + '/5_grimoire.png')
    check('aucune erreur JS', not errs, errs[:3]); b.close()
print('RÉSULTAT', 'TOUT OK' if ok else 'ÉCHECS')
