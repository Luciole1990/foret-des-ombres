"""Test v35 : messages clairs quand le serveur de rencontre est injoignable (cas de la page Claude qui bloque WebSocket/WebRTC)."""
import time
from playwright.sync_api import sync_playwright
OK='file:///home/claude/foret-des-ombres/index.html?legende=0&cine=0&clairiere=0&peer=127.0.0.1:9000'
DEAD='file:///home/claude/foret-des-ombres/index.html?legende=0&cine=0&clairiere=0&peer=127.0.0.1:9999'
ok=True
def check(n,c,i=''):
    global ok;print(('OK   ' if c else 'ECHEC'),n,i);ok=ok and bool(c)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--disable-features=WebRtcHideLocalIpsWithMdns'])
    errs=[]
    # serveur injoignable : l'hôte ne doit PAS voir un code, mais un message
    pg=b.new_page(viewport={'width':412,'height':860});pg.on('pageerror',lambda e:errs.append(str(e)[:120]))
    pg.goto(DEAD);pg.wait_for_timeout(2500);pg.evaluate("Opt.set('lang',0)")
    pg.evaluate("Multi.netHost()");pg.wait_for_timeout(150)
    h=pg.evaluate("document.querySelector('#ui,.panel,body').innerText")
    check('jamais de code affiché sans serveur',pg.evaluate("!/mpcode/.test(Multi.lobbyHtml())"),pg.evaluate("Ui.v"))
    t0=time.time()
    pg.wait_for_function("Ui.v=='mperr'",timeout=25000)
    check('message d’erreur en < 20 s',time.time()-t0<20,round(time.time()-t0,1))
    m=pg.evaluate("Multi.err");check('le message explique où ouvrir le jeu','luciole1990.github.io' in m and 'page Claude' in m,m[:90])
    pg.close()
    # serveur OK, mauvais code : message clair
    pg=b.new_page(viewport={'width':412,'height':860});pg.on('pageerror',lambda e:errs.append(str(e)[:120]))
    pg.goto(OK);pg.wait_for_timeout(2500);pg.evaluate("Opt.set('lang',0)");pg.evaluate("Multi.netJoin('ZZZZ')");pg.wait_for_function("Ui.v=='mperr'",timeout=20000)
    check('mauvais code',pg.evaluate("Multi.err")=='Code introuvable.',pg.evaluate("Multi.err"))
    # lobby normal : le code apparait une fois connecté
    pg.evaluate("Multi.netHost()");pg.wait_for_function("Multi.net&&Multi.net.peer&&Multi.net.peer.open",timeout=10000);pg.wait_for_timeout(300)
    check('code visible une fois connecté','mpcode' in pg.evaluate("Multi.lobbyHtml()"))
    pg.close()
    # message en anglais pour un joueur anglophone
    pg=b.new_page();pg.goto(DEAD);pg.wait_for_timeout(2500);pg.evaluate("Opt.set('lang',1)")
    m=pg.evaluate("Multi.noServer()");check('message traduit',m.startswith('The meeting server'),m[:60])
    print('erreurs',errs);check('aucune erreur JS',not errs);b.close()
print('RÉSULTAT','TOUT OK' if ok else 'ÉCHECS')
