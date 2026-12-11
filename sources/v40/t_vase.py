import sys,subprocess,time
from playwright.sync_api import sync_playwright
srv=subprocess.Popen(['python3','-m','http.server','8770','--bind','127.0.0.1','-d',sys.argv[1]],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
ok=True
try:
  with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);pg=b.new_page(viewport={'width':430,'height':900});errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('http://127.0.0.1:8770/index.html?legende=0&cine=0&clairiere=0');pg.wait_for_timeout(2000)
    pg.evaluate("(L)=>{Opt.set('lang',0);Opt.set('mv',0);Boss.arc=0;Jeu.mode='arcade';Jeu.lvl=L;Jeu.new();Title.play(()=>Ui.close())}",8);pg.wait_for_timeout(6000)
    r=pg.evaluate("(()=>{const o=Panneaux.list.find(o=>o.btn=='🏺 Briser');if(!o)return null;const l0=Jeu.lives,a=o.talk(o),l1=Jeu.lives,b=o.talk(o);return {pos:[o.i,o.j],l0,l1,l2:Jeu.lives,a:a[1].slice(0,30),b:b[1],dBrazier:Math.hypot(o.i-29.1,o.j-26.9)}})()")
    print(r)
    ok=bool(r) and r['l1']==r['l0']+1 and r['l2']==r['l1'] and 'miettes' in r['b']
    print('OK vase' if ok else 'ECHEC vase', errs[:3]); ok&=not errs
    b.close()
finally: srv.terminate()
print('TOUT OK' if ok else 'ECHECS')
