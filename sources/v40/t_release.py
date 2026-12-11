import sys, subprocess, time, json
from playwright.sync_api import sync_playwright
WWW = sys.argv[1]
srv = subprocess.Popen(['python3','-m','http.server','8765','--bind','127.0.0.1','-d',WWW],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
time.sleep(1)
ok=True
def check(n,c,i=''):
    global ok; print(('OK   ' if c else 'ECHEC'),n,i,flush=True); ok = ok and bool(c)
try:
  with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    ctx=b.new_context(viewport={'width':412,'height':860},device_scale_factor=2)
    errs=[]
    pg=ctx.new_page()
    pg.on('pageerror',lambda e:errs.append(str(e)[:200]))
    pg.on('console',lambda m:errs.append('console: '+m.text[:200]) if m.type=='error' and 'ERR_' not in m.text and 'Failed to load resource' not in m.text else 0)
    pg.goto('http://127.0.0.1:8765/index.html?legende=0&cine=0&clairiere=0'); pg.wait_for_timeout(3000)
    # service worker + cache
    for k in range(20):
        st=pg.evaluate("navigator.serviceWorker.getRegistration().then(r=>!!(r&&r.active))")
        if st: break
        pg.wait_for_timeout(500)
    check('service worker actif', st)
    keys=pg.evaluate("caches.keys()"); check('cache foret-v40', keys==['foret-v40'], keys)
    n=pg.evaluate("caches.open('foret-v40').then(c=>c.keys()).then(k=>k.length)"); check('15 fichiers en cache', n==15, n)
    man=pg.evaluate("fetch('manifest.json').then(r=>r.json()).then(j=>j.name)"); check('manifeste lisible', man.startswith('Lucifer'), man)
    # hors ligne : recharger sans réseau
    pg.goto('http://127.0.0.1:8765/'); pg.wait_for_timeout(2500)
    ctx.set_offline(True)
    try:
        pg.goto('http://127.0.0.1:8765/'); pg.wait_for_timeout(3000)
        check('démarrage hors ligne sur ./ (comme l\'APK)', pg.evaluate("typeof Jeu!=='undefined'&&typeof Opt!=='undefined'"))
    except Exception as e:
        check('démarrage hors ligne sur ./ (comme l\'APK)', False, str(e)[:150])
    ctx.set_offline(False)
    pg.goto('http://127.0.0.1:8765/index.html?legende=0&cine=0&clairiere=0'); pg.wait_for_timeout(2500)
    pg.goto('http://127.0.0.1:8765/'); pg.wait_for_timeout(1500)
    ctx.set_offline(True)
    pg.goto('http://127.0.0.1:8765/'); pg.wait_for_timeout(2500)
    ld=pg.evaluate("Promise.all([\"400 20px 'MedievalSharp'\",\"700 20px 'Almendra'\",\"500 20px 'Lora'\",\"700 20px 'Lora'\"].map(f=>document.fonts.load(f,'Éé ŭ').then(r=>f+':'+r.length+':'+document.fonts.check(f,'Éé'))))")
    check('4 polices chargées hors ligne depuis le zip', all(':0:' not in x and x.endswith('true') for x in ld), ld)
    ctx.set_offline(False)
    pg.goto('http://127.0.0.1:8765/index.html?legende=0&cine=0&clairiere=0'); pg.wait_for_timeout(2500)
    # 11 niveaux
    for lvl in range(11):
        try:
            pg.evaluate("Opt.set('lang',0);Opt.set('mv',0);Boss.arc=0;Jeu.mode='arcade';Jeu.lvl=%d;Jeu.new();Title.play(()=>Ui.close())"%lvl)
            pg.wait_for_timeout(2600)
            st=pg.evaluate("({l:Jeu.lvl,n:(Carte&&Carte.objs)?Carte.objs.length:-1})")
            check('niveau %d chargé'%(lvl+1), st['l']==lvl and st['n']>0, st)
            if lvl==4: check('niveau 5 : 14 ennemis', pg.evaluate('Jeu.enemies()')==14 and pg.evaluate('Jeu.roster().length')==14, pg.evaluate('Jeu.roster().length'))
        except Exception as e:
            check('niveau %d chargé'%(lvl+1), False, str(e)[:120])
    check('aucune erreur console', not errs, errs[:5])
    b.close()
finally:
    srv.terminate()
print('RÉSULTAT','TOUT OK' if ok else 'ÉCHEC')
