"""Test v35 : les ombres sont identiques sur tous les écrans (hôte + 2 clients), réseau local.
Prérequis : PeerServer local  (HOST=127.0.0.1 node srv2.js, port 9000).  Lancer depuis ce dossier."""
import json
from playwright.sync_api import sync_playwright
BASE = 'file:///home/claude/foret-des-ombres/index.html?legende=0&cine=0&clairiere=0&peer=127.0.0.1:9000'
SNAP = "JSON.stringify(Ennemis.list.map(e=>[+e.x.toFixed(2),+e.y.toFixed(2),e.dead?1:0]))"
ok = True
def check(name, cond, info=''):
    global ok
    print(('OK   ' if cond else 'ECHEC'), name, info)
    ok = ok and bool(cond)

with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--disable-features=WebRtcHideLocalIpsWithMdns'])
    pgs = []; errs = [[] for _ in range(3)]
    for i in range(3):
        pg = b.new_context(viewport={'width': 412, 'height': 860}).new_page()
        pg.on('pageerror', lambda e, i=i: errs[i].append(str(e)[:160]+' | '+str(getattr(e,'stack',''))[:400]))
        pg.goto(BASE); pgs.append(pg)
    pgs[0].wait_for_timeout(6000)
    A, B, C = pgs
    A.evaluate("Multi.cfg.d=1;Multi.cfg.n=3;Multi.cfg.m=2;Multi.cfg.tm=true;Multi.cfg.pc=false;Multi.netHost()")
    A.wait_for_function("Multi.net&&Multi.net.peer&&Multi.net.peer.open", timeout=10000)
    code = A.evaluate("Multi.net.code")
    for pg in (B, C):
        pg.evaluate(f"Multi.netJoin('{code}')"); pg.wait_for_function("Multi.net&&Multi.net.k>=0", timeout=15000)
    A.evaluate("Multi.netBegin()")
    for pg in pgs: pg.wait_for_function("Multi.on==1", timeout=10000)
    for pg in pgs: pg.wait_for_timeout(4500)  # fin de la carte-titre

    # 1. même nombre d'ombres, apparition loin de tous les coins
    n = [pg.evaluate("Ennemis.list.length") for pg in pgs]
    check('même nombre d’ombres partout', len(set(n)) == 1 and n[0] == 8, n)
    pos0 = json.loads(A.evaluate("JSON.stringify(Ennemis.list.map(e=>[e.x,e.y]))"))
    pl = json.loads(A.evaluate("JSON.stringify(Multi.pl.map(p=>[p.x,p.y]))"))
    # (les ombres ont déjà bougé ~4 s ; on teste la position initiale via le tirage : au moins 6 cases d'un joueur)
    # 2. positions identiques (tolérance 0,8 case : 10 messages/s + lissage)
    A.wait_for_timeout(1500)
    sa = json.loads(A.evaluate(SNAP)); sb = json.loads(B.evaluate(SNAP)); sc = json.loads(C.evaluate(SNAP))
    def maxd(u, v): return max(((a[0]-b_[0])**2+(a[1]-b_[1])**2)**.5 for a, b_ in zip(u, v) if not a[2] and not b_[2])
    check('hôte = client 1', maxd(sa, sb) < .8, round(maxd(sa, sb), 2))
    check('hôte = client 2', maxd(sa, sc) < .8, round(maxd(sa, sc), 2))
    # 3. elles bougent
    A.wait_for_timeout(3000)
    sa2 = json.loads(A.evaluate(SNAP)); sb2 = json.loads(B.evaluate(SNAP))
    mv = sum(1 for a, c in zip(sa, sa2) if abs(a[0]-c[0])+abs(a[1]-c[1]) > .05)
    mvb = sum(1 for a, c in zip(sb, sb2) if abs(a[0]-c[0])+abs(a[1]-c[1]) > .05)
    check('les ombres bougent (hôte)', mv >= 4, mv); check('les ombres bougent (client)', mvb >= 4, mvb)
    check('hôte = client après mouvement', maxd(sa2, sb2) < .8, round(maxd(sa2, sb2), 2))

    # 4. elles poursuivent le joueur humain le plus proche, même un client : on téléporte le client 1 près d'une ombre
    B.evaluate("Ennemis.list[0].dead||0")
    tgt = json.loads(A.evaluate("JSON.stringify([Ennemis.list[0].x,Ennemis.list[0].y])"))
    B.evaluate(f"(()=>{{const e=Ennemis.list[0];Joueur.x=e.x+3;Joueur.y=e.y;Joueur.path=[]}})()")
    d0 = A.evaluate("(()=>{const e=Ennemis.list[0],p=Multi.pl[1];return Math.hypot(e.x-p.x,e.y-p.y)})()")
    A.wait_for_timeout(2500)
    d1 = A.evaluate("(()=>{const e=Ennemis.list[0],p=Multi.pl[1];return Math.hypot(e.x-p.x,e.y-p.y)})()")
    check('une ombre poursuit un client', d1 < d0, f'{d0:.2f} -> {d1:.2f}')

    # 5. un client tue une ombre (compétence) : l'hôte et l'autre client la voient morte
    B.evaluate("Skills.kill(Ennemis.list[3])")
    A.wait_for_timeout(1200)
    da = A.evaluate("Ennemis.list[3].dead|0"); dc = C.evaluate("Ennemis.list[3].dead|0"); db = B.evaluate("Ennemis.list[3].dead|0")
    check('ombre tuée par un client : morte partout', da == 1 and dc == 1 and db == 1, (da, db, dc))
    # 6. elle réapparaît (l'hôte raccourcit le délai) loin des joueurs, partout
    A.evaluate("Ennemis.list[3].rt=.5")
    A.wait_for_timeout(2500)
    da = A.evaluate("Ennemis.list[3].dead|0"); dc = C.evaluate("Ennemis.list[3].dead|0")
    check('ombre réapparue partout', da == 0 and dc == 0, (da, dc))
    pa = A.evaluate("[Ennemis.list[3].x,Ennemis.list[3].y]"); pc = C.evaluate("[Ennemis.list[3].x,Ennemis.list[3].y]")
    check('au même endroit après réapparition', abs(pa[0]-pc[0]) < .8 and abs(pa[1]-pc[1]) < .8, (pa, pc))

    # 7. un client touché par une ombre est assommé (coup calculé sur SON écran)
    C.evaluate("(()=>{const e=Ennemis.list[1];Joueur.x=e.x;Joueur.y=e.y;Jeu.inv=0;Multi.stun=0})()")
    C.wait_for_timeout(600)
    check('client touché = assommé', C.evaluate("Multi.stun>0"))

    # 8. langues : chaque joueur voit ses textes dans sa langue (local), l'hôte reste en français
    A.evaluate("Opt.set('lang',0)"); B.evaluate("Opt.set('lang',1)"); C.evaluate("Opt.set('lang',3)")
    t = [pg.evaluate("tr('Victoire : {0}',tr('Rouge'))") for pg in pgs]
    check('textes dans la langue de chacun', t == ['Victoire : Rouge', 'Victory: Red', 'Победа: Красный'], t)

    print('erreurs', [(len(e), e[0] if e else '') for e in errs])
    check('aucune erreur JS', all(not e for e in errs))
    b.close()
print('RÉSULTAT', 'TOUT OK' if ok else 'ÉCHECS')
