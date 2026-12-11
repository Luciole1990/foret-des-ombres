import sys,subprocess,time
from playwright.sync_api import sync_playwright
www=sys.argv[1]
srv=subprocess.Popen(['python3','-m','http.server','8766','--bind','127.0.0.1','-d',www],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
ok=True
def check(n,c,d=''):
    global ok;ok&=bool(c);print(('OK   ' if c else 'ECHEC'),n,d)
try:
  with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);pg=b.new_page(viewport={'width':430,'height':900});errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('http://127.0.0.1:8766/index.html?legende=0&cine=0&clairiere=0');pg.wait_for_timeout(2000)
    r=pg.evaluate("SIGN_TXT.map(l=>l.filter(e=>/écran d'accueil/.test(e[1])).length)")
    check('1 indice par niveau (11 niveaux)',r==[1]*11,r)
    r=pg.evaluate("SIGN_TXT.every(l=>l.filter(e=>/écran d'accueil/.test(e[1])).every(e=>e[2]&&e[3]&&/title screen/.test(e[2])&&/pantalla de inicio/.test(e[3])&&D[e[1]]&&D[e[1]][0]==e[2]))")
    check('traductions EN/ES présentes dans D',r)
    for lvl in (0,4,10):
        pg.evaluate("(L)=>{Opt.set('lang',1);Opt.set('mv',0);Boss.arc=0;Jeu.mode='arcade';Jeu.lvl=L;Jeu.new();Title.play(()=>Ui.close())}",lvl);pg.wait_for_timeout(1500)
        k=pg.evaluate("Panneaux?0:0") if False else None
        idx=pg.evaluate("SIGN_TXT[Jeu.lvl].findIndex(e=>/écran d'accueil/.test(e[1]))")
        placed=pg.evaluate("Panneaux.list.some(o=>o.txt=="+str(idx)+")") if pg.evaluate("typeof Panneaux!='undefined'") else None
        print('  niveau',lvl+1,'panneau indice',idx,'posé:',placed)
        if placed is None: break
        check('niveau %d : le panneau-indice est posé sur la carte'%(lvl+1),placed)
        pg.evaluate("(()=>{const o=Panneaux.list.find(o=>o.txt==%d);Panneaux.open(o)})()"%idx);pg.wait_for_timeout(400)
        t=pg.evaluate("$('sagetx').textContent");check('niveau %d : texte EN affiché'%(lvl+1),'title screen' in t,t[-80:])
        if lvl==0: pg.screenshot(path='/tmp/hint_n1.png')
        pg.evaluate("Panneaux.close()")
    check('0 erreur JS',not errs,errs[:3])
    b.close()
finally: srv.terminate()
print('TOUT OK' if ok else 'ECHECS')
