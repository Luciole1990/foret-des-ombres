import json
from playwright.sync_api import sync_playwright
BASE='file:///home/claude/foret-des-ombres/index.html?legende=0&cine=0&clairiere=0&peer=127.0.0.1:9000'
AUTO=open('t_net.py').read().split('AUTO="""')[1].split('"""')[0]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--disable-features=WebRtcHideLocalIpsWithMdns'])
    pgs=[];errs=[[] for _ in range(4)]
    for i in range(4):
        pg=b.new_context(viewport={'width':412,'height':860}).new_page(); pg.on('pageerror',lambda e,i=i:errs[i].append(str(e))); pg.goto(BASE); pgs.append(pg)
    pgs[0].wait_for_timeout(6000)
    A=pgs[0]; A.evaluate("Multi.cfg.d=0;Multi.cfg.n=4;Multi.cfg.tm=true;Multi.cfg.pc=false;Multi.netHost()")
    A.wait_for_function("Multi.net&&Multi.net.peer&&Multi.net.peer.open",timeout=10000); code=A.evaluate("Multi.net.code")
    for pg in pgs[1:]:
        pg.evaluate(f"Multi.netJoin('{code}')"); pg.wait_for_function("Multi.net&&Multi.net.k>=0",timeout=15000)
    print('slots',[pg.evaluate("Multi.net.k") for pg in pgs[1:]])
    # un 5e joueur doit etre refuse
    x=b.new_context().new_page(); x.goto(BASE); x.wait_for_timeout(5500); x.evaluate(f"Multi.netJoin('{code}')"); x.wait_for_timeout(3000)
    print('5e joueur:',x.evaluate("Ui.v+' | '+Multi.err"))
    A.evaluate("Multi.netBegin()")
    for pg in pgs: pg.wait_for_function("Multi.on==1",timeout=10000)
    for pg in pgs: pg.wait_for_timeout(4500); pg.evaluate(AUTO)
    A.wait_for_timeout(15000)
    for pg in pgs: print(pg.evaluate("JSON.stringify({me:Multi.me,t:+Multi.t.toFixed(1),cnt:Multi.cnt,pct:Lum.pct()})"))
    # deconnexion d'un client en cours de partie
    pgs[2].evaluate("Multi.netClose()"); A.wait_for_timeout(3000)
    print('apres netClose propre:',A.evaluate("Multi.pl.map(p=>p.gone)"))
    pgs[3].close(); A.wait_for_timeout(11000)
    print('parti hote:',A.evaluate("Multi.pl.map(p=>p.left)"),'client1:',pgs[1].evaluate("Multi.pl.map(p=>p.left)"))
    # pause d'un client > 8 s : ne doit pas etre declare parti
    pgs[1].evaluate("Jeu.paused=1"); A.wait_for_timeout(11000); print('apres pause 11 s:',A.evaluate("Multi.pl.map(p=>p.left)")); pgs[1].evaluate("Jeu.paused=0")
    # l'hote quitte brutalement
    A.close(); pgs[1].wait_for_timeout(11000); print('client apres perte hote: end=',pgs[1].evaluate("Multi.end"))
    print('erreurs',errs); b.close()
