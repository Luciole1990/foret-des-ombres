import sys,subprocess,time
from playwright.sync_api import sync_playwright
www=sys.argv[1]
srv=subprocess.Popen(['python3','-m','http.server','8767','--bind','127.0.0.1','-d',www],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
ok=True
def check(n,c,d=''):
    global ok;ok&=bool(c);print(('OK   ' if c else 'ECHEC'),n,d)
def start(pg,L):
    pg.evaluate("(L)=>{Opt.set('lang',0);Opt.set('mv',0);Boss.arc=0;Jeu.mode='arcade';Jeu.lvl=L;Jeu.new();Title.play(()=>Ui.close())}",L);pg.wait_for_timeout(1200)
try:
  with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);pg=b.new_page(viewport={'width':430,'height':900});errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('http://127.0.0.1:8767/index.html?legende=0&cine=0&clairiere=0');pg.wait_for_timeout(2000)
    check('SIGN_COUNT 8x10 + 3',pg.evaluate("JSON.stringify(SIGN_COUNT)")=='[8,8,8,8,8,8,8,8,8,8,3]')
    check('traductions D pour tous les panneaux',pg.evaluate("SIGN_TXT.every(l=>l.every(e=>e[2]&&e[3]&&D[e[1]]&&D[e[1]][0]==e[2]&&D[e[1]][1]==e[3]))"))
    for L in range(11):
        start(pg,L)
        r=pg.evaluate("(()=>{const l=Panneaux.list.filter(o=>o.txt>=0&&SIGN_TXT[Jeu.lvl][o.txt]);return [l.length,new Set(l.map(o=>o.txt)).size,l.filter(o=>o.i!=null).length]})()")
        n=8 if L<10 else 3
        check('niveau %d : %d panneaux de texte posés'%(L+1,n),r[0]==n and r[1]==n,r)
    # cœurs : niveaux 4 et 7
    for L in (3,4,6):
        start(pg,L)
        r=pg.evaluate("(()=>{const o=Coeurs.o;if(!o)return null;Prog.tool('pickaxe');const l0=Jeu.lives;Panneaux.open(o);const l1=Jeu.lives;Panneaux.open(o);return {l0,l1,l2:Jeu.lives,gone:!Carte.objs.includes(o)&&!Panneaux.list.includes(o),free:Carte.g[o.i][o.j]}})()")
        check('niveau %d : cœur caché obtenu une seule fois'%(L+1),r and r['l1']==min(10,r['l0']+1) and r['l2']==r['l1'] and r['gone'] and r['free']==0,r)
        if L==4:
            start(pg,L);pg.evaluate("(()=>{const o=Coeurs.o;Joueur.x=o.i+.5-1.2;Joueur.y=o.j+.5+1.2})()");pg.wait_for_timeout(600);pg.screenshot(path='/tmp/coeur_roche.png')
        if L==3:
            start(pg,L);pg.evaluate("(()=>{const o=Coeurs.o;Joueur.x=o.i+.5-1.2;Joueur.y=o.j+.5+1.2})()");pg.wait_for_timeout(600);pg.screenshot(path='/tmp/coeur_neige.png')
        if L==6:
            start(pg,L);pg.evaluate("(()=>{const o=Coeurs.o;Joueur.x=o.i+.5-1.2;Joueur.y=o.j+.5+1.2})()");pg.wait_for_timeout(600);pg.screenshot(path='/tmp/coeur_souche.png')
    # absence ailleurs
    for L in (0,1,2,5,7,8,9):
        start(pg,L);check('niveau %d : pas de prop Coeurs'%(L+1),pg.evaluate("Coeurs.o===null"))
    # niveau 9 : jarre du temple
    start(pg,8)
    r=pg.evaluate("(()=>{const T=Temple;const objs=(Temple.cur&&Temple.cur.objs)||null;return {on:Temple.on,keys:Object.keys(Temple).slice(0,30)}})()");print(' ',r)
    check('0 erreur JS',not errs,errs[:3])
    b.close()
finally: srv.terminate()
print('TOUT OK' if ok else 'ECHECS')
