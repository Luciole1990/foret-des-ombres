"""v39 : chute d'arrivée, fresque, flambeaux rouge/vert, grille, échelle, passer, rejouer, musique, langues (temple, niveau 9)."""
import sys, os
from playwright.sync_api import sync_playwright
HTML = sys.argv[1] if len(sys.argv) > 1 else '/home/claude/foret-des-ombres/index.html'
ok = True
def check(n, c, i=''):
    global ok; print(('OK   ' if c else 'ECHEC'), n, i, flush=True); ok = ok and bool(c)
URL = 'file://' + HTML + '?legende=0&cine=0&clairiere=0'
def level9(pg):
    pg.evaluate("Opt.set('lang',0);Opt.set('mv',60);Boss.arc=0;Jeu.mode='arcade';Jeu.lvl=8;Jeu.new();Title.play(()=>Ui.close())")
def fast_end(pg, n=400):
    for k in range(n):
        pg.wait_for_timeout(150)
        if not pg.evaluate("Fr.on"): return True
        pg.evaluate("Fr.tap()")
    return False
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    errs = []
    pg = b.new_page(viewport={'width': 412, 'height': 860}, device_scale_factor=2); pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
    pg.on('console', lambda m: errs.append('console: ' + m.text[:200]) if m.type == 'error' else 0)
    pg.goto(URL); pg.wait_for_timeout(2500)
    pg.evaluate("localStorage.removeItem('foretFlambeau')")
    # ---------- arrivée ----------
    level9(pg); pg.wait_for_timeout(1200)
    check('pendant le titre : Lucifer caché', pg.evaluate("Fr.luc") == 'hide')
    fell = 0
    for k in range(60):
        pg.wait_for_timeout(150)
        if pg.evaluate("Fr.luc=='fall'"): fell = 1
        if fell and pg.evaluate("Fr.luc=='normal'"): break
    check('chute puis la main est rendue', fell and pg.evaluate("[Fr.luc,Jeu.paused,Zone.cur]") == ['normal', 0, 'in_t1'], pg.evaluate("[Fr.luc,Jeu.paused,Zone.cur]"))
    check('Lucifer au départ du vestibule', pg.evaluate("[Joueur.x,Joueur.y]") == [5, 22])
    check('aucun panneau tiré au hasard dans le vestibule', pg.evaluate("Carte.objs.filter(o=>o.t=='sign'&&o.i>=2&&o.i<=8&&o.j>=16&&o.j<=26).length") == 0)
    check('grille fermée (couloir bloqué)', pg.evaluate("[9,10,11].every(()=>1)&&[20,21,22].every(j=>Carte.g[9][j]==1)"))
    check("échelle des catacombes fermée", pg.evaluate("!TP_LINKS.some(l=>l[0]=='t1'&&l[3]=='t0')"))
    check('fresque sur le mur (7 bandes, une par colonne de mur)', pg.evaluate("Carte.objs.filter(o=>o.t=='fresco').length") == 7)
    # flambeau avant la fresque : simple texte
    pg.evaluate("Joueur.x=4.5;Joueur.y=19.5;Joueur.path=[]"); pg.wait_for_timeout(400)
    check('près du flambeau rouge : bouton', pg.evaluate("Panneaux.near&&Panneaux.near.btn") == '🔥 Flambeau rouge')
    pg.evaluate("$('sagebtn').click()"); pg.wait_for_timeout(300)
    check('flambeau éteint : texte du champignon peint', 'champignon rouge' in pg.evaluate("$('sagetx').textContent"))
    pg.evaluate("Panneaux.close()")
    # ---------- la fresque ----------
    pg.evaluate("Joueur.x=3.5;Joueur.y=21.5;Joueur.path=[]"); pg.wait_for_timeout(400)
    check('devant la fresque : « Examiner la fresque »', pg.evaluate("Panneaux.near&&Panneaux.near.btn") == '🔎 Examiner la fresque')
    pg.evaluate("Joueur.x=6.5;Joueur.y=21.5;Joueur.path=[]"); pg.wait_for_timeout(300)
    pg.evaluate("window.__tx=[];{const t=Fr.text.bind(Fr);Fr.text=p=>{__tx.push(p);t(p)}};0")
    pg.evaluate("Fr.start()"); pg.wait_for_timeout(600)
    check('scène lancée : jeu figé, HUD masqué', pg.evaluate("[Fr.on,Jeu.paused,document.body.classList.contains('fr-on')]") == [1, 1, True])
    check('musique de la fresque', pg.evaluate("LevelMusic.cur===Fr.track"), pg.evaluate("[LevelMusic.cur,Fr.track]"))
    pg.evaluate("Fr.start()"); check('pas de double lancement', pg.evaluate("Fr.on") == 1)
    seen = set()
    for k in range(500):
        pg.wait_for_timeout(150)
        st = pg.evaluate("[Fr.on,Fr.plate,Fr.txt,Fr.luc,!!Fr.dlg]")
        if st[1]: seen.add('plate')
        if st[2] >= 0: seen.add('t%d' % st[2])
        if st[4]: seen.add('line'); line = pg.evaluate("$('sagetx').textContent")
        if not st[0]: break
        pg.evaluate("Fr.tap()")
    tx = pg.evaluate("__tx.filter(p=>p>=0)")
    check('vue rapprochée et les 5 paragraphes dans l\'ordre', 'plate' in seen and tx == [0, 1, 2, 3, 4], tx)
    check('réplique « Rouge... ou Vert... »', 'line' in seen and 'Rouge... ou Vert...' in line, line if 'line' in seen else '')
    r = pg.evaluate("[Fr.on,Jeu.paused,Temple.s.fresco,Temple.s.frLit,Fr.ig.r,Fr.ig.g,document.body.classList.contains('fr-on'),Fr.luc,LevelMusic.cur]")
    check('fin : main rendue, flambeaux allumés, Lucifer perplexe, musique du temple', r == [0, 0, 1, 1, 1, 1, False, 'confused', 8], r)
    check('la grille est toujours fermée', pg.evaluate("[20,21,22].every(j=>Carte.g[9][j]==1)"))
    # ---------- choix ----------
    pg.evaluate("Joueur.x=4.5;Joueur.y=23.5;Joueur.path=[]"); pg.wait_for_timeout(400)
    check('près du flambeau vert : bouton', pg.evaluate("Panneaux.near&&Panneaux.near.btn") == '🔥 Flambeau vert')
    pg.evaluate("$('sagebtn').click()"); pg.wait_for_timeout(300)
    check('confirmation demandée', pg.evaluate("Ui.v") == 'ask')
    pg.evaluate("Ui.act('askno')"); pg.wait_for_timeout(200)
    check('Non : retour au jeu, rien de choisi', pg.evaluate("[Jeu.paused,$('pz').style.display,Temple.s.flame]") == [0, 'none', 0])
    pg.evaluate("$('sagebtn').click()"); pg.wait_for_timeout(300); pg.evaluate("Ui.act('askyes')"); pg.wait_for_timeout(300)
    check('Oui : flambeau vert choisi', pg.evaluate("[Temple.s.flame,localStorage.getItem('foretFlambeau'),Jeu.paused]") == ['g', 'g', 0])
    pg.wait_for_timeout(3200)
    check('la grille s\'est levée (couloir libre)', pg.evaluate("[20,21,22].every(j=>Carte.g[9][j]==0)"))
    check("l'échelle des catacombes est rendue", pg.evaluate("TP_LINKS.some(l=>l[0]=='t1'&&l[3]=='t0')&&Carte.objs.some(o=>o.t=='link')"))
    pg.evaluate("Joueur.x=4.5;Joueur.y=23.5;Joueur.path=[]"); pg.wait_for_timeout(300); pg.evaluate("$('sagebtn').click()"); pg.wait_for_timeout(300)
    check('flambeau choisi : texte', 'brûle haut et clair' in pg.evaluate("$('sagetx').textContent")); pg.evaluate("Panneaux.close()")
    # rejouer la fresque après le choix : pas de réplique
    pg.evaluate("Joueur.x=6.5;Joueur.y=21.5;Joueur.path=[]"); pg.wait_for_timeout(200); pg.evaluate("Fr.start()")
    saw_line = False
    for k in range(500):
        pg.wait_for_timeout(150)
        if pg.evaluate("!!Fr.dlg"): saw_line = True
        if not pg.evaluate("Fr.on"): break
        pg.evaluate("Fr.tap()")
    check('rejouer après le choix : sans réplique, fin propre', not saw_line and pg.evaluate("[Fr.on,Jeu.paused,Temple.s.flame]") == [0, 0, 'g'])
    # échelle → catacombes
    pg.evaluate("Zone.cool=0;Joueur.x=3.5;Joueur.y=17.4;Joueur.path=[]"); pg.wait_for_timeout(2500)
    check('échelle : on descend aux catacombes', pg.evaluate("Zone.cur") == 'in_t0', pg.evaluate("Zone.cur"))
    # ---------- passer ----------
    level9(pg)
    for k in range(80):
        pg.wait_for_timeout(150)
        if pg.evaluate("Fr.luc=='normal'&&!Jeu.paused"): break
    check('nouvelle partie : tout est remis à zéro', pg.evaluate("[Temple.s.fresco,Temple.s.flame,TP_LINKS.some(l=>l[0]=='t1'&&l[3]=='t0')]") == [0, 0, False])
    pg.evaluate("Fr.start()"); pg.wait_for_timeout(4000); pg.evaluate("$('frqskip').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}))"); pg.wait_for_timeout(1500)
    r = pg.evaluate("[Fr.on,Jeu.paused,Temple.s.fresco,Temple.s.frLit,Boss.zm,$('frq').style.display]")
    check('« Passer » : fin immédiate, flambeaux allumés', r == [0, 0, 1, 1, 1, 'none'], r)
    # ---------- langue ----------
    level9(pg)
    for k in range(80):
        pg.wait_for_timeout(150)
        if pg.evaluate("Fr.luc=='normal'&&!Jeu.paused"): break
    pg.evaluate("Opt.set('lang',1);Fr.start()")
    txt = ''
    for k in range(300):
        pg.wait_for_timeout(150)
        if pg.evaluate("Fr.txt>=0"): pg.wait_for_timeout(2500); txt = pg.evaluate("$('frqtx').textContent"); break
        pg.evaluate("Fr.tap()")
    check('anglais : texte traduit', 'Mushroom Kingdom' in txt, txt[:60]); fast_end(pg); pg.evaluate("Opt.set('lang',0)")
    # ---------- autre niveau : rien ne change ----------
    pg.evaluate("Boss.arc=0;Jeu.mode='arcade';Jeu.lvl=0;Jeu.new();Title.play(()=>Ui.close())"); pg.wait_for_timeout(5500)
    check('niveau 1 : pas de chute, jeu normal', pg.evaluate("[Fr.luc,Jeu.paused,Fr.lvl()]") == ['normal', 0, False])
    check('aucune erreur JS', not [e for e in errs if 'favicon' not in e], errs[:3]); b.close()
print('RÉSULTAT', 'TOUT OK' if ok else 'ÉCHECS')
